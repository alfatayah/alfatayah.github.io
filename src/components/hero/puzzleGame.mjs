import {
  LEVELS,
  clampToBoard,
  isHome,
  shuffleLayout,
} from "./puzzleGeometry.mjs"

// Pure rules of the hero puzzle: every function takes a state and returns the
// next one. Offsets are in viewBox units relative to each piece's home.
// `placed` then `loose` is the paint order: locked pieces lie at the bottom
// in the order they locked, the piece grabbed last lies on top.
const HOME = { x: 0, y: 0 }

const range = n => [...Array(n).keys()]
const count = level => LEVELS[level].cols * LEVELS[level].rows

export const introState = (level = 12) => ({
  mode: "intro",
  level,
  offsets: Array(count(level)).fill(HOME),
  placed: range(count(level)),
  loose: [],
  active: null,
  moves: 0,
  lastNudged: null,
  startedAt: null,
  time: null,
})

// Keeps the previous paint order when the level is unchanged: re-ordering DOM
// nodes would cancel the transition that scatters the pieces.
export const newGame = (prev, level, seed) => ({
  ...introState(level),
  mode: "playing",
  offsets: shuffleLayout(seed, LEVELS[level]),
  placed: [],
  loose:
    prev.level === level
      ? [...prev.placed, ...prev.loose]
      : range(count(level)),
})

// The clock starts with the first piece touched, not when the board appears.
const touch = (state, now) => ({
  ...state,
  startedAt: state.startedAt === null ? now : state.startedAt,
})

export const move = (state, index, offset) => ({
  ...state,
  offsets: state.offsets.map((o, i) => (i === index ? offset : o)),
})

const settle = (state, index, now) => {
  if (!isHome(state.offsets[index])) {
    const back = clampToBoard(state.offsets[index], index, LEVELS[state.level])
    return move(state, index, back)
  }
  const next = {
    ...move(state, index, HOME),
    placed: [...state.placed, index],
    loose: state.loose.filter(i => i !== index),
  }
  return next.loose.length > 0
    ? next
    : { ...next, mode: "solved", time: now - next.startedAt }
}

export const grab = (state, index, now) => ({
  ...touch(state, now),
  active: index,
  lastNudged: null,
  loose: [...state.loose.filter(i => i !== index), index],
})

// `origin` is where the drag began: a click without movement is not a move.
export const drop = (state, index, origin, now) => {
  const { x, y } = state.offsets[index]
  const moved = x !== origin.x || y !== origin.y
  return settle(
    { ...state, active: null, moves: state.moves + (moved ? 1 : 0) },
    index,
    now
  )
}

// Keyboard step. Consecutive steps of one piece count as a single move.
export const nudge = (state, index, dx, dy, now) => {
  const { x, y } = state.offsets[index]
  return settle(
    {
      ...move(touch(state, now), index, { x: x + dx, y: y + dy }),
      moves: state.moves + (state.lastNudged === index ? 0 : 1),
      lastNudged: index,
    },
    index,
    now
  )
}

// "Solve for me": no time, so no score.
export const solveAll = state => ({
  ...state,
  mode: "solved",
  offsets: state.offsets.map(() => HOME),
  placed: [...state.placed, ...state.loose],
  loose: [],
  active: null,
  time: null,
})

export const formatTime = ms => {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

// Best time per level. Takes a getter because merely reading
// window.localStorage throws when storage is blocked; null = no record kept.
export const recordBest = (getStorage, level, time) => {
  const key = `puzzle-best-${level}`
  try {
    const saved = Number(getStorage().getItem(key))
    const hasBest = Number.isFinite(saved) && saved > 0
    if (hasBest && saved <= time) return { best: saved, isNew: false }
    getStorage().setItem(key, String(time))
    return { best: time, isNew: true }
  } catch {
    return null
  }
}
