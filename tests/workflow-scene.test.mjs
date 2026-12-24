import { test } from "node:test"
import assert from "node:assert/strict"
import {
  END,
  FLOW,
  NAMES,
  bubbles,
  move,
  newSim,
  pick,
  pointOn,
  roleAt,
  start,
  step,
  steps,
  swap,
  toggle,
  wire,
} from "../src/components/hero/workflowScene.mjs"
import { HERO_ROLES } from "../src/components/hero/heroRoles.mjs"

const run = (sim, seconds) => {
  for (let i = 0; i < seconds * 50; i++) step(sim, 0.02)
}

test("the role line follows the step on screen", () => {
  const sim = newSim()
  const roles = [0, 2.5, 4.5, 6].map(t => HERO_ROLES[roleAt({ ...sim, t })])
  assert.deepEqual(roles, [
    "n8n workflows",
    "AI automations",
    "Laravel backends",
    "React Native apps",
  ])
  for (const name of NAMES)
    for (const [, title, , , , role] of FLOW[name].backends)
      assert.ok(HERO_ROLES[role].startsWith(title), title)
})

test("watching alone shows every service", () => {
  const sim = newSim()
  const seen = NAMES.flatMap(name => steps({ ...sim, name }).slice(1))
  assert.equal(new Set(seen.map(([, title]) => title)).size, 6)
})

test("swapping a node reruns the flow from that node", () => {
  const sim = newSim()
  pick(sim, "Chat")
  run(sim, END)
  swap(sim, 2)
  assert.equal(steps(sim)[2][1], "Express")
  assert.deepEqual([sim.t, sim.playing, sim.auto], [3.4, true, false])
  assert.deepEqual(sim.history, ["Camera, Sat"])
  swap(sim, 1)
  assert.equal(steps(sim)[1][1], "pgvector")
  assert.equal(sim.t, 1.4)
  swap(sim, 2)
  swap(sim, 2)
  assert.equal(steps(sim)[2][1], "Laravel", "options wrap around")
  assert.equal(
    sim.t,
    1.4,
    "a step the data has not reached does not skip ahead"
  )
  swap(sim, 0)
  assert.deepEqual([sim.name, sim.t], ["Form", 0])
})

test("swapping with reduced motion shows the result at once", () => {
  const sim = newSim()
  pick(sim, "Chat", true)
  swap(sim, 1, true)
  assert.deepEqual([sim.t, sim.playing, sim.history], [END, false, []])
})

test("left alone, scenes follow each other and fill the phone list", () => {
  const sim = newSim()
  sim.playing = true
  run(sim, END + 0.1)
  assert.equal(sim.name, NAMES[1])
  assert.deepEqual(sim.history, ["Camera, Sat"])
  assert.ok(sim.playing)
})

test("a picked scene plays once and stays", () => {
  const sim = newSim()
  pick(sim, "Schedule")
  run(sim, END + 1)
  assert.deepEqual([sim.name, sim.t, sim.playing], ["Schedule", END, false])
})

test("run button pauses, resumes, then replays", () => {
  const sim = newSim()
  pick(sim, "Chat")
  run(sim, 1)
  toggle(sim)
  const at = sim.t
  run(sim, 1)
  assert.equal(sim.t, at)
  toggle(sim)
  assert.ok(sim.playing)
  run(sim, END)
  toggle(sim)
  assert.deepEqual([sim.t, sim.playing], [0, true])
})

test("reduced motion lands on the last frame and never plays", () => {
  const sim = newSim()
  pick(sim, "Form", true)
  assert.deepEqual([sim.t, sim.playing], [END, false])
  toggle(sim, true)
  toggle(sim, true)
  assert.deepEqual(sim.history, [], "Run again must not stack copies")
  move(sim, 1, 100, 100, true)
  assert.equal(step(sim, 0.02), false)
})

test("a hidden canvas does not advance", () => {
  const sim = newSim()
  sim.playing = true
  assert.equal(step(sim, 0.02, false), false)
  assert.equal(sim.t, 0)
})

test("dragging is kept on the canvas and bends only its own wires", () => {
  const sim = newSim()
  move(sim, 0, -500, 900)
  assert.deepEqual(sim.pos[0], [8, 246])
  assert.deepEqual(
    sim.sag.map(g => g.s !== 0),
    [true, false, false]
  )
  run(sim, 6)
  assert.deepEqual(
    sim.sag.map(g => g.s),
    [0, 0, 0]
  )
})

test("wires run from one node to the next in both layouts", () => {
  const sim = newSim()
  for (const wide of [true, false]) {
    const w = wire(sim, 0, wide)
    assert.deepEqual(pointOn(w, 0), w[0])
    assert.deepEqual(pointOn(w, 1), w[3])
  }
})

test("bubbles all show at home, and step aside when a node is on them", () => {
  for (const name of NAMES) {
    const sim = newSim()
    pick(sim, name, true)
    for (let k = 0; k < 3; k++) {
      assert.deepEqual(
        bubbles(sim).map(b => b.opacity),
        [1, 1, 1],
        name
      )
      swap(sim, 1, true)
      swap(sim, 2, true)
    }
    move(sim, 1, 14, 186, true)
    assert.equal(bubbles(sim)[0].opacity, 0, name)
  }
})
