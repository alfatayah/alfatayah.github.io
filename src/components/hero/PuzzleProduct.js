import React, { useEffect, useRef, useState } from "react"
import data from "../../yourdata"
import { LEVELS, isHome, pieces } from "./puzzleGeometry.mjs"
import { formatTime } from "./puzzleGame.mjs"
import usePointerTilt from "./usePointerTilt"
import usePuzzleGame from "./usePuzzleGame"

// Twelve jigsaw pieces that fly in and assemble into a monochrome app
// window. The artwork is drawn once (in <defs>) and each piece shows its
// own clipped copy, so the pieces can move independently. Entrance and
// idle float are CSS keyframes (see hero-product.scss): they start at
// first paint, need no hydration, and honour prefers-reduced-motion.
//
// "Play puzzle" swaps the artwork for a project screenshot (the same file the
// Work card uses) and shuffles it; the rules live in puzzleGame.mjs.
//
// Project ids in playing order, easiest to tell apart first. Nusa POS and
// Camventory are left out: too many of their pieces are plain white twins.
const PUZZLES = [5, 2, 1, 6, 7, 3].map(id =>
  data.projects.find(p => p.id === id)
)

const PIECES = { 12: pieces(LEVELS[12]), 24: pieces(LEVELS[24]) }

const BAR_HEIGHTS = [36, 58, 46, 78, 64, 92, 54]

const Artwork = () => (
  <g id="hero-product-art">
    <clipPath id="hero-window-clip">
      <rect x="0.5" y="0.5" width="479" height="329" rx="14" />
    </clipPath>
    <rect
      x="0.5"
      y="0.5"
      width="479"
      height="329"
      rx="14"
      fill="#ffffff"
      stroke="#e5e5e5"
    />
    <g clipPath="url(#hero-window-clip)">
      <rect x="0.5" y="28" width="96" height="301" fill="#fafafa" />
    </g>
    <line x1="0" y1="28" x2="480" y2="28" stroke="#e5e5e5" />
    <line x1="96" y1="28" x2="96" y2="330" stroke="#e5e5e5" />
    {[18, 32, 46].map(cx => (
      <circle key={cx} cx={cx} cy="14" r="4" fill="#d9d9d9" />
    ))}
    {[0, 1, 2, 3, 4].map(i => (
      <rect
        key={i}
        x="14"
        y={48 + i * 26}
        width="68"
        height="8"
        rx="4"
        fill={i === 1 ? "#111111" : "#e5e5e5"}
      />
    ))}
    <rect x="120" y="52" width="150" height="12" rx="6" fill="#111111" />
    <rect x="120" y="72" width="220" height="8" rx="4" fill="#e5e5e5" />
    <rect x="380" y="48" width="82" height="28" rx="6" fill="#111111" />
    <rect x="398" y="59" width="46" height="6" rx="3" fill="#ffffff" />
    {[0, 1, 2].map(i => {
      const x = 120 + i * 118
      return (
        <g key={i}>
          <rect
            x={x}
            y="96"
            width="106"
            height="58"
            rx="8"
            fill="#ffffff"
            stroke="#e5e5e5"
          />
          <rect
            x={x + 12}
            y="108"
            width="40"
            height="6"
            rx="3"
            fill="#e5e5e5"
          />
          <rect
            x={x + 12}
            y="126"
            width="58"
            height="12"
            rx="6"
            fill="#111111"
          />
        </g>
      )
    })}
    <rect
      x="120"
      y="170"
      width="342"
      height="120"
      rx="8"
      fill="#ffffff"
      stroke="#e5e5e5"
    />
    {BAR_HEIGHTS.map((h, i) => (
      <rect
        key={i}
        x={140 + i * 46}
        y={272 - h}
        width="26"
        height={h}
        rx="3"
        fill={i === 5 ? "#111111" : "#d9d9d9"}
      />
    ))}
  </g>
)

// Black on a white rim, so it reads on dark and light screenshots alike.
const Outline = ({ d }) => (
  <g className="hero-outline">
    <path d={d} stroke="#ffffff" strokeWidth="7" />
    <path d={d} stroke="#111111" strokeWidth="3" />
  </g>
)

const VIEW_W = 480
const VIEW_H = 330

const Screenshot = ({ src }) => (
  <g id="hero-product-art">
    <clipPath id="hero-window-clip">
      <rect width={VIEW_W} height={VIEW_H} rx="14" />
    </clipPath>
    <g clipPath="url(#hero-window-clip)">
      <rect width={VIEW_W} height={VIEW_H} fill="#ffffff" />
      <image
        href={src}
        width={VIEW_W}
        height={VIEW_H}
        preserveAspectRatio="xMidYMid slice"
      />
    </g>
  </g>
)

// Spoken with each piece, so the board can be solved without seeing it.
const directions = ({ x, y }) =>
  [x > 0 ? "left" : x < 0 ? "right" : "", y > 0 ? "up" : y < 0 ? "down" : ""]
    .filter(Boolean)
    .join(" and ")

const resultText = (title, { time, moves, record }) =>
  time === null
    ? title
    : [
        title,
        formatTime(time),
        `${moves} moves`,
        record &&
          (record.isNew ? "New best" : `Best ${formatTime(record.best)}`),
      ]
        .filter(Boolean)
        .join(" · ")

const viewProject = id => {
  const card = document.getElementById(`project-${id}`)
  card.scrollIntoView({ block: "center" })
  card.querySelector("[role=button]")?.focus({ preventScroll: true })
}

