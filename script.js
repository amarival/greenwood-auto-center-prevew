/* ==========================================================================
   Greenwood Auto Center — Flagship Interactive & Kinetic Script (Zero Inline JS)
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pageLoadedAt = Date.now();

  // 1. Top Scroll-Progress Bar + Header Scroll Frost
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  const syncScrollUI = () => {
    const y = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
    }
    if (scrollProgress) {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(y / maxScroll, 0), 1);
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
  };
  syncScrollUI();
  window.addEventListener('scroll', syncScrollUI, { passive: true });
  window.addEventListener('resize', syncScrollUI, { passive: true });

  // 2. Pointer-Tracking Radial Spotlight Glow on Desktop Interactive Cards
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  // 3. Desktop "Learn More" Accessible Dropdown
  const learnMoreDropdown = document.getElementById('learnMoreDropdown');
  const learnMoreBtn = document.getElementById('learnMoreBtn');
  const learnMoreMenu = document.getElementById('learnMoreMenu');

  if (learnMoreDropdown && learnMoreBtn && learnMoreMenu) {
    const setDropdown = (open) => {
      learnMoreBtn.setAttribute('aria-expanded', String(open));
      if (open) learnMoreMenu.removeAttribute('hidden');
      else learnMoreMenu.setAttribute('hidden', '');
    };

    learnMoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDropdown(learnMoreMenu.hasAttribute('hidden'));
    });

    learnMoreBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setDropdown(learnMoreMenu.hasAttribute('hidden'));
      } else if (e.key === 'Escape') {
        setDropdown(false);
        learnMoreBtn.focus();
      }
    });

    learnMoreMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDropdown(false));
    });

    document.addEventListener('click', (e) => {
      if (!learnMoreDropdown.contains(e.target)) setDropdown(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !learnMoreMenu.hasAttribute('hidden')) {
        setDropdown(false);
        learnMoreBtn.focus();
      }
    });
  }

  // 4. Mobile Hamburger Drawer
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    const setDrawer = (open) => {
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
      mobileMenuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (open) mobileDrawer.removeAttribute('hidden');
      else mobileDrawer.setAttribute('hidden', '');
    };

    mobileMenuBtn.addEventListener('click', () => {
      setDrawer(mobileDrawer.hasAttribute('hidden'));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hasAttribute('hidden')) {
        setDrawer(false);
        mobileMenuBtn.focus();
      }
    });
  }

  // 5. Interactive Services Filter Bar with Sliding Active Thumb
  const filterBar = document.getElementById('filterBar');
  const filterThumb = document.getElementById('filterThumb');
  const filterPills = Array.from(document.querySelectorAll('.filter-pill[data-filter]'));
  const serviceCards = Array.from(document.querySelectorAll('#servicesGrid [data-category]'));

  const moveFilterThumb = (activeBtn) => {
    if (!filterBar || !filterThumb || !activeBtn) return;
    const barRect = filterBar.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const offsetX = btnRect.left - barRect.left - 6;
    filterThumb.style.width = `${btnRect.width}px`;
    filterThumb.style.transform = `translateX(${offsetX}px)`;
  };

  if (filterPills.length && serviceCards.length) {
    const initActive = filterPills.find((b) => b.classList.contains('is-active')) || filterPills[0];
    requestAnimationFrame(() => moveFilterThumb(initActive));
    window.addEventListener('resize', () => {
      const current = filterPills.find((b) => b.classList.contains('is-active'));
      if (current) moveFilterThumb(current);
    });

    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const chosen = pill.dataset.filter;
        filterPills.forEach((btn) => {
          const active = btn === pill;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        moveFilterThumb(pill);
        const gridEl = document.getElementById('servicesGrid');
        if (gridEl) gridEl.classList.toggle('is-filtered', chosen !== 'all');
        serviceCards.forEach((card) => {
          const match = chosen === 'all' || card.dataset.category === chosen;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  // 6. Interactive Security & Craft Inspector Tabs
  const secTabs = Array.from(document.querySelectorAll('.sec-tab[data-sec-tab]'));
  if (secTabs.length) {
    secTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetKey = tab.dataset.secTab;
        secTabs.forEach((t) => {
          const isSelected = t === tab;
          t.classList.toggle('is-active', isSelected);
          t.setAttribute('aria-selected', String(isSelected));
          const panel = document.getElementById(`secPanel-${t.dataset.secTab}`);
          if (panel) {
            if (isSelected) panel.removeAttribute('hidden');
            else panel.setAttribute('hidden', '');
          }
        });
        const chosenPanel = document.getElementById(`secPanel-${targetKey}`);
        if (chosenPanel) chosenPanel.removeAttribute('hidden');
      });
    });
  }

  // 7. Staggered Spring Scroll Reveal & Animated Metric Counters
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const metricValues = document.querySelectorAll('.metric-value[data-count]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && metricValues.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count || '0', 10);
          const suffix = el.dataset.suffix || '';
          const duration = 700;
          const start = performance.now();

          const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(eased * target)}${suffix}`;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    metricValues.forEach((el) => counterObserver.observe(el));
  }

  // 8. Preview Copy Button Helper
  const copyBtn = document.getElementById('copyPreviewNoteBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const sampleText = copyBtn.dataset.copyText || 'Copied!';
      const original = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(sampleText);
        copyBtn.textContent = 'Copied!';
      } catch {
        copyBtn.textContent = 'Copy Ready!';
      }
      setTimeout(() => {
        copyBtn.textContent = original;
      }, 1800);
    });
  }

  // 9. Interactive Contact Form + Autofill-Safe Honeypot & Submit-Time Guard
  const contactForm = document.getElementById('contactForm');
  const honeypotInput = document.getElementById('company_website_trap');
  const testSpamBtn = document.getElementById('testSpamBtn');
  const formFeedback = document.getElementById('formFeedback');

  const showFeedback = (message, kind) => {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.textContent = message;
    formFeedback.className = `form-feedback ${kind === 'blocked' ? 'is-blocked' : 'is-success'}`;
  };

  const clearErrors = () => {
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
  };

  let simulatedBotRun = false;

  if (testSpamBtn && honeypotInput && contactForm) {
    testSpamBtn.addEventListener('click', () => {
      simulatedBotRun = true;
      honeypotInput.value = 'https://automated-bot-demo.invalid';
      const nameEl = document.getElementById('customerName');
      const emailEl = document.getElementById('customerEmail');
      const vehicleEl = document.getElementById('vehicleInfo');
      const msgEl = document.getElementById('serviceMessage');
      if (nameEl && !nameEl.value) nameEl.value = 'Automated Bot Test';
      if (emailEl && !emailEl.value) emailEl.value = 'bot@demo.invalid';
      if (vehicleEl && !vehicleEl.value) vehicleEl.value = 'Bot Script';
      if (msgEl && !msgEl.value) msgEl.value = 'Simulated spam submission';
      contactForm.requestSubmit();
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      if (honeypotInput && honeypotInput.value.trim() !== '') {
        showFeedback(
          '🛡️ Spam Blocked by Honeypot: The hidden trap field was filled by an automated bot, so this request was silently blocked before reaching your shop inbox.',
          'blocked'
        );
        honeypotInput.value = '';
        simulatedBotRun = false;
        return;
      }

      if (!simulatedBotRun && Date.now() - pageLoadedAt < 1500) {
        showFeedback(
          '🛡️ Spam Blocker Guard: Instant bot-speed submission detected and blocked.',
          'blocked'
        );
        return;
      }

      const name = document.getElementById('customerName');
      const email = document.getElementById('customerEmail');
      const vehicle = document.getElementById('vehicleInfo');
      const message = document.getElementById('serviceMessage');

      let valid = true;
      if (!name || !name.value.trim()) {
        const err = document.getElementById('customerNameError');
        if (err) err.textContent = 'Please enter a name.';
        valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        const err = document.getElementById('customerEmailError');
        if (err) err.textContent = 'Please enter a valid email address.';
        valid = false;
      }
      if (!vehicle || !vehicle.value.trim()) {
        const err = document.getElementById('vehicleInfoError');
        if (err) err.textContent = 'Please enter the vehicle year, make, and model.';
        valid = false;
      }
      if (!message || !message.value.trim()) {
        const err = document.getElementById('serviceMessageError');
        if (err) err.textContent = 'Please describe the service needed.';
        valid = false;
      }

      if (!valid) return;

      showFeedback(
        '✓ Valid Human Inquiry Verified! Once your real email is connected, clean inquiries route straight to your inbox while bots stay blocked.',
        'success'
      );
      contactForm.reset();
    });
  }
})();
