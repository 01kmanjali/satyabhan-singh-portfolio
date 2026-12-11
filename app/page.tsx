import SmoothScroll from "@/components/layout/SmoothScroll";
import Nav from "@/components/layout/Nav";
import Cursor from "@/components/layout/Cursor";
import Preloader from "@/components/layout/Preloader";
import Footer from "@/components/layout/Footer";
import CinematicPortraitHero from "@/components/hero/cinematic/CinematicPortraitHero";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Journey from "@/components/sections/Journey";
import Expertise from "@/components/sections/Expertise";
import Industry from "@/components/sections/Industry";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <Cursor />
      <Nav />
      <main id="main">
        <CinematicPortraitHero />
        <About />
        <Experience />
        <Journey />
        <Expertise />
        <Industry />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
