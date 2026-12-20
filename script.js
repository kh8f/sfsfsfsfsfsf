/* ==========================================================================
   فارفالا | Farfalla — script.js
   الوظائف: روابط التواصل، تفعيل القائمة، قائمة الجوال، نافذة الأعمال،
   حركات الظهور، سنة الحقوق.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     إعدادات الروابط — عدّل هنا فقط
     whatsappUrl: ضع رابط wa.me الخاص برقم الاستوديو (مع رمز الدولة بدون +)
     instagramUrl: ضع رابط حساب إنستغرام الرسمي
     ------------------------------------------------------------------------ */
  var SITE_CONFIG = {
    whatsappUrl: "https://wa.me/966547878520",
    instagramUrl: "https://www.instagram.com/farfalle_party?gwpx=ZDNlZDc0MzIxNw==",
    defaultWhatsAppMessage: "مرحباً فارفالا، أرغب في مناقشة تفاصيل مناسبة.",
  };

  var docEl = document.documentElement;
  docEl.classList.add("js");

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call(
      (context || document).querySelectorAll(selector)
    );
  }

  function buildWhatsAppUrl(message) {
    var base = String(SITE_CONFIG.whatsappUrl || "").split("?")[0];
    var text = message || SITE_CONFIG.defaultWhatsAppMessage;
    return base + "?text=" + encodeURIComponent(text);
  }

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1) روابط التواصل الاجتماعي والواتساب
     ------------------------------------------------------------------------ */
  function initContactLinks() {
    $$('a[data-link="whatsapp"]').forEach(function (link) {
      var message = link.getAttribute("data-message");
      link.setAttribute("href", buildWhatsAppUrl(message));
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });

    $$('a[data-link="instagram"]').forEach(function (link) {
      link.setAttribute("href", SITE_CONFIG.instagramUrl);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ------------------------------------------------------------------------
     2) تفعيل رابط الصفحة الحالية + سنة الحقوق + زر العودة
     ------------------------------------------------------------------------ */
  var page = document.body.getAttribute("data-page") || "";

  function initActiveNav() {
    var categoryPages = ["products", "weddings", "special"];
    var activeKey = categoryPages.indexOf(page) !== -1 ? "services" : page;

    $$("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === activeKey) {
        link.setAttribute("aria-current", "page");
        link.classList.add("is-active");
      } else {
        link.removeAttribute("aria-current");
        link.classList.remove("is-active");
      }
    });
  }

  function initYear() {
    $$("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function initHeaderShadow() {
    var header = $("#siteHeader");
    if (!header) return;

    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      header.classList.toggle("is-scrolled", y > 8);
      header.classList.toggle("is-compact", y > 130 && window.innerWidth > 900);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
  }

  /* ------------------------------------------------------------------------
     3) قائمة الجوال / القائمة الجانبية
     ------------------------------------------------------------------------ */
  var drawer = $("#navDrawer");
  var drawerOverlay = $("#drawerOverlay");
  var drawerToggle = $(".nav-toggle");
  var drawerClose = $(".drawer-close");
  var lastDrawerTrigger = null;
  var desktopQuery = window.matchMedia("(min-width: 901px)");

  function getFocusable(container) {
    return $$(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0;
    });
  }

  function openDrawer() {
    if (!drawer || !drawerOverlay) return;
    lastDrawerTrigger = document.activeElement;
    drawerOverlay.hidden = false;
    drawer.classList.add("is-open");
    drawerOverlay.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    drawerOverlay.setAttribute("aria-hidden", "false");
    if (drawerToggle) drawerToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    window.setTimeout(function () {
      if (drawerClose) drawerClose.focus();
    }, 60);
  }

  function closeDrawer(restoreFocus) {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    if (drawerOverlay) drawerOverlay.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (drawerOverlay) drawerOverlay.setAttribute("aria-hidden", "true");
    if (drawerToggle) drawerToggle.setAttribute("aria-expanded", "false");
    if (!modalIsOpen()) document.body.classList.remove("no-scroll");
    window.setTimeout(function () {
      if (drawerOverlay && !drawer.classList.contains("is-open")) {
        drawerOverlay.hidden = true;
      }
    }, 380);
    if (restoreFocus !== false) {
      var target = lastDrawerTrigger || drawerToggle;
      if (target && typeof target.focus === "function") target.focus();
    }
  }

  function initDrawer() {
    if (!drawer || !drawerOverlay || !drawerToggle) return;

    drawerOverlay.hidden = true;
    drawerToggle.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (drawerClose) {
      drawerClose.addEventListener("click", function () {
        closeDrawer();
      });
    }

    drawerOverlay.addEventListener("click", function () {
      closeDrawer();
    });

    $$("a", drawer).forEach(function (link) {
      link.addEventListener("click", function () {
        closeDrawer(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!drawer.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key === "Tab") {
        var focusable = getFocusable(drawer);
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    var handleBreakpoint = function (event) {
      if (event.matches) closeDrawer(false);
    };

    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", handleBreakpoint);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(handleBreakpoint);
    }
  }

  /* ------------------------------------------------------------------------
     4) نافذة تفاصيل العمل (صفحات التصنيفات)
     ------------------------------------------------------------------------ */
  var modal = $("#workModal");
  var lastModalTrigger = null;

  function modalIsOpen() {
    return !!(modal && modal.classList.contains("is-open"));
  }

  function initWorkModal() {
    if (!modal) return;

    var dialog = $(".work-modal__dialog", modal);
    var closeBtn = $(".work-modal__close", modal);
    var titleEl = $("#workModalTitle", modal);
    var categoryEl = $("#workModalCategory", modal);
    var descEl = $("#workModalDesc", modal);
    var tagsEl = $("#workModalTags", modal);
    var imageEl = $("#workModalImage", modal);
    var whatsappEl = $("#workModalWhatsapp", modal);

    function openModal(trigger) {
      var data = trigger.dataset;
      var title = data.workTitle || "";
      var category = data.workCategory || "";
      var tags = (data.workTags || "")
        .split("|")
        .map(function (tag) {
          return tag.trim();
        })
        .filter(Boolean);

      lastModalTrigger = trigger;
      titleEl.textContent = title;
      categoryEl.textContent = category;
      descEl.textContent = data.workDesc || "";
      imageEl.setAttribute("src", data.workImage || "");
      imageEl.setAttribute(
        "alt",
        data.workAlt || "صورة عمل " + title + " من أعمال فارفالا"
      );

      tagsEl.innerHTML = "";
      tags.forEach(function (tag) {
        var li = document.createElement("li");
        li.textContent = tag;
        tagsEl.appendChild(li);
      });

      if (whatsappEl) {
        whatsappEl.setAttribute(
          "href",
          buildWhatsAppUrl(
            "مرحباً فارفالا، شاهدت عمل «" +
              title +
              "» وأرغب بمشروع مشابه ضمن تصنيف " +
              category +
              "."
          )
        );
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      window.setTimeout(function () {
        if (closeBtn) closeBtn.focus();
      }, 60);
    }

    function closeModal() {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      if (!drawer || !drawer.classList.contains("is-open")) {
        document.body.classList.remove("no-scroll");
      }
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
        lastModalTrigger.focus();
      }
    }

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-work-open]");
      if (!trigger) return;
      event.preventDefault();
      openModal(trigger);
    });

    modal.addEventListener("click", function (event) {
      if (event.target.closest("[data-modal-close]") || event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!modal.classList.contains("is-open")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === "Tab") {
        var focusable = getFocusable(dialog || modal);
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && modalIsOpen()) {
        // لا نغلق النافذة تلقائياً، فقط نضمن بقاء الخلفية مقفلة.
        document.body.classList.add("no-scroll");
      }
    });
  }

  /* ------------------------------------------------------------------------
     4.5) شريط تقدم القراءة أعلى الصفحة
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var y = window.scrollY || window.pageYOffset || 0;
      var progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  /* ------------------------------------------------------------------------
     4.6) حركة بارالاكس خفيفة لصورة الرئيسية
     ------------------------------------------------------------------------ */
  function initHeroParallax() {
    var img = $(".home-hero img");
    if (!img || prefersReducedMotion) return;

    var ticking = false;

    function update() {
      ticking = false;
      var hero = img.parentElement;
      var rect = hero.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;

      var mobile = window.innerWidth <= 900;
      var limit = mobile ? 14 : 38;
      var y = window.scrollY || window.pageYOffset || 0;
      var shift = Math.min(limit, Math.max(0, y * (mobile ? 0.045 : 0.085)));
      img.style.setProperty("--parallax", shift.toFixed(1) + "px");
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  /* ------------------------------------------------------------------------
     4.7) ضوء يتتبع المؤشر فوق البطاقات والأزرار
     ------------------------------------------------------------------------ */
  function initSpotlight() {
    if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) return;

    $$(".category-card, .service-card, .work-card, .other-card, .contact-btn").forEach(
      function (card) {
        card.addEventListener("pointermove", function (event) {
          if (event.pointerType === "touch") return;
          var rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", (event.clientX - rect.left).toFixed(0) + "px");
          card.style.setProperty("--my", (event.clientY - rect.top).toFixed(0) + "px");
        });
      }
    );
  }

  /* ------------------------------------------------------------------------
     4.8) تأثير التموّج عند الضغط على الأزرار
     ------------------------------------------------------------------------ */
  function initRipple() {
    if (prefersReducedMotion) return;

    $$(".btn, .home-statement__cta, .contact-btn").forEach(function (el) {
      el.addEventListener("click", function (event) {
        var rect = el.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height) * 2.1;
        var x = rect.width / 2;
        var y = rect.height / 2;

        if (event.clientX || event.clientY) {
          x = event.clientX - rect.left;
          y = event.clientY - rect.top;
        }

        var ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = size + "px";
        ripple.style.height = size + "px";
        ripple.style.left = x - size / 2 + "px";
        ripple.style.top = y - size / 2 + "px";
        el.appendChild(ripple);

        window.setTimeout(function () {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        }, 760);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5) حركات الظهور عند التمرير
     ------------------------------------------------------------------------ */
  function initReveal() {
    var elements = $$(".reveal");
    if (!elements.length) return;

    // تأخير متتابع للعناصر داخل المجموعات لمنح الصفحة إيقاعاً هادئاً
    [
      ".category-grid",
      ".services-grid",
      ".works-grid",
      ".other-grid",
      ".home-statement > .container",
      ".category-hero__content",
      ".contact-actions",
    ].forEach(function (selector) {
      $$(selector).forEach(function (group) {
        $$(":scope > .reveal", group).forEach(function (el, index) {
          el.style.setProperty("--reveal-delay", Math.min(index * 90, 450) + "ms");
        });
      });
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      // هامش علوي كبير يضمن ظهور العناصر التي تتجاوزها بسرعة (قفزات التمرير أو الروابط الداخلية)
      { threshold: 0.01, rootMargin: "800px 0px -5% 0px" }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     التشغيل
     ------------------------------------------------------------------------ */
  function init() {
    initContactLinks();
    initActiveNav();
    initYear();
    initHeaderShadow();
    initDrawer();
    initWorkModal();
    initScrollProgress();
    initHeroParallax();
    initSpotlight();
    initRipple();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
