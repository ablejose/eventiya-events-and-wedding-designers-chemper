import Hero from "@/sections/eventiya/Hero";
import Stats from "@/sections/eventiya/Stats";
import Moment from "@/sections/eventiya/Moment";
import Styles from "@/sections/eventiya/Styles";
import Collage from "@/sections/eventiya/Collage";
import Create from "@/sections/eventiya/Create";
import Reviews from "@/sections/eventiya/Reviews";
import Faq from "@/sections/eventiya/Faq";
import Menu from "@/sections/Menu";
import Footer from "@/sections/Footer";
import { getMedia } from "@/lib/media-server";

/**
 * Eventiya — editorial luxury-wedding layout:
 *   video hero -> at a glance -> statement + stage reel -> wedding styles (stacked cards)
 *   -> collage of their best work -> what we create -> reviews -> FAQ
 *   -> menu quote builder (the close, right before the footer) -> visit / map footer.
 * The template's own sections (sections/*.tsx) stay untouched for other sites.
 *
 * Photos and videos come from getMedia(): the admin panel's saved choices, or the
 * bundled defaults. The page is still served static; saving in /admin rebuilds it.
 */
export default async function HomePage() {
  const media = await getMedia();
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
      <Footer />
    </main>
  );
}
