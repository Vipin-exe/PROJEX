(() => {
  'use strict';

  // Placeholder WhatsApp number (+91XXXXXXXXXX -> 91XXXXXXXXXX for wa.me links)
  const WHATSAPP_NUMBER = '91XXXXXXXXXX';
  const THEME_STORAGE_KEY = 'projex-theme';

  /**
   * Build a pre-filled WhatsApp chat URL.
   * @param {string} message
   * @returns {string}
   */
  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /**
   * Initialize Light / Dark theme toggles (desktop navbar + mobile drawer) with localStorage persistence.
   */
  function initThemeToggle() {
    const toggleBtns = Array.from(document.querySelectorAll('.js-theme-toggle'));
    const metaTheme = document.getElementById('theme-color-meta');
    if (!toggleBtns.length) return;

    function applyTheme(theme) {
      const isLight = theme === 'light';
      document.documentElement.setAttribute('data-theme', theme);
      toggleBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(isLight));
        btn.setAttribute(
          'aria-label',
          isLight ? 'Switch to dark mode' : 'Switch to light mode'
        );
        const labelEl = btn.querySelector('.theme-toggle-text');
        if (labelEl) {
          labelEl.textContent = isLight ? 'Dark' : 'Light';
        }
      });
      if (metaTheme) {
        metaTheme.setAttribute('content', isLight ? '#F6F8FA' : '#050507');
      }
    }

    const initialTheme =
      document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(initialTheme);

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const current =
          document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch (_) {
          // Ignore storage errors in restricted/private browsing modes
        }
      });
    });
  }

  /**
   * Populate all WhatsApp CTA and project action links with pre-filled messages.
   */
  function initWhatsAppLinks() {
    const projectButtons = document.querySelectorAll('.js-wa-project');
    projectButtons.forEach((btn) => {
      const project = btn.dataset.project || 'Capstone Project';
      const plan = btn.dataset.plan || 'Rent';
      const price = btn.dataset.price ? ` (${btn.dataset.price})` : '';
      const message =
        `Hi ProjeX! I'm interested in the *${plan} Plan* for "${project}"${price}. ` +
        `Please share availability, details, and how to book.`;
      btn.setAttribute('href', buildWhatsAppUrl(message));
    });

    const bookButtons = document.querySelectorAll('.js-wa-book');
    bookButtons.forEach((btn) => {
      const project = btn.dataset.waProject || 'Capstone Project';
      const plan = btn.dataset.waPlan || 'Book';
      let message = '';

      if (plan === 'Custom Request' || plan === 'Custom Build') {
        message =
          `Hi ProjeX! I would like to request a *Custom Capstone Project*. ` +
          `Here are my department & topic details:`;
      } else if (plan === 'Rent' || plan === 'Buy') {
        message =
          `Hi ProjeX! I want to book a project under the *${plan} Plan*. ` +
          `Please share available hardware & software options.`;
      } else if (plan === 'Inquiry' || plan === 'Chat') {
        message =
          `Hi ProjeX! I need help choosing a ready-to-demo final-year project (Rent or Buy).`;
      } else {
        message =
          `Hi ProjeX! I would like to book a final-year project (${project}). ` +
          `Please share Rent & Buy options.`;
      }

      btn.setAttribute('href', buildWhatsAppUrl(message));
    });
  }

  /**
   * Mobile navigation drawer toggle & accessible dismissal.
   */
  function initMobileNav() {
    const toggleBtn = document.getElementById('nav-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!toggleBtn || !mobileMenu) return;

    function setMenuOpen(isOpen) {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.hidden = !isOpen;
    }

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isExpanded);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });
  }

  /**
   * Highlight active desktop navbar link as the user scrolls through sections.
   */
  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
    if (!navLinks.length) return;

    const sectionMap = new Map();
    navLinks.forEach((link) => {
      const targetId = link.getAttribute('href')?.replace(/^#/, '');
      const section = targetId ? document.getElementById(targetId) : null;
      if (section) sectionMap.set(section, link);
    });

    if (!sectionMap.size) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.remove('is-active'));
          const activeLink = sectionMap.get(entry.target);
          if (activeLink) activeLink.classList.add('is-active');
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 }
    );

    sectionMap.forEach((_, section) => observer.observe(section));
  }

  /**
   * Floating back-to-top button visibility & smooth scroll.
   */
  function initBackToTop() {
    const backBtn = document.getElementById('back-to-top');
    if (!backBtn) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function updateVisibility() {
      backBtn.hidden = window.scrollY < 480;
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    backBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
      });
    });
  }

  /**
   * Filterable project catalog with accessible tabs & smooth reveal.
   */
  function initProjectFilter() {
    const tabs = Array.from(document.querySelectorAll('.filter-tab'));
    const cards = Array.from(document.querySelectorAll('.project-card'));
    if (!tabs.length || !cards.length) return;

    function applyFilter(filterKey) {
      tabs.forEach((tab) => {
        const isMatch = tab.dataset.filter === filterKey;
        tab.classList.toggle('is-active', isMatch);
        tab.setAttribute('aria-selected', String(isMatch));
      });

      cards.forEach((card) => {
        const categories = (card.dataset.categories || '').split(/\s+/).filter(Boolean);
        const shouldShow = filterKey === 'all' || categories.includes(filterKey);

        card.classList.remove('is-entering');
        if (shouldShow) {
          card.classList.remove('is-hidden');
          void card.offsetWidth;
          card.classList.add('is-entering');
        } else {
          card.classList.add('is-hidden');
        }
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        applyFilter(tab.dataset.filter || 'all');
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = tabs[nextIndex];
          nextTab.focus();
          applyFilter(nextTab.dataset.filter || 'all');
        }
      });
    });
  }

  /**
   * Interactive FAQ accordion.
   */
  function initFaqAccordion() {
    const items = Array.from(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      const btn = item.querySelector('.faq-question');
      const answerId = btn?.getAttribute('aria-controls');
      const answer = answerId ? document.getElementById(answerId) : null;
      if (!btn || !answer) return;

      btn.addEventListener('click', () => {
        const isCurrentlyOpen = btn.getAttribute('aria-expanded') === 'true';

        items.forEach((otherItem) => {
          const otherBtn = otherItem.querySelector('.faq-question');
          const otherId = otherBtn?.getAttribute('aria-controls');
          const otherAnswer = otherId ? document.getElementById(otherId) : null;
          if (!otherBtn || !otherAnswer) return;

          otherBtn.setAttribute('aria-expanded', 'false');
          otherAnswer.hidden = true;
          otherItem.classList.remove('is-open');
        });

        if (!isCurrentlyOpen) {
          btn.setAttribute('aria-expanded', 'true');
          answer.hidden = false;
          item.classList.add('is-open');
        }
      });
    });
  }

  /**
   * Keep footer copyright year current.
   */
  function initCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initWhatsAppLinks();
    initMobileNav();
    initScrollSpy();
    initBackToTop();
    initProjectFilter();
    initFaqAccordion();
    initCurrentYear();
  });
})();
