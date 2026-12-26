// The project table in the hero: which toys lie on it and how they move.
// Pure (no DOM, no images) so node --test can run it; ProjectTable.js draws it.
// Positions are px inside the stage; a toy's x, y is where it touches the table.

export const LAMP = 8
export const FIGURE = 9

// Index = sprite number in static/toys (o30.webp is toy 3 at rest, o31 opened).
// `project` is the id in yourdata.js; `at` is the start position as fractions of
// the stage, `phone` as fractions of the width and of the room under the copy.
// On a phone the top row holds the low toys and the bottom row the ones with a
// small base, so neither covers the buttons above or below.
export const TOYS = [
  { project: 1, card: "photo", at: [0.14, 0.72], phone: [0.145, 0] },
  { project: 2, card: "phone", at: [0.56, 0.31], phone: [0.145, 2 / 3] },
  { project: 3, card: "hanger", at: [0.7, 0.3], phone: [0.38, 2 / 3] },
  { project: 4, card: "receipt", at: [0.84, 0.37], phone: [0.38, 0] },
  { project: 5, card: "stamp", at: [0.57, 0.6], phone: [0.5, 1] },
  { project: 6, card: "calendar", at: [0.7, 0.88], phone: [0.855, 0] },
  { project: 7, card: "tag", at: [0.43, 0.88], phone: [0.22, 1 / 3] },
  { project: 8, card: "case", at: [0.94, 0.87], phone: [0.78, 1 / 3] },
  { label: "Lamp", at: [0.95, 0.22], phone: [0.78, 1] },
  { label: "Fadhil", card: "hello", at: [0.565, 0.9], phone: [0.22, 1] },
  { project: 9, card: "board", at: [0.71, 0.58], phone: [0.62, 0] },
  { project: 10, card: "print", at: [0.86, 0.64], phone: [0.855, 2 / 3] },
  { project: 11, card: "chart", at: [0.29, 0.76], phone: [0.62, 2 / 3] },
  { project: 12, card: "form", at: [0.82, 0.93], phone: [0.5, 1 / 3] },
]

export const PAIRS = [
  {
    toys: [0, 5],
    title: "Camera and calendar",
    text: "Booking System Nusa takes the rental bookings for Nusa Kamera.",
  },
  {
    toys: [0, 7],
    title: "Camera and case",
    text: "Camventory tracks camera gear: stock, rentals and returns.",
  },
  {
    toys: [3, 5],
    title: "Register and calendar",
    text: "First the booking, then the payment. Both run on React, Express and MongoDB.",
  },
]

const STACKS = [
  ["React", "React"],
  ["Laravel", "Laravel"],
  ["React Native", "React Native"],
  ["Automation", "n8n"],
]

