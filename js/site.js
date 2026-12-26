/* Phone number kept out of served HTML: digits live here in split parts.
   Call/Text links get their hrefs only when this script runs. */
(function () {
  var PHONE_A = '406', PHONE_B = '369', PHONE_C = '0838';
  var PHONE_DIGITS = PHONE_A + PHONE_B + PHONE_C;
  try {
    document.querySelectorAll('[data-call]').forEach(function (el) {
      el.href = 'tel:+1' + PHONE_DIGITS;
    });
    document.querySelectorAll('[data-text]').forEach(function (el) {
      el.href = 'sms:+1' + PHONE_DIGITS;
    });
    var reveal = document.querySelector('.reveal-number');
    if (reveal) {
      reveal.addEventListener('click', function () {
        var link = document.createElement('a');
        link.className = 'btn btn-dark reveal-number revealed';
        link.href = 'tel:+1' + PHONE_DIGITS;
        link.textContent = '(' + PHONE_A + ') ' + PHONE_B + '-' + PHONE_C;
        reveal.replaceWith(link);
      });
    }
  } catch (e) {}
})();
(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  document.documentElement.classList.add("js");

  var THEME_KEY = "tlc-theme";
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  var themeBtn = document.createElement("button");
  themeBtn.type = "button";
  themeBtn.className = "theme-toggle";
  themeBtn.innerHTML =
    '<svg class="ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6"/></svg>' +
    '<svg class="ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.7A8.6 8.6 0 1 1 9.3 3.8a7 7 0 0 0 10.9 10.9Z"/></svg>';
  function syncThemeLabel() {
    themeBtn.setAttribute("aria-label", currentTheme() === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  themeBtn.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* private mode */ }
    syncThemeLabel();
  });
  var headCta = document.querySelector(".head-cta");
  if (headCta) headCta.insertBefore(themeBtn, headCta.firstChild);
  else if (header) header.appendChild(themeBtn);
  syncThemeLabel();

  function sparkleBurst(el) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var rect = el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    for (var i = 0; i < 12; i++) {
      var spark = document.createElement("span");
      spark.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.6;
      var dist = 24 + Math.random() * 26;
      spark.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(1) + "px");
      spark.style.setProperty("--dy", (Math.sin(ang) * dist).toFixed(1) + "px");
      spark.style.left = cx + "px";
      spark.style.top = cy + "px";
      spark.addEventListener("animationend", function (event) { event.target.remove(); });
      document.body.appendChild(spark);
    }
  }
  document.addEventListener("click", function (event) {
    var target = event.target && event.target.closest ? event.target.closest(".theme-toggle, .dl-go") : null;
    if (target) sparkleBurst(target);
  });

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  if (header && header.classList.contains("header--overlay")) {
    var onScroll = function () {
      header.classList.toggle("is-solid", window.scrollY > 60);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var rises = document.querySelectorAll(".rise");
  function inView(el) {
    var rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 0.96 && rect.bottom > 0;
  }
  if (rises.length && "IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("show");
        watcher.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    rises.forEach(function (el) {
      if (inView(el)) el.classList.add("show");
      else watcher.observe(el);
    });
  } else {
    rises.forEach(function (el) { el.classList.add("show"); });
  }

  function inbox() {
    return String.fromCharCode(116, 108, 99, 97, 114, 100, 101, 114, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109);
  }

  function trapFilled() {
    var trap = document.querySelector(".hp input");
    return !!(trap && String(trap.value || "").trim());
  }

  var downloads = document.querySelectorAll(".dl-check");
  for (var i = 0; i < downloads.length; i++) {
    (function (dl) {
      var file = dl.getAttribute("data-file") || "";
      var note = dl.querySelector(".form-note");
      var go = dl.querySelector(".dl-go");
      var box = dl.querySelector("[data-bot]");
      function trapHere() {
        var trap = dl.querySelector(".hp input");
        return !!(trap && String(trap.value || "").trim());
      }
      function showNote(text) {
        if (!note) return;
        note.hidden = false;
        note.textContent = text;
      }
      function hideDownload() {
        if (!go) return;
        go.hidden = true;
        go.removeAttribute("href");
      }
      if (box) {
        box.addEventListener("change", function () {
          if (!box.checked) {
            hideDownload();
            if (note) note.hidden = true;
            return;
          }
          if (trapHere() || !file || !go) {
            box.checked = false;
            hideDownload();
            showNote("That didn't look right.");
            return;
          }
          go.href = "files/" + file.split("/").map(function (part) {
            return encodeURIComponent(part);
          }).join("/");
          go.setAttribute("download", file.split("/").pop());
          go.hidden = false;
          if (note) note.hidden = true;
        });
      }
    })(downloads[i]);
  }

  var mailLink = document.querySelector("[data-mail]");
  if (mailLink) {
    mailLink.addEventListener("click", function (event) {
      event.preventDefault();
      if (trapFilled()) return;
      window.location.href = "mailto:" + inbox();
    });
  }

  function sentOk(data) {
    if (!data) return false;
    return data.success === true || data.success === "true";
  }

  var form = document.querySelector("#message");
  if (!form) return;
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var note = form.querySelector(".form-note");
    var button = form.querySelector("button");
    function show(text) {
      if (!note) return;
      note.hidden = false;
      note.textContent = text;
    }
    if (trapFilled()) return;
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var phone = String(data.get("phone") || "").trim();
    var message = String(data.get("message") || "").trim();
    if (button) button.disabled = true;
    show("Sending your note…");
    fetch("https://formsubmit.co/ajax/" + inbox(), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: name,
        phone: phone,
        message: message,
        _subject: "TLC PC Repairs message",
        _template: "table",
        _captcha: "false",
        _honey: String(data.get("company") || "")
      })
    }).then(function (res) {
      return res.json().then(function (payload) {
        return { ok: res.ok, data: payload };
      }).catch(function () {
        return { ok: false, data: null };
      });
    }).then(function (result) {
      if (result.ok && sentOk(result.data)) {
        form.reset();
        show("Sent. TLC has your note. If you do not hear back, call or text Tom.");
        return;
      }
      show("That note did not send. Call or text Tom.");
    }).catch(function () {
      show("That note did not send. Call or text Tom.");
    }).finally(function () {
      if (button) button.disabled = false;
    });
  });
})();
