/*
 * Google Analytics 4, loaded only after the visitor agrees. One file for the
 * React pages and the static daily log. Clicks are read from data-track
 * attributes; other code reports through window.siteTrack.
 */
;(function () {
  "use strict"

  var GA_ID = "G-86XF6GF8RV"
  var KEY = "analytics-consent" // "yes" or "no"
  var TEXT = {
    en: {
      ask: "May I use Google Analytics to count visits? It sets cookies and sends usage data to Google.",
      yes: "Allow",
      no: "No thanks",
      settings: "Cookie settings",
    },
    id: {
      ask: "Boleh saya pakai Google Analytics untuk menghitung kunjungan? Ia memasang cookie dan mengirim data pemakaian ke Google.",
      yes: "Boleh",
      no: "Tidak",
      settings: "Pengaturan cookie",
    },
  }
  var FONT = "font:14px/1.45 Inter,system-ui,sans-serif;"
  var banner = null

  // local and test copies must not add to the numbers
  if (location.hostname !== "alfatayah.id") return

  function words() {
    return /^\/id(\/|$)/.test(location.pathname) ? TEXT.id : TEXT.en
  }

  function saved() {
    try { return localStorage.getItem(KEY) } catch (e) { return null }
  }

  function load() {
    if (window.gtag) return
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag("js", new Date())
    window.gtag("config", GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    })
    var script = document.createElement("script")
    script.async = true
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID
    document.head.appendChild(script)
  }

  function close() {
    if (banner) banner.remove()
    banner = null
  }

  function choose(value) {
    try { localStorage.setItem(KEY, value) } catch (e) {}
    close()
    if (value === "yes") return load()
    if (!window.gtag) return
    // withdrawn after agreeing: drop its cookies and start the page without it
    window["ga-disable-" + GA_ID] = true
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim()
      if (/^_ga/.test(name)) document.cookie = name + "=; Max-Age=0; path=/; domain=.alfatayah.id"
    })
    location.reload()
  }

  function button(label, css, onClick) {
    var el = document.createElement("button")
    el.type = "button"
    el.textContent = label
    el.style.cssText = FONT + "cursor:pointer;" + css
    el.addEventListener("click", onClick)
    return el
  }

  function show() {
    close()
    var t = words()
    banner = document.createElement("div")
    banner.setAttribute("role", "region")
    banner.setAttribute("aria-label", t.settings)
    banner.style.cssText = FONT + "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:420px;margin:0 auto;z-index:1000;background:#fff;color:#111;border:1px solid #d9d9d9;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.16);padding:14px 16px"
    var ask = document.createElement("p")
    ask.textContent = t.ask
    ask.style.cssText = "margin:0 0 12px"
    var row = document.createElement("div")
    row.style.cssText = "display:flex;gap:10px"
    // both answers look and weigh the same
    var same = "flex:1;padding:10px;border:1px solid #111;border-radius:8px;background:#fff;color:#111;font-weight:600"
    row.appendChild(button(t.no, same, function () { choose("no") }))
    row.appendChild(button(t.yes, same, function () { choose("yes") }))
    banner.appendChild(ask)
    banner.appendChild(row)
    document.body.appendChild(banner)
  }

  window.siteTrack = function (name, params) {
    if (window.gtag) window.gtag("event", name, params || {})
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]")
    if (!el) return
    var label = el.getAttribute("data-track-label")
    window.siteTrack(el.getAttribute("data-track"), label ? { label: label } : {})
  }, true)

  document.body.appendChild(
    button(words().settings, "display:block;margin:0 auto;padding:12px;background:none;border:0;color:#666;text-decoration:underline", show)
  )
  if (saved() === "yes") load()
  else if (saved() !== "no") show()
})()
