import React from "react"
import scrollTo from "gatsby-plugin-smoothscroll"
import data from "../yourdata"
import { useT } from "./lang"

const Services = ({ onOpenProject }) => {
  const t = useT()
  return (
    <section className="section" id="services">
      <div className="container">
        <h2 className="section-heading">{t("What I can build for you")}</h2>
        <div className="services-grid">
          {data.services.map(service => (
            <div className="service" key={service.title}>
              <h3>{t(service.title)}</h3>
              <p>{t(service.text)}</p>
              <p className="service-proof">
                {service.projects && (
                  <>
                    {t("Example:")}{" "}
                    {service.projects.map(id => (
                      <button
                        type="button"
                        key={id}
                        onClick={() => onOpenProject(id)}
                      >
                        {data.projects.find(p => p.id === id).title}
                      </button>
                    ))}
                  </>
                )}
                {service.demo && (
                  <button type="button" onClick={() => scrollTo("#skill")}>
                    {t("Try the demo")}
                  </button>
                )}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services
