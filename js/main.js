/**
 * Sri Shirdi Sai Vidyaniketan — Interactive Behaviors, 4-Step Registration & Razorpay Flow
 */
(function () {
  "use strict";

  // ------------------------------------------------------------------
  // 1. Mobile Off-Canvas Drawer Navigation
  // ------------------------------------------------------------------
  const toggleBtn = document.getElementById("mobileMenuToggle");
  const closeBtn = document.getElementById("mobileDrawerClose");
  const drawer = document.getElementById("mobileDrawer");
  const overlay = document.getElementById("mobileDrawerOverlay");

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("open");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (toggleBtn) toggleBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);

  document.querySelectorAll(".mobile-sub-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.closest("li").querySelector(".mobile-submenu");
      if (!target) return;
      target.classList.toggle("open");
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-chevron-down");
        icon.classList.toggle("fa-chevron-up");
      }
    });
  });

  // ------------------------------------------------------------------
  // 2. Hero YouTube Video Overlay
  // ------------------------------------------------------------------
  const heroOverlay = document.getElementById("heroVideoOverlay");
  if (heroOverlay) {
    heroOverlay.addEventListener("click", () => {
      const ytId = heroOverlay.dataset.ytId || "TBUg71OfNZY";
      const wrap = heroOverlay.parentElement;
      const iframe = document.createElement("iframe");
      iframe.className = "hero-video-iframe";
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`;
      iframe.title = "Sri Shirdi Sai Vidyaniketan";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      heroOverlay.remove();
      wrap.appendChild(iframe);
    });
  }

  // ------------------------------------------------------------------
  // 3. Intro Image Carousel (autoplay 5s, pause on hover, dots & arrows)
  // ------------------------------------------------------------------
  const carousel = document.getElementById("introCarousel");
  if (carousel) {
    const track = carousel.querySelector(".carousel-track");
    const slides = carousel.querySelectorAll(".carousel-slide");
    const prevBtn = carousel.querySelector(".carousel-prev");
    const nextBtn = carousel.querySelector(".carousel-next");
    const dotsWrap = carousel.querySelector(".carousel-dots");
    let current = 0;
    let timer = null;

    const dots = [];
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (idx === 0 ? " active" : "");
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => goTo(idx));
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === current));
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => goTo(current + 1), 5000);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    prevBtn.addEventListener("click", () => goTo(current - 1));
    nextBtn.addEventListener("click", () => goTo(current + 1));
    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    startAuto();
  }

  // ------------------------------------------------------------------
  // 4. Spotlight Filterable Gallery Tabs & Video Popup
  // ------------------------------------------------------------------
  const filterTabs = document.querySelectorAll(".filter-controls li");
  const spotlightItems = document.querySelectorAll(".spotlight-item");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const filter = tab.dataset.filter;
      spotlightItems.forEach((item) => {
        if (filter === "*" || item.classList.contains(filter)) {
          item.classList.remove("hidden");
        } else {
          item.classList.add("hidden");
        }
      });
    });
  });

  // ------------------------------------------------------------------
  // 5. Lightbox Modal (Photo Gallery + Spotlight Video)
  // ------------------------------------------------------------------
  const lightbox = document.getElementById("lightboxModal");
  const lbContent = document.getElementById("lightboxContent");
  const lbClose = document.getElementById("lightboxClose");
  const lbPrev = document.getElementById("lightboxPrev");
  const lbNext = document.getElementById("lightboxNext");
  const galleryLinks = Array.from(document.querySelectorAll(".photo-gallery-item"));
  let lbIndex = -1;

  function openPhotoLightbox(idx) {
    if (!lightbox || !galleryLinks[idx]) return;
    lbIndex = idx;
    const src = galleryLinks[idx].dataset.full || galleryLinks[idx].querySelector("img").src;
    lbContent.innerHTML = `<img class="lightbox-img" src="${src}" alt="School gallery photo" />`;
    lbPrev.style.display = "flex";
    lbNext.style.display = "flex";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function openVideoLightbox(ytId) {
    if (!lightbox) return;
    lbIndex = -1;
    lbContent.innerHTML = `<div class="lightbox-video-wrap"><iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    lbPrev.style.display = "none";
    lbNext.style.display = "none";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lbContent.innerHTML = "";
    document.body.style.overflow = "";
    lbIndex = -1;
  }

  galleryLinks.forEach((item, idx) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      openPhotoLightbox(idx);
    });
  });

  spotlightItems.forEach((item) => {
    item.addEventListener("click", () => {
      const ytId = item.dataset.ytId;
      if (ytId) openVideoLightbox(ytId);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) {
    lbPrev.addEventListener("click", () => {
      if (lbIndex >= 0) openPhotoLightbox((lbIndex - 1 + galleryLinks.length) % galleryLinks.length);
    });
  }
  if (lbNext) {
    lbNext.addEventListener("click", () => {
      if (lbIndex >= 0) openPhotoLightbox((lbIndex + 1) % galleryLinks.length);
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (lbIndex >= 0 && e.key === "ArrowLeft") openPhotoLightbox((lbIndex - 1 + galleryLinks.length) % galleryLinks.length);
    if (lbIndex >= 0 && e.key === "ArrowRight") openPhotoLightbox((lbIndex + 1) % galleryLinks.length);
  });

  // ------------------------------------------------------------------
  // 6. 4-Step Registration Flow:
  //    Step 1: Register Here (Name + Mobile -> "Click for Registration")
  //    Step 2: After Registration ("Register with : ₹1/-" -> "Pay")
  //    Step 3: Application Form (ONLY after successful Razorpay payment)
  //    Step 4: Registration Complete (emails sent to srishirdisai44@gmail.com)
  // ------------------------------------------------------------------
  const stepRegister = document.getElementById("sssv-step-register");
  const regForm = document.getElementById("sssv-register-form");
  const regNameInput = document.getElementById("sssv_reg_name");
  const regMobileInput = document.getElementById("sssv_reg_mobile");
  const regBtn = document.getElementById("sssv-register-btn");
  const regMsg = document.getElementById("sssv-register-msg");

  const stepPay = document.getElementById("sssv-step-pay");
  const summaryName = document.getElementById("sssv-summary-name");
  const summaryMobile = document.getElementById("sssv-summary-mobile");
  const payBtn = document.getElementById("sssv-pay-btn");
  const editRegBtn = document.getElementById("sssv-edit-reg-btn");
  const payMsg = document.getElementById("sssv-pay-msg");

  const stepForm = document.getElementById("sssv-step-form");
  const paidRefEl = document.getElementById("sssv-paid-ref");
  const appForm = document.getElementById("sssv-app-form");
  const tokenInput = document.getElementById("sssv-token");
  const paymentIdInput = document.getElementById("sssv-payment-id");
  const hiddenRegName = document.getElementById("sssv-hidden-reg-name");
  const hiddenRegMobile = document.getElementById("sssv-hidden-reg-mobile");
  const phoneInput = document.getElementById("sssv_phone_no");
  const formMsg = document.getElementById("sssv-form-msg");

  const stepDone = document.getElementById("sssv-step-done");
  const doneDetails = document.getElementById("sssv-done-details");

  const state = {
    name: "",
    mobile: "",
    paymentId: "",
    token: ""
  };

  function setMsg(el, text, cls) {
    if (!el) return;
    el.className = "sssv-msg " + (cls || "");
    el.textContent = text;
  }

  function sendEmailViaFormSubmit(subject, fields) {
    const cfg = window.SSSV_RAZORPAY_CONFIG || {};
    if (!cfg.formSubmitEndpoint) return Promise.resolve({ skipped: true });
    return fetch(cfg.formSubmitEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        _subject: subject,
        _template: "table",
        _captcha: "false",
        ...fields
      })
    })
      .then((r) => r.json())
      .catch(() => ({ ok: false }));
  }

  function showStep(stepEl) {
    [stepRegister, stepPay, stepForm, stepDone].forEach((el) => {
      if (el) el.style.display = el === stepEl ? "block" : "none";
    });
    if (stepEl) stepEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showApplicationForm(token, paymentId) {
    state.token = token || "";
    state.paymentId = paymentId || "";
    if (tokenInput) tokenInput.value = state.token;
    if (paymentIdInput) paymentIdInput.value = state.paymentId;
    if (hiddenRegName) hiddenRegName.value = state.name;
    if (hiddenRegMobile) hiddenRegMobile.value = state.mobile;
    if (paidRefEl) paidRefEl.textContent = state.paymentId || "Verified";
    if (phoneInput && !phoneInput.value) phoneInput.value = state.mobile;
    showStep(stepForm);
  }

  function openRazorpayCheckout(options) {
    if (typeof window.Razorpay === "undefined") {
      setMsg(payMsg, "Razorpay checkout script failed to load. Please check your internet connection.", "sssv-err");
      if (payBtn) payBtn.disabled = false;
      return;
    }
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp) => {
      const cfg = window.SSSV_RAZORPAY_CONFIG || {};
      const errText =
        resp && resp.error && resp.error.description
          ? resp.error.description
          : (cfg.msgs && cfg.msgs.fail) || "Payment failed.";
      setMsg(payMsg, errText, "sssv-err");
      if (payBtn) payBtn.disabled = false;
    });
    rzp.open();
  }

  // Step 1 Submit: Name & Mobile -> Save & Email -> Move to Step 2
  if (regForm) {
    regForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const cfg = window.SSSV_RAZORPAY_CONFIG || {};
      const msgs = cfg.msgs || {};

      const name = (regNameInput.value || "").trim();
      const rawMobile = (regMobileInput.value || "").trim();
      const digits = rawMobile.replace(/\D/g, "");

      if (name.length < 2) {
        setMsg(regMsg, msgs.invalidName || "Please enter your full name.", "sssv-err");
        regNameInput.focus();
        return;
      }
      if (digits.length < 10 || digits.length > 15) {
        setMsg(regMsg, msgs.invalidMobile || "Please enter a valid 10-digit mobile number.", "sssv-err");
        regMobileInput.focus();
        return;
      }

      state.name = name;
      state.mobile = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;

      if (regBtn) regBtn.disabled = true;
      setMsg(regMsg, msgs.savingReg || "Saving your registration...", "");

      // Save lead & send email directly via server.js Gmail SMTP
      try {
        await fetch(`${cfg.apiBase || "/api"}/register-lead`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: state.name,
            mobile: state.mobile,
            step: "initial_registration"
          })
        });
      } catch (_) {}

      if (summaryName) summaryName.textContent = state.name;
      if (summaryMobile) summaryMobile.textContent = state.mobile;
      if (regBtn) regBtn.disabled = false;
      setMsg(regMsg, "", "");
      setMsg(payMsg, "", "");
      showStep(stepPay);
    });
  }

  // Allow editing Name/Mobile before paying
  if (editRegBtn) {
    editRegBtn.addEventListener("click", () => {
      showStep(stepRegister);
    });
  }

  // Step 2: Pay ₹1/- via Razorpay Checkout
  if (payBtn) {
    payBtn.addEventListener("click", async () => {
      const cfg = window.SSSV_RAZORPAY_CONFIG || {};
      const msgs = cfg.msgs || {};

      if (!state.name || !state.mobile) {
        showStep(stepRegister);
        setMsg(regMsg, "Please enter your name and mobile number first.", "sssv-err");
        return;
      }

      if (cfg.mode === "checkout" && !cfg.keyId) {
        setMsg(payMsg, "Razorpay Key ID is not configured yet.", "sssv-err");
        return;
      }

      payBtn.disabled = true;
      setMsg(payMsg, msgs.prepare || "Preparing Razorpay payment...", "");

      // Secure server-verified flow (when RAZORPAY_KEY_SECRET is set in .env and mode === "backend")
      if (cfg.mode === "backend") {
        try {
          const orderRes = await fetch(`${cfg.apiBase}/create-order`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
          });
          const orderData = await orderRes.json();
          if (!orderRes.ok || !orderData.order_id || !orderData.key_id) {
            throw new Error(orderData.error || msgs.startErr);
          }

          openRazorpayCheckout({
            key: orderData.key_id,
            amount: orderData.amount,
            currency: orderData.currency || "INR",
            name: cfg.siteName,
            description: cfg.description,
            image: cfg.logoPath,
            order_id: orderData.order_id,
            prefill: {
              name: state.name,
              contact: state.mobile
            },
            notes: {
              registered_name: state.name,
              registered_mobile: state.mobile
            },
            theme: { color: cfg.themeColor || "#BA1616" },
            modal: {
              ondismiss: () => {
                setMsg(payMsg, msgs.cancel, "sssv-err");
                payBtn.disabled = false;
              }
            },
            handler: async (response) => {
              setMsg(payMsg, msgs.verify, "");
              try {
                const verifyRes = await fetch(`${cfg.apiBase}/verify-payment`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(response)
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok || !verifyData.verified) {
                  throw new Error(verifyData.error || msgs.vfail);
                }
                showApplicationForm(verifyData.token || "", response.razorpay_payment_id);
              } catch (err) {
                setMsg(payMsg, err.message || msgs.vfail, "sssv-err");
                payBtn.disabled = false;
              }
            }
          });
        } catch (err) {
          setMsg(payMsg, err.message || msgs.startErr, "sssv-err");
          payBtn.disabled = false;
        }
        return;
      }

      // Live client-side Razorpay Checkout (using public Key ID: rzp_live_UGFOuOsvXymGtm)
      openRazorpayCheckout({
        key: cfg.keyId,
        amount: cfg.amountPaise || 100,
        currency: cfg.currency || "INR",
        name: cfg.siteName,
        description: cfg.description,
        image: cfg.logoPath,
        prefill: {
          name: state.name,
          contact: state.mobile
        },
        notes: {
          registered_name: state.name,
          registered_mobile: state.mobile
        },
        theme: { color: cfg.themeColor || "#BA1616" },
        modal: {
          ondismiss: () => {
            setMsg(payMsg, msgs.cancel, "sssv-err");
            payBtn.disabled = false;
          }
        },
        handler: (response) => {
          const paymentId = (response && response.razorpay_payment_id) || "";
          if (!paymentId) {
            setMsg(payMsg, msgs.vfail || "Payment verification failed.", "sssv-err");
            payBtn.disabled = false;
            return;
          }
          // Reveal Step 3 Application Form ONLY after successful Razorpay payment
          showApplicationForm("", paymentId);
        }
      });
    });
  }

  // Step 3 Submit: Full Application Form -> Save + Email BOTH Step 1 & Step 3 to srishirdisai44@gmail.com
  if (appForm) {
    appForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const cfg = window.SSSV_RAZORPAY_CONFIG || {};
      const msgs = cfg.msgs || {};

      if (!state.paymentId) {
        setMsg(formMsg, "Please complete the ₹1/- payment first.", "sssv-err");
        showStep(stepPay);
        return;
      }

      const submitBtn = appForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      setMsg(formMsg, msgs.submit || "Submitting application...", "");

      const payload = {};
      new FormData(appForm).forEach((v, k) => {
        payload[k] = String(v).trim();
      });
      payload.registered_name = state.name;
      payload.registered_mobile = state.mobile;
      payload.payment_id = state.paymentId;

      try {
        // Save to local server (data/applications.json) + send email via server.js Gmail SMTP
        const backendRes = await fetch(`${cfg.apiBase || "/api"}/submit-application`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const backendData = await backendRes.json();
        if (!backendRes.ok || !backendData.success) {
          throw new Error(backendData.error || msgs.submitErr);
        }

        const emailNote = backendData.email_sent
          ? `Confirmation sent to ${cfg.notifyEmail || "srishirdisai44@gmail.com"}.`
          : `Saved locally (${backendData.email_error || "email not sent yet"}).`;

        if (doneDetails) {
          doneDetails.innerHTML =
            `<strong>Name:</strong> ${state.name} &nbsp;|&nbsp; ` +
            `<strong>Mobile:</strong> ${state.mobile} &nbsp;|&nbsp; ` +
            `<strong>Payment ID:</strong> ${state.paymentId}<br />` +
            `<small style="color:${backendData.email_sent ? "#2e7d32" : "#c0392b"};">${emailNote}</small>`;
        }
        showStep(stepDone);
      } catch (err) {
        setMsg(formMsg, err.message || msgs.submitErr, "sssv-err");
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
