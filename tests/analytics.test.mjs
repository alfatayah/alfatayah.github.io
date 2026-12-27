import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import vm from "node:vm"

const code = readFileSync(new URL("../static/analytics.js", import.meta.url), "utf8")

// Runs the script on a minimal page; returns what it added to <head>.
const run = (hostname, choice) => {
  const scripts = []
  const element = () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {}, remove() {} })
  const window = {}
  vm.runInNewContext(code, {
    window,
    location: { hostname, pathname: "/" },
    localStorage: { getItem: () => choice ?? null, setItem() {} },
    document: {
      createElement: element,
      addEventListener() {},
      head: { appendChild: el => scripts.push(el.src) },
      body: { appendChild() {} },
      cookie: "",
    },
  })
  return { window, scripts }
}

test("nothing is sent before the visitor agrees", () => {
  for (const choice of [undefined, "no"]) {
    const { window, scripts } = run("alfatayah.id", choice)
    window.siteTrack("view_work")
    assert.deepEqual(scripts, [], String(choice))
    assert.equal(window.dataLayer, undefined)
  }
})

test("agreeing loads Google Analytics and events reach it", () => {
  const { window, scripts } = run("alfatayah.id", "yes")
  assert.match(scripts[0], /gtag\/js\?id=G-/)
  window.siteTrack("view_work")
  assert.equal(window.dataLayer.at(-1)[1], "view_work")
})

test("copies of the site elsewhere stay out of the numbers", () => {
  const { window, scripts } = run("localhost", "yes")
  assert.deepEqual(scripts, [])
  assert.equal(window.siteTrack, undefined)
})
