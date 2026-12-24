import { test } from "node:test"
import assert from "node:assert/strict"
import {
  HERO_ROLES,
  ROLE_LEAD,
  rolesSentence,
} from "../src/components/hero/heroRoles.mjs"

test("exactly five roles, each short enough for one line", () => {
  // workflowScene.roleAt points at these by index
  assert.equal(HERO_ROLES.length, 5)
  for (const r of HERO_ROLES) assert.ok(r.length <= 24, r)
  assert.equal(ROLE_LEAD, "I build")
})

test("rolesSentence joins with commas and a final 'and'", () => {
  assert.equal(
    rolesSentence(),
    "I build AI automations, React Native apps, Laravel backends, n8n workflows and Express APIs."
  )
  assert.equal(
    rolesSentence(["apps", "APIs"], "I ship"),
    "I ship apps and APIs."
  )
  assert.equal(rolesSentence(["apps"]), "I build apps.")
})
