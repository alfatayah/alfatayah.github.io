import { test } from "node:test"
import assert from "node:assert/strict"
import {
  drop,
  formatTime,
  grab,
  introState,
  move,
  newGame,
  nudge,
  recordBest,
  solveAll,
} from "../src/components/hero/puzzleGame.mjs"

const HOME = { x: 0, y: 0 }
const start = (level = 12) => newGame(introState(), level, 1)
const place = (s, i, now) => {
  const origin = s.offsets[i]
  return drop(move(grab(s, i, now), i, { x: 5, y: -5 }), i, origin, now)
}

for (const level of [12, 24]) {
  test(`${level} pieces: placing every piece wins with time and moves`, () => {
    let s = start(level)
    assert.equal(s.loose.length, level)
    for (let i = 0; i < level; i++) s = place(s, i, 1000 + i * 500)
    assert.equal(s.mode, "solved")
    assert.equal(s.moves, level)
    assert.equal(s.time, (level - 1) * 500)
    assert.ok(s.offsets.every(o => o.x === 0 && o.y === 0))
  })
}

test("a grabbed piece comes to the top, a locked one goes below loose ones", () => {
  const s = grab(start(), 3, 0)
  assert.equal(s.loose.at(-1), 3)
  const after = place(start(), 7, 0)
  assert.deepEqual(after.placed, [7])
  assert.ok(!after.loose.includes(7))
})

test("a click without movement is not a move", () => {
  const s = start()
  assert.equal(drop(grab(s, 0, 0), 0, s.offsets[0], 0).moves, 0)
})

test("a piece dropped outside the board comes back inside", () => {
  const s = start()
  const out = move(grab(s, 0, 0), 0, { x: 5000, y: -5000 })
  assert.deepEqual(drop(out, 0, s.offsets[0], 0).offsets[0], { x: 360, y: 0 })
})

test("arrow steps on one piece are one move and lock it near home", () => {
  let s = move(start(), 0, { x: 40, y: 0 })
  s = nudge(s, 0, -10, 0, 0)
  assert.equal(s.placed.length, 0)
  s = nudge(nudge(s, 0, -10, 0, 0), 0, -10, 0, 0)
  assert.deepEqual(s.placed, [0])
  assert.equal(s.moves, 1)
  assert.deepEqual(s.offsets[0], HOME)
})

test("solveAll finishes without a time, so it can never be a record", () => {
  const s = solveAll(place(start(), 4, 0))
  assert.equal(s.mode, "solved")
  assert.equal(s.time, null)
  assert.equal(s.placed.length, 12)
})

test("a new game on the same level keeps the paint order", () => {
  const s = solveAll(place(start(), 4, 0))
  assert.deepEqual(newGame(s, 12, 2).loose, s.placed)
  assert.equal(newGame(s, 24, 2).loose.length, 24)
})

test("formatTime", () => {
  assert.equal(formatTime(0), "0:00")
  assert.equal(formatTime(42999), "0:42")
  assert.equal(formatTime(605000), "10:05")
})

test("recordBest keeps the fastest time and survives bad or blocked storage", () => {
  const m = new Map()
  const get = () => ({
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
  })
  assert.deepEqual(recordBest(get, 12, 5000), { best: 5000, isNew: true })
  assert.deepEqual(recordBest(get, 12, 6000), { best: 5000, isNew: false })
  assert.deepEqual(recordBest(get, 12, 4000), { best: 4000, isNew: true })
  assert.deepEqual(recordBest(get, 24, 9000), { best: 9000, isNew: true })
  m.set("puzzle-best-12", "garbage")
  assert.deepEqual(recordBest(get, 12, 7000), { best: 7000, isNew: true })
  const blocked = () => {
    throw new Error("SecurityError")
  }
  assert.equal(recordBest(blocked, 12, 1), null)
})
