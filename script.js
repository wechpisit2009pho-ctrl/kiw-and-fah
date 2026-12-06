/* =========================================================
   KIW & Fah — 8 Months Anniversary Interactive Script
   ========================================================= */

(function () {
  const data = window.ANNIVERSARY_CONTENT;
  if (!data) return;

  /* -------------------------------------------------------
     1. Utilities
     ------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);

  function calculateDaysSince(isoDate) {
    const start = new Date(`${isoDate}T00:00:00+07:00`);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const days = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    return days;
  }

  /* -------------------------------------------------------
     2. Hydrate Content from content.js
     ------------------------------------------------------- */
  function hydrateSite() {
    document.title = `${data.site.brand} — ${data.site.anniversaryMonths} Months Anniversary`;
    $("navBrand").textContent = data.site.brand;
    $("headerBadge").textContent = data.site.badge;
    $("heroEyebrow").textContent = data.site.eyebrow;
    $("heroTitle").textContent = data.hero.title;
    $("heroSubtitle").textContent = data.hero.subtitle;
    $("heroLead").textContent = data.hero.lead;
    $("heroFloatingText").textContent = data.site.floatingTag;

    // Metrics
    $("metricMonths").textContent = String(data.site.anniversaryMonths).padStart(2, "0");
    $("metricDays").textContent = String(calculateDaysSince(data.site.startDateISO));
    $("metricSince").textContent = data.site.sinceShort;

    // Hero Photos
    const heroMainImg = $("heroMainImg");
    heroMainImg.src = data.hero.mainPhoto.src;
    heroMainImg.alt = data.hero.mainPhoto.alt;
    heroMainImg.style.objectPosition = data.hero.mainPhoto.position || "center center";
    $("heroMainCaption").textContent = data.hero.mainPhoto.caption;

    const heroSecondaryImg = $("heroSecondaryImg");
    heroSecondaryImg.src = data.hero.secondaryPhoto.src;
    heroSecondaryImg.alt = data.hero.secondaryPhoto.alt;
    heroSecondaryImg.style.objectPosition = data.hero.secondaryPhoto.position || "center center";

    // Section Headings
    $("timelineHeading").textContent = data.timeline.heading;
    $("timelineSubheading").textContent = data.timeline.subheading;
    $("galleryHeading").textContent = data.gallery.heading;
    $("gallerySubheading").textContent = data.gallery.subheading;
    $("cardsHeading").textContent = data.cards.heading;
    $("cardsSubheading").textContent = data.cards.subheading;
    $("letterHeading").textContent = data.letter.heading;
    $("letterSubheading").textContent = data.letter.subheading;

    // Footer
    $("footerBrand").textContent = data.site.brand;
    $("footerNote").textContent = data.site.footerNote;
  }

  /* -------------------------------------------------------
     3. Render Timeline
     ------------------------------------------------------- */
  function renderTimeline() {
    const container = $("timelineList");
    container.innerHTML = "";

    data.timeline.items.forEach((item) => {
      const article = document.createElement("article");
      article.className = "timeline-item reveal";

      const matchedGalleryIdx = data.gallery.items.findIndex((g) => g.src === item.image);

      article.innerHTML = `
        <figure class="timeline-media" ${matchedGalleryIdx >= 0 ? `data-gallery-index="${matchedGalleryIdx}"` : ""}>
          <img src="${item.image}" alt="${item.alt}" loading="lazy" style="object-position: ${item.position || "center center"};" />
        </figure>
        <div class="timeline-content">
          <div class="timeline-chapter">
            <span>${item.chapter}</span>
            <span class="timeline-chapter-line" aria-hidden="true"></span>
            <span>${item.date}</span>
          </div>
          <h3 class="timeline-title">${item.title}</h3>
          <p class="timeline-text">${item.text}</p>
          <div class="timeline-meta">${item.meta}</div>
        </div>
      `;

      const mediaEl = article.querySelector(".timeline-media");
      if (matchedGalleryIdx >= 0) {
        mediaEl.addEventListener("click", () => openLightbox(matchedGalleryIdx));
      }

      container.appendChild(article);
    });
  }

  /* -------------------------------------------------------
     4. Render Gallery + Lightbox
     ------------------------------------------------------- */
  let currentLightboxIndex = 0;
  let touchStartX = 0;

  function renderGallery() {
    const grid = $("galleryGrid");
    grid.innerHTML = "";

    data.gallery.items.forEach((photo, index) => {
      const isVideo = photo.type === "video";
      const card = document.createElement("figure");
      card.className = `gallery-card reveal${isVideo ? " gallery-card-video" : ""}`;
      card.setAttribute("data-span", String(photo.span || 4));
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${isVideo ? "เปิดวิดีโอ" : "ดูรูป"} ${photo.title}`);

      if (isVideo) {
        card.innerHTML = `
          <video src="${photo.src}#t=0.1" muted playsinline preload="metadata" style="object-position: ${photo.position || "center center"};"></video>
          <span class="gallery-video-badge">VIDEO</span>
          <span class="gallery-play-center" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M6.5 4.5L15.5 10L6.5 15.5V4.5Z" fill="currentColor"/>
            </svg>
          </span>
          <figcaption class="gallery-overlay">
            <span class="gallery-caption-title">${photo.title}</span>
            <span class="gallery-caption-sub">${photo.desc}</span>
          </figcaption>
        `;
      } else {
        card.innerHTML = `
          <img src="${photo.src}" alt="${photo.title}" loading="lazy" style="object-position: ${photo.position || "center center"};" />
          <figcaption class="gallery-overlay">
            <span class="gallery-caption-title">${photo.title}</span>
            <span class="gallery-caption-sub">${photo.desc}</span>
          </figcaption>
        `;
      }

      card.addEventListener("click", () => openLightbox(index));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index);
        }
      });

      grid.appendChild(card);
    });
  }

  function updateLightboxView() {
    const items = data.gallery.items;
    const item = items[currentLightboxIndex];
    if (!item) return;

    const imgEl = $("lightboxImg");
    const videoEl = $("lightboxVideo");
    const isVideo = item.type === "video";

    // Stop any previous video playback
    videoEl.pause();

    if (isVideo) {
      imgEl.hidden = true;
      videoEl.hidden = false;
      if (videoEl.getAttribute("src") !== item.src) {
        videoEl.src = item.src;
      }
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {
        /* Safari may require user tap on native play button */
      });
    } else {
      videoEl.hidden = true;
      videoEl.removeAttribute("src");
      videoEl.load();
      imgEl.hidden = false;
      imgEl.src = item.src;
      imgEl.alt = item.title;
    }

    $("lightboxTitle").textContent = item.title;
    $("lightboxDesc").textContent = item.desc;
    $("lightboxCounter").textContent = `${currentLightboxIndex + 1} / ${items.length}`;
  }

  function openLightbox(index) {
    currentLightboxIndex = index;
    updateLightboxView();
    const lb = $("lightbox");
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("lightboxClose").focus();
  }

  function closeLightbox() {
    const videoEl = $("lightboxVideo");
    videoEl.pause();
    const lb = $("lightbox");
    lb.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    const total = data.gallery.items.length;
    currentLightboxIndex = (currentLightboxIndex + delta + total) % total;
    updateLightboxView();
  }

  function setupLightboxEvents() {
    $("lightboxClose").addEventListener("click", closeLightbox);
    $("lightboxBackdrop").addEventListener("click", closeLightbox);
    $("lightboxPrev").addEventListener("click", () => stepLightbox(-1));
    $("lightboxNext").addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      const lb = $("lightbox");
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });

    const lbEl = $("lightbox");
    lbEl.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    lbEl.addEventListener(
      "touchend",
      (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 45) {
          stepLightbox(diff > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------
     5. Render Keepsake Flip Cards
     ------------------------------------------------------- */
  function renderCards() {
    const grid = $("cardsGrid");
    grid.innerHTML = "";

    data.cards.items.forEach((card) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flip-card reveal";
      btn.setAttribute("aria-pressed", "false");

      btn.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-face flip-front">
            <div class="flip-front-top">
              <span class="flip-num">${card.num}</span>
              <span class="flip-pill">${card.tag}</span>
            </div>
            <h3 class="flip-front-title">${card.frontTitle}</h3>
            <span class="flip-front-hint">แตะเพื่อเปิดอ่าน ↗</span>
          </div>
          <div class="flip-face flip-back">
            <span class="flip-back-label">Note ${card.num} · ${card.tag}</span>
            <p class="flip-back-message">${card.backMessage}</p>
            <span class="flip-back-foot">แตะอีกครั้งเพื่อพลิกกลับ</span>
          </div>
        </div>
      `;

      btn.addEventListener("click", () => {
        const flipped = btn.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
        syncFlipAllButton();
      });

      grid.appendChild(btn);
    });

    const flipAllBtn = $("flipAllBtn");
    flipAllBtn.addEventListener("click", () => {
      const cards = Array.from(grid.querySelectorAll(".flip-card"));
      const shouldFlipAll = cards.some((c) => !c.classList.contains("is-flipped"));

      cards.forEach((c, idx) => {
        setTimeout(() => {
          c.classList.toggle("is-flipped", shouldFlipAll);
          c.setAttribute("aria-pressed", String(shouldFlipAll));
        }, idx * 55);
      });

      flipAllBtn.textContent = shouldFlipAll ? "พลิกเก็บทั้งหมด" : "เปิดอ่านทุกใบ";
      flipAllBtn.setAttribute("aria-pressed", String(shouldFlipAll));
    });
  }

  function syncFlipAllButton() {
    const cards = Array.from(document.querySelectorAll(".flip-card"));
    const allFlipped = cards.length > 0 && cards.every((c) => c.classList.contains("is-flipped"));
    const flipAllBtn = $("flipAllBtn");
    flipAllBtn.textContent = allFlipped ? "พลิกเก็บทั้งหมด" : "เปิดอ่านทุกใบ";
    flipAllBtn.setAttribute("aria-pressed", String(allFlipped));
  }

  /* -------------------------------------------------------
     6. Render & Animate Interactive Letter Envelope
     ------------------------------------------------------- */
  function setupLetter() {
    $("letterSalutation").textContent = data.letter.salutation;
    $("letterDate").textContent = data.letter.dateDisplay;
    $("letterClosing").textContent = data.letter.closing;
    $("letterSignature").textContent = data.letter.signature;

    const bodyEl = $("letterBody");
    bodyEl.innerHTML = "";
    data.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      bodyEl.appendChild(p);
    });

    const envelopeClosed = $("envelopeClosed");
    const letterPaper = $("letterPaper");
    const openBtn = $("openLetterBtn");
    const closeBtn = $("closeLetterBtn");

    function triggerSparkles() {
      const layer = $("sparkleLayer");
      layer.innerHTML = "";
      for (let i = 0; i < 16; i += 1) {
        const dot = document.createElement("span");
        dot.className = "sparkle-dot";
        dot.style.left = `${12 + Math.random() * 76}%`;
        dot.style.top = `${28 + Math.random() * 44}%`;
        dot.style.animationDelay = `${Math.random() * 0.35}s`;
        dot.style.opacity = "0";
        if (i % 3 === 0) {
          dot.style.background = "#18181B";
          dot.style.width = "4px";
          dot.style.height = "4px";
        }
        layer.appendChild(dot);
      }
      setTimeout(() => {
        layer.innerHTML = "";
      }, 2200);
    }

    openBtn.addEventListener("click", () => {
      envelopeClosed.classList.add("is-opening");
      triggerSparkles();

      setTimeout(() => {
        envelopeClosed.style.display = "none";
        letterPaper.classList.add("is-open");
        letterPaper.setAttribute("aria-hidden", "false");

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            letterPaper.classList.add("is-visible");
          });
        });
      }, 340);
    });

    closeBtn.addEventListener("click", () => {
      letterPaper.classList.remove("is-visible");
      letterPaper.setAttribute("aria-hidden", "true");

      setTimeout(() => {
        letterPaper.classList.remove("is-open");
        envelopeClosed.style.display = "";
        envelopeClosed.classList.remove("is-opening");
      }, 380);
    });
  }

  /* -------------------------------------------------------
     7. Scroll Progress, Header Shadow & Reveal Animations
     ------------------------------------------------------- */
  function setupScrollEffects() {
    const progressEl = $("scrollProgress");
    const headerEl = $("siteHeader");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const sections = ["timeline", "gallery", "cards", "letter"]
      .map((id) => $(id))
      .filter(Boolean);

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressEl.style.width = `${progress}%`;

      headerEl.classList.toggle("is-scrolled", scrollTop > 16);

      // Active navigation highlight
      let activeId = "";
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 180) {
          activeId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        const target = link.getAttribute("href").replace("#", "");
        link.classList.toggle("is-active", target === activeId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // IntersectionObserver for smooth reveals
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-inview");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-inview"));
    }
  }

  /* -------------------------------------------------------
     8. Initialize
     ------------------------------------------------------- */
  hydrateSite();
  renderTimeline();
  renderGallery();
  setupLightboxEvents();
  renderCards();
  setupLetter();
  setupScrollEffects();
})();
