import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Heart, Users, BookOpen, ArrowRight, Target, Globe, Shield, Baby, User, Home, Grid3X3, Megaphone, X } from "lucide-react";
import ShareButtons from "@/components/ShareButtons";
import { sized } from "@/lib/imageSize";
import { buildShareUrl, getSharedId, clearSharedId } from "@/lib/share";
import { RichText } from "@/components/ReadMore";
import { loadFontsFor } from "@/lib/fonts";
import VoiceCard, { HOME_VOICES_LIMIT, newestFirst, isOnHomePage } from "@/components/VoiceCard";
import { store, Announcement, HeroSettings, HomeSettings, GalleryItem } from "@/lib/store";
const heroBg = "/holi.jpg";
import educationImg from "@/assets/programs-education.jpg";
import healthImg from "@/assets/programs-health.jpg";
import livelihoodImg from "@/assets/programs-livelihood.jpg";
import { usePageMeta } from "@/lib/seo";
import { BOOT } from "@/lib/boot";


const STATS_DEFAULTS = [
  { number: 2022, label: "Founded", icon: Home, suffix: "" },
  { number: 100, label: "Orphans Supported", icon: Baby, suffix: "+" },
  { number: 50, label: "Widows Empowered", icon: User, suffix: "+" },
  { number: 30, label: "Bereaved Families Supported", icon: Heart, suffix: "+" },
];
const STATS_ICONS = [Home, Baby, User, Heart];

const programs = [
  { title: "Education Support", desc: "Providing education support to all orphaned children in Dzaleka Refugee Camp, ensuring every child has access to learning.", icon: BookOpen, image: educationImg },
  { title: "Community Resilience", desc: "Empowering widows and orphan youths through community-based programs that build self-reliance and hope.", icon: Users, image: healthImg },
  { title: "Bereavement Support", desc: "Walking alongside grieving families with compassionate care, turning grief into resilience and growth.", icon: Heart, image: livelihoodImg },
];

const values = [
  { icon: Target, title: "Refugee-Led", desc: "Founded and run by refugees themselves — we understand the needs because we live them." },
  { icon: Globe, title: "Women-Led", desc: "Led by Président Goreth from Burundi, empowering women and children at every level." },
  { icon: Shield, title: "Self-Funded", desc: "Built from the ground up with our own resources, powered by hope and community spirit." },
];

const sampleAnnouncements: Announcement[] = [
  {
    id: "sample-1",
    title: "ReFAN Launches New Education Scholarship Program for 2026",
    content: "We are thrilled to announce our new scholarship program aimed at supporting orphaned children in Dzaleka Refugee Camp. This initiative will provide full educational support including school fees, uniforms, books, and tutoring for over 50 children this year. Thanks to the generous hearts of our community, we can continue to invest in the future of these young lives. Education is not just a right — it's a pathway to dignity and self-reliance. If you'd like to support this initiative, please consider donating or spreading the word.",
    image: "/IMG-20260217-WA0046.jpg",
    donationCount: 24,
  },
  {
    id: "sample-2",
    title: "Community Resilience Workshop: Empowering Widows with New Skills",
    content: "Last month, ReFAN organized a week-long workshop focused on skill-building for widows in the camp. Over 30 women participated in sessions on tailoring, soap-making, and financial literacy. The workshop was led by experienced trainers and community leaders who understand the unique challenges faced by refugee women. Participants left with practical skills and renewed confidence. We believe that when you empower a woman, you empower an entire community. Stay tuned for our next workshop dates!",
    image: "/IMG-20260217-WA0043.jpg",
    donationCount: 18,
  },
  {
    id: "sample-3",
    title: "Bereavement Support Group Reaches 100 Families",
    content: "Our bereavement support program has now reached over 100 families in Dzaleka. Through counseling, group sessions, and community gatherings, we help families navigate grief and find strength together. This milestone reflects the deep need for emotional support in our community and the incredible resilience of those we serve. We are grateful for every volunteer and donor who makes this work possible.",
    image: "/IMG-20260217-WA0055.jpg",
    donationCount: 12,
  },
  {
    id: "sample-4",
    title: "Annual Community Gathering: Celebrating Unity and Hope",
    content: "ReFAN hosted its annual community gathering, bringing together over 200 refugees, volunteers, and supporters. The event featured cultural performances, speeches from community leaders, and a shared meal. It was a powerful reminder that even in the most challenging circumstances, community and togetherness can bring light. Thank you to everyone who attended and contributed to making this event a success.",
    image: "/IMG-20260217-WA0048.jpg",
    donationCount: 8,
  },
];