// Rows for "Tidy up", read from the project tags. A toy can lie in one row
// only, so a project with two of these tags goes to the first.
export const stacks = projects => {
  const rowOf = toy => {
    const tags = projects.find(p => p.id === toy.project)?.tags
    return STACKS.findIndex(([, tag]) => tags?.includes(tag))
  }
  return STACKS.map(([name], r) => ({
    name,
    toys: TOYS.flatMap((toy, i) => (rowOf(toy) === r ? [i] : [])),
  }))
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const floor = t => t.h - (t.phone ? 72 : 16) // lowest a toy's foot may go

export const newTable = () => ({
  toys: TOYS.map((_, i) => ({
    i,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    lift: 0,
    vlift: 0,
    roll: 0, // the coconut turns as it moves
    scale: 1,
    quiet: 0, // steps until this toy may click against another again
  })),
  found: new Set(),
  held: null, // toy under the finger
  focus: null, // toy whose card is open
  card: null, // rect of that card
  goals: null, // targets while tidied
  home: null, // where toys go back to once a card closes
  still: 0, // steps in a row without any movement
})

// `copy` and `bar` are the rects toys must stay clear of.
// Where toy i lies before anyone touches it.
const start = (t, i) => {
  if (!t.phone) return [TOYS[i].at[0] * t.w, TOYS[i].at[1] * t.h]
  const [fx, fy] = TOYS[i].phone
  const top = t.copy.b + t.k * 200
  return [fx * t.w, top + fy * (floor(t) - 8 - top)]
}

export const resize = (t, w, h, copy, bar) => {
  const first = !t.w
  const [sx, sy] = first ? [1, 1] : [w / t.w, h / t.h]
  t.w = w
  t.h = h
  t.phone = w < 768
  // a short phone gets smaller toys, so the four rows still fit under the copy
  t.k = t.phone
    ? Math.max(0.24, Math.min(0.32, w / 1200, (h - 72 - copy.b) / 1150))
    : w < 1024
    ? 0.5
    : Math.min(0.74, 0.3 + w / 3600)
  t.r = t.k * 108
  t.copy = copy
  t.bar = t.phone ? null : bar
  t.home = null
  t.toys.forEach((p, i) => {
    const [x, y] = start(t, i)
    p.x = first ? x : p.x * sx
    p.y = first ? y : p.y * sy
  })
}

export const dropIn = t =>
  t.toys.forEach((p, i) => (p.lift = 240 + i * 62 + (i % 3) * 50))

export const drag = (t, p, x, y) => {
  const nx = clamp(x, t.r * 0.6, t.w - t.r * 0.6)
  const ny = clamp(y, 50, floor(t))
  p.vx = p.vx * 0.5 + (nx - p.x) * 0.5
  p.vy = p.vy * 0.5 + (ny - p.y) * 0.5
  p.x = nx
  p.y = ny
}

export const release = t => {
  const p = t.held
  t.held = null
  if (!p) return
  const speed = Math.hypot(p.vx, p.vy)
  const cap = speed > 30 ? 30 / speed : 1
  p.vx *= cap
  p.vy *= cap
  p.vlift = 0
}

export const openToy = (t, p) => {
  // keep the older spots: a second card may open while toys still walk back
  t.home = t.toys.map((o, i) => t.home?.[i] || [o.x, o.y])
  t.focus = p
}

export const closeToy = t => {
  t.focus = null
  t.card = null
}

// A tap on the empty table: everything nearby jumps away from it.
export const slam = (t, x, y) => {
  t.home = null
  for (const p of t.toys) {
    const dx = p.x - x
    const dy = p.y - y
    const d = Math.hypot(dx, dy) || 1
    const force = Math.max(0, 1 - d / (t.phone ? 420 : 760))
    p.vlift = 19 * force
    p.vx += (dx / d) * 11 * force
    p.vy += (dy / d) * 8 * force
  }
}

export const rowY = (t, row) =>
  (t.phone ? 0.21 + row * 0.2 : 0.26 + row * 0.21) * t.h

export const tidy = (t, rows) => {
  const first = t.copy.l + 220 // clear of the row labels
  const gap = Math.min(205, (t.w - t.r * 1.6 - first) / 4)
  const x = c => (t.phone ? t.w * (0.14 + c * 0.18) : first + c * gap)
  const side = t.w * (t.phone ? 0.86 : 0.91)
  t.home = null
  t.goals = []
  rows.forEach(({ toys }, r) =>
    toys.forEach((i, c) => (t.goals[i] = [x(c), rowY(t, r)]))
  )
  t.goals[LAMP] = [side, rowY(t, 2)]
  t.goals[FIGURE] = [side, rowY(t, 3)]
}

export const mess = (t, hop) => {
  t.goals = null
  t.toys.forEach((p, i) => {
    const [x, y] = start(t, i)
    p.vx = (x - p.x) * 0.072
    p.vy = (y - p.y) * 0.072
    if (hop) p.vlift = 9 + (i % 4) * 3
  })
}

// Index of a pair the held toy has just completed, or -1.
export const newPair = t =>
  PAIRS.findIndex(({ toys: [a, b] }, j) => {
    if (t.found.has(j) || (t.held?.i !== a && t.held?.i !== b)) return false
    const [p, q] = [t.toys[a], t.toys[b]]
    if (Math.hypot(p.x - q.x, p.y - q.y) >= t.r * 2.05) return false
    t.found.add(j)
    return true
  })

const pushOut = (t, p, rect, pad) => {
  const cy = p.y - t.k * 70 // the middle of the toy, not its foot
  const dx = p.x - clamp(p.x, rect.l, rect.r)
  const dy = cy - clamp(cy, rect.t, rect.b)
  const d = Math.hypot(dx, dy)
  if (d >= pad) return
  if (d >= 1) {
    const f = (pad - d) * 0.14
    p.vx += (dx / d) * f
    p.vy += (dy / d) * f
  } else if (rect.r - p.x < rect.b - cy) p.vx += 2.6
  else p.vy += 2.6
}

// Where the toy stands while its card is open.
const beside = ({ card, phone, w, h, r }) => {
  if (phone) return [w / 2, Math.max(170, card ? card.t + 6 : h * 0.4)]
  if (!card) return [w / 2, h * 0.7]
  return [
    card.l - r * 1.15,
    Math.min(h - 70, card.t + (card.b - card.t) * 0.78),
  ]
}

const moveToy = (t, p, on) => {
  if (p.lift > 0 || p.vlift) {
    p.vlift -= 1.9
    p.lift += p.vlift
    if (p.lift <= 0) {
      p.lift = 0
      if (p.vlift < -7) {
        on("land", p)
        p.vlift *= -0.34
      } else p.vlift = 0
    }
  }

  const walking = t.home && !t.card && !t.goals
  const goal =
    p === t.focus ? beside(t) : t.goals ? t.goals[p.i] : walking && t.home[p.i]
  if (goal) {
    p.vx = (p.vx + (goal[0] - p.x) * 0.03) * 0.86
    p.vy = (p.vy + (goal[1] - p.y) * 0.03) * 0.86
    const near = Math.hypot(goal[0] - p.x, goal[1] - p.y) < 3
    if (walking && near && Math.hypot(p.vx, p.vy) < 0.6) {
      p.vx = p.vy = 0
      t.home[p.i] = null
    }
  }

  p.x += p.vx
  p.y += p.vy
  p.roll += p.vx * 1.1
  p.vx *= 0.93
  p.vy *= 0.93
  if (Math.abs(p.vx) + Math.abs(p.vy) <= 0.06) p.vx = p.vy = 0

  const [left, right] = [t.r * 0.9, t.w - t.r * 0.9]
  const [top, bottom] = [t.phone ? 100 : 155, floor(t)]
  if (p.x < left || p.x > right) p.vx *= -0.5
  if (p.y < top || p.y > bottom) p.vy *= -0.5
  p.x = clamp(p.x, left, right)
  p.y = clamp(p.y, top, bottom)

  if (p !== t.focus && !t.goals) {
    pushOut(t, p, t.copy, t.r * (t.phone ? 1.2 : 0.62))
    if (t.bar && !t.home) pushOut(t, p, t.bar, t.r * 0.5)
    // a phone card is nearly as wide as the table: toys stay behind it
    if (t.card && !t.phone) pushOut(t, p, t.card, t.r * 0.55)
  }
}

const bump = (t, a, b, on) => {
  // two toys that still have a story to tell do not push each other away
  const story = PAIRS.some(
    ({ toys }, j) => !t.found.has(j) && toys[0] === a.i && toys[1] === b.i
  )
  if (story && (t.held === a || t.held === b)) return
  const focused = t.focus === a || t.focus === b
  if (t.goals && !focused) return

  const dx = b.x - a.x || 0.1
  const dy = (b.y - a.y) * 1.3 // seen from above at an angle
  const d = Math.hypot(dx, dy)
  const overlap = t.r * 1.62 * (focused ? 1.35 : 1) - d
  if (overlap <= 0) return
  const speed = Math.hypot(a.vx - b.vx, a.vy - b.vy)
  if (speed > 7 && !a.quiet) {
    on("knock", a, speed)
    a.quiet = 9
  }
  const f = overlap * 0.1
  for (const [p, s] of [
    [a, -1],
    [b, 1],
  ]) {
    if (p === t.held || p === t.focus) continue
    p.vx += (s * f * dx) / d
    p.vy += (s * f * dy) / d / 1.3
  }
}

// One 1/60 s step. `on(kind, toy, speed)` reports sounds. False = at rest.
export const step = (t, on = () => {}) => {
  let moved = !!t.held
  for (const p of t.toys) {
    const { x, y, lift, scale } = p
    if (p === t.held) p.lift += (36 - p.lift) * 0.25
    else moveToy(t, p, on)
    const size = p === t.focus ? (t.phone ? 1.35 : 1.4) : 1
    if (Math.abs(size - p.scale) > 0.004) p.scale += (size - p.scale) * 0.16
    p.quiet = Math.max(0, p.quiet - 1)
    if (Math.hypot(p.x - x, p.y - y, p.lift - lift) > 0.05 || p.scale !== scale)
      moved = true
  }
  const walking = t.home && !t.card && !t.goals
  if (!walking || t.focus)
    for (const a of t.toys)
      for (const b of t.toys) if (a.i < b.i) bump(t, a, b, on)
  if (t.home && !t.home.some(Boolean)) t.home = null
  // A toy squeezed between a card and the edge keeps its speed but goes nowhere,
  // so rest is read from the positions; a few steps, as a hop stops at its top.
  t.still = moved ? 0 : t.still + 1
  return t.still < 4
}

// Which of the 13 figure frames (0 left … 12 right) faces a point.
export const facing = (t, point) => {
  if (!point) return 6
  const p = t.toys[FIGURE]
  const dx = point.x - p.x
  const dy = Math.max(point.y - (p.y - t.k * 90), -Math.abs(dx) * 0.2) + 60
  const turn = clamp(Math.atan2(dx, dy), -Math.PI / 2, Math.PI / 2)
  return 6 + Math.round((turn / (Math.PI / 2)) * 6)
}
