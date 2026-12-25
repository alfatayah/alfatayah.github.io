import React, {
  forwardRef,
  useState,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"
import { motion, AnimatePresence, MotionConfig } from "framer-motion"
import scrollTo from "gatsby-plugin-smoothscroll"
import Card, { MORPH } from "./atoms/Card"
import data from "../yourdata"

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const cardItemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
}

const BACKDROP_CLEAR = {
  backgroundColor: "rgba(10, 10, 12, 0)",
  backdropFilter: "blur(0px)",
}
const BACKDROP_DIM = {
  backgroundColor: "rgba(10, 10, 12, 0.75)",
  backdropFilter: "blur(12px)",
}

// For what exists only in the modal: it would look squashed while the panel
// is still scaling, so it fades in once the panel lands and leaves first.
const MODAL_ONLY = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { delay: 0.2, duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
}

// ref.open(id) lets the project table in the hero open the same modal.
const Work = forwardRef((_, ref) => {
  const [selectedProject, setSelectedProject] = useState(null)

  const dialog = useRef(null)
  const opener = useRef(null)

  const open = project => {
    opener.current = document.activeElement
    setSelectedProject(project)
  }
  useImperativeHandle(ref, () => ({
    open: id => open(data.projects.find(p => p.id === id)),
  }))

  // While the modal is open: lock the page, keep Tab inside, close on Escape,
  // and hand focus back to the card afterwards.
  useEffect(() => {
    if (!selectedProject) return
    const handleKeyDown = e => {
      if (e.key === "Escape") setSelectedProject(null)
      if (e.key !== "Tab") return
      const items = [...dialog.current.querySelectorAll("button, a[href]")]
      const [first, last] = [items[0], items[items.length - 1]]
      const leaving = document.activeElement === (e.shiftKey ? first : last)
      if (leaving || !dialog.current.contains(document.activeElement)) {
        e.preventDefault()
        const next = e.shiftKey ? last : first
        next.focus()
      }
    }
    // <html>, not <body>: html sets overflow-x, so body's overflow never
    // reaches the viewport. The stable gutter keeps the card grid from moving.
    const root = document.documentElement
    root.style.overflow = "hidden"
    root.style.scrollbarGutter = "stable"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      root.style.overflow = ""
      root.style.scrollbarGutter = ""
      window.removeEventListener("keydown", handleKeyDown)
      opener.current?.focus({ preventScroll: true })
    }
  }, [selectedProject])

  return (
    <MotionConfig reducedMotion="user">
      <section className="section work-section" id="work">
        <div className="container">
          <motion.div
            className="work-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <span className="work-label">Selected Projects</span>
            <h2 className="section-heading work-title">Work</h2>
            <p className="work-subtext">
              A curated showcase of recent digital products, web platforms, and
              mobile applications.
            </p>
          </motion.div>

          <motion.div
            className="projects-grid"
            variants={gridVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            {data.projects.map((project, index) => (
              <motion.div key={project.id} variants={cardItemVariants}>
                <Card
                  id={project.id}
                  heading={project.title}
                  paragraph={project.para}
                  imgUrl={project.imageSrc}
                  imgWidth={project.imageWidth}
                  imgHeight={project.imageHeight}
                  lazy={index >= 3}
                  tags={project.tags}
                  projectLink={project.url}
                  onSelect={() => open(project)}
                />
              </motion.div>
            ))}
          </motion.div>

          <div className="work-cta">
            <p>Have a project or a role in mind?</p>
            <button type="button" onClick={() => scrollTo("#contact")}>
              Get in Touch
            </button>
          </div>
        </div>

        <AnimatePresence>
          {selectedProject && (
            <motion.div
              className="project-modal-backdrop"
              layoutRoot
              // Fades its own background, not opacity: the card morphing into
              // the panel inside has to stay visible throughout.
              initial={BACKDROP_CLEAR}
              animate={BACKDROP_DIM}
              exit={BACKDROP_CLEAR}
              transition={{ duration: 0.3 }}
              onClick={() => setSelectedProject(null)}
            >
              <motion.div
                className="project-modal-content"
                ref={dialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-modal-title"
                layoutId={`project-${selectedProject.id}`}
                style={{ borderRadius: 24 }}
                transition={{ layout: MORPH }}
                onClick={e => e.stopPropagation()}
              >
                <motion.button
                  {...MODAL_ONLY}
                  className="project-modal-close"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close modal"
                  autoFocus
                >
                  ✕
                </motion.button>

                <div className="project-modal-image-wrap">
                  <motion.img
                    src={selectedProject.imageSrc}
                    alt={selectedProject.title}
                    className="project-modal-image"
                    layoutId={`project-image-${selectedProject.id}`}
                    style={{ borderRadius: 8 }}
                    transition={{ layout: MORPH }}
                  />
                </div>

                <div className="project-modal-details">
                  <motion.span className="work-label" {...MODAL_ONLY}>
                    Project Preview
                  </motion.span>
                  <motion.h3
                    className="project-modal-title"
                    id="project-modal-title"
                    layoutId={`project-title-${selectedProject.id}`}
                    transition={{ layout: MORPH }}
                  >
                    {selectedProject.title}
                  </motion.h3>
                  <motion.p className="project-modal-desc" {...MODAL_ONLY}>
                    {selectedProject.para}
                  </motion.p>
                  {selectedProject.tags && selectedProject.tags.length > 0 && (
                    <motion.ul className="project-modal-tags" {...MODAL_ONLY}>
                      {selectedProject.tags.map(tag => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </motion.ul>
                  )}
                  {selectedProject.url && selectedProject.url !== "" && (
                    <motion.a
                      {...MODAL_ONLY}
                      href={selectedProject.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-modal-btn"
                    >
                      Visit Website <span className="arrow">↗</span>
                    </motion.a>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  )
})

export default Work
