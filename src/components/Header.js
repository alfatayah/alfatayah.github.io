import React, { Component } from "react"
import { motion } from "framer-motion"
import data from "../yourdata"
import scrollTo from "gatsby-plugin-smoothscroll"
import ProjectTable from "./hero/ProjectTable"
import { useT } from "./lang"

// React removes the whole page when a component throws. If the table fails on
// some browser, only the table goes: the copy and the rest of the site stay.
class TableBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section className="hero-section" id="home">
        <div className="table-stage" style={{ height: 420, minHeight: 0 }}>
          <div className="hero-copy">{this.props.copy}</div>
        </div>
      </section>
    )
  }
}

// The hero copy enters with a CSS keyframe stagger (see header.scss) rather
// than a JS-driven animation: with Framer's initial={{ opacity: 0 }} the
// heading stayed invisible until React hydrated, which made it the page's
// LCP element at ~3.5 s. CSS starts at first paint and honours
// prefers-reduced-motion.
const Copy = () => {
  const t = useT()
  return (
    <>
      <h1 className="hero-enter">{t(data.headerTitle)}</h1>
      <p className="hero-paragraph hero-enter">{t(data.headerParagraph)}</p>
      <div className="hero-cta-group hero-enter">
        <motion.button
          className="btn-primary"
          onClick={() => scrollTo("#work")}
          data-track="view_work"
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {t("View Work")}
        </motion.button>
        <motion.button
          className="btn-secondary"
          onClick={() => scrollTo("#contact")}
          data-track="contact_click"
          data-track-label="hero"
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {t("Get in Touch")}
        </motion.button>
      </div>
    </>
  )
}

const Header = ({ onOpenProject }) => (
  <TableBoundary copy={<Copy />}>
    <ProjectTable onOpenProject={onOpenProject}>
      <Copy />
    </ProjectTable>
  </TableBoundary>
)

export default Header
