/**
 * Gatsby's server rendering APIs.
 *
 * See: https://www.gatsbyjs.com/docs/ssr-apis/
 */
const React = require("react")

const FONT =
  "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"

// Only with ?cek in the address: shows on screen what the phone sees, for a
// fault that appears nowhere else. Old-style JavaScript so any iPhone runs it.
const CHECK = String.raw`
(function () {
  if (!/[?&]cek(=|&|$)/.test(location.search)) return
  var log = [], early = "?", box
  function add(s) {
    s = String(s).slice(0, 220)
    if (log.length < 8 && log.indexOf(s) < 0) log.push(s)
  }
  addEventListener("error", function (e) {
    if (e.target && e.target !== window) add("gagal muat: " + (e.target.src || e.target.href))
    else add("error: " + e.message + " @ " + String(e.filename).split("/").pop() + ":" + e.lineno + ":" + e.colno)
  }, true)
  addEventListener("unhandledrejection", function (e) {
    add("promise: " + ((e.reason && e.reason.message) || e.reason))
  })
  var real = console.error
  console.error = function () {
    add("console: " + Array.prototype.join.call(arguments, " "))
    return real.apply(console, arguments)
  }
  function text() {
    var r = document.getElementById("___gatsby")
    return r ? r.innerText.length : "tidak ada"
  }
  addEventListener("DOMContentLoaded", function () { early = text() })
  setInterval(function () {
    if (!document.body) return
    if (!box) {
      box = document.createElement("pre")
      box.id = "cek"
      box.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:60%;overflow:auto;margin:0;padding:12px;z-index:2147483647;background:#111;color:#fff;font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-all"
      document.documentElement.appendChild(box)
    }
    var nav = document.querySelector(".navbar-container")
    var top = document.elementFromPoint(innerWidth / 2, 30)
    var paint = performance.getEntriesByType("paint").map(function (p) { return Math.round(p.startTime) + " ms" })
    box.textContent = [
      "MODE CEK - kirim tangkapan layar ini",
      navigator.userAgent,
      "layar " + innerWidth + "x" + innerHeight + ", detik ke-" + Math.round(performance.now() / 1000),
      "digambar: " + (paint.join(", ") || "belum"),
      "teks halaman: awal " + early + ", sekarang " + text(),
      "navbar: " + (nav ? "posisi " + Math.round(nav.getBoundingClientRect().top) + ", opacity " + getComputedStyle(nav).opacity : "hilang"),
      "di atas layar: " + (top ? top.tagName + "." + String(top.className).slice(0, 40) : "kosong"),
      "meja siap: " + (document.querySelector(".is-ready") ? "ya" : "belum")
    ].concat(log.length ? log : ["tidak ada error"]).join("\n")
  }, 1000)
})()
`

// The font stylesheet must not hold back the first paint: as a plain <link>, a
// slow Google Fonts answer left the whole page blank. It is added as a print
// stylesheet, which no browser waits for, and switched on once it has arrived;
// until then the text shows in the system font.
exports.onRenderBody = ({ setHeadComponents, setPostBodyComponents }) => {
  setPostBodyComponents([<script key="analytics" src="/analytics.js?v=2" defer />])
  setHeadComponents([
    <script
      key="inter"
      dangerouslySetInnerHTML={{
        __html: `var l=document.createElement("link");l.rel="stylesheet";l.media="print";l.onload=function(){l.media="all"};l.href=${JSON.stringify(
          FONT
        )};document.head.appendChild(l)`,
      }}
    />,
    <script key="cek" dangerouslySetInnerHTML={{ __html: CHECK }} />,
    <noscript key="inter-noscript">
      <link rel="stylesheet" href={FONT} />
    </noscript>,
  ])
}
