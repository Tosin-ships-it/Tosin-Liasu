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
  window.addEventListener('hashchange', highlightActiveNav);
});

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

  forms.forEach(form => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const submitBtn = form.querySelector('.form-submit-btn') || form.querySelector('button[type="submit"]');
      const statusDiv = form.querySelector('.form-status');

      if (!submitBtn) return;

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
