/**
 * ============================================
 * Reliable Metals India — WhatsApp Integration
 * Floating chat button with smart messaging
 * ============================================
 */

(() => {
  'use strict';

  /* -------------------------------------------------------
   * CONFIG
   * ------------------------------------------------------- */
  const WA_NUMBER       = '919324749092';
  const DEFAULT_MESSAGE = 'Hi, I am interested in Reliable Metals India products. Please share details.';
  const SHOW_DELAY      = 3000;   // ms before the button slides in
  const SCROLL_HIDE_PX  = 5;      // minimum scroll delta to trigger hide

  /* -------------------------------------------------------
   * STATE
   * ------------------------------------------------------- */
  let lastScrollY   = 0;
  let buttonVisible = false;
  let waButton      = null;
  let tooltip        = null;

  /* -------------------------------------------------------
   * INIT — called on DOMContentLoaded
   * ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    createWhatsAppButton();
    attachScrollBehavior();
  });

  /* -------------------------------------------------------
   * CREATE & INJECT THE FLOATING BUTTON
   * ------------------------------------------------------- */
  function createWhatsAppButton() {
    // Wrapper (contains button + tooltip)
    const wrapper = document.createElement('div');
    wrapper.id = 'wa-float-wrapper';
    Object.assign(wrapper.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      zIndex: '10000',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexDirection: 'row-reverse',  // tooltip appears to the left
      opacity: '0',
      transform: 'translateY(80px) scale(0.6)',
      transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      pointerEvents: 'none'
    });

    // --- Button ---
    waButton = document.createElement('a');
    waButton.id = 'wa-float-btn';
    waButton.href = '#';
    waButton.setAttribute('aria-label', 'Chat on WhatsApp');
    waButton.addEventListener('click', (e) => {
      e.preventDefault();
      openWhatsApp();
    });

    Object.assign(waButton.style, {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      background: '#25D366',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 6px 24px rgba(37, 211, 102, 0.45)',
      cursor: 'pointer',
      position: 'relative',
      textDecoration: 'none',
      flexShrink: '0',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease'
    });

    // WhatsApp SVG icon
    waButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#fff">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>`;

    // --- Pulse ring (CSS animation injected) ---
    const pulse = document.createElement('span');
    pulse.className = 'wa-pulse-ring';
    Object.assign(pulse.style, {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      border: '3px solid #25D366',
      top: '0',
      left: '0',
      animation: 'waPulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      pointerEvents: 'none'
    });
    waButton.appendChild(pulse);

    // --- Tooltip ---
    tooltip = document.createElement('span');
    tooltip.textContent = 'Chat on WhatsApp';
    Object.assign(tooltip.style, {
      background: '#1a2b5f',
      backdropFilter: 'blur(12px)',
      color: '#ffffff',
      padding: '8px 16px',
      borderRadius: '8px',
      fontSize: '13px',
      fontFamily: 'Inter, sans-serif',
      fontWeight: '500',
      whiteSpace: 'nowrap',
      boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
      border: '1px solid rgba(26,43,95,0.2)',
      opacity: '0',
      transform: 'translateX(10px)',
      transition: 'all 0.3s ease',
      pointerEvents: 'none'
    });

    // Show / hide tooltip on hover
    waButton.addEventListener('mouseenter', () => {
      tooltip.style.opacity = '1';
      tooltip.style.transform = 'translateX(0)';
      waButton.style.transform = 'scale(1.1)';
      waButton.style.boxShadow = '0 8px 32px rgba(37, 211, 102, 0.55)';
    });
    waButton.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
      tooltip.style.transform = 'translateX(10px)';
      waButton.style.transform = 'scale(1)';
      waButton.style.boxShadow = '0 6px 24px rgba(37, 211, 102, 0.45)';
    });

    // Assemble & inject
    wrapper.appendChild(waButton);
    wrapper.appendChild(tooltip);
    document.body.appendChild(wrapper);

    // Inject pulse keyframes once
    if (!document.getElementById('wa-pulse-style')) {
      const style = document.createElement('style');
      style.id = 'wa-pulse-style';
      style.textContent = `
        @keyframes waPulse {
          0%   { transform: scale(1);   opacity: 0.7; }
          70%  { transform: scale(1.5); opacity: 0; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    // Slide-in after delay
    setTimeout(() => {
      showButton(wrapper);
    }, SHOW_DELAY);
  }

  /* -------------------------------------------------------
   * SHOW / HIDE HELPERS
   * ------------------------------------------------------- */
  function showButton(wrapper) {
    wrapper = wrapper || document.getElementById('wa-float-wrapper');
    if (!wrapper) return;
    wrapper.style.opacity = '1';
    wrapper.style.transform = 'translateY(0) scale(1)';
    wrapper.style.pointerEvents = 'auto';
    buttonVisible = true;
  }

  function hideButton(wrapper) {
    wrapper = wrapper || document.getElementById('wa-float-wrapper');
    if (!wrapper) return;
    wrapper.style.opacity = '0';
    wrapper.style.transform = 'translateY(80px) scale(0.6)';
    wrapper.style.pointerEvents = 'none';
    buttonVisible = false;
  }

  /* -------------------------------------------------------
   * SCROLL BEHAVIOR
   * Hide on scroll-down, show on scroll-up
   * ------------------------------------------------------- */
  function attachScrollBehavior() {
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const wrapper  = document.getElementById('wa-float-wrapper');

          if (currentY > lastScrollY + SCROLL_HIDE_PX && currentY > 200) {
            // Scrolling DOWN past threshold
            if (buttonVisible) hideButton(wrapper);
          } else if (currentY < lastScrollY - SCROLL_HIDE_PX || currentY < 100) {
            // Scrolling UP or near top
            if (!buttonVisible) showButton(wrapper);
          }

          lastScrollY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* -------------------------------------------------------
   * OPEN WHATSAPP CHAT
   * @param {string} [productName] - optional product name
   *   for page-specific messages
   * ------------------------------------------------------- */
  function openWhatsApp(productName) {
    let message;
    if (productName) {
      message = `Hi, I am interested in ${productName}. Please share pricing and specifications.`;
    } else {
      message = DEFAULT_MESSAGE;
    }
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  // Expose globally so product pages & CTAs can call it
  window.openWhatsApp = openWhatsApp;

})();
