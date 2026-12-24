// Rules of the hero's workflow demo, pure so node --test can drive them.
// The messages are illustrations, not real data.
//
// Every step has three options; tapping a node swaps in the next one. An
// option is [icon, title, subtitle, bubble lines, short text for phones, x],
// where x is what the phone files (brains) or its HERO_ROLES index (backends).
const backends = noun => [
  ["db", "Laravel", `saves ${noun}`, ["201 Created"], "201 Created", 2],
  [
    "code",
    "Express",
    `stores ${noun}`,
    ["saved in", "MongoDB"],
    "Saved in MongoDB",
    4,
  ],
  ["flow", "n8n", `routes ${noun}`, ["3 steps run"], "3 steps run", 3],
]
export const FLOW = {
  Chat: {
    trigger: [
      "chat",
      "Message",
      "incoming",
      ["Rent a camera", "for Saturday?"],
      "Camera for Sat?",
    ],
    brains: [
      [
        "ai",
        "AI",
        "reads intent",
        ["item: camera", "day: Saturday"],
        "camera, Saturday",
        "Camera, Sat",
      ],
      [
        "search",
        "pgvector",
        "finds a match",
        ["closest match:", "mirrorless kit"],
        "mirrorless kit",
        "Mirrorless",
      ],
      [
        "bot",
        "OpenClaw",
        "checks stock",
        ["2 cameras free", "on Saturday"],
        "2 free Saturday",
        "2 cameras",
      ],
    ],
    backends: backends("order"),
    notice: "New order",
  },
  Form: {
    trigger: [
      "form",
      "Form",
      "submitted",
      ["Quote for a", "company site"],
      "Quote for a site",
    ],
    brains: [
      [
        "ai",
        "AI",
        "sorts leads",
        ["type: website", "fit: high"],
        "website, high fit",
        "Site quote",
      ],
      [
        "search",
        "pgvector",
        "finds similar",
        ["2 past jobs", "look alike"],
        "2 similar jobs",
        "2 matches",
      ],
      [
        "bot",
        "OpenClaw",
        "drafts reply",
        ["reply drafted", "for review"],
        "reply drafted",
        "Reply ready",
      ],
    ],
    backends: backends("lead"),
    notice: "New lead",
  },
  Schedule: {
    trigger: [
      "clock",
      "Schedule",
      "every 08:00",
      ["Time for the", "daily report"],
      "Daily report",
    ],
    brains: [
      [
        "ai",
        "AI",
        "sums up data",
        ["5 returns due", "2 overdue"],
        "5 due, 2 overdue",
        "5 returns",
      ],
      [
        "search",
        "pgvector",
        "reads notes",
        ["3 notes about", "late returns"],
        "3 notes found",
        "3 notes",
      ],
      [
        "bot",
        "OpenClaw",
        "runs checks",
        ["stock counted", "2 overdue"],
        "stock counted",
        "2 overdue",
      ],
    ],
    backends: backends("report"),
    notice: "Report",
  },
}
export const NAMES = Object.keys(FLOW)

// The three options on screen, and what the phone says about them.
export const steps = ({ name, choice }) => [
  FLOW[name].trigger,
  FLOW[name].brains[choice[name][0]],
  FLOW[name].backends[choice[name][1]],
]
export const notice = sim => [FLOW[sim.name].notice, steps(sim)[1][5]]
export const optionAt = (sim, i) =>
  i ? sim.choice[sim.name][i - 1] : NAMES.indexOf(sim.name)

// Seconds: when each node lights up, when its wire starts carrying data,
// when the phone gets the notification and files it in its list.
export const ON = [0.9, 2.1, 4.1]
export const OFF = [1.4, 3.4, 5]
export const NOTE = 5.7
export const ROW = 6.4
export const END = 8.8

// Index into HERO_ROLES for the step on screen: n8n while the trigger fires,
// then AI, the chosen backend and React Native.
export const roleAt = sim =>
  sim.t < ON[1] ? 3 : sim.t < ON[2] ? 0 : sim.t < NOTE ? steps(sim)[2][5] : 1

export const LAYOUT = {
  wide: {
    vw: 480,
    vh: 330,
    w: 90,
    h: 76,
    phone: { x: 370, y: 64, w: 96, h: 212 },
  },
  tall: {
    vw: 340,
    vh: 379,
    w: 308,
    h: 52,
    phone: { x: 16, y: 299, w: 308, h: 140 },
  },
}
const HOME = [
  [14, 95],
  [130, 155],
  [246, 95],
]

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1)
export const ease = p => 1 - (1 - p) ** 3
export const spring = p =>
  p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(9 * p)

export const newSim = () => ({
  name: NAMES[0],
  t: 0,
  playing: false,
  auto: true,
  history: [],
  // each scene starts on another pair, so watching alone shows them all
  choice: { Chat: [0, 0], Form: [1, 1], Schedule: [2, 2] },
  swapped: null, // the node whose content was just swapped by hand
  pos: HOME.map(p => [...p]),
  sag: [0, 0, 0].map(() => ({ v: 0, s: 0 })),
})

export const nodeAt = (sim, i, wide) => (wide ? sim.pos[i] : [16, 71 + i * 76])

