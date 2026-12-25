/* -------------------------------------------------------------------
   Tosin Liasu Personal Portfolio — Main Script
   Handles global interactive behaviors:
   - Mobile navigation menu toggle
   - Active navigation link highlighting
   ------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  highlightActiveNav();
  initContactForms();
  initThinkingProgression();
  initContactEyeTracking();
  initCopyButtons();
  window.addEventListener('hashchange', highlightActiveNav);
});

/**
 * Copy-to-clipboard buttons on contact cards
 */
function initCopyButtons() {
  const buttons = document.querySelectorAll('.contact-copy-btn[data-copy]');
  if (!buttons.length) return;

  let srStatus = document.getElementById('copy-sr-status');
  if (!srStatus) {
    srStatus = document.createElement('div');
    srStatus.id = 'copy-sr-status';
    srStatus.className = 'sr-only';
    srStatus.setAttribute('aria-live', 'polite');
    srStatus.setAttribute('aria-atomic', 'true');
    document.body.appendChild(srStatus);
  }

  buttons.forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
      } catch (e) {
        const tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      btn.classList.add('is-copied');
      const label = btn.getAttribute('aria-label') || 'Value';
      srStatus.textContent = '';
      requestAnimationFrame(() => {
        srStatus.textContent = `${label.replace(/^Copy\s+/i, '')} copied to clipboard.`;
      });
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });
}

/**
 * Mouse-following eye pupils for the contact form illustration
 */
function initContactEyeTracking() {
  const pupils = document.querySelectorAll('.contact-eye-pupil');
  if (!pupils.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let rafId = null;
  let mouseX = 0;
  let mouseY = 0;

  const updatePupils = () => {
    rafId = null;
    pupils.forEach((pupil) => {
      const rect = pupil.getBoundingClientRect();
      const eyeCenterX = rect.left + rect.width / 2;
      const eyeCenterY = rect.top + rect.height / 2;
      const dx = mouseX - eyeCenterX;
      const dy = mouseY - eyeCenterY;
      const angle = Math.atan2(dy, dx);
      const distance = Math.min(Math.hypot(dx, dy) / 45, 3.2);
      const offsetX = Math.cos(angle) * distance;
      const offsetY = Math.sin(angle) * distance;
      pupil.style.transform = `translate(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px)`;
    });
  };

  window.addEventListener('mousemove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(updatePupils);
    }
  });
}

/**
 * Connected Step-Line Progression for "How I Think" cards
 */
function initThinkingProgression() {
  const list = document.querySelector('.about-cards-list');
  if (!list) return;
  const cards = Array.from(list.querySelectorAll('.about-card'));
  if (cards.length < 2) return;

  const setActiveStep = (activeIndex) => {
    const progress = activeIndex <= 0 ? 0 : (activeIndex / (cards.length - 1)) * 84;
    list.style.setProperty('--step-progress', activeIndex < 0 ? '0%' : `${progress}%`);
    cards.forEach((card, idx) => {
      card.classList.toggle('is-active', idx === activeIndex);
      card.classList.toggle('is-passed', activeIndex >= 0 && idx <= activeIndex);
    });
  };

  cards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => setActiveStep(idx));
    card.addEventListener('focusin', () => setActiveStep(idx));
  });

  list.addEventListener('mouseleave', () => setActiveStep(-1));
}

/**
 * Mobile Navigation Menu & Section Link Handler
 */
function initMobileNav() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');

  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (event) => {
    if (!menuBtn.contains(event.target) && !navLinks.contains(event.target)) {
      navLinks.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Close mobile menu on Escape and return focus to trigger
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
      navLinks.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  });

  // Close mobile menu on item tap & smooth scroll if on homepage
  const links = navLinks.querySelectorAll('.nav-link');
  links.forEach(link => {
    link.addEventListener('click', (event) => {
      // Always close mobile navigation menu after tapping
      navLinks.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');

      const href = link.getAttribute('href');
      if (href && href.includes('#')) {
        const [page, hash] = href.split('#');
        const isHomepage = (!page || page === 'index.html') &&
          (window.location.pathname.endsWith('index.html') || 
           window.location.pathname.endsWith('/') || 
           window.location.pathname === '');

        if (isHomepage && hash) {
          const targetEl = document.getElementById(hash);
          if (targetEl) {
            event.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth' });
            history.pushState(null, '', `#${hash}`);
            highlightActiveNav();
          }
        }
      }
    });
  });
}

/**
 * Highlights active navigation link based on current page / section hash.
 */
function highlightActiveNav() {
  const currentPath = window.location.pathname;
  const currentHash = window.location.hash;
  const navLinks = document.querySelectorAll('.nav-link');

  const isHomepage = currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath === '';

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;

    if (isHomepage && currentHash) {
      if (href.endsWith(currentHash)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    } else if (!isHomepage && (href === currentPath || currentPath.endsWith(href))) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // On homepage, observe sections to update active nav state while scrolling
  if (isHomepage && 'IntersectionObserver' in window && !window._navObserverInitialized) {
    window._navObserverInitialized = true;
    const sectionIds = ['about', 'work', 'building', 'contact'];
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
    if (sections.length > 0) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
              const href = link.getAttribute('href');
              if (href && href.endsWith(`#${id}`)) {
                link.classList.add('active');
              } else {
                link.classList.remove('active');
              }
            });
          }
        });
      }, { rootMargin: '-20% 0px -70% 0px' });

      sections.forEach(sec => observer.observe(sec));
    }
  }
}

