import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import {
  FIGURE,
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
  slam,
  stacks,
  step,
  tidy,
} from "../src/components/hero/tableScene.mjs"

const SIZES = {
  desktop: [1280, 650, { l: 130, t: 44, r: 630, b: 270 }],
  tablet: [820, 1030, { l: 40, t: 44, r: 440, b: 260 }],
  phone: [390, 736, { l: 20, t: 20, r: 370, b: 220 }],
}
const table = (size = "desktop") => {
  const [w, h, copy] = SIZES[size]
  const t = newTable()
  resize(t, w, h, copy, { l: 0, t: h - 66, r: 330, b: h })
  return t
}
const settle = t => {
  for (let i = 0; i < 1500; i++) if (!step(t)) return i
  assert.fail("the table never comes to rest")
}
const inside = t => {
  for (const p of t.toys) {
    assert.ok(p.x >= 0 && p.x <= t.w, `toy ${p.i} x ${p.x}`)
    assert.ok(p.y >= 0 && p.y <= t.h, `toy ${p.i} y ${p.y}`)
  }
}

test("every toy has its images", () => {
  const has = n =>
    assert.ok(
      existsSync(new URL(`../static/toys/${n}.webp`, import.meta.url)),
      n
    )
  for (const i of TOYS.keys())
    if (i !== FIGURE)
      for (const n of [`o${i}0`, `o${i}1`, `h${i}0`, `h${i}1`]) has(n)
  for (const n of ["figure", "fh", "g1", "g2", "g3", "g6", "g8", "g13"]) has(n)
  assert.equal(TOYS.length, 14)
})

test("toys drop in, come to rest and leave the heading free", () => {
  for (const size of Object.keys(SIZES)) {
    const t = table(size)
    dropIn(t)
    settle(t)
    inside(t)
    for (const p of t.toys) {
      assert.equal(p.lift, 0)
      const cy = p.y - t.k * 70
      const { l, r, t: top, b } = t.copy
      assert.ok(!(p.x > l && p.x < r && cy > top && cy < b), `${size} ${p.i}`)
    }
  }
})

test("a slam or a throw keeps every toy on the table", () => {
  for (const size of Object.keys(SIZES)) {
    const t = table(size)
    slam(t, t.w / 2, t.h / 2)
    assert.ok(t.toys.some(p => p.vlift > 5))
    settle(t)
    inside(t)
    t.held = t.toys[4]
    for (let x = t.w; x > -400; x -= 90) drag(t, t.held, x, 100)
    release(t)
    settle(t)
    inside(t)
  }
})

test("a pair counts once, and only while one of its toys is held", () => {
  const t = table()
  PAIRS.forEach(({ toys: [a, b] }, j) => {
    const { x, y } = t.toys[b]
    drag(t, t.toys[a], x - 10, y)
    assert.equal(newPair(t), -1)
    t.held = t.toys[a]
    assert.equal(newPair(t), j)
    assert.equal(newPair(t), -1)
    // park it away from the others before the next pair
    drag(t, t.held, 100, 560)
    t.held = null
  })
  assert.equal(t.found.size, 3)
})

test("toys go back to their place after a card closes", () => {
  const CARDS = {
    desktop: { l: 790, t: 100, r: 1110, b: 500 },
    tablet: { l: 460, t: 315, r: 780, b: 715 },
    phone: { l: 35, t: 366, r: 355, b: 666 },
  }
  for (const size of Object.keys(SIZES))
    for (const i of TOYS.keys()) {
      const t = table(size)
      settle(t)
      const before = t.toys.map(p => [p.x, p.y])
      openToy(t, t.toys[i])
      t.card = CARDS[size]
      settle(t)
      closeToy(t)
      settle(t)
      t.toys.forEach((p, j) =>
        assert.ok(
          Math.hypot(p.x - before[j][0], p.y - before[j][1]) < 40,
          `${size}: card ${i}, toy ${j}`
        )
      )
    }
})

test("tidy sorts by the project tags, mess undoes it", () => {
  const rows = stacks([
    { id: 1, tags: ["Laravel", "MySQL"] },
    { id: 2, tags: ["React Native", "REST API"] },
    { id: 4, tags: ["React", "Express"] },
    { id: 8, tags: ["React Native", "Express"] },
    { id: 9, tags: ["Laravel", "React"] }, // in one row only
    { id: 12, tags: ["n8n"] },
  ])
  assert.deepEqual(
    rows.map(r => r.toys),
    [[3, 10], [0], [1, 7], [13]]
  )
  const t = table()
  tidy(t, rows)
  t.goals.forEach(([x, y]) => assert.ok(x > 0 && x < t.w && y > 0 && y < t.h))
  const full = [[3, 5, 10, 11], [0, 2, 4, 6, 12], [1, 7], [13]].map(toys => ({
    toys,
  }))
  tidy(t, full)
  settle(t)
  t.toys.forEach((p, i) => assert.ok(Math.abs(p.x - t.goals[i][0]) < 4, `${i}`))
  mess(t, true)
  settle(t)
  inside(t)
})

test("the figure looks towards the pointer", () => {
  const t = table()
  const { x, y } = t.toys[FIGURE]
  assert.equal(facing(t, null), 6)
  assert.ok(facing(t, { x: x - 900, y }) <= 1)
  assert.ok(facing(t, { x: x + 900, y }) >= 11)
  assert.equal(facing(t, { x, y: y + 100 }), 6)
})

test("on a short phone every toy starts between the copy and the buttons", () => {
  // visible stage of an iPhone 14 and an iPhone SE, browser bars included
  for (const [w, h, b] of [
    [390, 599, 170],
    [375, 500, 180],
  ]) {
    const t = newTable()
    resize(t, w, h, { l: 20, t: 20, r: w - 20, b }, { l: 0, t: h, r: w, b: h })
    for (const p of t.toys) {
      assert.ok(p.y <= h - 72, `${h}: toy ${p.i} under the buttons (${p.y})`)
      assert.ok(p.y - t.k * 200 >= b - 1, `${h}: toy ${p.i} on the copy`)
    }
    for (const a of t.toys)
      for (const c of t.toys)
        if (a.i < c.i)
          assert.ok(
            Math.hypot(a.x - c.x, (a.y - c.y) * 1.3) > t.r * 1.5,
            `${h}: toys ${a.i} and ${c.i} overlap`
          )
  }
})
