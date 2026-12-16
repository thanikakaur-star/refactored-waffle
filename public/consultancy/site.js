/* Kaur Care consultancy pages: nav, pathway card, booking modal, enquiry form. */
(function () {
  "use strict";

  // Entry reveal (fade + 16px rise). Respects reduced motion via CSS.
  var revealSel = ".reveal, .card, .steps li, .creds li, details.faq, .pcard";
  var targets = document.querySelectorAll(revealSel);
  Array.prototype.forEach.call(targets, function (el) { if (!el.classList.contains("reveal")) el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) { el.classList.add("in"); });
  }

  // Dropdown + mobile drawer
  var dd = document.querySelector(".dropdown");
  if (dd) {
    var ddBtn = dd.querySelector("button.dd");
    ddBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = dd.classList.toggle("open");
      ddBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function () { dd.classList.remove("open"); ddBtn.setAttribute("aria-expanded", "false"); });
  }
  var burger = document.querySelector(".burger");
  var drawer = document.querySelector(".drawer");
  if (burger && drawer) {
    burger.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.addEventListener("click", function (e) { if (e.target.tagName === "A") drawer.classList.remove("open"); });
  }

  // Pathway comparison card
  Array.prototype.forEach.call(document.querySelectorAll(".pcard"), function (card) {
    var tabs = card.querySelectorAll("[role=tab]");
    var panels = card.querySelectorAll("[data-panel]");
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-tab");
        Array.prototype.forEach.call(tabs, function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        Array.prototype.forEach.call(panels, function (p) { p.hidden = p.getAttribute("data-panel") !== key; });
      });
    });
  });

  // Workplace ROI illustration (employers page)
  var roi = document.getElementById("roi");
  if (roi) {
    var out = document.getElementById("roi-out");
    var num = function (id) { var v = parseFloat(document.getElementById(id).value); return isFinite(v) && v > 0 ? v : 0; };
    var update = function () {
      var people = num("roi-people"), weeks = num("roi-weeks"), cost = num("roi-cost");
      var days = Math.round(people * weeks * 5);
      var value = Math.round(days * cost);
      out.textContent = "Bringing " + people + (people === 1 ? " person" : " people") + " back " + weeks + (weeks === 1 ? " week" : " weeks") + " earlier avoids about " + days + " working days of absence, worth about \u00a3" + value.toLocaleString("en-GB") + " at your daily cost.";
      if (note) note.textContent = value >= 1500 ? "Above the \u00a31,500 starting point for a workshop" : "A workshop starts from \u00a31,500";
    };
    var note = document.getElementById("roi-note");
    roi.addEventListener("input", update);
    update();
  }

  // Booking modal
  var modal = document.getElementById("booking-modal");
  var lastTrigger = null;
  function openModal(service, trigger) {
    if (!modal) return;
    lastTrigger = trigger || null;
    var sel = modal.querySelector("select[name=service]");
    if (sel && service) {
      for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === service) sel.selectedIndex = i; }
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    var first = modal.querySelector("input[name=name]");
    if (first) first.focus();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (lastTrigger) lastTrigger.focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-book]"), function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openModal(el.getAttribute("data-book"), el); });
  });
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    modal.querySelector(".x").addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }

  // Enquiry forms (modal and /employers)
  Array.prototype.forEach.call(document.querySelectorAll("form[data-enquiry]"), function (form) {
    var status = form.querySelector(".status");
    var btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "status";
      status.textContent = "";
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) { if (el.name) data[el.name] = String(el.value); });
      btn.disabled = true;
      btn.textContent = "Sending...";
      fetch("/api/consultancy/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok) {
            status.className = "status ok";
            status.textContent = "Thank you. We will reply within two working days.";
            form.reset();
          } else {
            status.className = "status err";
            status.textContent = (res.body && res.body.error) || "Something went wrong. Please email admin@kaurcare.com.";
          }
        })
        .catch(function () {
          status.className = "status err";
          status.textContent = "Could not send. Please email admin@kaurcare.com.";
        })
        .then(function () { btn.disabled = false; btn.textContent = "Send enquiry"; });
    });
  });
})();
