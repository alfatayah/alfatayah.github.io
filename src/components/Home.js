import React, { useRef } from "react"

import Layout from "./layout"
import SEO from "./seo"
import Header from "./Header"
import Services from "./Services"
import Work from "./Work"
import About from "./about"
import Skills from "./skills"
import Footer from "./Footer"
import PuzzleDivider from "./atoms/PuzzleDivider"
import { Lang } from "./lang"

// The home page in either language: / is English, /id/ Indonesian.
const Home = ({ lang = "en" }) => {
  const work = useRef(null)
  const openProject = id => work.current.open(id)
  return (
    <Lang.Provider value={lang}>
      <Layout>
        <SEO lang={lang} home />
        <Header onOpenProject={openProject} />
        <About />
        <Services onOpenProject={openProject} />
        <PuzzleDivider />
        <Work ref={work} />
        <Skills />
        <Footer />
      </Layout>
    </Lang.Provider>
  )
}

export default Home
