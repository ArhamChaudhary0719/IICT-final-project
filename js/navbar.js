/* ==========================================================================
   DocEase Clinic — Unified Navigation Bar Controller
   Handles desktop dropdown menus, mobile drawer, keyboard Escape & outside clicks
   ========================================================================== */

(function () {
  "use strict";

  function initDocEaseNavbar() {
    const header = document.querySelector(".de-header");
    if (!header) return;

    const dropdownContainers = Array.from(
      header.querySelectorAll("[data-de-dropdown]")
    );
    const mobileToggle = document.getElementById("deNavToggle");
    const mobileDrawer = document.getElementById("deMobileDrawer");

    function closeAllDropdowns(exceptContainer) {
      dropdownContainers.forEach((container) => {
        if (container === exceptContainer) return;
        const trigger = container.querySelector("[data-de-dropdown-trigger]");
        const menu = container.querySelector("[data-de-dropdown-menu]");
        container.classList.remove("is-open");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
        if (menu) menu.hidden = true;
      });
    }

    function openDropdown(container) {
      closeAllDropdowns(container);
      const trigger = container.querySelector("[data-de-dropdown-trigger]");
      const menu = container.querySelector("[data-de-dropdown-menu]");
      container.classList.add("is-open");
      if (trigger) trigger.setAttribute("aria-expanded", "true");
      if (menu) menu.hidden = false;
    }

    dropdownContainers.forEach((container) => {
      const trigger = container.querySelector("[data-de-dropdown-trigger]");
      const menu = container.querySelector("[data-de-dropdown-menu]");
      if (!trigger || !menu) return;

      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const isOpen = !menu.hidden;
        if (isOpen) {
          closeAllDropdowns();
        } else {
          openDropdown(container);
        }
      });

      container.addEventListener("mouseenter", () => {
        if (window.matchMedia("(min-width: 901px)").matches) {
          openDropdown(container);
        }
      });

      container.addEventListener("mouseleave", () => {
        if (window.matchMedia("(min-width: 901px)").matches) {
          closeAllDropdowns();
        }
      });
    });

    function closeMobileDrawer() {
      if (!mobileDrawer || !mobileToggle) return;
      mobileDrawer.classList.remove("is-open");
      mobileDrawer.hidden = true;
      mobileToggle.setAttribute("aria-expanded", "false");
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = mobileDrawer.hidden || !mobileDrawer.classList.contains("is-open");
        mobileDrawer.hidden = !willOpen;
        mobileDrawer.classList.toggle("is-open", willOpen);
        mobileToggle.setAttribute("aria-expanded", String(willOpen));
      });
    }

    document.addEventListener("click", (event) => {
      if (!header.contains(event.target)) {
        closeAllDropdowns();
        closeMobileDrawer();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const openContainer = dropdownContainers.find((c) =>
          c.classList.contains("is-open")
        );
        closeAllDropdowns();
        if (openContainer) {
          const trigger = openContainer.querySelector("[data-de-dropdown-trigger]");
          if (trigger) trigger.focus();
          return;
        }
        if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
          closeMobileDrawer();
          if (mobileToggle) mobileToggle.focus();
        }
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        closeMobileDrawer();
      } else {
        closeAllDropdowns();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDocEaseNavbar);
  } else {
    initDocEaseNavbar();
  }
})();
