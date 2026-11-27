(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  document.documentElement.classList.add("js");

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
      var ask = dl.querySelector(".check-q");
      var actions = dl.querySelector(".check-actions");
      var go = dl.querySelector(".dl-go");
      var yes = dl.querySelector("[data-real=yes]");
      var no = dl.querySelector("[data-real=no]");
      function trapHere() {
        var trap = dl.querySelector(".hp input");
        return !!(trap && String(trap.value || "").trim());
      }
      function showNote(text) {
        if (!note) return;
        note.hidden = false;
        note.textContent = text;
      }
      if (yes) {
        yes.addEventListener("click", function () {
          if (trapHere() || !file || !go) {
            showNote("That didn't look like a person.");
            return;
          }
          go.href = "files/" + file.split("/").map(function (part) {
            return encodeURIComponent(part);
          }).join("/");
          go.setAttribute("download", file.split("/").pop());
          go.hidden = false;
          if (ask) ask.hidden = true;
          if (actions) actions.hidden = true;
          if (note) note.hidden = true;
        });
      }
      if (no) {
        no.addEventListener("click", function () {
          if (go) {
            go.hidden = true;
            go.removeAttribute("href");
          }
          showNote("The download stays hidden.");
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
        show("Sent. TLC has your note. If you do not hear back, call or text (406) 369-0838.");
        return;
      }
      show("That note did not send. Call or text (406) 369-0838.");
    }).catch(function () {
      show("That note did not send. Call or text (406) 369-0838.");
    }).finally(function () {
      if (button) button.disabled = false;
    });
  });
})();
