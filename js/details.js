/* ==========================================================================
   DocEase Clinic - Appointment Details Logic (Page 3)
   Author: Student 26i-3213 (Branch: i263213)
   Module: Step 3 Appointment Details & Cancellation Management
   ========================================================================== */

(function () {
  "use strict";

  // Storage Keys
  const STORAGE_APPOINTMENTS_KEY = "docease_appointments";
  const STORAGE_LATEST_BOOKING_KEY = "docease_latest_booking";

  // Current loaded appointment
  let currentAppointment = null;

  // DOM Elements
  let detailsReferenceNumber;
  let detailsStatusBadge;
  let detailsPatientName;
  let detailsPatientNumber;
  let detailsDoctorName;
  let detailsDoctorSpecialty;
  let detailsDateTime;
  let detailsClinicName;
  let detailsAddress;
  let detailsClinicAddress;
  let detailsReasonForVisit;
  let cancelAppointmentBtn;
  let backToBookingBtn;
  let step2NavBtn;
  let cancellationBanner;

  // Modal Elements
  let cancelConfirmModal;
  let confirmCancelActionBtn;
  let keepAppointmentBtn;
  let modalTargetRef;

  /* --------------------------------------------------------------------------
     Initialization
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    cacheElements();
    loadAndRenderDetails();
    setupEventListeners();
  });

  function cacheElements() {
    detailsReferenceNumber = document.getElementById("detailsReferenceNumber");
    detailsStatusBadge = document.getElementById("detailsStatusBadge");
    detailsPatientName = document.getElementById("detailsPatientName");
    detailsPatientNumber = document.getElementById("detailsPatientNumber");
    detailsDoctorName = document.getElementById("detailsDoctorName");
    detailsDoctorSpecialty = document.getElementById("detailsDoctorSpecialty");
    detailsDateTime = document.getElementById("detailsDateTime");
    detailsClinicName = document.getElementById("detailsClinicName");
    detailsAddress = document.getElementById("detailsAddress");
    detailsClinicAddress = document.getElementById("detailsClinicAddress");
    detailsReasonForVisit = document.getElementById("detailsReasonForVisit");
    cancelAppointmentBtn = document.getElementById("cancelAppointmentBtn");
    backToBookingBtn = document.getElementById("backToBookingBtn");
    step2NavBtn = document.getElementById("step2NavBtn");
    cancellationBanner = document.getElementById("cancellationBanner");

    // Modal
    cancelConfirmModal = document.getElementById("cancelConfirmModal");
    confirmCancelActionBtn = document.getElementById("confirmCancelActionBtn");
    keepAppointmentBtn = document.getElementById("keepAppointmentBtn");
    modalTargetRef = document.getElementById("modalTargetRef");
  }

  /**
   * Load appointment data from URL param, sessionStorage, or localStorage
   */
  function loadAndRenderDetails() {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id");

    let appointment = null;

    // 1. Check sessionStorage latest booking
    try {
      const sessionLatest = sessionStorage.getItem(STORAGE_LATEST_BOOKING_KEY);
      if (sessionLatest) {
        const parsed = JSON.parse(sessionLatest);
        if (!targetId || (parsed && parsed.id === targetId)) {
          appointment = parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read sessionStorage:", e);
    }

    // 2. Search localStorage appointments list
    if (!appointment && targetId) {
      try {
        const stored = localStorage.getItem(STORAGE_APPOINTMENTS_KEY);
        if (stored) {
          const allAppointments = JSON.parse(stored);
          if (Array.isArray(allAppointments)) {
            appointment = allAppointments.find(function (apt) {
              return apt.id === targetId;
            });
          }
        }
      } catch (e) {
        console.warn("Could not read localStorage:", e);
      }
    }

    // 3. Fallback to most recent appointment in storage if accessed directly
    if (!appointment) {
      try {
        const stored = localStorage.getItem(STORAGE_APPOINTMENTS_KEY);
        if (stored) {
          const allAppointments = JSON.parse(stored);
          if (Array.isArray(allAppointments) && allAppointments.length > 0) {
            appointment = allAppointments[0];
          }
        }
      } catch (e) {}
    }

    // 4. Safe fallback record matching wireframe prototype (#DE-11829)
    if (!appointment) {
      appointment = {
        id: targetId || "DE-11829",
        patientName: "Daniyal Imran",
        patientPhone: "(555) 234-8900",
        doctorName: "Dr. Ayesha Khan",
        specialty: "Cardiology",
        date: "2026-12-03",
        time: "10:30 AM",
        location: "Room 104, Main Clinic",
        clinicName: "DocEase Main Clinic",
        address: "420 Wellness Avenue, Suite 200, Health District",
        reason: "Annual health checkup",
        status: "upcoming"
      };
    }

    currentAppointment = appointment;
    renderAppointmentCard(appointment);
  }

  /**
   * Render appointment data into the two-column layout
   */
  function renderAppointmentCard(appointment) {
    const formattedId = appointment.id.startsWith("#") ? appointment.id : `#${appointment.id}`;

    // Reference Number
    if (detailsReferenceNumber) {
      detailsReferenceNumber.textContent = formattedId;
    }

    // Status Badge
    updateStatusBadge(appointment.status);

    // 1. Patient Name
    if (detailsPatientName) {
      detailsPatientName.textContent = appointment.patientName || "Daniyal Imran";
    }

    // 2. Patient Number
    if (detailsPatientNumber) {
      detailsPatientNumber.textContent = appointment.patientPhone || "(555) 234-8900";
    }

    // 3. Doctor Name
    if (detailsDoctorName) {
      detailsDoctorName.textContent = appointment.doctorName || "Dr. Ayesha Khan";
    }
    if (detailsDoctorSpecialty) {
      const specialty = appointment.specialty ? ` — ${appointment.specialty}` : "";
      detailsDoctorSpecialty.textContent = `${appointment.doctorName || "Dr. Ayesha Khan"}${specialty}`;
    }

    // 4. Date & Time
    if (detailsDateTime) {
      const formattedDate = formatDateNice(appointment.date);
      const slotTime = appointment.time || "10:30 AM";
      detailsDateTime.textContent = `${formattedDate} at ${slotTime}`;
    }

    // 5. Clinic Name
    if (detailsClinicName) {
      detailsClinicName.textContent = appointment.clinicName || "DocEase Main Clinic";
    }

    // 6. Address
    if (detailsAddress) {
      detailsAddress.textContent = appointment.address || "420 Wellness Avenue, Suite 200, Health District";
    }
    if (detailsClinicAddress) {
      const roomOrWing = appointment.location ? ` (${appointment.location})` : "";
      detailsClinicAddress.innerHTML = `
        <strong>DocEase Main Clinic${roomOrWing}</strong>
        <div class="details-info-sub">420 Wellness Avenue, Suite 200, Health District</div>
      `;
    }

    // 7. Reason for Visit
    if (detailsReasonForVisit) {
      detailsReasonForVisit.textContent = appointment.reason || "Annual health checkup";
    }
    if (detailsPatientNumber) {
      detailsPatientNumber.textContent = appointment.patientPhone || "(555) 234-8900";
    }

    // 8. Reason for Visit
    if (detailsReasonForVisit) {
      detailsReasonForVisit.textContent = appointment.reason || "General health consultation and checkup";
    }

    // Step 2 Breadcrumb Link
    if (step2NavBtn) {
      step2NavBtn.href = `booking-confirmation.html?id=${encodeURIComponent(appointment.id)}`;
    }

    // Back to Booking Button
    if (backToBookingBtn) {
      backToBookingBtn.href = "book-appointment.html";
    }

    // Cancel Button State
    if (cancelAppointmentBtn) {
      if (appointment.status === "cancelled") {
        markAsCancelledUI();
      } else {
        cancelAppointmentBtn.disabled = false;
        cancelAppointmentBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="15" y1="9" x2="9" y2="15"></line>
            <line x1="9" y1="9" x2="15" y2="15"></line>
          </svg>
          Cancel Appointment
        `;
      }
    }

    // Update document title for accessibility
    document.title = `DocEase Clinic | Appointment Details (${formattedId})`;
  }

  /**
   * Update the status badge in the card header
   */
  function updateStatusBadge(status) {
    if (!detailsStatusBadge) return;

    if (status === "cancelled") {
      detailsStatusBadge.className = "details-status-badge details-status-badge--cancelled";
      detailsStatusBadge.textContent = "(Cancelled)";
    } else {
      detailsStatusBadge.className = "details-status-badge details-status-badge--confirmed";
      detailsStatusBadge.textContent = "(Confirmed)";
    }
  }

  /**
   * Setup Event Listeners for Cancel Workflow and Modal
   */
  function setupEventListeners() {
    // Open Cancel Modal
    if (cancelAppointmentBtn) {
      cancelAppointmentBtn.addEventListener("click", function () {
        if (!currentAppointment || currentAppointment.status === "cancelled") return;
        openCancelModal();
      });
    }

    // Confirm Cancellation in Modal
    if (confirmCancelActionBtn) {
      confirmCancelActionBtn.addEventListener("click", function () {
        executeCancellation();
      });
    }

    // Dismiss Modal
    if (keepAppointmentBtn) {
      keepAppointmentBtn.addEventListener("click", function () {
        closeCancelModal();
      });
    }

    // Close on overlay backdrop click
    if (cancelConfirmModal) {
      cancelConfirmModal.addEventListener("click", function (event) {
        if (event.target === cancelConfirmModal) {
          closeCancelModal();
        }
      });
    }

    // Close on ESC key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && cancelConfirmModal && cancelConfirmModal.classList.contains("is-open")) {
        closeCancelModal();
      }
    });
  }

  function openCancelModal() {
    if (!cancelConfirmModal) return;
    if (modalTargetRef && currentAppointment) {
      modalTargetRef.textContent = currentAppointment.id.startsWith("#")
        ? currentAppointment.id
        : `#${currentAppointment.id}`;
    }
    cancelConfirmModal.classList.add("is-open");
    cancelConfirmModal.setAttribute("aria-hidden", "false");
    if (keepAppointmentBtn) keepAppointmentBtn.focus();
  }

  function closeCancelModal() {
    if (!cancelConfirmModal) return;
    cancelConfirmModal.classList.remove("is-open");
    cancelConfirmModal.setAttribute("aria-hidden", "true");
    if (cancelAppointmentBtn) cancelAppointmentBtn.focus();
  }

  /**
   * Cancel Appointment: update localStorage & sessionStorage, update UI
   */
  function executeCancellation() {
    if (!currentAppointment) return;

    currentAppointment.status = "cancelled";

    // 1. Update in localStorage (Member 4's key for global compatibility)
    try {
      const stored = localStorage.getItem(STORAGE_APPOINTMENTS_KEY);
      if (stored) {
        const allAppointments = JSON.parse(stored);
        if (Array.isArray(allAppointments)) {
          const index = allAppointments.findIndex(function (apt) {
            return apt.id === currentAppointment.id;
          });
          if (index !== -1) {
            allAppointments[index].status = "cancelled";
            localStorage.setItem(STORAGE_APPOINTMENTS_KEY, JSON.stringify(allAppointments));
          }
        }
      }
    } catch (e) {
      console.error("Could not update appointment in localStorage:", e);
    }

    // 2. Update in sessionStorage
    try {
      const sessionLatest = sessionStorage.getItem(STORAGE_LATEST_BOOKING_KEY);
      if (sessionLatest) {
        const parsed = JSON.parse(sessionLatest);
        if (parsed && parsed.id === currentAppointment.id) {
          parsed.status = "cancelled";
          sessionStorage.setItem(STORAGE_LATEST_BOOKING_KEY, JSON.stringify(parsed));
        }
      }
    } catch (e) {}

    // 3. Update UI
    closeCancelModal();
    markAsCancelledUI();
  }

  function markAsCancelledUI() {
    updateStatusBadge("cancelled");

    if (cancellationBanner) {
      cancellationBanner.classList.add("is-visible");
      cancellationBanner.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (cancelAppointmentBtn) {
      cancelAppointmentBtn.disabled = true;
      cancelAppointmentBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        Appointment Cancelled
      `;
    }
  }

  /**
   * Format YYYY-MM-DD to friendly string like "Dec 5, 2026"
   */
  function formatDateNice(dateString) {
    if (!dateString) return "Scheduled Date";
    try {
      const parts = dateString.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const months = [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        return `${months[monthIndex]} ${day}, ${year}`;
      }
    } catch (e) {}
    return dateString;
  }
})();
