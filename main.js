/**
 * ============================================
 * Reliable Metals India — Main JavaScript
 * Core site functionality & interactions
 * ============================================
 */

(() => {
  'use strict';

  /* -------------------------------------------------------
   * 1. DOM READY INITIALIZER
   * ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initStickyNav();
    initMobileMenu();
    initProductsDropdown();
    initSmoothScroll();
    initScrollReveal();
    initCounterAnimation();
    highlightActiveNavLink();
    initBackToTop();
  });

  /* Hide preloader once every asset has loaded */
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('hidden');
      preloader.addEventListener('transitionend', () => preloader.remove(), { once: true });
    }
  });

  /* -------------------------------------------------------
   * 2. STICKY NAVIGATION
   * ------------------------------------------------------- */
  function initStickyNav() {
    const nav = document.getElementById('navbar') || document.querySelector('.navbar') || document.querySelector('nav');
    if (!nav) return;

    const SCROLL_THRESHOLD = 50;
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          nav.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* -------------------------------------------------------
   * 3. MOBILE HAMBURGER MENU
   * Uses .nav-toggle and .nav-menu classes from HTML
   * ------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById('navToggle') || document.querySelector('.nav-toggle');
    const menu   = document.getElementById('navMenu') || document.querySelector('.nav-menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle.classList.toggle('active');
      menu.classList.toggle('active');
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      // Prevent body scroll when menu is open
      document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu when a nav link is clicked
    menu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        // Don't close if it's a dropdown toggle
        if (link.classList.contains('dropdown-toggle')) return;
        toggle.classList.remove('active');
        menu.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('active') && !menu.contains(e.target) && !toggle.contains(e.target)) {
        toggle.classList.remove('active');
        menu.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* -------------------------------------------------------
   * 4. PRODUCTS DROPDOWN MENU
   * Uses .nav-dropdown and .dropdown-toggle classes
   * ------------------------------------------------------- */
  function initProductsDropdown() {
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

    dropdownToggles.forEach(toggle => {
      const parent   = toggle.closest('.nav-dropdown');
      const dropdown = parent ? parent.querySelector('.dropdown-menu') : null;
      if (!parent || !dropdown) return;

      // Click / tap toggle (works on both mobile and desktop)
      toggle.addEventListener('click', (e) => {
        // On mobile, toggle accordion
        if (window.innerWidth <= 768) {
          e.preventDefault();
          e.stopPropagation();

          // Close other open dropdowns
          document.querySelectorAll('.nav-dropdown.active').forEach(d => {
            if (d !== parent) d.classList.remove('active');
          });

          parent.classList.toggle('active');
          
          // Rotate chevron
          const chevron = toggle.querySelector('i');
          if (chevron) {
            chevron.style.transform = parent.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0)';
          }
        }
        // On desktop, allow navigation to products.html
      });

      // Keyboard accessibility
      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle.click();
        }
      });
    });

    // Close dropdown when clicking outside (mobile)
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-dropdown')) {
        document.querySelectorAll('.nav-dropdown.active').forEach(d => d.classList.remove('active'));
      }
    });
  }

  /* -------------------------------------------------------
   * 5. SMOOTH SCROLL FOR ANCHOR LINKS
   * ------------------------------------------------------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#' || targetId === '#!') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const nav       = document.getElementById('navbar') || document.querySelector('nav');
        const navHeight = nav ? nav.offsetHeight : 0;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;

        window.scrollTo({ top: targetPos, behavior: 'smooth' });
        history.pushState(null, '', targetId);
      });
    });
  }

  /* -------------------------------------------------------
   * 6. SCROLL REVEAL (Intersection Observer)
   * ------------------------------------------------------- */
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const assignStagger = (el) => {
      if (el.hasAttribute('data-stagger')) {
        const children = el.querySelectorAll('.reveal-child');
        children.forEach((child, i) => {
          child.style.transitionDelay = `${i * 120}ms`;
        });
      }
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          assignStagger(entry.target);
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -60px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  }

  /* -------------------------------------------------------
   * 7. COUNTER ANIMATION
   * Works with both .counter and .stat-number classes
   * ------------------------------------------------------- */
  function initCounterAnimation() {
    const counters = document.querySelectorAll('.counter, .stat-number[data-target]');
    if (!counters.length) return;

    const DURATION = 2000;

    const animateCounter = (el) => {
      const target  = parseInt(el.getAttribute('data-target'), 10) || 0;
      const suffix  = el.getAttribute('data-suffix') || '';
      const prefix  = el.getAttribute('data-prefix') || '';
      const start   = performance.now();

      const step = (now) => {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / DURATION, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        const current  = Math.round(eased * target);

        el.textContent = `${prefix}${current.toLocaleString('en-IN')}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  /* -------------------------------------------------------
   * 8. ACTIVE NAV LINK HIGHLIGHTING
   * ------------------------------------------------------- */
  function highlightActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-menu a, .nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      const linkPage = href.split('/').pop().split('#')[0];
      if (linkPage === currentPage) {
        link.classList.add('active');
        const parentDropdown = link.closest('.nav-dropdown');
        if (parentDropdown) {
          const toggle = parentDropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.classList.add('active');
        }
      }
    });
  }

  /* -------------------------------------------------------
   * 9. BACK TO TOP BUTTON
   * Uses the existing #backToTop button or creates one
   * ------------------------------------------------------- */
  function initBackToTop() {
    let btn = document.getElementById('backToTop') || document.getElementById('back-to-top');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'backToTop';
      btn.className = 'back-to-top';
      btn.setAttribute('aria-label', 'Back to top');
      btn.innerHTML = '<i class="fas fa-chevron-up"></i>';
      document.body.appendChild(btn);
    }

    const SHOW_THRESHOLD = 400;

    const toggleVisibility = () => {
      if (window.scrollY > SHOW_THRESHOLD) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

})();
