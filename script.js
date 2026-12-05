/* ==========================================================================
   Greenwood Auto Center — Interactive Pitch Script
   ========================================================================== */
(() => {
  'use strict';

  // 1. Mobile Drawer Navigation
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    const toggleDrawer = (open) => {
      const isOpen = typeof open === 'boolean' ? open : mobileDrawer.hasAttribute('hidden');
      if (isOpen) {
        mobileDrawer.removeAttribute('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        mobileMenuBtn.setAttribute('aria-label', 'Close navigation menu');
      } else {
        mobileDrawer.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileMenuBtn.setAttribute('aria-label', 'Open navigation menu');
      }
    };

    mobileMenuBtn.addEventListener('click', () => toggleDrawer());

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileDrawer.hasAttribute('hidden')) {
        toggleDrawer(false);
        mobileMenuBtn.focus();
      }
    });
  }

  // 2. Scroll Reveal Choreography & Animated Metric Counters
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min((index % 4) * 70, 210)}ms`;
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Metric counters
  const metricValues = document.querySelectorAll('.metric-value[data-count]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          const suffix = el.dataset.suffix || '';
          const duration = 700;
          const start = performance.now();

          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = `${current}${suffix}`;
            if (progress < 1) {
              requestAnimationFrame(step);
            }
          };
          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    metricValues.forEach((el) => counterObserver.observe(el));
  }

  // 3. Copy Sample Email Micro-Interaction
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || 'youremailhere@gmail.ca';
      try {
        await navigator.clipboard.writeText(email);
        const original = copyEmailBtn.textContent;
        copyEmailBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyEmailBtn.textContent = original;
        }, 1800);
      } catch {
        copyEmailBtn.textContent = email;
      }
    });
  }

  // 4. Contact Form Validation & Anti-Spam Honeypot Enforcement
  const contactForm = document.getElementById('contactForm');
  const honeypotInput = document.getElementById('website_url');
  const testSpamBtn = document.getElementById('testSpamBtn');
  const formFeedback = document.getElementById('formFeedback');

  const showFeedback = (message, type) => {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.textContent = message;
    formFeedback.className = `form-feedback ${type === 'blocked' ? 'is-blocked' : 'is-success'}`;
  };

  const clearErrors = () => {
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });
  };

  if (testSpamBtn && honeypotInput && contactForm) {
    testSpamBtn.addEventListener('click', () => {
      honeypotInput.value = 'https://spam-bot-example.invalid';
      const nameEl = document.getElementById('customerName');
      const emailEl = document.getElementById('customerEmail');
      const vehicleEl = document.getElementById('vehicleInfo');
      const msgEl = document.getElementById('serviceMessage');
      if (nameEl && !nameEl.value) nameEl.value = 'Bot Test';
      if (emailEl && !emailEl.value) emailEl.value = 'bot@spam-demo.invalid';
      if (vehicleEl && !vehicleEl.value) vehicleEl.value = 'Automated Script';
      if (msgEl && !msgEl.value) msgEl.value = 'Simulated spam submission';

      contactForm.requestSubmit();
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      // Honeypot check: bots fill the hidden website_url field
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        console.warn('[Security] Honeypot triggered — automated spam submission blocked.');
        showFeedback(
          '🛡️ Spam Blocked by Honeypot: The invisible trap field ("website_url") was filled, so this submission was silently rejected before reaching youremailhere@gmail.ca.',
          'blocked'
        );
        honeypotInput.value = '';
        return;
      }

      // Client-side validation for human visitors
      const name = document.getElementById('customerName');
      const email = document.getElementById('customerEmail');
      const vehicle = document.getElementById('vehicleInfo');
      const message = document.getElementById('serviceMessage');

      let isValid = true;

      if (!name.value.trim()) {
        document.getElementById('customerNameError').textContent = 'Please enter your name.';
        isValid = false;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.value.trim())) {
        document.getElementById('customerEmailError').textContent = 'Please enter a valid email address.';
        isValid = false;
      }

      if (!vehicle.value.trim()) {
        document.getElementById('vehicleInfoError').textContent = 'Please enter your vehicle make/model.';
        isValid = false;
      }

      if (!message.value.trim()) {
        document.getElementById('serviceMessageError').textContent = 'Please describe the service needed.';
        isValid = false;
      }

      if (!isValid) {
        return;
      }

      showFeedback(
        '✓ Inquiry Verified & Ready! In production, this clean, spam-free request routes directly to youremailhere@gmail.ca.',
        'success'
      );
      contactForm.reset();
    });
  }
})();
