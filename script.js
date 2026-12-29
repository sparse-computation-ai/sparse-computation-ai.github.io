(() => {
  "use strict";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  /* ------------------------------------------------------------------------
     Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = currentYear;
  });

  /* ------------------------------------------------------------------------
     Floating Pill Header: Hide on Scroll Down + Switch Theme Past Hero
     ------------------------------------------------------------------------ */
  const navShell = document.querySelector("[data-nav-shell]");
  const navPill = document.querySelector("[data-nav-pill]");
  const heroSentinel = document.querySelector("[data-hero-sentinel]");

  if (navPill && heroSentinel && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          navPill.classList.toggle("nav-onhero", entry.isIntersecting);
        });
      },
      { threshold: 0.08 },
    );
    heroObserver.observe(heroSentinel);
  }

  if (navShell) {
    let lastY = window.scrollY;
    let ticking = false;

    const updateScrollState = () => {
      const y = window.scrollY;
      const drawerOpen = document.body.classList.contains("nav-drawer-open");

      if (drawerOpen || y < 96) {
        navShell.classList.remove("nav-hidden");
      } else if (y > lastY + 8) {
        navShell.classList.add("nav-hidden");
      } else if (y < lastY - 8) {
        navShell.classList.remove("nav-hidden");
      }

      lastY = y;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollState);
          ticking = true;
        }
      },
      { passive: true },
    );
  }

  /* ------------------------------------------------------------------------
     Mobile Frosted-Glass Slide-Over Drawer
     ------------------------------------------------------------------------ */
  const burger = document.querySelector("[data-nav-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  const backdrop = document.querySelector("[data-mobile-backdrop]");

  const setDrawer = (open) => {
    if (!burger || !drawer || !backdrop) return;
    burger.setAttribute("aria-expanded", String(open));
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    backdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-drawer-open", open);
    if (open && navShell) navShell.classList.remove("nav-hidden");
  };

  if (burger && drawer && backdrop) {
    burger.addEventListener("click", () => {
      const isOpen = burger.getAttribute("aria-expanded") === "true";
      setDrawer(!isOpen);
    });

    backdrop.addEventListener("click", () => setDrawer(false));

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        burger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820 && drawer.classList.contains("is-open")) {
        setDrawer(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Executive Briefing Native <dialog> Modal
     ------------------------------------------------------------------------ */
  const briefingModal = document.querySelector("[data-briefing-modal]");
  const modalOpeners = document.querySelectorAll("[data-open-briefing]");
  const modalClose = document.querySelector("[data-close-briefing]");
  const briefingForm = document.querySelector("[data-briefing-form]");
  const briefingStatus = document.querySelector("[data-briefing-status]");

  if (briefingModal && typeof briefingModal.showModal === "function") {
    modalOpeners.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (briefingStatus) briefingStatus.hidden = true;
        briefingModal.showModal();
      });
    });

    if (modalClose) {
      modalClose.addEventListener("click", () => briefingModal.close());
    }

    briefingModal.addEventListener("click", (event) => {
      if (event.target === briefingModal) briefingModal.close();
    });
  }

  if (briefingForm && briefingStatus) {
    briefingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(briefingForm);
      const endpoint = briefingForm.dataset.endpoint?.trim();
      if (endpoint && String(formData.get("website") || "").trim()) return;

      const email = String(formData.get("email") || "").trim();
      if (!email) {
        briefingStatus.hidden = false;
        briefingStatus.textContent = "Please enter a valid work email address.";
        return;
      }

      if (endpoint) {
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: formData,
        })
          .then((res) => {
            briefingStatus.hidden = false;
            briefingStatus.textContent = res.ok
              ? "Thank you — you are subscribed to Executive Briefings."
              : "Something went wrong. Please email hello@sparsecomputation.ai directly.";
            if (res.ok) briefingForm.reset();
          })
          .catch(() => {
            briefingStatus.hidden = false;
            briefingStatus.textContent =
              "Unable to reach the form endpoint right now. Please email hello@sparsecomputation.ai.";
          });
        return;
      }

      const subject = encodeURIComponent(
        "[Sparse Computation] Executive Briefing Subscription",
      );
      const body = encodeURIComponent(
        `Please add ${email} to the Sparse Computation Executive Briefing list.`,
      );
      const mailtoHref = `mailto:hello@sparsecomputation.ai?subject=${subject}&body=${body}`;

      briefingStatus.hidden = false;
      briefingStatus.innerHTML = `Subscription noted for <strong>${email.replace(/[<>&"]/g, "")}</strong>. <a href="${mailtoHref}" style="text-decoration:underline;font-weight:500;">Confirm via email</a> or wire <code>data-endpoint</code> for automated capture.`;
      if (typeof window.gtag === "function") {
        window.gtag("event", "briefing_signup_intent", {
          event_category: "engagement",
        });
      }
      briefingForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Contact Page Form (Static-Friendly Endpoint + Graceful Mailto Fallback)
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector("[data-contact-form]");
  const contactStatus = document.querySelector("[data-contact-status]");

  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const endpoint = contactForm.dataset.endpoint?.trim();
      if (endpoint && String(data.get("website") || "").trim()) return;

      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const org = String(data.get("organization") || "").trim();
      const focus = String(data.get("focus") || "").trim();
      const message = String(data.get("message") || "").trim();

      if (!name || !email || !message) {
        contactStatus.hidden = false;
        contactStatus.textContent =
          "Please fill in your name, work email, and a short note on what you are exploring.";
        return;
      }

      if (endpoint) {
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data,
        })
          .then((res) => {
            contactStatus.hidden = false;
            if (res.ok) {
              contactStatus.textContent =
                "Thank you — your message has been received. A senior practitioner will respond within one business day.";
              contactForm.reset();
            } else {
              contactStatus.textContent =
                "We could not submit the form automatically. Please reach us directly at hello@sparsecomputation.ai.";
            }
          })
          .catch(() => {
            contactStatus.hidden = false;
            contactStatus.textContent =
              "Network error while sending. Please reach us directly at hello@sparsecomputation.ai.";
          });
        return;
      }

      const subject = encodeURIComponent(
        `[Sparse Computation] ${focus || "Transformation Inquiry"} — ${org || name}`,
      );
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nOrganization: ${org || "—"}\nFocus: ${focus || "General"}\n\n${message}`,
      );
      const mailtoHref = `mailto:hello@sparsecomputation.ai?subject=${subject}&body=${body}`;

      contactStatus.hidden = false;
      contactStatus.innerHTML = `Your inquiry is ready to send. <a href="${mailtoHref}" style="text-decoration:underline;font-weight:500;">Open in your email client</a> or email <strong>hello@sparsecomputation.ai</strong> directly.`;
      if (typeof window.gtag === "function") {
        window.gtag("event", "contact_inquiry_intent", {
          event_category: "conversion",
          event_label: focus || "General",
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Google Consent Mode v2 — Minimal Editorial Cookie Banner
     ------------------------------------------------------------------------ */
  const CONSENT_KEY = "sc_analytics_consent";

  const readConsent = () => {
    try {
      return window.localStorage.getItem(CONSENT_KEY);
    } catch {
      return null;
    }
  };

  const applyConsent = (value) => {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* ignore storage restrictions */
    }
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: value === "granted" ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  };

  const mountConsentBanner = () => {
    let banner = document.querySelector("[data-consent-banner]");
    if (banner) return banner;

    banner = document.createElement("aside");
    banner.className = "consent-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie preferences");
    banner.setAttribute("data-consent-banner", "");
    banner.innerHTML = `
      <p class="consent-text">
        We use Google Analytics to understand aggregate site traffic. Analytics cookies stay off unless you accept.
        <a href="/privacy.html">Privacy policy</a>
      </p>
      <div class="consent-actions">
        <button class="btn-pill btn-ghost-light" type="button" data-consent-choice="denied">Decline</button>
        <button class="btn-pill btn-sand" type="button" data-consent-choice="granted">Accept</button>
      </div>
    `;

    banner.querySelectorAll("[data-consent-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choice = btn.getAttribute("data-consent-choice") || "denied";
        applyConsent(choice);
        banner.hidden = true;
      });
    });

    document.body.appendChild(banner);
    return banner;
  };

  const savedConsent = readConsent();
  if (savedConsent !== "granted" && savedConsent !== "denied") {
    mountConsentBanner();
  }

  document.querySelectorAll("[data-open-consent]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const banner = mountConsentBanner();
      banner.hidden = false;
      banner.querySelector("[data-consent-choice='granted']")?.focus();
    });
  });
})();
