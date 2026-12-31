import Hero from "@/sections/editorial/Hero";
import Stats from "@/sections/editorial/Stats";
import Moment from "@/sections/editorial/Moment";
import Styles from "@/sections/editorial/Styles";
import Collage from "@/sections/editorial/Collage";
import Create from "@/sections/editorial/Create";
import Reviews from "@/sections/editorial/Reviews";
import Faq from "@/sections/editorial/Faq";
import Menu from "@/sections/Menu";
import Closing from "@/sections/editorial/Closing";
import Footer from "@/sections/Footer";
import { readMedia } from "@/lib/media-server";

/**
 * Editorial layout:
 *   hero -> at a glance -> statement + photo -> celebrations (stacked cards) -> ideas collage
 *   -> what we do -> reviews -> FAQ -> menu quote builder -> closing clip -> visit / map footer.
 *
 * Photos come from readMedia(): the admin panel's saved choices, or the bundled defaults.
 */
// Built once and served as a file; a save in /admin rebuilds it (app/api/admin/media/route.ts).
export const dynamic = "force-static";

export default async function HomePage() {
  const media = await readMedia();
  return (
    <main>
      <Hero video={media.hero} />
      <Stats />
      <Moment video={media.moment} />
      <Styles images={media.styles} />
      <Collage items={media.collage} />
      <Create images={media.create} />
      <Reviews />
      <Faq />
      <Menu />
      <Closing />
      <Footer />
    </main>
  );
}
