/*
 * Daily Log: renders the public daily log list and single posts.
 *
 * The JSON files under data/ are written by Forme (index.json and
 * posts/{slug}.json). Title, date and excerpt are plain text and are always
 * rendered with textContent. The post "html" field is parsed in an inert
 * document and rebuilt from an allowlist (copySafe), whatever wrote the file.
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
      h2.lang = "id" // the posts are written in Indonesian
      h2.appendChild(a)
      item.appendChild(h2)

      if (post.excerpt) {
        var excerpt = text(doc, "p", "dl-excerpt", post.excerpt)
        excerpt.lang = "id"
        item.appendChild(excerpt)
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

  /*
   * Share buttons. Networks with a web share URL are plain links. Instagram has
   * none, so it copies the link and opens Instagram. Where the browser has the
   * Web Share API (mostly phones), a "Share..." button opens the system sheet.
   */
  function shareLinks(url, title) {
    var u = encodeURIComponent(url)
    var t = encodeURIComponent(title)
    var both = encodeURIComponent(title + " " + url)
    return [
      { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/?text=" + both },
      { id: "threads", label: "Threads", href: "https://www.threads.net/intent/post?text=" + both },
      { id: "x", label: "X", href: "https://twitter.com/intent/tweet?text=" + t + "&url=" + u },
      { id: "facebook", label: "Facebook", href: "https://www.facebook.com/sharer/sharer.php?u=" + u },
      { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/sharing/share-offsite/?url=" + u },
      { id: "telegram", label: "Telegram", href: "https://t.me/share/url?url=" + u + "&text=" + t },
    ]
  }

  function copyText(doc, value) {
    var nav = doc.defaultView && doc.defaultView.navigator
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === "function") {
      return nav.clipboard.writeText(value)
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement("textarea")
      ta.value = value
      ta.setAttribute("readonly", "")
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      doc.body.appendChild(ta)
      ta.select()
      var ok = false
      try { ok = doc.execCommand("copy") } catch (e) { ok = false }
      doc.body.removeChild(ta)
      ok ? resolve() : reject(new Error("copy failed"))
    })
  }

  function renderShare(doc, article, url, title) {
    var win = doc.defaultView
    var wrap = doc.createElement("div")
    wrap.className = "dl-share"
    wrap.appendChild(text(doc, "p", "dl-share-label", "Share this post"))

    var row = doc.createElement("div")
    row.className = "dl-share-row"
    var status = text(doc, "p", "dl-share-status", "")
    status.setAttribute("role", "status")

    var statusTimer = null
    function say(message) {
      status.textContent = message
      if (statusTimer) clearTimeout(statusTimer)
      statusTimer = setTimeout(function () { status.textContent = "" }, 3000)
    }

    function pill(label) {
      var b = doc.createElement("button")
      b.type = "button"
      b.className = "dl-share-btn"
      b.textContent = label
      return b
    }

    function copy(successMessage) {
      return copyText(doc, url).then(
        function () { say(successMessage) },
        function () { say("Could not copy. Please copy the address bar link.") }
      )
    }

    if (win && win.navigator && typeof win.navigator.share === "function") {
      var native = pill("Share…")
      native.addEventListener("click", function () {
        // A cancelled sheet rejects with AbortError; nothing to report.
        win.navigator.share({ title: title, url: url }).catch(function () {})
      })
      row.appendChild(native)
    }

    shareLinks(url, title).forEach(function (s) {
      var a = doc.createElement("a")
      a.className = "dl-share-btn"
      a.setAttribute("href", s.href)
      a.setAttribute("target", "_blank")
      a.setAttribute("rel", "noopener noreferrer")
      a.setAttribute("aria-label", "Share on " + s.label)
      a.textContent = s.label
      row.appendChild(a)
    })

    var insta = pill("Instagram")
    insta.setAttribute("aria-label", "Copy link and open Instagram")
    insta.addEventListener("click", function () {
      copy("Link copied. Paste it in Instagram (story, bio or DM).")
      if (win) win.open("https://www.instagram.com/", "_blank", "noopener,noreferrer")
    })
    row.appendChild(insta)

    var copyBtn = pill("Copy link")
    copyBtn.addEventListener("click", function () { copy("Link copied.") })
    row.appendChild(copyBtn)

    wrap.appendChild(row)
    wrap.appendChild(status)
    article.appendChild(wrap)
  }

  // Elements a post may use. Any other element keeps only its content.
  var TAGS = /^(a|b|blockquote|br|code|div|em|h[1-6]|hr|i|img|li|ol|p|pre|s|span|strong|sub|sup|u|ul)$/
  // Elements dropped together with their content.
  var DROPPED = /^(iframe|math|noscript|object|script|style|svg|template)$/

  // No scheme (a relative address), or one of http, https and mailto.
  function isSafeUrl(value) {
    var compact = value.replace(/[\u0000-\u0020]/g, "") // browsers skip these
    return /^(https?:|mailto:)/i.test(compact) || !/^[^\/?#]*:/.test(compact)
  }

  function copyAttributes(from, to, tag) {
    function keep(name, ok) {
      var value = from.getAttribute(name)
      if (value !== null && ok(value)) to.setAttribute(name, value)
    }
    function any() { return true }
    function digits(v) { return /^\d+%?$/.test(v) }

    // only the editor's own layout classes, such as ql-align-center
    var classes = (from.getAttribute("class") || "").split(/\s+/).filter(function (c) {
      return /^ql-[a-z0-9-]+$/.test(c)
    })
    if (classes.length) to.setAttribute("class", classes.join(" "))
    keep("data-list", function (v) { return /^[a-z]+$/.test(v) })

    if (tag === "a") {
      keep("href", isSafeUrl)
      keep("title", any)
      if (from.getAttribute("target") === "_blank") to.setAttribute("target", "_blank")
      to.setAttribute("rel", "noopener noreferrer")
    } else if (tag === "img") {
      keep("src", function (v) {
        return isSafeUrl(v) || /^data:image\/(gif|jpeg|png|webp);base64,/i.test(v)
      })
      keep("alt", any)
      keep("title", any)
      keep("width", digits)
      keep("height", digits)
    }
  }

  // Rebuilds the children of `from` inside `to`. Nothing is moved or re-parsed:
  // every node on the page is created here.
  function copySafe(doc, from, to) {
    Array.prototype.forEach.call(from.childNodes, function (node) {
      if (node.nodeType === 3) {
        to.appendChild(doc.createTextNode(node.nodeValue))
        return
      }
      if (node.nodeType !== 1) return // comments and the like
      var tag = node.nodeName.toLowerCase()
      if (DROPPED.test(tag)) return
      if (!TAGS.test(tag)) {
        copySafe(doc, node, to)
        return
      }
      var el = doc.createElement(tag)
      copyAttributes(node, el, tag)
      copySafe(doc, node, el)
      to.appendChild(el)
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
    var heading = text(doc, "h1", "dl-post-title", titleText(post.title))
    heading.lang = "id"
    article.appendChild(heading)
    var body = doc.createElement("div")
    body.className = "dl-body"
    body.lang = "id"
    var parser = new doc.defaultView.DOMParser() // runs no script, loads nothing
    copySafe(doc, parser.parseFromString(post.html, "text/html").body, body)
    article.appendChild(body)
    container.appendChild(article)
    enableImagePreview(doc, body)
    var loc = doc.location
    if (loc && loc.href) {
      renderShare(doc, article, loc.href.split("#")[0], titleText(post.title))
    }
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
    shareLinks: shareLinks,
    formatDate: formatDate,
    renderIndex: renderIndex,
    renderPost: renderPost,
    copySafe: copySafe,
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
