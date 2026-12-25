import React, { useEffect, useReducer, useRef, useState } from "react"
import {
  END,
  LAYOUT,
  NAMES,
  NOTE,
  OFF,
  ON,
  ROW,
  bubbles,
  clamp,
  ease,
  move,
  newSim,
  nodeAt,
  notice,
  optionAt,
  pick,
  pointOn,
  roleAt,
  seg,
  sent,
  spring,
  step,
  steps,
  swap,
  toggle,
  wire,
  wirePath,
} from "./workflowScene.mjs"
import { HERO_ROLES, ROLE_LEAD, rolesSentence } from "./heroRoles.mjs"
import { useT } from "../lang"

const ICONS = {
  chat: "M-8-7H8V4H-1L-5 8V4H-8Z",
  form: "M-7-8H7V8H-7ZM-4-3H4M-4 1H4M-4 5H1",
  clock: "M-8.5 0A8.5 8.5 0 1 0 8.5 0A8.5 8.5 0 1 0-8.5 0M0-5V0L3.5 2.5",
  ai: "M0-9L2.4-2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4-2.4Z",
  search: "M4-2A6 6 0 1 0-8-2A6 6 0 1 0 4-2M2.5 2.5L8 8",
  bot: "M-8-4H8V8H-8ZM0-4V-9M-3 1V3M3 1V3",
  code: "M-4-6L-9 0L-4 6M4-6L9 0L4 6",
  flow: "M-9-3H-4V3H-9ZM4-8H9V-3H4ZM4 3H9V8H4ZM-4 0H0M4-5.5H0V5.5H4",
  db: "M-8-5C-8-9 8-9 8-5V5C8 9-8 9-8 5ZM-8-5C-8-1 8-1 8-5M-8 0C-8 4 8 4 8 0",
}
const ARROWS = {
  ArrowLeft: [-10, 0],
  ArrowRight: [10, 0],
  ArrowUp: [0, -10],
  ArrowDown: [0, 10],
}

const Phone = ({ sim, wide, id }) => {
  const { vh, phone: p } = LAYOUT[wide ? "wide" : "tall"]
  const [title, label] = notice(sim)
  const drop = spring(seg(sim.t, NOTE, NOTE + 0.7))
  const shake =
    sim.t > NOTE && sim.t < NOTE + 0.45
      ? Math.sin((sim.t - NOTE) * 50) * 2 * (1 - (sim.t - NOTE) / 0.45)
      : 0
  const filed = ease(seg(sim.t, ROW, ROW + 0.45))
  const textX = p.x + (wide ? 14 : 20)
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect
        className="hero-flow-phone"
        x={p.x}
        y={p.y}
        width={p.w}
        height={p.h}
        rx="16"
      />
      <clipPath id={id}>
        <rect
          x={p.x + 2}
          y={p.y + 2}
          width={p.w - 4}
          height={wide ? p.h - 4 : vh - p.y - 2}
          rx="14"
        />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {wide &&
          [0, 1, 2].map(k => (
            <rect
              key={k}
              className="hero-flow-blank"
              x={p.x + 8}
              y={150 + k * 38}
              width="80"
              height="31"
              rx="6"
            />
          ))}
        {wide &&
          [label, ...sim.history].slice(0, 4).map((row, i) => (
            <g
              key={i}
              transform={`translate(${p.x + 8} ${150 + (i - 1 + filed) * 38})`}
              opacity={i === 0 ? filed : i === 3 ? 1 - filed : 1}
            >
              <rect className="hero-flow-card" width="80" height="31" rx="6" />
              <text className="hero-flow-small" x="8" y="20">
                {row}
              </text>
            </g>
          ))}
        <g
          className="hero-flow-note"
          transform={`translate(0 ${(1 - drop) * -90})`}
          opacity={sim.t >= NOTE ? 1 : 0}
        >
          <rect
            x={p.x + 6}
            y={p.y + (wide ? 24 : 20)}
            width={p.w - 12}
            height={wide ? 50 : 46}
            rx="10"
          />
          <text x={textX} y={p.y + (wide ? 44 : 39)}>
            {title}
          </text>
          <text className="hero-flow-sub" x={textX} y={p.y + (wide ? 61 : 56)}>
            {label}
          </text>
        </g>
      </g>
      <rect
        className="hero-flow-notch"
        x={p.x + p.w / 2 - 16}
        y={p.y + 8}
        width="32"
        height="5"
        rx="2.5"
      />
    </g>
  )
}

