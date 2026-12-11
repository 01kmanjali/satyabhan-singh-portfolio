import SmoothScroll from "@/components/layout/SmoothScroll";
import Nav from "@/components/layout/Nav";
import Cursor from "@/components/layout/Cursor";
import Preloader from "@/components/layout/Preloader";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/hero/Hero";
import About from "@/components/sections/About";
import Products from "@/components/sections/Products";
import Projects from "@/components/sections/Projects";
import Quality from "@/components/sections/Quality";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Products />
        <Projects />
        <Quality />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
