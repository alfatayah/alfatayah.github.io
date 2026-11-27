/*
 * Daily Log: renders the public daily log list and single posts.
 *
 * The JSON files under data/ are written by Forme (index.json and
 * posts/{slug}.json). Title, date and excerpt are plain text and are always
 * rendered with textContent. Only the post "html" field goes through
 * innerHTML, because Forme already sanitizes it to an allowlist.
 *
 * The logic is in pure functions that take a document, so they can also run
 * under node with a minimal DOM stub (see module.exports at the bottom).
 */
(function (root) {
  "use strict"

  var SLUG_PATTERN = /^\d{4}-\d{2}-\d{2}-\d+$/

  var MESSAGES = {
    empty: "No posts yet.",
    loadError: "Sorry, the daily log could not be loaded. Please try again later.",
    postError: "Sorry, this post could not be loaded. It may have been removed.",
    invalidSlug: "This link is not valid. Please go back to the daily log and pick a post.",
  }

  var UNTITLED = "Untitled"

  function isValidSlug(slug) {
    return typeof slug === "string" && SLUG_PATTERN.test(slug)
  }

  // "2026-10-30" -> "30 October 2026"; falls back to the raw value.
  function formatDate(date) {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return typeof date === "string" ? date : ""
    }
    try {
      var d = new Date(date + "T00:00:00Z")
      if (isNaN(d.getTime())) return date
      return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    } catch (e) {
      return date
    }
  }

  // Title as plain text, with a fallback so a link is never empty.
  function titleText(title) {
    var value = title == null ? "" : String(title).trim()
    return value === "" ? UNTITLED : value
  }

  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild)
  }

  function text(doc, tag, className, value) {
    var el = doc.createElement(tag)
    if (className) el.className = className
    el.textContent = value == null ? "" : String(value)
    return el
  }

  function renderMessage(doc, container, kind, message) {
    clear(container)
    var p = text(doc, "p", "dl-message dl-message-" + kind, message)
    container.appendChild(p)
  }

  function renderIndex(doc, container, data) {
    var posts = data && Array.isArray(data.posts) ? data.posts : null
    if (posts === null) {
      renderMessage(doc, container, "error", MESSAGES.loadError)
      return
    }
    if (posts.length === 0) {
      renderMessage(doc, container, "empty", MESSAGES.empty)
      return
    }

    clear(container)
    var list = doc.createElement("ul")
    list.className = "dl-list"

    posts.forEach(function (post) {
      if (!post || !isValidSlug(post.slug)) return
      var item = doc.createElement("li")
      item.className = "dl-item"

      item.appendChild(text(doc, "p", "dl-date", formatDate(post.date)))

      var h2 = doc.createElement("h2")
      h2.className = "dl-item-title"
      var a = doc.createElement("a")
      a.setAttribute("href", "post.html?slug=" + encodeURIComponent(post.slug))
      a.textContent = titleText(post.title)
      h2.appendChild(a)
      item.appendChild(h2)

      if (post.excerpt) {
        item.appendChild(text(doc, "p", "dl-excerpt", post.excerpt))
      }
      list.appendChild(item)
    })

    if (!list.firstChild) {
      renderMessage(doc, container, "empty", MESSAGES.empty)
      return
    }
    container.appendChild(list)
  }

  /*
   * Image preview (lightbox) for images inside a post body.
   *
   * One overlay is created lazily and reused. Images are discovered at click
   * time, so it works with whatever the sanitized post HTML contains. Images
   * that sit inside a link are left alone so the link keeps working.
   */
  var LIGHTBOX_SWIPE_PX = 50

  function createLightbox(doc) {
    var overlay = doc.createElement("div")
    overlay.className = "dl-lightbox"
    overlay.setAttribute("role", "dialog")
    overlay.setAttribute("aria-modal", "true")
    overlay.setAttribute("aria-label", "Image preview")
    overlay.hidden = true

    function button(className, label, glyph) {
      var b = doc.createElement("button")
      b.type = "button"
      b.className = "dl-lightbox-btn " + className
      b.setAttribute("aria-label", label)
      b.textContent = glyph
      return b
    }

    var stage = doc.createElement("div")
    stage.className = "dl-lightbox-stage"
    var img = doc.createElement("img")
    img.className = "dl-lightbox-img"
    img.alt = ""
    stage.appendChild(img)

    var closeBtn = button("dl-lightbox-close", "Close preview", "×")
    var prevBtn = button("dl-lightbox-prev", "Previous image", "‹")
    var nextBtn = button("dl-lightbox-next", "Next image", "›")
    var counter = doc.createElement("div")
    counter.className = "dl-lightbox-counter"
    counter.setAttribute("aria-live", "polite")

    overlay.appendChild(stage)
    overlay.appendChild(closeBtn)
    overlay.appendChild(prevBtn)
    overlay.appendChild(nextBtn)
    overlay.appendChild(counter)
    doc.body.appendChild(overlay)

    var images = []
    var index = 0
    var lastFocus = null
    var touchX = null

    function show(i) {
      index = (i + images.length) % images.length
      var source = images[index]
      img.src = source.currentSrc || source.src
      img.alt = source.alt || ""
      var many = images.length > 1
      prevBtn.hidden = !many
      nextBtn.hidden = !many
      counter.hidden = !many
      counter.textContent = (index + 1) + " / " + images.length
    }

    function close() {
      if (overlay.hidden) return
      overlay.hidden = true
      img.removeAttribute("src")
      doc.removeEventListener("keydown", onKey, true)
      doc.body.style.overflow = ""
      if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus()
      lastFocus = null
    }

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault()
        close()
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        e.preventDefault()
        show(index - 1)
      } else if (e.key === "ArrowRight" && images.length > 1) {
        e.preventDefault()
        show(index + 1)
      } else if (e.key === "Tab") {
        // Keep focus inside the dialog.
        var focusable = [closeBtn, prevBtn, nextBtn].filter(function (b) {
          return !b.hidden
        })
        var at = focusable.indexOf(doc.activeElement)
        e.preventDefault()
        var next = e.shiftKey ? at - 1 : at + 1
        focusable[(next + focusable.length) % focusable.length].focus()
      }
    }

    overlay.addEventListener("click", function (e) {
      // Backdrop or the empty area around the image closes; the image itself does not.
      if (e.target === overlay || e.target === stage) close()
    })
    closeBtn.addEventListener("click", close)
    prevBtn.addEventListener("click", function () { show(index - 1) })
    nextBtn.addEventListener("click", function () { show(index + 1) })
    overlay.addEventListener("touchstart", function (e) {
      touchX = e.touches.length === 1 ? e.touches[0].clientX : null
    }, { passive: true })
    overlay.addEventListener("touchend", function (e) {
      if (touchX === null || images.length < 2) return
      var dx = e.changedTouches[0].clientX - touchX
      touchX = null
      if (Math.abs(dx) >= LIGHTBOX_SWIPE_PX) show(index + (dx < 0 ? 1 : -1))
    }, { passive: true })

    return {
      open: function (list, start) {
        images = list
        lastFocus = doc.activeElement
        show(start)
        overlay.hidden = false
        doc.body.style.overflow = "hidden"
        doc.addEventListener("keydown", onKey, true)
        closeBtn.focus()
      },
      close: close,
    }
  }

  function enableImagePreview(doc, body) {
    if (typeof body.querySelectorAll !== "function") return
    var lightbox = null

    function previewable(img) {
      return img && img.tagName === "IMG" && !(img.closest && img.closest("a"))
    }

    function open(img) {
      var all = Array.prototype.filter.call(body.querySelectorAll("img"), previewable)
      var at = all.indexOf(img)
      if (at === -1) return
      if (!lightbox) lightbox = createLightbox(doc)
      lightbox.open(all, at)
    }

    Array.prototype.forEach.call(body.querySelectorAll("img"), function (img) {
      if (!previewable(img)) return
      img.classList.add("dl-zoomable")
      img.setAttribute("tabindex", "0")
      img.setAttribute("role", "button")
      img.setAttribute("aria-label", (img.alt ? img.alt + ". " : "") + "Click to enlarge")
    })

    body.addEventListener("click", function (e) {
      if (previewable(e.target)) open(e.target)
    })
    body.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && previewable(e.target)) {
        e.preventDefault()
        open(e.target)
      }
    })
  }

  // post: {id, title, date, html}
  function renderPost(doc, container, post) {
    if (!post || typeof post.html !== "string") {
      renderMessage(doc, container, "error", MESSAGES.postError)
      return
    }
    clear(container)
    var article = doc.createElement("article")
    article.className = "dl-post"
    article.appendChild(text(doc, "p", "dl-date", formatDate(post.date)))
    article.appendChild(text(doc, "h1", "dl-post-title", titleText(post.title)))
    var body = doc.createElement("div")
    body.className = "dl-body"
    body.innerHTML = post.html // already sanitized by Forme (allowlist)
    article.appendChild(body)
    container.appendChild(article)
    enableImagePreview(doc, body)
  }

  // no-cache: revalidate with the server, since GitHub Pages caches files for 10 minutes.
  function fetchJson(fetchFn, url) {
    return fetchFn(url, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status)
      return res.json()
    })
  }

  function loadIndex(doc, container, fetchFn) {
    // catch() after then() so a render exception also shows the friendly message.
    return fetchJson(fetchFn, "data/index.json")
      .then(function (data) {
        renderIndex(doc, container, data)
      })
      .catch(function () {
        renderMessage(doc, container, "error", MESSAGES.loadError)
      })
  }

  // Validates the slug BEFORE any fetch.
  function loadPost(doc, container, fetchFn, slug) {
    if (!isValidSlug(slug)) {
      renderMessage(doc, container, "error", MESSAGES.invalidSlug)
      return Promise.resolve()
    }
    return fetchJson(fetchFn, "data/posts/" + encodeURIComponent(slug) + ".json")
      .then(function (post) {
        renderPost(doc, container, post)
        if (post && typeof post.title === "string" && post.title) {
          doc.title = post.title + " | Daily Log"
        }
      })
      .catch(function () {
        renderMessage(doc, container, "error", MESSAGES.postError)
      })
  }

  var api = {
    MESSAGES: MESSAGES,
    isValidSlug: isValidSlug,
    formatDate: formatDate,
    renderIndex: renderIndex,
    renderPost: renderPost,
    loadIndex: loadIndex,
    loadPost: loadPost,
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api
  }

  if (typeof document !== "undefined" && typeof window !== "undefined") {
    root.DailyLog = api
    var container = document.getElementById("daily-log-app")
    if (container) {
      var page = container.getAttribute("data-page")
      var fetchFn = window.fetch.bind(window)
      if (page === "index") {
        loadIndex(document, container, fetchFn)
      } else if (page === "post") {
        var slug = new URLSearchParams(window.location.search).get("slug")
        loadPost(document, container, fetchFn, slug)
      }
    }
  }
})(typeof window !== "undefined" ? window : this)
