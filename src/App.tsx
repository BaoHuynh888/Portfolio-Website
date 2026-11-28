import { MotionConfig } from "framer-motion"
import Header from "./components/header"
import Hero from "./components/hero"
import Portfolio from "./components/portfolio"
import Experience from "./components/experience"
import About from "./components/about"
import Contact from "./components/contact"
import Footer from "./components/footer"

export default function App() {
  return (
    // "user": honours the OS reduce-motion setting for every framer-motion animation on the site.
    <MotionConfig reducedMotion="user">
      <div className="grain" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <Portfolio />
        <Experience />
        <About />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