const testimonials = [
  {
    quote: "ReFAN gave my children hope when we had nothing. They provided school fees and emotional support that changed our lives forever.",
    name: "Marie K.",
    role: "Widow & Mother of 3",
  },
  {
    quote: "Thanks to the education program, I can now dream of becoming a doctor. ReFAN believes in us even when the world forgets.",
    name: "Emmanuel T.",
    role: "Orphan, Age 16",
  },
  {
    quote: "The community resilience workshops taught me skills to support my family. I went from grieving alone to leading others.",
    name: "Esperance N.",
    role: "Widow & Workshop Leader",
  },
];

const StatCard = ({ stat }: { stat: typeof STATS_DEFAULTS[0] }) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || done) return;
      done = true;
      observer.disconnect();
      const start = performance.now();
      const duration = 2000;
      const animate = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        setCount(Math.floor(progress * stat.number));
        if (progress < 1) requestAnimationFrame(animate);
        else setCount(stat.number);
      };
      requestAnimationFrame(animate);
    }, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [stat.number]);

  return (
    <div ref={ref} className="bg-card p-8 rounded-2xl border border-border flex flex-col items-center text-center group hover:border-primary hover:shadow-card transition-all">
      <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
        <stat.icon className="h-7 w-7" />
      </div>
      <p className="font-heading text-4xl font-extrabold text-primary">{count}{stat.suffix}</p>
      <p className="text-muted-foreground font-medium mt-1">{stat.label}</p>
    </div>
  );
};

const HERO_DEFAULTS: HeroSettings = {
  heroImage: "/refan_give.jpg",
  tagline: "Holistic Continuity of Care",
  title: "From Loss to Legacy: Continuity of Care",
  subtitle: "Self-funded by refugees, powered by hope. Join us in turning grief into resilience for Dzaleka's most vulnerable.",
};

const HOME_DEFAULTS: HomeSettings = {
  impactStats: [
    { number: 2022, label: "Founded", suffix: "" },
    { number: 100, label: "Orphans Supported", suffix: "+" },
    { number: 50, label: "Widows Empowered", suffix: "+" },
  ],
  programs: [
    { title: "Education Support", desc: "Providing education support to all orphaned children in Dzaleka Refugee Camp, ensuring every child has access to learning.", image: "" },
    { title: "Community Resilience", desc: "Empowering widows and orphan youths through community-based programs that build self-reliance and hope.", image: "" },
    { title: "Bereavement Support", desc: "Walking alongside grieving families with compassionate care, turning grief into resilience and growth.", image: "" },
  ],
  testimonials: [
    { quote: "ReFAN gave my children hope when we had nothing. They provided school fees and emotional support that changed our lives forever.", name: "Marie K.", role: "Widow & Mother of 3" },
    { quote: "Thanks to the education program, I can now dream of becoming a doctor. ReFAN believes in us even when the world forgets.", name: "Emmanuel T.", role: "Orphan, Age 16" },
    { quote: "The community resilience workshops taught me skills to support my family. I went from grieving alone to leading others.", name: "Esperance N.", role: "Widow & Workshop Leader" },
  ],
  values: [
    { title: "Refugee-Led", desc: "Founded and run by refugees themselves — we understand the needs because we live them." },
    { title: "Women-Led", desc: "Led by Président Goreth from Burundi, empowering women and children at every level." },
    { title: "Self-Funded", desc: "Built from the ground up with our own resources, powered by hope and community spirit." },
  ],
  ctaHeading: "How will you help today?",
  ctaBody: "Every donation goes directly toward empowering children and widows in Dzaleka. We are 100% refugee-run and transparent in our mission.",
  ctaImage: "/modam_teach.jpg",
};

