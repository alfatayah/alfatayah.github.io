import React, { useState } from "react"
import { motion } from "framer-motion"
import { useT } from "../lang"

// Shared by the card and the modal it morphs into (matching layoutIds), so
// opening and closing move alike. Radii of morphing elements are inline
// because Framer only corrects scale distortion on inline border radii.
export const MORPH = { type: "spring", stiffness: 320, damping: 34 }

const Card = ({
  id,
  heading,
  paragraph,
  imgUrl,
  imgWidth,
  imgHeight,
  lazy = false,
  tags = [],
  projectLink,
  onSelect,
}) => {
  const t = useT()
  // On its way back from the modal the card crosses its neighbours.
  const [morphing, setMorphing] = useState(false)

  const cardContent = (
    <motion.div
      className="project-card"
      layoutId={`project-${id}`}
      whileHover={{ y: -6 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 20,
        layout: MORPH,
      }}
      onClick={onSelect}
      style={{
        cursor: onSelect ? "pointer" : "default",
        borderRadius: 16,
        position: "relative",
        zIndex: morphing ? 1 : 0,
      }}
      onLayoutAnimationStart={() => setMorphing(true)}
      onLayoutAnimationComplete={() => setMorphing(false)}
    >
      <div className="card-image-container">
        <motion.img
          className="card-image"
          layoutId={`project-image-${id}`}
          style={{ borderRadius: 8 }}
          src={imgUrl}
          alt={heading}
          width={imgWidth}
          height={imgHeight}
          loading={lazy ? "lazy" : "eager"}
          decoding="async"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.4, ease: "easeOut", layout: MORPH }}
        />
      </div>
      <div className="card-content">
        <motion.h3
          className="card-title"
          layoutId={`project-title-${id}`}
          transition={{ layout: MORPH }}
        >
          {heading}
        </motion.h3>
        <p className="card-description">{paragraph}</p>
        {tags.length > 0 && (
          <ul className="card-tags">
            {tags.map(tag => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        <div className="card-footer">
          <span className="card-link">
            {t("Explore Project")} <span className="arrow">↗</span>
          </span>
        </div>
      </div>
    </motion.div>
  )

  if (projectLink && projectLink !== "") {
    return (
      <a
        href={projectLink}
        target="_blank"
        rel="noopener noreferrer"
        className="card-wrapper-link"
        onClick={e => {
          if (onSelect) {
            e.preventDefault()
            onSelect()
          }
        }}
      >
        {cardContent}
      </a>
    )
  }

  return (
    <div
      className="card-wrapper-link"
      onClick={onSelect}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={e => {
        if (onSelect && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      {cardContent}
    </div>
  )
}

export default Card
