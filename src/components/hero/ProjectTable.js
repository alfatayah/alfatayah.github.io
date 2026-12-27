import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import scrollTo from "gatsby-plugin-smoothscroll"
import data from "../../yourdata"
import { useT } from "../lang"
import {
  FIGURE,
  LAMP,
  PAIRS,
  TOYS,
  closeToy,
  drag,
  dropIn,
  facing,
  mess,
  newPair,
  newTable,
  openToy,
  release,
  resize,
  rowY,
  slam,
  stacks,
  step,
  tidy,
} from "./tableScene.mjs"

const STEP = 1000 / 60
const GLOWING = [1, 2, 3, 6, LAMP, 13] // toys with something to light up at night
const ROWS = stacks(data.projects)
const ARROWS = {
  ArrowLeft: [-7, 0],
  ArrowRight: [7, 0],
  ArrowUp: [0, -7],
  ArrowDown: [0, 7],
}
const CONFETTI = ["#f4502f", "#ffc22e", "#2f63ee", "#ffffff", "#111111"]

const image = name => `/toys/${name}.webp`
const projectOf = i => data.projects.find(p => p.id === TOYS[i].project)

// useLayoutEffect warns when Gatsby renders the page on the server
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

const CardBody = ({ i, onOpenProject }) => {
  const t = useT()
  const project = projectOf(i)
  if (!project)
    return (
      <>
        <h2 id="table-card-title">{t("Hi, I'm Fadhil")}</h2>
        <p>{t(data.aboutText)}</p>
        <button
          type="button"
          className="table-btn is-dark"
          onClick={() => scrollTo("#contact")}
          data-track="contact_click"
          data-track-label="hello card"
        >
          {t("Get in Touch")}
        </button>
      </>
    )
  const receipt = TOYS[i].card === "receipt"
  return (
    <>
      {!receipt && <img src={project.imageSrc} alt="" />}
      <h2 id="table-card-title">{project.title}</h2>
      <p>{t(project.para)}</p>
      {receipt ? (
        <ul>
          {project.tags.map(tag => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      ) : (
        <p className="table-card-tags">{project.tags.join(", ")}</p>
      )}
      <button
        type="button"
        className="table-btn is-dark"
        onClick={() => onOpenProject(project.id)}
      >
        {t("Open project")}
      </button>
    </>
  )
}

// The toys are moved by one rAF loop that writes transforms straight to the
// DOM and stops once everything is at rest; React only renders what changes on
// a tap (card, message, lights). `children` is the hero copy, server-rendered.
const ProjectTable = ({ children, onOpenProject }) => {
  const t = useT()
  const [ready, setReady] = useState(false)
  const [card, setCard] = useState(null) // toy index
  const [night, setNight] = useState(false)
  const [sorted, setSorted] = useState(false)
  const [sound, setSound] = useState(false)
  const [found, setFound] = useState(0)
  const [note, setNote] = useState(null) // { title, text, done }
  const [rows, setRows] = useState([])

  const stage = useRef(null)
  const copy = useRef(null)
  const bar = useRef(null)
  const cardBox = useRef(null)
  const fx = useRef(null)
  const dark = useRef(null)
  const toyEls = useRef([])
  const glowEls = useRef([])
  const api = useRef(null)
  const audio = useRef(null)

  const tone = (hz, length = 0.09, volume = 0.12, type = "sine", delay = 0) => {
    const ctx = audio.current
    if (!ctx) return
    const at = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(hz, at)
    osc.frequency.exponentialRampToValueAtTime(hz * 0.6, at + length)
    gain.gain.setValueAtTime(volume, at)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    osc.connect(gain).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + length)
  }
  const chime = (...notes) =>
    notes.forEach((hz, i) => tone(hz, 0.32, 0.1, "triangle", i * 0.09))

  useEffect(() => {
    const table = newTable()
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timers = new Set()
    let frame = 0
    let last = 0
    let lag = 0
    let pointer = null
    let head = 6
    let lit = false
    let touched = false

    const later = (fn, ms) => {
      const id = setTimeout(() => {
        timers.delete(id)
        fn()
      }, ms)
      timers.add(id)
      return id
    }

    const paint = () => {
      const { k, held, focus } = table
      for (const p of table.toys) {
        const [shadow, body] = toyEls.current[p.i].children
        const at = `translate(${p.x}px, ${p.y}px)`
        const roll = p.i === 4 && !p.open
        const angle = roll ? p.roll : Math.max(-15, Math.min(15, p.vx * 0.9))
        const pose = `translateY(${-p.lift}px) scale(${
          p.scale
        }) rotate(${angle}deg)`
        const el = toyEls.current[p.i].style
        el.transform = at
        el.zIndex = Math.round(p === held ? 3000 : p === focus ? 2500 : p.y)
        shadow.style.transform = `translate(${p.lift * 0.4}px, ${
          p.lift * 0.12
        }px) scale(${p.scale})`
        shadow.style.opacity = Math.max(0.12, 1 - p.lift / 280)
        body.style.transform = pose
        body.style.transformOrigin = roll ? `${150 * k}px ${201 * k}px` : ""
        const glow = lit && glowEls.current[p.i]
        if (glow) {
          glow.style.transform = at
          glow.firstChild.style.transform = pose
        }
      }
      if (lit) {
        const p = table.toys[LAMP]
        const r = table.phone ? 150 : 250
        dark.current.style.background = `radial-gradient(ellipse ${r * 1.9}px ${
          r * 1.55
        }px at ${p.x + k * 70}px ${
          p.y - p.lift * 0.6 + k * 10
        }px, #ffe9a02e 0, #ffe9a014 34%, #061522b8 68%, #061522ea 100%)`
      }
    }

    // one frame of the strip per tick, so the head turns instead of jumping
    const turnHead = () => {
      const { held } = table
      const goal = facing(table, held && held.i !== FIGURE ? held : pointer)
      if (goal === head) return false
      head += Math.sign(goal - head)
      const body = toyEls.current[FIGURE].children[1]
      body.style.backgroundPositionX = `${(head / 12) * 100}%`
      return true
    }

    const heard = (kind, p, speed) =>
      kind === "land"
        ? tone(150 + p.i * 22, 0.08, 0.1)
        : tone(320 + speed * 9, 0.05, 0.09, "square")

    const tick = now => {
      lag += Math.min(60, now - last)
      last = now
      let busy = true // a 120 Hz frame may hold no step at all
      for (; lag >= STEP; lag -= STEP) busy = step(table, heard)
      if (table.held) meet()
      if (turnHead()) busy = true
      paint()
      frame = busy ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (frame) return
      last = performance.now()
      lag = STEP
      frame = requestAnimationFrame(tick)
    }

    // Swap a sprite only once the new one is decoded, so nothing blinks.
    const show = (p, open) => {
      if (p.i === FIGURE) return
      p.open = open
      const [shadow, body] = toyEls.current[p.i].children
      for (const [el, kind] of [
        [shadow, "h"],
        [body, "o"],
      ]) {
        const src = image(`${kind}${p.i}${open ? 1 : 0}`)
        el.dataset.want = src
        const next = new Image()
        next.src = src
        next.decode().then(
          () => {
            if (el.dataset.want === src) el.src = src
          },
          () => {} // offline: keep the old picture
        )
      }
    }
    const hop = (p, v) => {
      if (!calm) p.vlift = v
    }
    const spark = (kind, x, y, style = "") => {
      if (calm) return
      const el = document.createElement("i")
      el.className = kind
      el.style.cssText = `left:${x}px;top:${y}px;${style}`
      el.onanimationend = () => el.remove()
      fx.current.append(el)
    }
    let noteTimer
    const tell = (message, ms = 4200) => {
      setNote(message)
      clearTimeout(noteTimer)
      noteTimer = later(() => setNote(null), ms)
    }

    const party = () => {
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2
        const r = 160 + Math.random() * table.w * 0.42
        spark(
          "table-confetti",
          table.w / 2,
          table.h * 0.42,
          `background:${CONFETTI[i % 5]};--x:${Math.cos(a) * r}px;--y:${
            Math.sin(a) * r * 0.6 + 190
          }px;--r:${Math.random() * 900 - 450}deg`
        )
      }
      table.toys.forEach(p => hop(p, 14 + Math.random() * 6))
      chime(523, 659, 784, 1046)
      tell(
        {
          title: "You found all three pairs",
          text: "Now let's build yours.",
          done: true,
        },
        9000
      )
      wake()
    }

    const meet = () => {
      const j = newPair(table)
      if (j < 0) return
      const pair = PAIRS[j]
      const [p, q] = pair.toys.map(i => table.toys[i])
      for (const o of [p, q]) {
        if (o !== table.held) hop(o, 15)
        show(o, true)
        later(() => {
          if (table.focus !== o) show(o, false)
          wake()
        }, 2600)
      }
      spark("table-ring", (p.x + q.x) / 2, (p.y + q.y) / 2)
      chime(660, 880, 1100)
      setFound(table.found.size)
      tell(pair)
      if (table.found.size === PAIRS.length) later(party, 1900)
    }

    const close = () => {
      const p = table.focus
      if (!p) return
      if (cardBox.current?.contains(document.activeElement))
        toyEls.current[p.i].lastChild.focus({ preventScroll: true })
      show(p, false)
      closeToy(table)
      setCard(null)
      wake()
    }
    const unsort = () => {
      if (!table.goals) return
      mess(table, !calm)
      setSorted(false)
      tone(120, 0.2, 0.14)
      wake()
    }
    const sort = () => {
      if (table.goals) return unsort()
      close()
      tidy(table, ROWS)
      setNote(null)
      setSorted(true)
      chime(392, 494, 587)
      wake()
    }

    const tap = i => {
      touched = true
      const p = table.toys[i]
      if (i === LAMP) {
        lit = !lit
        setNight(lit)
        show(p, lit)
        hop(p, 7)
        tone(lit ? 700 : 900, 0.05, 0.12, "square")
        if (lit)
          tell({ title: "Lights off", text: "Drag the lamp around." }, 2600)
        return wake()
      }
      const same = table.focus === p
      close()
      if (same) return
      unsort()
      openToy(table, p)
      show(p, true)
      hop(p, 10)
      setNote(null)
      setCard(i)
      window.siteTrack?.("toy_open", { project: projectOf(i)?.title || "Fadhil" })
      if (i === 0) {
        spark("table-flash", p.x + table.k * 70, p.y - table.k * 110)
        tone(1900, 0.05, 0.1, "square")
        tone(1200, 0.06, 0.1, "square", 0.09)
      } else chime(440 + i * 40, 660 + i * 40)
      wake()
    }

    api.current = {
      close,
      paint,
      sort,
      tap,
      point: at => {
        pointer = at
        wake()
      },
      grab: i => {
        touched = true
        unsort()
        close()
        table.home = null
        table.held = table.toys[i]
      },
      drag: (x, y) => {
        drag(table, table.held, x, y)
        wake()
      },
      drop: () => {
        release(table)
        wake()
      },
      at: i => table.toys[i],
      nudge: (i, [dx, dy]) => {
        const p = table.toys[i]
        p.vx += dx
        p.vy += dy
        table.held = p
        meet()
        table.held = null
        wake()
      },
      knock: (x, y) => {
        if (table.focus) return close()
        touched = true
        spark("table-ring", x, y)
        tone(80, 0.25, 0.25)
        if (!calm) slam(table, x, y)
        wake()
      },
      // called once the card is in the page and can be measured
      place: el => {
        const { w, h, r, phone, copy: c } = table
        const [cw, ch] = [el.offsetWidth, el.offsetHeight]
        const l = phone
          ? (w - cw) / 2
          : Math.min(w - cw - 40, Math.max(w * 0.62, c.r + r * 1.9))
        const t = phone ? Math.max(8, h - ch - 70) : Math.max(16, (h - ch) / 2)
        el.style.left = `${l}px`
        el.style.top = `${t}px`
        table.card = { l, t, r: l + cw, b: t + ch }
        wake()
      },
    }

    const box = (el, gap = 0) => ({
      l: el.offsetLeft,
      t: el.offsetTop,
      r: el.offsetLeft + el.offsetWidth + gap,
      b: el.offsetTop + el.offsetHeight,
    })
    const fit = () => {
      const { offsetWidth: w, offsetHeight: h } = stage.current
      const resized = table.w && (w !== table.w || h !== table.h)
      if (resized) {
        close()
        unsort()
      }
      resize(table, w, h, box(copy.current), {
        ...box(bar.current),
        l: 0,
        b: h,
      })
      stage.current.style.setProperty("--k", table.k)
      setRows(
        ROWS.map((_, r) =>
          Math.round(rowY(table, r) - (table.phone ? table.k * 300 : 95))
        )
      )
    }
    fit()
    if (!calm) dropIn(table)
    paint()
    setReady(true)
    wake()
    const sizes = new ResizeObserver(() => {
      fit()
      wake()
    })
    sizes.observe(stage.current)
    sizes.observe(copy.current)

    // the opened toys are only needed after a tap: fetch them on first contact
    const fetchRest = () => {
      for (const i of TOYS.keys())
        if (i !== FIGURE)
          for (const kind of ["o", "h"]) new Image().src = image(`${kind}${i}1`)
    }
    const el = stage.current
    el.addEventListener("pointerover", fetchRest, { once: true })
    // one small hop shows the toys are alive
    if (!calm)
      later(() => {
        if (touched) return
        hop(table.toys[0], 11)
        wake()
      }, 3600)

    return () => {
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      sizes.disconnect()
      el.removeEventListener("pointerover", fetchRest)
      audio.current?.close()
      audio.current = null
    }
    // everything inside reads refs, so the loop is set up once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useBrowserLayoutEffect(() => {
    if (card === null) return
    api.current.place(cardBox.current)
    cardBox.current.querySelector("button").focus({ preventScroll: true })
  }, [card])

  // the glow layer mounts with the lights off: put it over its toys at once
  useBrowserLayoutEffect(() => {
    if (night) api.current.paint()
  }, [night])

  const inStage = e => {
    const { left, top } = stage.current.getBoundingClientRect()
    return { x: e.clientX - left, y: e.clientY - top }
  }

  const press = useRef(null)
  const controls = i => ({
    onPointerDown: e => {
      if (e.button) return
      const { x, y } = api.current.at(i)
      press.current = { cx: e.clientX, cy: e.clientY, x, y }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: e => {
      const s = press.current
      if (!s) return
      const [dx, dy] = [e.clientX - s.cx, e.clientY - s.cy]
      if (!s.moved) {
        if (Math.hypot(dx, dy) <= 6) return // a shaky tap is still a tap
        s.moved = true
        api.current.grab(i)
      }
      api.current.drag(s.x + dx, s.y + dy)
    },
    onPointerUp: () => {
      const s = press.current
      press.current = null
      if (!s) return
      if (s.moved) api.current.drop()
      else api.current.tap(i)
    },
    onPointerCancel: () => {
      if (press.current?.moved) api.current.drop()
      press.current = null
    },
    // pointer taps are handled above; this leaves Enter and screen readers
    onClick: e => {
      if (e.detail === 0) api.current.tap(i)
    },
    onKeyDown: e => {
      const push = ARROWS[e.key]
      if (!push || e.altKey || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      api.current.nudge(i, push)
    },
  })
  const label = i => {
    if (i === LAMP) return t(night ? "Lamp: lights on" : "Lamp: lights off")
    if (i === FIGURE) return t("Fadhil: say hello")
    return `${projectOf(i).title}: ${t("open its card")}`
  }

  const surface = useRef(null) // where a tap on the empty table began
  const toggleSound = () => {
    if (audio.current) {
      audio.current.close()
      audio.current = null
    } else {
      audio.current = new (window.AudioContext || window.webkitAudioContext)()
      tone(660, 0.1, 0.1)
    }
    setSound(!!audio.current)
  }

  const state = [
    ready && "is-ready",
    night && "is-night",
    sorted && "is-sorted",
  ]
  return (
    <section
      className={["hero-section", ...state].filter(Boolean).join(" ")}
      id="home"
      onKeyDown={e => {
        if (e.key === "Escape") api.current.close()
      }}
    >
      <div
        className="table-stage"
        ref={stage}
        onPointerMove={e => api.current.point(inStage(e))}
      >
        <div className="hero-copy" ref={copy}>
          {children}
        </div>

        <div
          className="table-toys"
          onPointerDown={e => {
            surface.current = e.target === e.currentTarget && inStage(e)
          }}
          onPointerUp={e => {
            const from = surface.current
            const to = inStage(e)
            surface.current = null
            if (from && Math.hypot(to.x - from.x, to.y - from.y) < 8)
              api.current.knock(to.x, to.y)
          }}
        >
          {TOYS.map((toy, i) => (
            <div
              key={i}
              className={`table-toy${
                [1, LAMP, FIGURE].includes(i) ? " is-slim" : ""
              }`}
              ref={el => (toyEls.current[i] = el)}
            >
              {/* low priority: the heading's font comes first */}
              <img
                className="table-shadow"
                src={image(i === FIGURE ? "fh" : `h${i}0`)}
                alt=""
                fetchpriority="low"
              />
              {i === FIGURE ? (
                <span className="table-figure" />
              ) : (
                <img src={image(`o${i}0`)} alt="" fetchpriority="low" />
              )}
              <button type="button" aria-label={label(i)} {...controls(i)} />
            </div>
          ))}
        </div>

        <div className="table-dark" ref={dark} />
        <div className="table-glow">
          {night &&
            GLOWING.map(i => (
              <div
                key={i}
                className="table-toy"
                ref={el => (glowEls.current[i] = el)}
              >
                <img src={image(`g${i}`)} alt="" />
              </div>
            ))}
        </div>
        <div className="table-fx" ref={fx} />

        {ROWS.map(({ name, toys }, r) => (
          <p
            key={name}
            className="table-row"
            style={{ top: rows[r] }}
            aria-hidden={!sorted}
          >
            {t(name)}{" "}
            <small>
              {toys.length} {t(toys.length === 1 ? "project" : "projects")}
            </small>
          </p>
        ))}

        {card !== null && (
          <div
            key={card}
            className={`table-card is-${TOYS[card].card}`}
            ref={cardBox}
            role="dialog"
            aria-labelledby="table-card-title"
          >
            <div className="table-card-paper">
              <CardBody i={card} onOpenProject={onOpenProject} />
              <button
                type="button"
                className="table-card-close"
                aria-label={t("Close card")}
                onClick={() => api.current.close()}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="table-bar" ref={bar}>
          <button
            type="button"
            className="table-btn"
            onClick={() => api.current.sort()}
          >
            {t(sorted ? "Mess it up" : "Tidy up")}
          </button>
          <button
            type="button"
            className="table-btn"
            aria-pressed={sound}
            onClick={toggleSound}
          >
            {t(sound ? "Sound on" : "Sound off")}
          </button>
          <span>
            {found} {t("of")} {PAIRS.length} {t("pairs")}
          </span>
        </div>

        <div className="table-note" role="status">
          {note && (
            <div>
              <strong>{t(note.title)}</strong>
              <p>{t(note.text)}</p>
              {note.done && (
                <button
                  type="button"
                  className="table-btn is-dark"
                  onClick={() => scrollTo("#contact")}
                  data-track="contact_click"
                  data-track-label="three pairs"
                >
                  {t("Get in Touch")}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default ProjectTable
