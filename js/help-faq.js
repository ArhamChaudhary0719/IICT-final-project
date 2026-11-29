/* ==========================================================================
   DocEase Clinic – Help & FAQs Script
   - Mobile nav toggle
   - FAQ accordion (expand / collapse)
   - Book-a-Call modal: 3 sequential states
       State 1 — Form (opens immediately when user clicks "Book a Call →")
       State 2 — Spinner (shown while request is "processed", ~1.4 s)
       State 3 — Confirmation ("Your Intro Call has been requested.")
   ========================================================================== */

(function () {
  "use strict";

  /* ── small helpers ────────────────────────────────────────────────── */
  function $id(id) { return document.getElementById(id); }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g,  "&amp;")
      .replace(/</g,  "&lt;")
      .replace(/>/g,  "&gt;")
      .replace(/"/g,  "&quot;")
      .replace(/'/g,  "&#39;");
  }

  /* ── show / hide the three modal states ──────────────────────────── */
  function showState(n) {
    [$id("callState1"), $id("callState2"), $id("callState3")]
      .forEach(function (el, i) {
        if (el) el.hidden = (i + 1 !== n);
      });
  }

  /* ==================================================================
     1. MOBILE NAV TOGGLE
  ================================================================== */
  function initNav() {
    var toggle = $id("navToggle");
    var menu   = $id("navMenu");
    if (!toggle || !menu) return;

    function close() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        close(); toggle.focus();
      }
    });
  }

  /* ==================================================================
     2. FAQ ACCORDION
  ================================================================== */
  function initAccordion() {
    var items = Array.from(document.querySelectorAll(".faq-item"));
    items.forEach(function (item) {
      var trigger = item.querySelector(".faq-item__trigger");
      var panel   = item.querySelector(".faq-item__panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", function () {
        var isOpen = trigger.getAttribute("aria-expanded") === "true";

        /* Collapse all others */
        items.forEach(function (other) {
          var t = other.querySelector(".faq-item__trigger");
          var p = other.querySelector(".faq-item__panel");
          if (t && p && other !== item) {
            t.setAttribute("aria-expanded", "false");
            p.hidden = true;
          }
        });

        /* Toggle this one */
        trigger.setAttribute("aria-expanded", String(!isOpen));
        panel.hidden = isOpen;
      });
    });
  }

  /* ==================================================================
     3. BOOK-A-CALL MODAL — 3 sequential states
  ================================================================== */
  function initCallModal() {
    var modal        = $id("callModal");
    var bookBtn      = $id("bookCallBtn");
    var closeBtn     = $id("closeCallBtn");
    var cancelBtn    = $id("cancelCallBtn");
    var closeConfirm = $id("closeConfirmBtn");
    var doneBtn      = $id("callDoneBtn");
    var form         = $id("callBookingForm");
    var confirmDets  = $id("confirmDetails");
    var dateInput    = $id("callDate");

    if (!modal || !bookBtn) return;

    var lastFocus = null;

    /* Set today as the minimum selectable date */
    if (dateInput) {
      dateInput.min   = new Date().toISOString().split("T")[0];
      dateInput.value = new Date().toISOString().split("T")[0];
    }

    /* Open the modal directly on State 1 (the booking form) */
    function openModal() {
      showState(1);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      /* Focus the first input for accessibility */
      var firstInput = form ? form.querySelector("input, select, textarea") : null;
      if (firstInput) firstInput.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }

    /* ── Book a Call button: clicks open form immediately (State 1) ── */
    bookBtn.addEventListener("click", function () {
      lastFocus = bookBtn;
      openModal();
    });

    /* ── Close / Cancel buttons ─────────────────────────────────────── */
    [closeBtn, cancelBtn].forEach(function (btn) {
      if (btn) btn.addEventListener("click", closeModal);
    });

    if (closeConfirm) closeConfirm.addEventListener("click", closeModal);
    if (doneBtn)      doneBtn.addEventListener("click", closeModal);

    /* Clicking the dark backdrop also closes */
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });

    /* Escape key closes */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    /* ── Form submit: State 1 → State 2 (spinner) → State 3 (confirmed) */
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }

        /* Collect values before reset */
        var name  = ($id("callName")  || {}).value || "";
        var email = ($id("callEmail") || {}).value || "";
        var date  = ($id("callDate")  || {}).value || "";
        var time  = ($id("callTime")  || {}).value || "";

        /* State 2 — loading spinner */
        showState(2);

        /* Simulate async processing then show confirmation */
        setTimeout(function () {
          /* Populate confirmation details */
          if (confirmDets) {
            confirmDets.innerHTML =
              "<strong>Name:</strong> "           + escHtml(name)  + "<br>" +
              "<strong>Email:</strong> "          + escHtml(email) + "<br>" +
              "<strong>Preferred Date:</strong> " + escHtml(date)  + "<br>" +
              "<strong>Preferred Time:</strong> " + escHtml(time);
          }

          /* State 3 — confirmation */
          showState(3);

          /* Reset form for future opens */
          form.reset();
          if (dateInput) {
            dateInput.min   = new Date().toISOString().split("T")[0];
            dateInput.value = new Date().toISOString().split("T")[0];
          }
        }, 1400);
      });
    }
  }

  /* ==================================================================
     Boot
  ================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    /* Dynamic footer year */
    var yr = $id("currentYear");
    if (yr) yr.textContent = String(new Date().getFullYear());

    initNav();
    initAccordion();
    initCallModal();
  });

})();
