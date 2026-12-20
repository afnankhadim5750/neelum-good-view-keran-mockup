(function () {
  "use strict";

  /* Mobile menu — instant toggle, no transition */
  var toggle = document.querySelector("[data-menu-toggle]");
  var menu = document.querySelector("[data-mobile-menu]");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Active nav highlighting */
  var navLinks = document.querySelectorAll(".main-nav a[href^='#']");
  var sections = [];
  navLinks.forEach(function (link) {
    var target = document.querySelector(link.getAttribute("href"));
    if (target) sections.push({ link: link, target: target });
  });
  if ("IntersectionObserver" in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          sections.forEach(function (s) {
            s.link.classList.toggle("active", s.target === entry.target);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { navObs.observe(s.target); });
  }

  /* Tabs: stay / dining */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role='tab']"));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* Sticky-scroll gallery */
  var stickyImg = document.getElementById("sticky-img");
  var stickyCaption = document.getElementById("sticky-caption");
  var steps = document.querySelectorAll(".sticky-step");
  if (stickyImg && steps.length && "IntersectionObserver" in window) {
    var stepObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        steps.forEach(function (s) { s.classList.toggle("is-active", s === entry.target); });
        var img = entry.target.getAttribute("data-img");
        var img800 = entry.target.getAttribute("data-img800");
        if (img && stickyImg.getAttribute("src") !== img) {
          stickyImg.src = img;
          stickyImg.srcset = img800 + " 800w, " + img + " 1600w";
          stickyImg.alt = entry.target.getAttribute("data-alt") || "";
          if (stickyCaption) stickyCaption.textContent = entry.target.getAttribute("data-caption") || "";
        }
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { stepObs.observe(s); });
  }

  /* Reservation form — prepares a call summary (no data leaves the page) */
  var form = document.getElementById("reserve-form");
  var result = document.getElementById("form-result");
  if (form && result) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var parts = [];
      var name = (data.get("name") || "").toString().trim();
      var arrival = (data.get("arrival") || "").toString();
      var departure = (data.get("departure") || "").toString();
      var guests = (data.get("guests") || "").toString();
      var rooms = (data.get("rooms") || "").toString();
      var notes = (data.get("notes") || "").toString().trim();
      if (name) parts.push("Name: " + name);
      if (arrival) parts.push("Arrival: " + arrival);
      if (departure) parts.push("Departure: " + departure);
      if (guests) parts.push("Guests: " + guests);
      if (rooms) parts.push("Rooms: " + rooms);
      if (notes) parts.push("Notes: " + notes);
      var summary = parts.length ? parts.join(" · ") : "your dates and party size";
      result.textContent = "Ready when you are — call +92 330 2099579 and mention: " + summary + ".";
    });
  }
})();
