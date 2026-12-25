import React, { useContext, useState } from "react"
import scrollTo from "gatsby-plugin-smoothscroll"
import { Lang, useT } from "./lang"

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const t = useT()
  const english = useContext(Lang) === "en"

  return (
    <nav className="navbar-container">
      <div className="navbar-wrapper">
        <div
          role="button"
          tabIndex={0}
          onClick={() => scrollTo("#home")}
          onKeyDown={() => scrollTo("#home")}
          className="nav-logo"
        >
          Fadhil<span className="dot">.</span>
        </div>

        <div className={`links-wrapper${menuOpen ? " open" : ""}`}>
          <button
            onClick={() => {
              scrollTo("#work")
              setMenuOpen(false)
            }}
          >
            {t("Work")}
          </button>
          <button
            onClick={() => {
              scrollTo("#services")
              setMenuOpen(false)
            }}
          >
            {t("Services")}
          </button>
          <button
            onClick={() => {
              scrollTo("#about")
              setMenuOpen(false)
            }}
          >
            {t("About")}
          </button>
          <a href="/daily-log/" onClick={() => setMenuOpen(false)}>
            {t("Daily Log")}
          </a>
          <a
            href={english ? "/id/" : "/"}
            hrefLang={english ? "id" : "en"}
            lang={english ? "id" : "en"}
          >
            {english ? "Indonesia" : "English"}
          </a>
          <button
            onClick={() => {
              scrollTo("#contact")
              setMenuOpen(false)
            }}
            className="nav-cta"
          >
            {t("Contact")}
          </button>
        </div>

        <button
          className={`hamburger${menuOpen ? " is-active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={t("Toggle menu")}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  )
}

export default Navbar