const Scene = ({ sim, wide, held, control }) => {
  const kind = wide ? "wide" : "tall"
  const { vw, vh, w, h } = LAYOUT[kind]
  const { t } = sim
  const wires = [0, 1, 2].map(k => wire(sim, k, wide))
  const live = [0, 1, 2].find(k => t > OFF[k] && t < (k < 2 ? ON[k + 1] : NOTE))
  return (
    <svg
      className={`hero-flow-svg hero-flow-${kind}`}
      viewBox={`0 0 ${vw} ${vh}`}
      role="group"
      aria-label="Automation demo: a trigger goes through AI and Laravel to a phone notification"
    >
      {wires.map((points, k) => (
        <g key={k}>
          <path className="hero-flow-wire" d={wirePath(points)} />
          {sent(t, k) > 0 && (
            <path
              className="hero-flow-wire is-sent"
              d={wirePath(points)}
              pathLength="1"
              strokeDasharray={`${sent(t, k)} 2`}
            />
          )}
        </g>
      ))}
      <clipPath id={`flow-canvas-${kind}`}>
        <rect width={vw} height={vh} rx="13" />
      </clipPath>
      <g clipPath={`url(#flow-canvas-${kind})`}>
        <Phone sim={sim} wide={wide} id={`flow-screen-${kind}`} />
      </g>
      {wide &&
        bubbles(sim).map((b, i) => (
          <g
            key={i}
            className="hero-flow-bubble"
            transform={`translate(${b.x} ${b.y + b.drop})`}
            opacity={b.opacity}
          >
            <rect width={b.w} height={b.h} rx="9" />
            {b.lines.map((line, j) => (
              <text key={j} x="10" y={18 + j * 16}>
                {line}
              </text>
            ))}
          </g>
        ))}
      {steps(sim).map(([icon, title, sub, , short], i) => {
        const [x, y] = nodeAt(sim, i, wide)
        const pop =
          t > ON[i] ? Math.sin(Math.PI * seg(t, ON[i], ON[i] + 0.32)) * 0.07 : 0
        const scale = 1 + pop + (held === i ? 0.04 : 0)
        const show = i ? ON[i] + 0.25 : 0.3
        return (
          <g
            key={i}
            className={[
              "hero-flow-node",
              t >= ON[i] && t < OFF[i] && "is-on",
              t >= OFF[i] && "is-done",
              wide && held === i && "is-held",
            ]
              .filter(Boolean)
              .join(" ")}
            transform={`translate(${x + w / 2} ${
              y + h / 2
            }) scale(${scale}) translate(${-w / 2} ${-h / 2})`}
            {...control(i, wide, `${title}, ${sub}`)}
          >
            <rect
              className="hero-flow-ring"
              x="-5"
              y="-5"
              width={w + 10}
              height={h + 10}
              rx="15"
            />
            <rect className="hero-flow-box" width={w} height={h} rx="11" />
            <g
              key={title}
              className={sim.swapped === i ? "hero-flow-swapped" : undefined}
            >
              <path
                className="hero-flow-icon"
                transform={`translate(${wide ? "20 21" : "24 26"})`}
                d={ICONS[icon]}
              />
              <text
                className="hero-flow-title"
                x={wide ? 11 : 46}
                y={wide ? 50 : 23}
              >
                {title}
              </text>
              <text
                className="hero-flow-sub"
                x={wide ? 11 : 46}
                y={wide ? 65 : 39}
              >
                {sub}
              </text>
              {!wide && (
                <text
                  className="hero-flow-title hero-flow-data"
                  x={w - 34}
                  y="31"
                  opacity={seg(t, show, show + 0.25)}
                >
                  {short}
                </text>
              )}
            </g>
            {[0, 1, 2].map(k => (
              <circle
                key={k}
                className={`hero-flow-pip${
                  k === optionAt(sim, i) ? " is-current" : ""
                }`}
                cx={(wide ? 48 : w / 2) + (k - 1) * 7}
                cy={wide ? 18 : h - 8}
                r="2"
              />
            ))}
            <g
              className="hero-flow-tick"
              transform={`translate(${wide ? w - 17 : w - 18} ${
                wide ? 18 : h / 2
              })`}
            >
              <circle r="8" />
              <path d="M-4 0L-1 3L4-3" />
            </g>
          </g>
        )
      })}
      {live !== undefined &&
        [0.35, 0.6, 1].map((opacity, j) => {
          const [cx, cy] = pointOn(
            wires[live],
            clamp(sent(t, live) - (2 - j) * 0.07, 0, 1)
          )
          return (
            <circle
              key={j}
              className={`hero-flow-dot${j === 2 ? " is-head" : ""}`}
              cx={cx}
              cy={cy}
              r={[3, 4.5, 7][j]}
              opacity={opacity}
            />
          )
        })}
    </svg>
  )
}

