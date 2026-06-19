/**
 * ============================================
 * Reliable Metals India — Enquiry Form System
 * Google Sheets integration + modal form
 * ============================================
 */

(() => {
  'use strict';

  /* -------------------------------------------------------
   * CONFIG — replace with your deployed Apps Script URL
   * ------------------------------------------------------- */
  const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_SCRIPT_URL_HERE';

  /* -------------------------------------------------------
   * REGEX PATTERNS
   * ------------------------------------------------------- */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_REGEX = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{6,15}$/;

  /* -------------------------------------------------------
   * INIT
   * ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    bindAllEnquiryForms();
    injectToastContainer();
    injectModalStyles();
  });

  /* -------------------------------------------------------
   * BIND EXISTING FORMS
   * Any <form class="enquiry-form"> in the page HTML
   * ------------------------------------------------------- */
  function bindAllEnquiryForms() {
    document.querySelectorAll('.enquiry-form').forEach(form => {
      form.addEventListener('submit', handleFormSubmit);
    });
  }

  /* -------------------------------------------------------
   * FORM SUBMIT HANDLER
   * ------------------------------------------------------- */
  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = e.target;

    // 1. Validate
    if (!validateForm(form)) return;

    // 2. Gather data
    const data = {
      name:      getValue(form, 'name'),
      email:     getValue(form, 'email'),
      phone:     getValue(form, 'phone'),
      company:   getValue(form, 'company'),
      product:   getValue(form, 'product'),
      message:   getValue(form, 'message'),
      pageUrl:   window.location.href,
      timestamp: new Date().toISOString()
    };

    // 3. UI — loading state
    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
    const originalText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="spinner" style="display:inline-block;width:18px;height:18px;
          border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;
          border-radius:50%;animation:spin .6s linear infinite;vertical-align:middle;
          margin-right:8px;"></span> Sending…`;
    }

    // 4. Submit to Google Sheets
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',             // Apps Script doesn't return CORS headers
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      // no-cors returns opaque response; we assume success if no network error
      createToast('Your enquiry has been submitted successfully! We\'ll get back to you shortly.', 'success');
      form.reset();

      // Close modal if form is inside one
      const modal = form.closest('.enquiry-modal-overlay');
      if (modal) closeEnquiryModal(modal);

    } catch (err) {
      console.error('Enquiry submission error:', err);
      createToast('Something went wrong. Please try again or contact us directly.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  }

  /* -------------------------------------------------------
   * VALIDATION
   * ------------------------------------------------------- */
  function validateForm(form) {
    clearErrors(form);
    let valid = true;

    // Required text fields
    ['name', 'phone'].forEach(field => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input && !input.value.trim()) {
        showFieldError(input, `${capitalize(field)} is required.`);
        valid = false;
      }
    });

    // Email format
    const emailInput = form.querySelector('[name="email"]');
    if (emailInput && emailInput.value.trim()) {
      if (!EMAIL_REGEX.test(emailInput.value.trim())) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        valid = false;
      }
    }

    // Phone format
    const phoneInput = form.querySelector('[name="phone"]');
    if (phoneInput && phoneInput.value.trim() && !PHONE_REGEX.test(phoneInput.value.trim())) {
      showFieldError(phoneInput, 'Please enter a valid phone number.');
      valid = false;
    }

    if (!valid) {
      // Scroll first error into view
      const firstError = form.querySelector('.field-error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return valid;
  }

  function showFieldError(input, message) {
    input.classList.add('input-error');
    const errorEl = document.createElement('span');
    errorEl.className = 'field-error';
    errorEl.textContent = message;
    Object.assign(errorEl.style, {
      color: '#ff4d6a',
      fontSize: '12px',
      marginTop: '4px',
      display: 'block',
      fontFamily: 'Inter, sans-serif'
    });
    input.parentElement.appendChild(errorEl);
  }

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  }

  /* -------------------------------------------------------
   * TOAST NOTIFICATION SYSTEM
   * ------------------------------------------------------- */
  function injectToastContainer() {
    if (document.getElementById('toast-container')) return;
    const container = document.createElement('div');
    container.id = 'toast-container';
    Object.assign(container.style, {
      position: 'fixed',
      top: '24px',
      right: '24px',
      zIndex: '100000',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      pointerEvents: 'none'
    });
    document.body.appendChild(container);
  }

  /**
   * createToast — display a floating notification
   * @param {string} message - the notification text
   * @param {'success'|'error'|'info'} type
   */
  function createToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const colors = {
      success: { bg: 'rgba(37, 211, 102, 0.15)', border: '#25D366', icon: '✓' },
      error:   { bg: 'rgba(255, 77, 106, 0.15)', border: '#ff4d6a', icon: '✕' },
      info:    { bg: 'rgba(0, 212, 255, 0.15)',   border: '#00d4ff', icon: 'ℹ' }
    };
    const c = colors[type] || colors.info;

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    Object.assign(toast.style, {
      background: c.bg,
      backdropFilter: 'blur(16px)',
      border: `1px solid ${c.border}`,
      borderRadius: '12px',
      padding: '16px 24px 16px 20px',
      color: '#e8edf5',
      fontFamily: 'Inter, sans-serif',
      fontSize: '14px',
      lineHeight: '1.5',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      maxWidth: '400px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
      transform: 'translateX(120%)',
      transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      pointerEvents: 'auto',
      cursor: 'pointer'
    });

    // Icon
    const icon = document.createElement('span');
    icon.textContent = c.icon;
    Object.assign(icon.style, {
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      background: c.border,
      color: '#0a1628',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: '700',
      fontSize: '13px',
      flexShrink: '0'
    });

    // Text
    const text = document.createElement('span');
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.style.transform = 'translateX(0)';
      });
    });

    // Click to dismiss
    toast.addEventListener('click', () => dismissToast(toast));

    // Auto-dismiss after 6 seconds
    setTimeout(() => dismissToast(toast), 6000);
  }

  function dismissToast(toast) {
    toast.style.transform = 'translateX(120%)';
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }

  /* -------------------------------------------------------
   * MODAL ENQUIRY FORM SYSTEM
   * ------------------------------------------------------- */

  /**
   * openEnquiryModal — opens a modal overlay with an enquiry form.
   * @param {string} [productName] - pre-fill the product field
   */
  function openEnquiryModal(productName = '') {
    // Prevent duplicate modals
    if (document.querySelector('.enquiry-modal-overlay')) return;

    // Overlay
    const overlay = document.createElement('div');
    overlay.className = 'enquiry-modal-overlay';
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      background: 'rgba(5, 10, 20, 0.8)',
      backdropFilter: 'blur(8px)',
      zIndex: '99999',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      opacity: '0',
      transition: 'opacity 0.4s ease'
    });

    // Modal card
    const modal = document.createElement('div');
    modal.className = 'enquiry-modal';
    Object.assign(modal.style, {
      background: 'linear-gradient(145deg, rgba(15,34,64,0.95), rgba(10,22,40,0.98))',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '24px',
      padding: '40px',
      maxWidth: '520px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      position: 'relative',
      transform: 'translateY(40px) scale(0.95)',
      transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      boxShadow: '0 25px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
    });

    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.setAttribute('aria-label', 'Close enquiry form');
    Object.assign(closeBtn.style, {
      position: 'absolute',
      top: '16px',
      right: '20px',
      background: 'none',
      border: 'none',
      color: '#8899aa',
      fontSize: '28px',
      cursor: 'pointer',
      lineHeight: '1',
      transition: 'color 0.3s ease',
      padding: '4px',
      zIndex: '1'
    });
    closeBtn.addEventListener('mouseenter', () => closeBtn.style.color = '#00d4ff');
    closeBtn.addEventListener('mouseleave', () => closeBtn.style.color = '#8899aa');
    closeBtn.addEventListener('click', () => closeEnquiryModal(overlay));

    // Build form HTML
    modal.innerHTML = `
      <h3 style="font-family:'Outfit',sans-serif;font-size:24px;font-weight:700;
                  color:#e8edf5;margin:0 0 4px;letter-spacing:-0.02em;">
        Get a Quote
      </h3>
      <p style="font-family:'Inter',sans-serif;font-size:14px;color:#8899aa;
                margin:0 0 28px;line-height:1.5;">
        Fill in your details and we'll share pricing &amp; specifications.
      </p>
      <form class="enquiry-form modal-enquiry-form" autocomplete="on">
        ${formField('Name *',    'name',    'text',  'Your full name',   true)}
        ${formField('Email',     'email',   'email', 'your@email.com',   false)}
        ${formField('Phone *',   'phone',   'tel',   '+91 9XXXXXXXXX',   true)}
        ${formField('Company',   'company', 'text',  'Company name',     false)}
        ${formField('Product',   'product', 'text',  'Product of interest', false, productName)}
        ${textareaField('Message', 'message', 'Tell us about your requirements…')}
        <button type="submit" class="modal-submit-btn" style="
          width:100%;padding:14px;border:none;border-radius:12px;
          background:linear-gradient(135deg,#00d4ff,#0088cc);color:#0a1628;
          font-family:'Outfit',sans-serif;font-size:16px;font-weight:600;
          cursor:pointer;margin-top:8px;letter-spacing:0.02em;
          transition:all 0.3s ease;box-shadow:0 4px 20px rgba(0,212,255,0.3);">
          Send Enquiry
        </button>
      </form>
    `;

    modal.prepend(closeBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Prevent background scroll
    document.body.style.overflow = 'hidden';

    // Bind form
    const form = modal.querySelector('.enquiry-form');
    form.addEventListener('submit', handleFormSubmit);

    // Submit button hover
    const sBtn = form.querySelector('.modal-submit-btn');
    sBtn.addEventListener('mouseenter', () => {
      sBtn.style.transform = 'translateY(-2px)';
      sBtn.style.boxShadow = '0 8px 30px rgba(0,212,255,0.45)';
    });
    sBtn.addEventListener('mouseleave', () => {
      sBtn.style.transform = 'translateY(0)';
      sBtn.style.boxShadow = '0 4px 20px rgba(0,212,255,0.3)';
    });

    // Animate in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        modal.style.transform = 'translateY(0) scale(1)';
      });
    });

    // Close on overlay click (not modal body)
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeEnquiryModal(overlay);
    });

    // Close on Escape key
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        closeEnquiryModal(overlay);
        document.removeEventListener('keydown', escHandler);
      }
    };
    document.addEventListener('keydown', escHandler);
  }

  function closeEnquiryModal(overlay) {
    if (!overlay) overlay = document.querySelector('.enquiry-modal-overlay');
    if (!overlay) return;

    const modal = overlay.querySelector('.enquiry-modal');
    overlay.style.opacity = '0';
    if (modal) modal.style.transform = 'translateY(40px) scale(0.95)';

    document.body.style.overflow = '';
    overlay.addEventListener('transitionend', () => overlay.remove(), { once: true });
  }

  /* -------------------------------------------------------
   * FORM FIELD HELPERS (generate HTML strings for the modal)
   * ------------------------------------------------------- */
  const inputStyles = `
    width:100%;padding:12px 16px;border-radius:10px;
    border:1px solid rgba(255,255,255,0.08);
    background:rgba(255,255,255,0.04);
    color:#e8edf5;font-family:'Inter',sans-serif;font-size:14px;
    outline:none;transition:border-color 0.3s ease, box-shadow 0.3s ease;
    box-sizing:border-box;
  `;

  const labelStyles = `
    display:block;font-family:'Inter',sans-serif;font-size:13px;
    font-weight:500;color:#8899aa;margin-bottom:6px;
  `;

  function formField(label, name, type, placeholder, required, value = '') {
    return `
      <div style="margin-bottom:18px;">
        <label style="${labelStyles}">${label}</label>
        <input type="${type}" name="${name}" placeholder="${placeholder}"
               ${required ? 'required' : ''} value="${escapeHtml(value)}"
               style="${inputStyles}"
               onfocus="this.style.borderColor='rgba(0,212,255,0.5)';this.style.boxShadow='0 0 0 3px rgba(0,212,255,0.1)'"
               onblur="this.style.borderColor='rgba(255,255,255,0.08)';this.style.boxShadow='none'" />
      </div>`;
  }

  function textareaField(label, name, placeholder) {
    return `
      <div style="margin-bottom:18px;">
        <label style="${labelStyles}">${label}</label>
        <textarea name="${name}" placeholder="${placeholder}" rows="3"
                  style="${inputStyles}resize:vertical;min-height:80px;"
                  onfocus="this.style.borderColor='rgba(0,212,255,0.5)';this.style.boxShadow='0 0 0 3px rgba(0,212,255,0.1)'"
                  onblur="this.style.borderColor='rgba(255,255,255,0.08)';this.style.boxShadow='none'"></textarea>
      </div>`;
  }

  /* -------------------------------------------------------
   * UTILITIES
   * ------------------------------------------------------- */
  function getValue(form, name) {
    const el = form.querySelector(`[name="${name}"]`);
    return el ? el.value.trim() : '';
  }

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /** Inject spin keyframe for loading spinner */
  function injectModalStyles() {
    if (document.getElementById('enquiry-modal-styles')) return;
    const style = document.createElement('style');
    style.id = 'enquiry-modal-styles';
    style.textContent = `
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      .input-error {
        border-color: #ff4d6a !important;
        box-shadow: 0 0 0 3px rgba(255, 77, 106, 0.15) !important;
      }
      .enquiry-modal::-webkit-scrollbar { width: 6px; }
      .enquiry-modal::-webkit-scrollbar-track { background: transparent; }
      .enquiry-modal::-webkit-scrollbar-thumb {
        background: rgba(255,255,255,0.1);
        border-radius: 3px;
      }
    `;
    document.head.appendChild(style);
  }

  // Expose globally for product page CTAs
  window.openEnquiryModal = openEnquiryModal;
  window.createToast      = createToast;

})();
