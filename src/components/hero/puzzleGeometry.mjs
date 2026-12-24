// The jigsaw motif used by the section divider and the skills grid. No DOM, no
// randomness: the server-rendered HTML and the client must match byte for byte.

const round = n => Number(n.toFixed(2))

// One edge from A to B, traversed clockwise, with outward normal n. The
// knob is symmetric about the edge midpoint so the neighbour (opposite
// direction, opposite sign) traces the very same curve. s is +1 for a tab.
const edge = (ax, ay, bx, by, nx, ny, s, k) => {
  if (s === 0) return `L${round(bx)} ${round(by)}`
  const L = Math.hypot(bx - ax, by - ay)
  const dx = (bx - ax) / L
  const dy = (by - ay) / L
  const P = (u, v) =>
    `${round(ax + dx * u + nx * s * v)} ${round(ay + dy * u + ny * s * v)}`
  const m = L / 2
  const sweep = s > 0 ? 1 : 0
  return [
    `L${P(m - 0.75 * k, 0)}`,
    `C${P(m - 0.3 * k, 0)} ${P(m - 0.7 * k, 0.5 * k)} ${P(
      m - 0.45 * k,
      0.6 * k
    )}`,
    `A${k} ${k} 0 1 ${sweep} ${P(m + 0.45 * k, 0.6 * k)}`,
    `C${P(m + 0.7 * k, 0.5 * k)} ${P(m + 0.3 * k, 0)} ${P(m + 0.75 * k, 0)}`,
    `L${round(bx)} ${round(by)}`,
  ].join(" ")
}

// Start position of a piece relative to its resting place, spread evenly
// around the resting place with a deterministic pseudo-random distance and spin.
export const scatterOffset = (index, total) => {
  const angle = (index / total) * Math.PI * 2 + 0.6
  // 160.5–259.5 so that rounding dx/dy to 2 dp never leaves the 160–260 band
  const dist = 160.5 + (99 * ((index * 7919) % 1000)) / 999
  const rot = -25 + (50 * ((index * 31) % 100)) / 99
  return {
    dx: round(Math.cos(angle) * dist),
    dy: round(Math.sin(angle) * dist),
    rot: round(rot),
  }
}

// Piece indices sorted by distance from the grid centre, so a grid
// fills outwards from the middle.
export const pieceOrder = (cols, rows) => {
  const cx = (cols - 1) / 2
  const cy = (rows - 1) / 2
  const dist = i => Math.hypot((i % cols) - cx, Math.floor(i / cols) - cy)
  return [...Array(cols * rows).keys()].sort(
    (a, b) => dist(a) - dist(b) || a - b
  )
}

export const enterDelay = rank => round(rank * 0.07)

// Start offset + entrance delay for skill card `index` of `total`, laid out
// in a cols×rows grid. Reuses scatterOffset (scaled down to suit the
// skills column) and pieceOrder (centre-out). A card the
// grid has no rank for (a ninth skill) takes its own index as rank.
export const skillScatter = (
  index,
  total,
  { cols = 4, rows = 2, scale = 0.6 } = {}
) => {
  const { dx, dy, rot } = scatterOffset(index, total)
  const rank = pieceOrder(cols, rows).indexOf(index)
  return {
    x: round(dx * scale),
    y: round(dy * scale),
    rotate: rot,
    delay: enterDelay(rank === -1 ? index : rank),
  }
}

// Open path for a section divider: a horizontal rule across `width` with one
// knob (tab, bulging upward) centred on it. Baseline at height − 6 so the
// knob's true 2.49·knob protrusion stays inside the box.
export const dividerPath = ({ width = 56, height = 40, knob = 12 } = {}) => {
  const y = height - 6
  return `M0 ${y} ${edge(0, y, width, y, 0, -1, 1, knob)}`
}