// The first frame is server-rendered in both layouts (CSS shows one), so the
// section paints complete before React hydrates.
const WorkflowDemo = () => {
  const t = useT()
  const simRef = useRef(null)
  if (!simRef.current) simRef.current = newSim()
  const sim = simRef.current

  const [, redraw] = useReducer(n => n + 1, 0)
  const [wide, setWide] = useState(null) // unknown until mounted
  const box = useRef(null)
  const still = useRef(false)
  const held = useRef(null)
  const wake = useRef(() => {})

  useEffect(() => {
    let frame = 0
    let last = 0
    let visible = true
    let painted = false
    const tick = now => {
      frame = 0
      const dt = clamp((now - last) / 1000, 0, 0.04)
      last = now
      const busy = step(sim, dt, visible)
      // Painting every other frame costs a third less CPU. A dragged node and
      // the last frame are always painted.
      painted = !painted
      if (painted || held.current || !busy) redraw()
      if (busy) frame = requestAnimationFrame(tick)
    }
    wake.current = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const desktop = window.matchMedia("(min-width: 1024px)")
    const onResize = () => {
      held.current = null
      setWide(desktop.matches)
    }
    onResize()
    desktop.addEventListener("change", onResize)

    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) wake.current()
      },
      { threshold: 0.1 }
    )
    seen.observe(box.current)

    // Keep the page still while a node is dragged by finger. CSS touch-action
    // is ignored on SVG groups, so cancel the scroll where it starts.
    const canvas = box.current
    const holdScroll = e => {
      if (e.target.closest(".hero-flow-wide .hero-flow-node"))
        e.preventDefault()
    }
    canvas.addEventListener("touchstart", holdScroll, { passive: false })

    still.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    let timer
    if (still.current) {
      sim.t = END
      redraw()
    } else {
      timer = setTimeout(() => {
        if (!sim.auto) return // the visitor already took over
        sim.playing = true
        wake.current()
      }, 500)
    }

    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      seen.disconnect()
      canvas.removeEventListener("touchstart", holdScroll)
      desktop.removeEventListener("change", onResize)
    }
  }, [sim])

  const role = roleAt(sim)

  const act = change => {
    change()
    redraw()
    wake.current()
  }

  const release = () => {
    if (held.current) act(() => (held.current = null))
  }
  const swapAt = i => act(() => swap(sim, i, still.current))
  // Tap or Enter swaps a node; the wide layout can also drag it.
  const control = (i, wide, label) => ({
    tabIndex: 0,
    role: "button",
    "aria-label": `${label}. Swap${wide ? ", or move with arrow keys" : ""}`,
    // in the wide layout a pointer tap is handled on release (a drag also ends
    // in a click), which leaves the clicks sent by screen readers
    onClick: e => {
      if (!wide || e.detail === 0) swapAt(i)
    },
    onKeyDown: e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return // browser shortcuts
      const delta = wide && ARROWS[e.key]
      const press = e.key === "Enter" || e.key === " "
      if (!delta && !press) return
      e.preventDefault()
      if (press) {
        if (!e.repeat) swapAt(i)
        return
      }
      const [x, y] = sim.pos[i]
      act(() => move(sim, i, x + delta[0], y + delta[1], still.current))
    },
    ...(wide && {
      onPointerDown: e => {
        if (e.button) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const svg = e.currentTarget.ownerSVGElement
        const k = LAYOUT.wide.vw / svg.getBoundingClientRect().width
        const [x, y] = sim.pos[i]
        const { clientX: cx, clientY: cy } = e
        act(() => {
          held.current = { i, k, cx, cy, dx: x - cx * k, dy: y - cy * k }
        })
      },
      onPointerMove: e => {
        const g = held.current
        if (g?.i !== i) return
        // a shaky tap is still a tap
        if (Math.hypot(e.clientX - g.cx, e.clientY - g.cy) > 5) g.moved = true
        if (!g.moved) return
        const x = e.clientX * g.k + g.dx
        const y = e.clientY * g.k + g.dy
        act(() => move(sim, i, x, y, still.current))
      },
      onPointerUp: () => {
        const tapped = held.current && !held.current.moved
        release()
        if (tapped) swapAt(i)
      },
      onPointerCancel: release,
      onLostPointerCapture: release,
    }),
  })

  const layouts = wide === null ? [true, false] : [wide]

  return (
    <div className="hero-flow">
      {/* The role follows the demo; screen readers get one stable sentence
        instead of the changing phrases. */}
      <p className="hero-name">
        <span className="visually-hidden">{t(rolesSentence())}</span>
        <span className="hero-role" aria-hidden="true">
          <span className="hero-role-lead">{t(ROLE_LEAD)}</span>
          <span className="hero-role-stack">
            {HERO_ROLES.map((name, i) => (
              <span
                className={`hero-role-item${i === role ? " is-on" : ""}`}
                key={name}
              >
                {t(name)}
              </span>
            ))}
          </span>
        </span>
      </p>
      <div className="hero-flow-canvas" ref={box}>
        <div className="hero-flow-bar">
          {NAMES.map(name => (
            <button
              key={name}
              type="button"
              className="hero-flow-btn"
              aria-pressed={sim.name === name}
              onClick={() => act(() => pick(sim, name, still.current))}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            className="hero-flow-btn hero-flow-run"
            onClick={() => act(() => toggle(sim, still.current))}
          >
            {sim.playing ? "❚❚" : "▶"} {t(sim.playing ? "Pause" : "Run")}
          </button>
        </div>
        {layouts.map(isWide => (
          <Scene
            key={isWide ? "wide" : "tall"}
            sim={sim}
            wide={isWide}
            held={held.current?.i}
            control={control}
          />
        ))}
      </div>
      <p className="hero-flow-hint">
        <span className="hero-flow-wide">
          {t("Click a step to swap the service, or drag it around.")}
        </span>
        <span className="hero-flow-tall">
          {t("Tap any step to swap the service.")}
        </span>
      </p>
    </div>
  )
}

export default WorkflowDemo
