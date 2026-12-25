import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { ID } from "../src/i18n.mjs"
import { PAIRS, stacks } from "../src/components/hero/tableScene.mjs"
import {
  HERO_ROLES,
  ROLE_LEAD,
  rolesSentence,
} from "../src/components/hero/heroRoles.mjs"

const dir = new URL("../src/components/", import.meta.url)
const code = readdirSync(dir, { recursive: true })
  .filter(f => f.endsWith(".js"))
  .map(f => readFileSync(new URL(f.replaceAll("\\", "/"), dir), "utf8"))
  .join("\n")
const data = readFileSync(
  new URL("../src/yourdata.js", import.meta.url),
  "utf8"
)
const all = (text, re) => [...text.matchAll(re)].map(m => JSON.parse(m[1]))

const used = new Set([
  // t("...") and both sides of t(x ? "..." : "...")
  ...[...code.matchAll(/\bt\(([^()]*)\)/g)].flatMap(m =>
    all(m[1], /("(?:[^"\\]|\\.)*")/g)
  ),
  ...all(code, /\b(?:title|text): ("(?:[^"\\]|\\.)*")/g),
  ...all(
    data,
    /\b(?:headerTitle|headerParagraph|aboutText|contactSubHeading|para|text):\s*("(?:[^"\\]|\\.)*")/g
  ),
  ...all(data.split("services:")[1].split("],\n\n")[0], /title: ("[^"]*")/g),
  ...PAIRS.flatMap(p => [p.title, p.text]),
  ...stacks([]).map(s => s.name),
  ...HERO_ROLES,
  ROLE_LEAD,
  rolesSentence(),
])
// product names are the same in both languages
all(data.split("skills:")[1], /para: ("[^"]*")/g).forEach(s => used.delete(s))

test("every text on the page has an Indonesian version", () => {
  assert.ok(used.size > 60, `only ${used.size} texts found`)
  assert.deepEqual(
    [...used].filter(s => !ID[s]),
    []
  )
})

test("the dictionary holds nothing the page no longer shows", () => {
  assert.deepEqual(
    Object.keys(ID).filter(s => !used.has(s)),
    []
  )
})