const PuzzleProduct = () => {
  const tiltRef = useRef(null)
  const svgRef = useRef(null)
  const mainButtonRef = useRef(null)
  const refocus = useRef(false)
  const [round, setRound] = useState(-1)
  const [hint, setHint] = useState(false)
  const [focused, setFocused] = useState(null)
  const game = usePuzzleGame(svgRef, VIEW_W)
  const { mode, level, offsets, placed, loose, active } = game
  const playing = mode === "playing"
  const solved = mode === "solved"
  usePointerTilt(tiltRef, { disabled: playing })

  const all = PIECES[level]
  const project = PUZZLES[round % PUZZLES.length]

  const play = (nextLevel, nextRound) => {
    setRound(nextRound)
    setHint(false)
    setFocused(null)
    refocus.current = false
    game.play(nextLevel)
  }

  // A piece that locks by keyboard stops being focusable: hand the focus to
  // the next loose piece, or to the main button once the puzzle is done.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const next = svgRef.current.querySelector(".hero-piece[tabindex]")
    ;(next || mainButtonRef.current).focus()
  }, [placed.length])

  const onKeyDown = index => {
    const handle = game.onKeyDown(index)
    return e => {
      refocus.current = e.key.startsWith("Arrow")
      handle(e)
    }
  }

  const productClass = [
    "hero-product",
    playing && "is-playing",
    solved && "is-solved",
    solved && game.time !== null && "is-won",
  ]
    .filter(Boolean)
    .join(" ")

  const status = playing
    ? `${placed.length} of ${all.length} placed`
    : solved
    ? resultText(project.title, game)
    : ""

  // Drawn above every piece: the slot a dragged piece is about to lock into,
  // and a copy of the focused piece, which may be buried under others.
  const target = active !== null && isHome(offsets[active]) ? active : null
  const lifted = playing && loose.includes(focused) ? focused : null

  return (
    <div className="hero-product-wrap">
      <div className={productClass} ref={tiltRef}>
        <div className="hero-product-float" aria-hidden={!playing}>
          <svg
            ref={svgRef}
            className="hero-product-svg"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            focusable="false"
            {...(playing && {
              role: "application",
              "aria-label":
                "Jigsaw puzzle. Tab to a piece and move it with the arrow keys. Hold Shift for bigger steps.",
            })}
          >
            <defs>
              {project ? <Screenshot src={project.imageSrc} /> : <Artwork />}
              {all.map(p => (
                <clipPath key={p.index} id={`hero-piece-${p.index}`}>
                  <path d={p.d} />
                </clipPath>
              ))}
            </defs>
            {playing && (
              <g className="hero-slots">
                {all.map(p => (
                  <path key={p.index} d={p.d} />
                ))}
              </g>
            )}
            {[...placed, ...loose].map(index => {
              const p = all[index]
              const movable = playing && loose.includes(index)
              const cls = [
                "hero-piece",
                playing && !movable && "is-locked",
                active === index && "is-dragging",
              ]
                .filter(Boolean)
                .join(" ")
              return (
                <g
                  key={`${level}-${index}`}
                  className={cls}
                  {...(movable && {
                    tabIndex: 0,
                    role: "button",
                    "aria-label": `Piece ${index + 1} of ${
                      all.length
                    }, belongs further ${directions(offsets[index])}`,
                    onPointerDown: game.onPointerDown(index),
                    onKeyDown: onKeyDown(index),
                    onFocus: e =>
                      e.currentTarget.matches(":focus-visible") &&
                      setFocused(index),
                    onBlur: () => setFocused(null),
                  })}
                  style={{
                    "--dx": `${p.dx}px`,
                    "--dy": `${p.dy}px`,
                    "--rot": `${p.rot}deg`,
                    "--ox": `${p.ox}px`,
                    "--oy": `${p.oy}px`,
                    "--delay": `${p.delay}s`,
                    "--x": `${offsets[index].x}px`,
                    "--y": `${offsets[index].y}px`,
                  }}
                >
                  <g clipPath={`url(#hero-piece-${index})`}>
                    <use href="#hero-product-art" />
                  </g>
                  <path className="hero-piece-seam" d={p.d} />
                </g>
              )
            })}
            {target !== null && <Outline d={all[target].d} />}
            {lifted !== null && (
              <g
                className="hero-piece-focus"
                transform={`translate(${offsets[lifted].x} ${offsets[lifted].y})`}
              >
                <g clipPath={`url(#hero-piece-${lifted})`}>
                  <use href="#hero-product-art" />
                </g>
                <Outline d={all[lifted].d} />
              </g>
            )}
            {playing && hint && (
              <use className="hero-hint" href="#hero-product-art" />
            )}
          </svg>
        </div>
      </div>
      <div className="hero-product-controls">
        <span className="hero-product-status" aria-live="polite">
          {status}
        </span>
        {playing && (
          <>
            <button
              type="button"
              className="hero-product-btn"
              aria-pressed={hint}
              onClick={() => setHint(!hint)}
            >
              Hint
            </button>
            <span
              className="hero-product-levels"
              role="group"
              aria-label="Number of pieces"
            >
              {[12, 24].map(n => (
                <button
                  key={n}
                  type="button"
                  className="hero-product-btn"
                  aria-pressed={level === n}
                  onClick={() => play(n, round)}
                >
                  {n}
                </button>
              ))}
            </span>
          </>
        )}
        {solved && (
          <button
            type="button"
            className="hero-product-btn"
            onClick={() => viewProject(project.id)}
          >
            View project
          </button>
        )}
        <button
          ref={mainButtonRef}
          key="main"
          type="button"
          className="hero-product-btn"
          onClick={playing ? game.solve : () => play(level, round + 1)}
        >
          {playing ? "Solve for me" : solved ? "Next puzzle" : "Play puzzle"}
        </button>
      </div>
    </div>
  )
}

export default PuzzleProduct
