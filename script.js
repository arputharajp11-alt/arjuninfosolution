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

  // Interactive Capabilities Switcher (Home page)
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

  // Case Studies Category Filter (Work page)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const caseCards = document.querySelectorAll(".case-card[data-category]");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      caseCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        if (filter === "all" || category === filter) {
          card.classList.remove("hidden");
        } else {
          card.classList.add("hidden");
        }
      });
    });
  });

  // FAQ Accordion (Contact page)
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      const icon = btn.querySelector("span");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  // Pre-fill plan from URL query (?plan=...) on Contact page
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = params.get("plan");
  const messageInput = document.getElementById("message");
  if (selectedPlan && messageInput && !messageInput.value) {
    messageInput.value = `Hi Arjun Info Solution, I'm interested in the "${selectedPlan}" engagement model. Please share next steps.`;
  }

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

  // Real AJAX Contact Form submission (FormSubmit.co + graceful mailto fallback)
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");
  const submitBtn = document.getElementById("submitBtn");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      formFeedback.className = "form-feedback";
      formFeedback.textContent = "";

      // Honeypot check
      const honey = contactForm.querySelector('input[name="_honey"]');
      if (honey && honey.value) return;

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const phone = contactForm.phone ? contactForm.phone.value.trim() : "";
      const company = contactForm.company ? contactForm.company.value.trim() : "";
      const service = contactForm.service.value.trim();
      const sector = contactForm.sector ? contactForm.sector.value : "";
      const budget = contactForm.budget ? contactForm.budget.value : "";
      const timeline = contactForm.timeline ? contactForm.timeline.value : "";
      const scale = contactForm.scale ? contactForm.scale.value : "";
      const nda = contactForm.nda && contactForm.nda.checked ? "Yes" : "No";
      const message = contactForm.message.value.trim();

      if (!name || !email || !service || !message) {
        formFeedback.textContent = "Please fill in all required fields (*).";
        formFeedback.classList.add("error");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        formFeedback.textContent = "Please enter a valid email address.";
        formFeedback.classList.add("error");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending Brief...";
      }

      const payload = {
        name,
        email,
        phone: phone || "Not provided",
        company: company || "Not provided",
        service,
        sector,
        budget,
        timeline,
        scale,
        nda_requested: nda,
        message,
      };

      try {
        const [d1Result, emailResult] = await Promise.allSettled([
          fetch("/api/contact", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          }),
          fetch("https://formsubmit.co/ajax/info@arjuninfosolution.in", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              _subject: `New Project Brief: ${service} — ${name}`,
              _cc: "arjuninfosolution@googlegroups.com",
              ...payload,
            }),
          }),
        ]);

        const d1Ok = d1Result.status === "fulfilled" && d1Result.value.ok;
        const emailOk = emailResult.status === "fulfilled" && emailResult.value.ok;

        if (!d1Ok && !emailOk) {
          throw new Error("Both D1 and email delivery failed");
        }

        formFeedback.textContent =
          "Project brief saved & sent! Our team will respond within 1 business day.";
        formFeedback.classList.add("success");
        contactForm.reset();
      } catch {
        // Fallback to mailto if both endpoints are unavailable
        const subject = encodeURIComponent(`New Project Brief: ${service} — ${name}`);
        const body = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nCompany: ${company || "Not provided"}\nService: ${service}\nSector: ${sector}\nScale: ${scale}\nBudget: ${budget}\nTimeline: ${timeline}\nNDA Requested: ${nda}\n\nDetails:\n${message}`
        );
        window.location.href = `mailto:info@arjuninfosolution.in?cc=arjuninfosolution@googlegroups.com&subject=${subject}&body=${body}`;
        formFeedback.textContent =
          "Opened your email client with your project brief.";
        formFeedback.classList.add("success");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit Project Brief";
        }
      }
    });
  }
});