const defaultProgramImages = [educationImg, healthImg, livelihoodImg];

const stripHtml = (html: string) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
};

// Impact numbers from the saved home settings (falls back to the defaults per stat).
const statsFrom = (data: Partial<HomeSettings>) => {
  const savedStats = data.impactStats || [];
  return STATS_DEFAULTS.map((def, i) => {
    const s = savedStats[i];
    if (!s) return def;
    return {
      ...def,
      label: s.label || def.label,
      suffix: s.suffix ?? def.suffix,
      number: Number(s.number) > 0 ? Number(s.number) : def.number,
      icon: STATS_ICONS[i % STATS_ICONS.length],
    };
  });
};

const Index = () => {
  usePageMeta("", "ReFAN is a refugee-led organization in Dzaleka Refugee Camp, Malawi, giving orphaned children and widows holistic continuity of care: education, bereavement support and community resilience.");
  const navigate = useNavigate();
  const [homeLoaded, setHomeLoaded] = useState(false);
  const [highlightVoice, setHighlightVoice] = useState<number | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [hero, setHero] = useState<HeroSettings>(() => ({ ...HERO_DEFAULTS, ...(BOOT.hero || {}) }));
  const [home, setHome] = useState<HomeSettings>(() => ({ ...HOME_DEFAULTS, ...(BOOT.home || {}) }));
  const [stats, setStats] = useState(() => (BOOT.home ? statsFrom(BOOT.home) : STATS_DEFAULTS));
  const [galleryPreview, setGalleryPreview] = useState<GalleryItem[]>([]);

  useEffect(() => {
    store.getAnnouncements().then((data) => {
      setAnnouncements(data.length > 0 ? data : sampleAnnouncements);
    }).catch(() => setAnnouncements(sampleAnnouncements));
    store.getHeroSettings().then((data) => {
      if (data) setHero({ ...HERO_DEFAULTS, ...data });
    });
    store.getPageSettings<HomeSettings>("home").then((data) => {
      if (data) {
        setHome({ ...HOME_DEFAULTS, ...data });
        setStats(statsFrom(data));
      }
      setHomeLoaded(true);
    });
    store.getGallery().then((data) => {
      setGalleryPreview(data.filter(g => g.type === 'photo').slice(0, 3));
    }).catch(() => setGalleryPreview([]));
  }, []);



  // A shared "Voices" link (?voice=N) scrolls to that testimonial and highlights it for a moment.
  useEffect(() => {
    if (!homeLoaded) return;
    const id = getSharedId("voice");
    if (id === null) return;
    const idx = Number(id);
    // Not on the home page (only the newest are): Stories > Voices shows it.
    if (!isOnHomePage(idx, home.testimonials.length)) { navigate({ pathname: "/stories", search: `?tab=voices&voice=${idx}` }, { replace: true }); return; }
    clearSharedId();
    const el = document.getElementById(`voice-${idx}`);
    if (!el) return;
    // Scroll again after announcements/images above it have loaded and pushed it down.
    // Top of the card just below the sticky menu (cards can be taller than the screen).
    const scroll = () => {
      const card = document.getElementById(`voice-${idx}`);
      if (card) window.scrollTo({ top: card.getBoundingClientRect().top + window.scrollY - 90 });
    };
    const timers = [400, 1500, 3000].map((ms) => setTimeout(scroll, ms));
    setHighlightVoice(idx);
    timers.push(setTimeout(() => setHighlightVoice(null), 6000));
    return () => timers.forEach(clearTimeout);
  }, [homeLoaded]);

  // Admin's message at the top (wishes, memorials). Cleared in the admin = nothing here at all.
  const wishText = home.wishBanner ? stripHtml(home.wishBanner).trim() : "";
  const wishImage = wishText ? home.wishImage : ""; // the picture only shows with a message
  useEffect(() => { if (wishText) loadFontsFor(home.wishBanner || ""); }, [wishText, home.wishBanner]);
  const partners = (home.partners || []).filter((p) => p.logo);

  return (
    <Layout>
      {wishText && (
        <section className="container pt-6">
          <div className={`rounded-2xl bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 border border-primary/20 px-5 py-4 sm:px-8 sm:py-5 ${wishImage ? "flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left" : "text-center"}`}>
            {/* Fixed size and cropped, so any photo (tall, wide, big) keeps the banner tidy. */}
            {wishImage && <img src={sized(wishImage, 240)} alt="" className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover shadow-sm border-2 border-white shrink-0" />}
            <div className="testimonial-content flex-1 min-w-0 font-heading text-base sm:text-xl font-bold text-foreground break-words" dangerouslySetInnerHTML={{ __html: home.wishBanner! }} />
          </div>
        </section>
      )}

      {/* Hero */}
      <section className="container py-8">
        <div className="relative rounded-2xl overflow-hidden min-h-[600px] shadow-elevated">
          <div className="absolute inset-0">
            <img src={sized(hero.heroImage, 1600)} fetchPriority="high" decoding="async" alt="ReFAN Community" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/60" />
          </div>
          {/* Tagline - full width horizontal across the top */}
          <div className="relative z-10 w-full text-center pt-6 sm:pt-8 lg:pt-10 px-4">
            <h2 className="font-heading text-xl sm:text-4xl lg:text-7xl font-extrabold text-white tracking-wider uppercase leading-tight" dangerouslySetInnerHTML={{ __html: hero.tagline }} />
          </div>
          {/* Main content - pinned to left */}
          <div className="absolute z-10 top-[7rem] sm:top-36 lg:top-40 left-6 lg:left-10 max-w-xl flex flex-col gap-3">
            <span className="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-black/30 backdrop-blur-md text-primary-on-dark font-bold text-xs uppercase tracking-widest border border-primary/40">
              Refugee-Led Initiative
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight" dangerouslySetInnerHTML={{ __html: hero.title }} />
            <div className="text-base text-gray-200 leading-relaxed max-w-md" dangerouslySetInnerHTML={{ __html: hero.subtitle }} />
            <div className="flex flex-wrap gap-3 mt-1">
              <Button asChild size="lg" className="btn-hover bg-primary hover:bg-primary/90 text-white font-bold shadow-lg px-8">
                <Link to="/donate"><Heart className="h-5 w-5" /> Donate Now</Link>
              </Button>
              <Button asChild size="lg" className="btn-hover bg-secondary hover:bg-secondary/90 text-white font-bold shadow-lg px-8">
                <Link to="/get-involved">Get Involved <ArrowRight className="h-5 w-5" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Impact stats with animation */}
      <section className="container py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <StatCard key={`${i}-${stat.number}`} stat={stat} />
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">Latest <span className="text-primary">Announcements</span></h2>
            <p className="text-muted-foreground">Stay informed about our latest initiatives and community efforts.</p>
          </div>
          <Button asChild variant="ghost" className="text-primary font-bold btn-hover">
            <Link to="/stories">View all <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {announcements.slice(0, 4).map((item) => (
            <div key={item.id} onClick={() => setSelectedAnnouncement(item)} className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col sm:flex-row group hover:shadow-elevated transition-all cursor-pointer">
              {item.image && (
                <div className="w-full sm:w-48 md:w-56 shrink-0 overflow-hidden bg-muted">
                  <img src={sized(item.image, 480)} alt={item.title} className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
                </div>
              )}
              <div className="p-5 flex flex-col flex-1 min-w-0">
                <h3 className="font-heading text-sm font-bold mb-1 group-hover:text-primary transition-colors leading-snug">{item.title}</h3>
                {item.subtitle && <p className="text-xs text-primary font-medium mb-2">{item.subtitle}</p>}
                <p className="text-xs text-muted-foreground leading-relaxed flex-1">{(() => { const t = stripHtml(item.content); return t.length > 150 ? t.slice(0, 150) + '...' : t; })()}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90 text-white font-bold text-xs px-4" onClick={(e) => e.stopPropagation()}>
                    <Link to="/donate"><Heart className="h-3 w-3" /> Donate</Link>
                  </Button>
                  <span className="text-xs text-muted-foreground font-medium">Donations ({item.donationCount})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center gap-4 mt-8">
          <Button asChild size="lg" className="btn-hover bg-primary hover:bg-primary/90 text-white font-bold shadow-lg px-8">
            <Link to="/donate"><Heart className="h-5 w-5" /> Donate Now</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="btn-hover font-bold px-8">
            <Link to="/stories">Read more stories <ArrowRight className="h-5 w-5" /></Link>
          </Button>
        </div>
      </section>

      {/* Programs */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-heading text-3xl font-extrabold tracking-tight">Our <span className="text-primary">Programs</span></h2>
            <p className="text-muted-foreground">Targeted interventions that create lasting impact across communities.</p>
          </div>
          <Button asChild variant="ghost" className="text-primary font-bold btn-hover">
            <Link to="/programs">View all programs <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {home.programs.map((prog, i) => {
            const Icon = [BookOpen, Users, Heart][i % 3];
            const img = prog.image || defaultProgramImages[i % defaultProgramImages.length];
            return (
              <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col group hover:shadow-elevated transition-all">
                <div className="aspect-[3/4] overflow-hidden">
                  <img src={sized(img, 640)} alt={prog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <h3 className="font-heading text-lg font-bold group-hover:text-primary transition-colors">{prog.title}</h3>
                  </div>
                  <div className="text-sm text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: prog.desc }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-12">
        <h2
          className="font-heading text-3xl font-extrabold tracking-tight text-center mb-3"
          dangerouslySetInnerHTML={{ __html: home.testimonialsHeading || 'Voices from <span class="text-primary">Displaced Community</span>' }}
        />
        <div
          className="text-muted-foreground text-center mb-10"
          dangerouslySetInnerHTML={{ __html: home.testimonialsSubtitle || "Real stories from those whose lives have been transformed." }}
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {newestFirst(home.testimonials).slice(0, HOME_VOICES_LIMIT).map(({ voice, index }) => (
            <VoiceCard key={index} voice={voice} index={index} highlight={highlightVoice === index} />
          ))}
        </div>
        {home.testimonials.length > HOME_VOICES_LIMIT && (
          <div className="flex justify-center mt-8">
            <Button asChild size="lg" variant="outline" className="btn-hover font-bold px-8">
              <Link to="/stories?tab=voices">Read more testimonials <ArrowRight className="h-5 w-5" /></Link>
            </Button>
          </div>
        )}
      </section>

      {/* Values - blue section */}
      <section className="container py-12">
        <div className="bg-secondary rounded-3xl p-10 lg:p-20 text-white">
          <h2 className="font-heading text-3xl font-extrabold mb-12 text-center">Why <span className="text-primary-on-dark">ReFA</span><span className="text-white">N</span>?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {home.values.map((v, i) => {
              const Icon = [Target, Globe, Shield][i % 3];
              return (
                <div key={i} className="flex flex-col gap-4 bg-white/5 p-8 rounded-2xl border border-white/10 backdrop-blur-sm text-center hover:bg-white/10 transition-colors">
                  <div className="mx-auto w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-heading font-bold text-lg">{v.title}</h3>
                  <RichText html={v.desc} className="text-sm text-white/70" />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      {galleryPreview.length > 0 && (
        <section className="container py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="font-heading text-3xl font-extrabold tracking-tight">
                <span className="text-secondary">Life</span> in Displaced Community
              </h2>
              <p className="text-muted-foreground">Capturing moments of growth, joy, and community action.</p>
            </div>
            <Button asChild variant="outline" className="font-bold border-border btn-hover">
              <Link to="/gallery">View Full Gallery <Grid3X3 className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {galleryPreview.map((img) => (
              <div
                key={img.id}
                className="aspect-[4/3] rounded-2xl overflow-hidden hover:scale-[1.02] transition-transform shadow-soft"
              >
                <img src={sized(img.url, 800)} alt={img.title} className="w-full h-full object-cover" loading="lazy" decoding="async" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Partners (logos + links, managed in the admin) */}
      {partners.length > 0 && (
        <section className="container py-12">
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-center mb-3">Our <span className="text-primary">Partners</span></h2>
          <p className="text-muted-foreground text-center mb-10">Organisations walking with us.</p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {partners.map((p, i) => {
              const logo = (
                <div className="w-36 h-24 sm:w-44 sm:h-28 rounded-xl bg-white border border-border p-3 flex items-center justify-center hover:shadow-card hover:border-primary/40 transition-all">
                  <img src={sized(p.logo, 400)} alt={p.name || "Partner logo"} className="max-w-full max-h-full object-contain" loading="lazy" decoding="async" />
                </div>
              );
              const link = /^https?:\/\//i.test(p.link) ? p.link : p.link ? `https://${p.link}` : "";
              return link ? (
                <a key={i} href={link} target="_blank" rel="noopener noreferrer" title={p.name}>{logo}</a>
              ) : (
                <div key={i} title={p.name}>{logo}</div>
              );
            })}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container py-12 pb-20">
        <div className="relative rounded-[2rem] overflow-hidden p-12 lg:p-20 text-center text-white shadow-elevated">
          <div className="absolute inset-0">
            <img src={sized(home.ctaImage, 1600)} alt="ReFAN Teaching" className="w-full h-full object-cover" loading="lazy" decoding="async" />
            <div className="absolute inset-0 bg-black/50" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-6">
            <h2 className="font-heading text-3xl lg:text-5xl font-extrabold" dangerouslySetInnerHTML={{ __html: home.ctaHeading }} />
            <div className="text-white/90 text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: home.ctaBody }} />
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              <Button asChild size="lg" className="btn-hover bg-primary text-white hover:bg-primary/90 font-extrabold text-lg px-10 py-6 rounded-2xl shadow-xl">
                <Link to="/donate">Partner With Us</Link>
              </Button>
              <Button asChild size="lg" className="btn-hover bg-secondary text-white hover:bg-secondary/90 font-extrabold text-lg px-10 py-6 rounded-2xl shadow-xl">
                <Link to="/get-involved">Become a Volunteer</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      {/* Announcement modal */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4" onClick={() => setSelectedAnnouncement(null)}>
          <div
            className="bg-card rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-2 rounded-t-2xl bg-gradient-to-r from-primary to-secondary" />
            {selectedAnnouncement.image && (
              <div className="w-full h-64 md:h-80 overflow-hidden">
                <img src={sized(selectedAnnouncement.image, 1200)} alt={selectedAnnouncement.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="sticky top-0 bg-card border-b border-border px-8 py-6 flex items-start justify-between">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold mb-2">Announcement</span>
                <h2 className="font-heading text-2xl lg:text-3xl font-bold">{selectedAnnouncement.title}</h2>
              </div>
              <button onClick={() => setSelectedAnnouncement(null)} className="p-2 rounded-lg hover:bg-muted transition-colors shrink-0">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-8 py-6">
              <div className="h-1 w-16 rounded-full bg-gradient-to-r from-primary to-secondary mb-6" />
              <div className="text-foreground/80 text-lg leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: selectedAnnouncement.content }} />
            </div>
            <div className="px-8 pb-6 flex items-center justify-between border-t border-border pt-4">
              <div className="flex items-center gap-3">
                <Button onClick={() => setSelectedAnnouncement(null)} variant="outline" className="btn-hover">Close</Button>
                <Button asChild className="bg-primary hover:bg-primary/90 text-white font-bold">
                  <Link to="/donate"><Heart className="h-4 w-4" /> Donate</Link>
                </Button>
              </div>
              <ShareButtons title={selectedAnnouncement.title} url={buildShareUrl("announcement", selectedAnnouncement.id, `${selectedAnnouncement.title}|${selectedAnnouncement.image || ""}`)} />
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Index;
