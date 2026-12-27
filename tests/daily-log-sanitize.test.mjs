import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const { copySafe } = createRequire(import.meta.url)(
  "../static/daily-log/daily-log.js"
);

// The smallest DOM that copySafe needs.
const el = (tag, attrs = {}, ...childNodes) => ({
  nodeType: 1,
  nodeName: tag.toUpperCase(),
  getAttribute: (name) => attrs[name] ?? null,
  childNodes,
});
const txt = (nodeValue) => ({ nodeType: 3, nodeValue });
const doc = {
  createTextNode: txt,
  createElement: (tag) => ({
    tag,
    attrs: {},
    childNodes: [],
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
    appendChild(child) {
      this.childNodes.push(child);
    },
  }),
};

const html = (node) =>
  node.nodeType === 3
    ? node.nodeValue
    : `<${node.tag}${Object.entries(node.attrs)
        .map(([name, value]) => ` ${name}="${value}"`)
        .join("")}>${node.childNodes.map(html).join("")}</${node.tag}>`;

const clean = (...nodes) => {
  const out = doc.createElement("root");
  copySafe(doc, el("body", {}, ...nodes), out);
  return out.childNodes.map(html).join("");
};

test("keeps what the published posts use", () => {
  assert.equal(
    clean(
      el(
        "div",
        {},
        el("strong", {}, txt("a")),
        el("br"),
        el("code", {}, txt("b"))
      ),
      el(
        "ol",
        {},
        el("li", { "data-list": "bullet", class: "ql-indent-1" }, txt("c"))
      ),
      el("img", { src: "https://example.com/x.png", alt: "x" })
    ),
    "<div><strong>a</strong><br></br><code>b</code></div>" +
      '<ol><li class="ql-indent-1" data-list="bullet">c</li></ol>' +
      '<img src="https://example.com/x.png" alt="x"></img>'
  );
});

test("drops scripts and embedded content whole, comments too", () => {
  for (const tag of [
    "script",
    "style",
    "iframe",
    "object",
    "svg",
    "math",
    "template",
    "noscript",
  ])
    assert.equal(clean(el(tag, {}, txt("alert(1)"))), "", tag);
  assert.equal(clean({ nodeType: 8, nodeValue: "x" }), "");
});

test("unwraps unknown elements but still cleans their content", () => {
  assert.equal(
    clean(
      el(
        "form",
        { action: "https://evil.example" },
        txt("hi "),
        el("script", {}, txt("x")),
        el("p", {}, txt("there"))
      )
    ),
    "hi <p>there</p>"
  );
});

test("drops event handlers, styles, ids and foreign classes", () => {
  assert.equal(
    clean(
      el("img", {
        src: "a.png",
        onerror: "alert(1)",
        style: "x",
        id: "y",
        class: "evil ql-align-center",
      })
    ),
    '<img class="ql-align-center" src="a.png"></img>'
  );
});

test("drops addresses with a scheme that can run code", () => {
  for (const href of [
    "javascript:alert(1)",
    " JavaScript:alert(1)",
    "java\tscript:alert(1)",
    "vbscript:x",
    "data:text/html,x",
  ])
    assert.equal(
      clean(el("a", { href }, txt("x"))),
      '<a rel="noopener noreferrer">x</a>',
      href
    );
  assert.equal(
    clean(el("img", { src: "data:image/svg+xml;base64,AAAA" })),
    "<img></img>"
  );
  for (const href of [
    "https://example.com/a:b",
    "mailto:a@example.com",
    "/a",
    "#b",
    "page?x=1:2",
  ])
    assert.equal(
      clean(el("a", { href }, txt("x"))),
      `<a href="${href}" rel="noopener noreferrer">x</a>`,
      href
    );
});
