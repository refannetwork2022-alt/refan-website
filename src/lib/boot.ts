// Home page settings sent along with the page itself (api/share.ts adds window.__REFAN_BOOT__ to "/"), so the first
// screen shows the right hero, top message and texts at once instead of jumping when the database answers.
// Pages still load fresh data afterwards; this only removes the wait on the first view.
import type { HeroSettings, HomeSettings, SiteSettings } from "@/lib/store";

type Boot = { hero?: Partial<HeroSettings>; home?: Partial<HomeSettings>; site?: SiteSettings };

export const BOOT: Boot = (typeof window !== "undefined" && (window as unknown as { __REFAN_BOOT__?: Boot }).__REFAN_BOOT__) || {};