/**
 * Handles Formspree contact form submission with feedback and validation.
 */
function initContactForms() {
  const forms = document.querySelectorAll('.contact-form');

  const setFieldError = (input, message) => {
    const group = input.closest('.form-group');
    if (!group) return;
    const errorId = `${input.id || input.name || 'field'}-error`;
    let errorEl = group.querySelector('.form-error-msg');
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errorId);
      if (!errorEl) {
        errorEl = document.createElement('span');
        errorEl.id = errorId;
        errorEl.className = 'form-error-msg';
        group.appendChild(errorEl);
      }
      errorEl.textContent = message;
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      if (errorEl) errorEl.remove();
    }
  };

  const validateField = (input) => {
    const val = input.value.trim();
    if (input.name === 'name') {
      if (!val) return 'Please enter your name.';
      if (!/^[A-Za-zÀ-ÖØ-öø-ÿ\s'.-]{2,}$/.test(val)) {
        return 'Please enter a valid name (letters only, at least 2 characters).';
      }
      if (/(.)\1{2,}/i.test(val) || !/[aeiouyà-öø-ÿ]/i.test(val)) {
        return 'Please enter your real name.';
      }
    } else if (input.name === 'email' || input.type === 'email') {
      if (!val) return 'Please enter your email address.';
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(val)) {
        return 'Please enter a valid email address (e.g. name@example.com).';
      }
      const domain = val.split('@')[1].toLowerCase();
      const blockedDomains = ['example.com', 'test.com', 'fake.com', 'asdf.com', 'mailinator.com', 'tempmail.com'];
      if (blockedDomains.includes(domain)) {
        return 'Please use a real, reachable email address.';
      }
    } else if (input.name === 'message') {
      if (!val) return 'Please enter a message.';
      if (val.length < 10 || val.split(/\s+/).length < 2) {
        return 'Please write a brief message (at least 2 words and 10 characters).';
      }
    }
    return '';
  };

  forms.forEach(form => {
    const inputs = form.querySelectorAll('input, textarea');
    const bubble = form.closest('.contact-form-col')?.querySelector('#contact-girl-bubble');
    const girlSvg = form.closest('.contact-form-col')?.querySelector('.contact-girl-svg');
    let bubbleTimer = null;

    const showBubble = (type, text, autoHideMs = 0) => {
      if (girlSvg) {
        girlSvg.classList.toggle('is-sad', type === 'error');
      }
      if (!bubble) return;
      if (bubbleTimer) clearTimeout(bubbleTimer);
      bubble.classList.remove('is-error', 'is-success');
      bubble.textContent = text;
      bubble.classList.add('is-visible', type === 'error' ? 'is-error' : 'is-success');
      if (autoHideMs > 0) {
        bubbleTimer = setTimeout(() => {
          bubble.classList.remove('is-visible');
        }, autoHideMs);
      }
    };

    const syncBubbleAfterFix = () => {
      if (!bubble) return;
      const anyInvalid = Array.from(inputs).some(el => el.classList.contains('is-invalid'));
      if (anyInvalid) {
        showBubble('error', "Hmm, that doesn't look quite right.");
      } else if (bubble.classList.contains('is-error')) {
        showBubble('success', 'Looks great! Ready to send.', 2400);
      }
    };

    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        if (input.value.trim() !== '') {
          const err = validateField(input);
          setFieldError(input, err);
          if (err) {
            showBubble('error', "Hmm, that doesn't look quite right.");
          } else {
            syncBubbleAfterFix();
          }
        }
      });
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          const err = validateField(input);
          setFieldError(input, err);
          if (!err) {
            syncBubbleAfterFix();
          }
        }
      });
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const submitBtn = form.querySelector('.form-submit-btn') || form.querySelector('button[type="submit"]');
      const statusDiv = form.querySelector('.form-status');

      if (!submitBtn) return;

      let firstInvalid = null;
      inputs.forEach(input => {
        const err = validateField(input);
        setFieldError(input, err);
        if (err && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        showBubble('error', "Hmm, that doesn't look quite right.");
        if (statusDiv) {
          statusDiv.className = 'form-status form-status-error';
          statusDiv.textContent = 'Please fix the highlighted fields before sending.';
        }
        firstInvalid.focus();
        return;
      }

      showBubble('success', 'Looks great! Sending...', 2000);

      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      if (statusDiv) {
        statusDiv.className = 'form-status';
        statusDiv.textContent = '';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
          method: form.method || 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          if (statusDiv) {
            statusDiv.className = 'form-status form-status-success';
            statusDiv.textContent = 'Thanks for reaching out. Your message has been sent.';
          }
          form.reset();
          inputs.forEach(input => setFieldError(input, ''));
        } else {
          let errorMsg = 'Something went wrong and your message could not be sent. Please try again.';
          try {
            const data = await response.json();
            if (data && data.errors && data.errors.length > 0) {
              errorMsg = data.errors.map(err => err.message).join(', ');
            }
          } catch (e) {
            // Use fallback error message if JSON parsing fails
          }
          if (statusDiv) {
            statusDiv.className = 'form-status form-status-error';
            statusDiv.textContent = errorMsg;
          }
        }
      } catch (error) {
        if (statusDiv) {
          statusDiv.className = 'form-status form-status-error';
          statusDiv.textContent = 'Something went wrong and your message could not be sent. Please try again.';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  });
}
