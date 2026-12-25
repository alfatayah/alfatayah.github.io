import React, { useRef } from "react"

import Layout from "../components/layout"
import SEO from "../components/seo"
// Components
import Header from "../components/Header"
import Work from "../components/Work"
import About from "../components/about"
import Skills from "../components/skills"
import Footer from "../components/Footer"
import PuzzleDivider from "../components/atoms/PuzzleDivider"

const IndexPage = () => {
  const work = useRef(null)
  return (
    <Layout>
      <SEO />
      <Header onOpenProject={id => work.current.open(id)}></Header>
      <About></About>
      <PuzzleDivider />
      <Work ref={work}></Work>
      <Skills></Skills>
      <Footer></Footer>
    </Layout>
  )
}

export default IndexPage