// Cubic Bezier of wire k: node k to the next node, or to the phone.
export const wire = (sim, k, wide) => {
  const [x, y] = nodeAt(sim, k, wide)
  if (!wide) {
    const end = k < 2 ? nodeAt(sim, k + 1, wide)[1] : LAYOUT.tall.phone.y
    const a = y + LAYOUT.tall.h
    return [a, a + (end - a) / 3, end - (end - a) / 3, end].map(v => [170, v])
  }
  const { w, h, phone } = LAYOUT.wide
  const [a, b] = [x + w, y + h / 2]
  const [c, d] =
    k < 2
      ? [sim.pos[k + 1][0], sim.pos[k + 1][1] + h / 2]
      : [phone.x, phone.y + 110]
  const reach = Math.max(30, Math.abs(c - a) / 2 + 8)
  const sag = sim.sag[k].s
  return [
    [a, b],
    [a + reach, b + sag],
    [c - reach, d + sag],
    [c, d],
  ]
}
export const wirePath = ([a, b, c, d]) => `M${a}C${b} ${c} ${d}`
export const pointOn = (p, u) =>
  [0, 1].map(
    j =>
      (1 - u) ** 3 * p[0][j] +
      3 * (1 - u) ** 2 * u * p[1][j] +
      3 * (1 - u) * u ** 2 * p[2][j] +
      u ** 3 * p[3][j]
  )

// How far the data has travelled along wire k, 0..1.
export const sent = (t, k) => ease(seg(t, OFF[k], k < 2 ? ON[k + 1] : NOTE))

const overlaps = (a, b) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// The message next to each node (wide layout). After a drag, an older bubble
// steps aside for other nodes and for newer bubbles.
export const bubbles = sim => {
  const { w, h } = LAYOUT.wide
  const all = steps(sim).map(([, , , lines], i) => {
    const [x, y] = sim.pos[i]
    const height = lines.length > 1 ? 44 : 27
    const above = y + h + 10 + height > 324
    const show = i ? ON[i] + 0.25 : 0.3
    return {
      lines,
      x: clamp(x - 9, 6, 256),
      y: above ? y - height - 10 : y + h + 10,
      w: 108,
      h: height,
      drop: (1 - spring(seg(sim.t, show, show + 0.6))) * (above ? -22 : 22),
      opacity: seg(sim.t, show, show + 0.2),
    }
  })
  return all.map((b, i) => {
    const covered =
      sim.t >= OFF[i] &&
      (sim.pos.some(([x, y], j) => j !== i && overlaps(b, { x, y, w, h })) ||
        all.some((o, j) => j > i && o.opacity > 0 && overlaps(b, o)))
    return covered ? { ...b, opacity: 0 } : b
  })
}

const file = sim => {
  sim.history = [notice(sim)[1], ...sim.history].slice(0, 3)
}

// Replays the scene `name`. With reduced motion it lands on the last frame.
export const start = (sim, name, still) => {
  // with reduced motion a replay changes nothing, so it files nothing
  if (sim.t > ROW && !(still && name === sim.name)) file(sim)
  sim.name = name
  sim.swapped = null
  sim.t = still ? END : 0
  sim.playing = !still
}

// A visitor's own pick: stop cycling through the scenes.
export const pick = (sim, name, still) => {
  sim.auto = false
  start(sim, name, still)
}

// Swaps node i for its next option and sends the data on from there.
export const swap = (sim, i, still) => {
  if (i === 0) pick(sim, NAMES[(optionAt(sim, 0) + 1) % NAMES.length], still)
  else {
    if (sim.t > ROW && !still) file(sim)
    sim.auto = false
    sim.choice[sim.name][i - 1] = (optionAt(sim, i) + 1) % 3
    sim.t = still ? END : Math.min(sim.t, OFF[i - 1])
    sim.playing = !still
  }
  sim.swapped = i
}

export const toggle = (sim, still) => {
  if (sim.playing) sim.playing = false
  else if (sim.t > 0 && sim.t < END) sim.playing = true
  else pick(sim, sim.name, still)
}

export const move = (sim, i, x, y, still) => {
  const [px, py] = sim.pos[i]
  const nx = clamp(x, 8, 262)
  const ny = clamp(y, 56, 246)
  const tug = ny - py + (nx - px) * 0.4
  if (!still)
    for (const k of [i - 1, i])
      if (k >= 0) sim.sag[k].s = clamp(sim.sag[k].s - tug * 1.7, -60, 60)
  sim.pos[i] = [nx, ny]
}

// One animation frame. Returns false once nothing is moving any more.
export const step = (sim, dt, visible = true) => {
  let busy = false
  for (const g of sim.sag) {
    g.v += (-130 * g.s - 6.5 * g.v) * dt
    g.s += g.v * dt
    if (Math.abs(g.s) + Math.abs(g.v) > 0.05) busy = true
    else g.s = g.v = 0
  }
  if (sim.playing && visible) {
    busy = true
    sim.t += dt
    if (sim.t >= END) {
      sim.t = END
      if (sim.auto)
        start(sim, NAMES[(NAMES.indexOf(sim.name) + 1) % NAMES.length])
      else sim.playing = false
    }
  }
  return busy
}
