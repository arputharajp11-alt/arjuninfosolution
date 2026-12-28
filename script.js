document.addEventListener("DOMContentLoaded", () => {
  // Dynamic copyright year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Interactive Capabilities Switcher (GeekyAnts-style tabs)
  const switcherTabs = document.querySelectorAll(".switcher-tab");
  const capPanels = document.querySelectorAll(".cap-panel");

  switcherTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-cap");

      switcherTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      capPanels.forEach((p) => p.classList.remove("active"));

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const activePanel = document.getElementById(`cap-${target}`);
      if (activePanel) {
        activePanel.classList.add("active");
      }
    });
  });

  // Scroll reveal animation
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // Engagement Model quick-select -> scrolls to contact form and pre-fills details
  const serviceSelect = document.getElementById("service");
  const messageField = document.getElementById("message");

  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const serviceVal = btn.getAttribute("data-service") || "";
      const planName = btn.getAttribute("data-plan") || "";
      if (serviceSelect && serviceVal) {
        serviceSelect.value = serviceVal;
      }
      if (messageField && planName) {
        messageField.value = `Hi Arjun Info Solution, I'm interested in the "${planName}" engagement model. Please share next steps.`;
      }
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
      if (messageField) {
        setTimeout(() => messageField.focus(), 450);
      }
    });
  });

  // Contact form handling (static-friendly with validation + mailto fallback)
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formFeedback.className = "form-feedback";

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const phone = contactForm.phone.value.trim();
      const service = contactForm.service.value.trim();
      const message = contactForm.message.value.trim();

      if (!name || !email || !service || !message) {
        formFeedback.textContent = "Please fill in all required fields.";
        formFeedback.classList.add("error");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        formFeedback.textContent = "Please enter a valid email address.";
        formFeedback.classList.add("error");
        return;
      }

      const subject = encodeURIComponent(`New Project Brief: ${service} — ${name}`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nPrimary Focus: ${service}\n\nProject Brief:\n${message}`
      );
      window.location.href = `mailto:contact@arjuninfosolution.in?subject=${subject}&body=${body}`;

      formFeedback.textContent =
        "Thank you! Your email client has been opened with your project brief.";
      formFeedback.classList.add("success");
      contactForm.reset();
    });
  }
});
