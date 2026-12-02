(() => {
  'use strict';

  // Placeholder WhatsApp number (+91XXXXXXXXXX -> 91XXXXXXXXXX for wa.me links)
  const WHATSAPP_NUMBER = '91XXXXXXXXXX';

  /**
   * Build a pre-filled WhatsApp chat URL.
   * @param {string} message
   * @returns {string}
   */
  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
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
          // Force reflow so enter animation replays cleanly on tab switch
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

        // Close all items first for clean single-open accordion UX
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
    initWhatsAppLinks();
    initMobileNav();
    initProjectFilter();
    initFaqAccordion();
    initCurrentYear();
  });
})();
