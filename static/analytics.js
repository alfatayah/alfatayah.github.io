/*
 * Google Analytics 4. One file for the React pages and the static daily log.
 * Clicks are read from data-track attributes; other code reports through
 * window.siteTrack.
 */
;(function () {
  "use strict"

  var GA_ID = "G-86XF6GF8RV"

  // local and test copies must not add to the numbers
  if (location.hostname !== "alfatayah.id") return
  // the consent banner this site once had: a "no" given there still holds
  try { if (localStorage.getItem("analytics-consent") === "no") return } catch (e) {}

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

  window.siteTrack = function (name, params) {
    window.gtag("event", name, params || {})
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]")
    if (!el) return
    var label = el.getAttribute("data-track-label")
    window.siteTrack(el.getAttribute("data-track"), label ? { label: label } : {})
  }, true)
})()
