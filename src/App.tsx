import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { AuthProvider } from "@/hooks/useAuth";
import AdminRoute from "@/components/AdminRoute";
import { SHARED_KINDS, SHARED_ROUTES, getSharedId } from "@/lib/share";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Big pages most visitors never open: downloaded only when someone goes there, so the site opens faster on phones.
// A visitor still on an older version after a new deploy would ask for files that no longer exist; then the page
// reloads once (getting the new version) instead of staying blank.
const lazyPage = <T extends React.ComponentType>(load: () => Promise<{ default: T }>) =>
  lazy(() =>
    load()
      .then((page) => { sessionStorage.removeItem("refan_reloaded_for_update"); return page; })
      .catch((error) => {
        if (!sessionStorage.getItem("refan_reloaded_for_update")) {
          sessionStorage.setItem("refan_reloaded_for_update", "1");
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw error;
      }),
  );
const Admin = lazyPage(() => import("./pages/Admin"));
const AdminLogin = lazyPage(() => import("./pages/AdminLogin"));
const Register = lazyPage(() => import("./pages/Register"));
const SubAdminAccess = lazyPage(() => import("./pages/SubAdminAccess"));

// Visitor pages: the home page opens without them, then they download quietly in the background (below), so moving
// to them from the menu is still instant.
const publicPages = {
  About: () => import("./pages/About"),
  Overview: () => import("./pages/Overview"),
  Programs: () => import("./pages/Programs"),
  Stories: () => import("./pages/Stories"),
  Gallery: () => import("./pages/Gallery"),
  Blog: () => import("./pages/Blog"),
  Donate: () => import("./pages/Donate"),
  GetInvolved: () => import("./pages/GetInvolved"),
  Contact: () => import("./pages/Contact"),
};
const About = lazyPage(publicPages.About);
const Overview = lazyPage(publicPages.Overview);
const Programs = lazyPage(publicPages.Programs);
const Stories = lazyPage(publicPages.Stories);
const Gallery = lazyPage(publicPages.Gallery);
const Blog = lazyPage(publicPages.Blog);
const Donate = lazyPage(publicPages.Donate);
const GetInvolved = lazyPage(publicPages.GetInvolved);
const Contact = lazyPage(publicPages.Contact);

const PrefetchPublicPages = () => {
  useEffect(() => {
    const start = () => Object.values(publicPages).forEach((load) => load().catch(() => { /* fetched again on visit */ }));
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const timer = window.setTimeout(() => (idle ? idle(start) : start()), 2500);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
};

const PageLoading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="h-9 w-9 rounded-full border-[3px] border-primary/20 border-t-primary animate-spin" aria-label="Loading" />
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

// Shared links arrive as /?story=ID, /?program=N ... (they go through api/share for their link preview),
// so send them to the page that shows that item, keeping the ?story=ID part, and that page opens it.
const SharedLinkRedirect = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Only when the site is first opened from a shared link, so normal browsing afterwards isn't redirected.
  useEffect(() => {
    // Member registration link: /?page=register
    const params = new URLSearchParams(window.location.search);
    if (params.get("page") === "register") {
      params.delete("page");
      const query = params.toString();
      if (pathname !== "/register") navigate({ pathname: "/register", search: query ? `?${query}` : "" }, { replace: true });
      else window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
      return;
    }
    const kind = SHARED_KINDS.find((k) => getSharedId(k));
    if (kind && pathname !== SHARED_ROUTES[kind]) navigate({ pathname: SHARED_ROUTES[kind], search: window.location.search }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <SharedLinkRedirect />
          <PrefetchPublicPages />
          <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/about/overview" element={<Overview />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/stories" element={<Stories />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/get-involved" element={<GetInvolved />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
            <Route path="/admin-access/:token" element={<SubAdminAccess />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
