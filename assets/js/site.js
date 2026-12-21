(function () {
  "use strict";

  // Sticky header border once scrolled
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // Current year
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  // Clinic time (Sydney), used for "open now" and today's hours
  function sydneyNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: "Australia/Sydney", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(new Date());
      var get = function (t) { var p = parts.find(function (x) { return x.type === t; }); return p ? p.value : ""; };
      var days = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
      var h = parseInt(get("hour"), 10) % 24;
      return { day: days[get("weekday")], mins: h * 60 + parseInt(get("minute"), 10) };
    } catch (err) { return null; }
  }
  var now = sydneyNow();

  if (now) {
    document.querySelectorAll("[data-hours] tr[data-day='" + now.day + "']").forEach(function (tr) { tr.classList.add("today"); });

    var status = document.querySelector("[data-status]");
    if (status) {
      var title = status.querySelector("[data-status-title]");
      var detail = status.querySelector("[data-status-detail]");
      var open = 9 * 60, close = 17 * 60 + 30;
      var weekday = now.day <= 4;
      if (weekday && now.mins >= open && now.mins < close) {
        status.classList.add("is-open");
        title.textContent = "Open now";
        detail.textContent = "Closes at 5:30pm today. Shop 1.31a, Bay Central.";
      } else if (weekday && now.mins < open) {
        title.textContent = "Opens at 9am today";
        detail.textContent = "Book online now, or call from 9am.";
      } else if (now.day === 5 && now.mins < 14 * 60) {
        title.textContent = "Open alternate Saturdays, 9am to 2pm";
        detail.textContent = "Call (02) 8212 4843 to check if we're open today.";
      } else {
        var next = (now.day === 4 || now.day === 6 || now.day === 5) ? "Monday" : "tomorrow";
        title.textContent = "Closed now, opens " + next + " at 9am";
        detail.textContent = "You can still book online. After hours, call Home GP on 1300 466 374.";
      }
    }
  }

  // Profile dialogs
  function openProfile(slug, trigger) {
    var dlg = document.getElementById("profile-" + slug);
    if (!dlg || typeof dlg.showModal !== "function") return false;
    dlg.showModal();
    dlg._trigger = trigger || null;
    return true;
  }
  document.querySelectorAll("[data-profile]").forEach(function (btn) {
    btn.addEventListener("click", function () { openProfile(btn.getAttribute("data-profile"), btn); });
  });
  document.querySelectorAll("dialog.profile").forEach(function (dlg) {
    dlg.addEventListener("click", function (ev) {
      if (ev.target === dlg || ev.target.closest("[data-close]")) dlg.close();
    });
    dlg.addEventListener("close", function () { if (dlg._trigger) dlg._trigger.focus(); });
  });
  // Deep links such as /team#dalia-henss open that profile
  if (location.hash && document.querySelector("[data-open-profile='" + location.hash.slice(1) + "']")) {
    openProfile(location.hash.slice(1));
  }

  // Team filters
  var filters = document.querySelectorAll("[data-filter]");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      document.querySelectorAll("[data-group]").forEach(function (g) {
        g.hidden = !(f === "all" || g.getAttribute("data-group") === f);
      });
    });
  });

  // Fee tabs (WAI-ARIA tabs pattern)
  var tablist = document.querySelector("[role='tablist']");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll("[role='tab']"));
    var select = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (ev) {
        var n = null;
        if (ev.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (ev.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (ev.key === "Home") n = tabs[0];
        if (ev.key === "End") n = tabs[tabs.length - 1];
        if (n) { ev.preventDefault(); select(n); n.focus(); }
      });
    });
  }

  // Services sub-nav: highlight the section in view
  var subLinks = document.querySelectorAll(".subnav a");
  if (subLinks.length && "IntersectionObserver" in window) {
    var map = {};
    subLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          subLinks.forEach(function (a) { a.classList.remove("is-active"); });
          var a = map[en.target.id];
          if (a) {
            a.classList.add("is-active");
            var ul = a.closest("ul");
            if (ul) ul.scrollLeft = a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2;
          }
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".service-block").forEach(function (s) { io.observe(s); });
  }
})();
