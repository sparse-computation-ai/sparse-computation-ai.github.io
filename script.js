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
    briefingForm.addEventListener("submit", async (event) => {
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
        const submitBtn = briefingForm.querySelector('button[type="submit"]');
        const btnLabel = submitBtn?.querySelector("span");
        const originalText = btnLabel?.textContent || "Subscribe";
        if (submitBtn) submitBtn.disabled = true;
        if (btnLabel) btnLabel.textContent = "Subscribing…";

        try {
          const payload = {
            access_key: String(formData.get("access_key") || ""),
            from_name:
              String(formData.get("from_name") || "") ||
              "Sparse Computation Website",
            subject: "[Sparse Computation] Executive Briefing Subscription",
            email,
            message: `Executive Briefing subscription request from ${email}.`,
          };
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
          const result = await res.json().catch(() => ({}));
          briefingStatus.hidden = false;
          if (res.ok && result.success !== false) {
            briefingStatus.textContent =
              "Thank you — you are subscribed to Executive Briefings.";
            if (typeof window.gtag === "function") {
              window.gtag("event", "briefing_signup", {
                event_category: "engagement",
              });
            }
            briefingForm.reset();
          } else {
            briefingStatus.textContent =
              "Something went wrong. Please email hello@sparsecomputation.ai directly.";
          }
        } catch {
          briefingStatus.hidden = false;
          briefingStatus.textContent =
            "Unable to reach the form service right now. Please email hello@sparsecomputation.ai directly.";
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (btnLabel) btnLabel.textContent = originalText;
        }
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
     Contact Page Form (Web3Forms JSON Endpoint + Graceful Mailto Fallback)
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector("[data-contact-form]");
  const contactStatus = document.querySelector("[data-contact-status]");

  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", async (event) => {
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
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const btnLabel = submitBtn?.querySelector("span");
        const originalText = btnLabel?.textContent || "Send message";
        if (submitBtn) submitBtn.disabled = true;
        if (btnLabel) btnLabel.textContent = "Sending…";

        try {
          const payload = {
            access_key: String(data.get("access_key") || ""),
            from_name:
              String(data.get("from_name") || "") ||
              "Sparse Computation Website",
            subject: `[Sparse Computation] ${focus || "Transformation Inquiry"} — ${org || name}`,
            name,
            email,
            replyto: email,
            organization: org || "—",
            focus: focus || "General",
            message,
          };
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
          const result = await res.json().catch(() => ({}));
          contactStatus.hidden = false;
          if (res.ok && result.success !== false) {
            contactStatus.textContent =
              "Thank you — your message has been sent. A senior practitioner will respond within one business day.";
            if (typeof window.gtag === "function") {
              window.gtag("event", "contact_inquiry_sent", {
                event_category: "conversion",
                event_label: focus || "General",
              });
            }
            contactForm.reset();
          } else {
            contactStatus.textContent =
              "We could not submit the form automatically. Please reach us directly at hello@sparsecomputation.ai.";
          }
        } catch {
          contactStatus.hidden = false;
          contactStatus.textContent =
            "Network error while sending. Please reach us directly at hello@sparsecomputation.ai.";
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (btnLabel) btnLabel.textContent = originalText;
        }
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

  /* ------------------------------------------------------------------------
     1px Warm-Brass Scroll Progress Thread + Smooth Parallax + Manifesto Scrub
     ------------------------------------------------------------------------ */
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);

  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const manifestoNode = document.querySelector("[data-manifesto]");
  let manifestoWords = [];

  if (manifestoNode) {
    const wrapTextNodes = (parent) => {
      Array.from(parent.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "m-word";
              span.textContent = part;
              if (reducedMotion) span.style.opacity = "1";
              manifestoWords.push(span);
              frag.appendChild(span);
            }
          });
          parent.replaceChild(frag, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrapTextNodes(child);
        }
      });
    };
    wrapTextNodes(manifestoNode);
  }

  let currentProgress = 0;
  const parallaxState = parallaxEls.map((el) => ({
    el,
    factor: Number.parseFloat(el.dataset.parallax || "0.14"),
    current: 0,
  }));

  let rafActive = false;
  const stepVisuals = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const targetProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (reducedMotion) {
      currentProgress = targetProgress;
    } else {
      currentProgress += (targetProgress - currentProgress) * 0.18;
    }
    progressBar.style.transform = `scaleX(${currentProgress.toFixed(4)})`;

    let needsNextFrame =
      !reducedMotion && Math.abs(targetProgress - currentProgress) > 0.0005;

    if (!reducedMotion && parallaxState.length > 0) {
      const vh = window.innerHeight;
      parallaxState.forEach((item) => {
        const host = item.el.parentElement;
        if (!host) return;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < -vh * 0.25 || rect.top > vh * 1.25) return;
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const targetY = Math.max(
          -72,
          Math.min(72, -centerOffset * item.factor),
        );
        item.current += (targetY - item.current) * 0.14;
        item.el.style.setProperty("--py", `${item.current.toFixed(2)}px`);
        if (Math.abs(targetY - item.current) > 0.2) needsNextFrame = true;
      });
    }

    if (!reducedMotion && manifestoNode && manifestoWords.length > 0) {
      const rect = manifestoNode.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.86;
      const end = vh * 0.22;
      const ratio = Math.min(
        1,
        Math.max(0, (start - rect.top) / Math.max(1, start - end + rect.height * 0.35)),
      );
      const total = manifestoWords.length;
      manifestoWords.forEach((word, idx) => {
        const wordStart = idx / total;
        const wordWindow = Math.min(1, Math.max(0, (ratio - wordStart * 0.88) / 0.16));
        word.style.opacity = String((0.16 + 0.84 * wordWindow).toFixed(3));
      });
    }

    if (needsNextFrame) {
      window.requestAnimationFrame(stepVisuals);
    } else {
      rafActive = false;
    }
  };

  const kickVisuals = () => {
    if (!rafActive) {
      rafActive = true;
      window.requestAnimationFrame(stepVisuals);
    }
  };

  window.addEventListener("scroll", kickVisuals, { passive: true });
  window.addEventListener("resize", kickVisuals, { passive: true });
  kickVisuals();

  /* ------------------------------------------------------------------------
     Cursor-Tracking Radial Sheen & Magnetic Pill CTAs (Fine Pointers Only)
     ------------------------------------------------------------------------ */
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (finePointer && !reducedMotion) {
    document
      .querySelectorAll(".feature-card, .editorial-card, .signal-stage")
      .forEach((card) => {
        card.addEventListener("pointermove", (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          card.style.setProperty("--my", `${event.clientY - rect.top}px`);
        });
      });

    document
      .querySelectorAll(".btn-pill.btn-slate, .btn-pill.btn-sand")
      .forEach((btn) => {
        if (btn.closest(".consent-banner") || btn.closest(".mobile-drawer")) {
          return;
        }
        btn.addEventListener("pointermove", (event) => {
          const rect = btn.getBoundingClientRect();
          const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          btn.style.transform = `translate3d(${(dx * 5).toFixed(1)}px, ${(dy * 3.5).toFixed(1)}px, 0)`;
        });
        btn.addEventListener("pointerleave", () => {
          btn.style.transform = "";
        });
      });
  }

  /* ------------------------------------------------------------------------
     Interactive "Sparse Signal" Architecture Stage
     ------------------------------------------------------------------------ */
  const signalStage = document.querySelector("[data-signal-stage]");
  if (signalStage) {
    const configs = {
      "ai-native": {
        density: "Signal focus: 21% active · 79% operational noise skipped",
        inputs: [1, 2, 4, 6],
        nonzeros: ["0-1", "1-0", "2-2", "3-3", "4-1"],
        brass: ["1-2", "3-1"],
        outcomes: [1, 2],
        paths: ["p-in1", "p-in2", "p-in4", "p-in6", "p-out1", "p-out2"],
        caption:
          "Target the highest-leverage decision and document workflows first—connecting source systems to governed AI pipelines with explicit human escalation.",
        chips: [
          "Agentic workflow routing",
          "Automated eval gates",
          "Human-in-the-loop",
        ],
      },
      "data-ai": {
        density: "Signal focus: 25% active · 75% redundant pipelines skipped",
        inputs: [1, 2, 3, 6],
        nonzeros: ["0-0", "1-1", "2-1", "2-3", "4-2", "5-0"],
        brass: ["1-3", "3-2"],
        outcomes: [2, 3],
        paths: ["p-in1", "p-in2", "p-in3", "p-in6", "p-out2", "p-out3"],
        caption:
          "Unify fragmented databases and unstructured knowledge into a single permission-aware semantic layer that powers analytics and production AI reliably.",
        chips: [
          "Unified lakehouse",
          "Governed semantic layer",
          "Private VPC residency",
        ],
      },
      digital: {
        density: "Signal focus: 21% active · 79% legacy friction bypassed",
        inputs: [1, 3, 4, 5],
        nonzeros: ["0-2", "1-1", "3-0", "4-2", "5-3"],
        brass: ["2-0", "4-3"],
        outcomes: [1, 3],
        paths: ["p-in1", "p-in3", "p-in4", "p-in5", "p-out1", "p-out3"],
        caption:
          "Decouple brittle legacy systems incrementally through clean API boundaries and modern cloud platforms—shipping in weeks while transferring ownership.",
        chips: [
          "Incremental API decoupling",
          "Cloud-native core",
          "Zero vendor lock-in",
        ],
      },
    };

    const tabs = signalStage.querySelectorAll("[data-signal-tab]");
    const densityEl = signalStage.querySelector("[data-signal-density]");
    const captionEl = signalStage.querySelector("[data-signal-caption]");
    const chipsEl = signalStage.querySelector("[data-signal-chips]");
    const pillarRows = document.querySelectorAll("[data-signal-pillar]");

    const setSignalMode = (mode) => {
      const cfg = configs[mode];
      if (!cfg) return;

      tabs.forEach((tab) => {
        const active = tab.dataset.signalTab === mode;
        tab.setAttribute("aria-selected", String(active));
      });

      pillarRows.forEach((row) => {
        row.classList.toggle(
          "is-signal-active",
          row.dataset.signalPillar === mode,
        );
      });

      signalStage.querySelectorAll("[data-sig-input]").forEach((node) => {
        const id = Number.parseInt(node.dataset.sigInput, 10);
        node.classList.toggle("is-active", cfg.inputs.includes(id));
      });

      signalStage.querySelectorAll("[data-sig-cell]").forEach((cell) => {
        const key = cell.dataset.sigCell;
        cell.classList.toggle("is-nonzero", cfg.nonzeros.includes(key));
        cell.classList.toggle("is-brass", cfg.brass.includes(key));
      });

      signalStage.querySelectorAll("[data-sig-outcome]").forEach((node) => {
        const id = Number.parseInt(node.dataset.sigOutcome, 10);
        node.classList.toggle("is-active", cfg.outcomes.includes(id));
      });

      signalStage.querySelectorAll("[data-sig-path]").forEach((path) => {
        path.classList.toggle("is-on", cfg.paths.includes(path.dataset.sigPath));
      });

      if (densityEl) densityEl.textContent = cfg.density;
      if (captionEl) captionEl.textContent = cfg.caption;
      if (chipsEl) {
        chipsEl.innerHTML = cfg.chips.map((c) => `<li>${c}</li>`).join("");
      }
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => setSignalMode(tab.dataset.signalTab));
    });

    pillarRows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        if (finePointer) setSignalMode(row.dataset.signalPillar);
      });
      row.addEventListener("focusin", () => {
        setSignalMode(row.dataset.signalPillar);
      });
    });

    setSignalMode("ai-native");
  }
})();
