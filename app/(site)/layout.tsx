import Header from "@/components/Header";
import WhatsAppFab from "@/components/WhatsAppFab";
import Loader from "@/components/Loader";
import MotionProvider from "@/components/MotionProvider";
import Warmup from "@/components/Warmup";

// Runs before first paint: the intro plays once per tab session, not on every page view.
// The timer is a safety net: if CSS animations are paused (some battery savers, background
// tabs) the intro is still removed after 2.6s instead of covering the page.
const INTRO_ONCE = `(function(){var d=document.documentElement;try{var s=sessionStorage;if(s.getItem("wink-intro"))d.classList.add("no-intro");else s.setItem("wink-intro","1")}catch(e){}setTimeout(function(){d.classList.add("no-intro")},2600)})()`;

/** The public site's chrome. A route group, so the URL is still "/". */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_ONCE }} />
      <noscript>
        <style>{`.reveal{opacity:1!important;transform:none!important}.orbit-card{opacity:1!important;transform:rotate(var(--a)) translateY(calc(-1*var(--r))) rotate(calc(-1*var(--a)))!important}.orbit-detail{visibility:visible!important;opacity:1!important;transform:none!important;grid-area:auto!important;margin-top:2rem}`}</style>
      </noscript>
      <Loader />
      <Warmup />
      <MotionProvider>
        <Header />
        {children}
        <WhatsAppFab />
      </MotionProvider>
    </>
  );
}
