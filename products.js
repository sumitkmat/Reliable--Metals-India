/**
 * ============================================
 * Reliable Metals India — Product Interactions
 * 3D cards, gallery, filters, carousel & more
 * ============================================
 */

(() => {
  'use strict';

  /* -------------------------------------------------------
   * INIT
   * ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    init3DTilt();
    initImageZoom();
    initImageGallery();
    initSpecTableHighlight();
    initProductCarousel();
    initProductFilter();
    initCategoryTabs();
    initCTAScroll();
    initShareLink();
  });

  /* -------------------------------------------------------
   * 1. 3D TILT EFFECT FOR PRODUCT CARDS
   * Tracks mouse position over cards and applies a subtle
   * perspective rotation using CSS transforms.
   * ------------------------------------------------------- */
  function init3DTilt() {
    const cards = document.querySelectorAll('.product-card, .tilt-card');
    if (!cards.length) return;

    const MAX_TILT  = 8;   // degrees
    const SCALE     = 1.02;
    const SPEED     = 400; // ms transition for reset

    cards.forEach(card => {
      // Ensure perspective is set
      card.style.transformStyle = 'preserve-3d';
      card.style.transition     = `transform ${SPEED}ms cubic-bezier(0.16, 1, 0.3, 1)`;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x    = e.clientX - rect.left;   // cursor x within card
        const y    = e.clientY - rect.top;     // cursor y within card
        const w    = rect.width;
        const h    = rect.height;

        // Normalize to -1 … 1
        const rotateY = ((x / w) - 0.5) * MAX_TILT * 2;  // left-right
        const rotateX = ((y / h) - 0.5) * -MAX_TILT * 2; // top-bottom (inverted)

        card.style.transition = 'transform 80ms ease-out';
        card.style.transform  = `
          perspective(1000px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
          scale3d(${SCALE}, ${SCALE}, ${SCALE})
        `;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = `transform ${SPEED}ms cubic-bezier(0.16, 1, 0.3, 1)`;
        card.style.transform  = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      });

      // Glare / shine overlay (optional)
      const glare = document.createElement('div');
      glare.className = 'card-glare';
      Object.assign(glare.style, {
        position: 'absolute',
        inset: '0',
        borderRadius: 'inherit',
        pointerEvents: 'none',
        background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.08), transparent 60%)',
        opacity: '0',
        transition: 'opacity 0.3s ease',
        zIndex: '1'
      });
      card.style.position = card.style.position || 'relative';
      card.style.overflow  = 'hidden';
      card.appendChild(glare);

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x    = ((e.clientX - rect.left) / rect.width) * 100;
        const y    = ((e.clientY - rect.top) / rect.height) * 100;
        glare.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.1), transparent 60%)`;
        glare.style.opacity    = '1';
      });

      card.addEventListener('mouseleave', () => {
        glare.style.opacity = '0';
      });
    });
  }

  /* -------------------------------------------------------
   * 2. PRODUCT IMAGE ZOOM ON HOVER
   * A smooth CSS-powered zoom within a container.
   * ------------------------------------------------------- */
  function initImageZoom() {
    const zoomContainers = document.querySelectorAll('.product-image-zoom');
    if (!zoomContainers.length) return;

    zoomContainers.forEach(container => {
      const img = container.querySelector('img');
      if (!img) return;

      Object.assign(container.style, {
        overflow: 'hidden',
        cursor: 'zoom-in'
      });
      Object.assign(img.style, {
        transition: 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'transform'
      });

      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x    = ((e.clientX - rect.left) / rect.width) * 100;
        const y    = ((e.clientY - rect.top) / rect.height) * 100;
        img.style.transformOrigin = `${x}% ${y}%`;
        img.style.transform       = 'scale(1.6)';
      });

      container.addEventListener('mouseleave', () => {
        img.style.transform       = 'scale(1)';
        img.style.transformOrigin = 'center center';
      });
    });
  }

  /* -------------------------------------------------------
   * 3. PRODUCT IMAGE GALLERY SWITCHING
   * Click a thumbnail to swap the main image.
   * Expected HTML:
   *   .product-gallery
   *     .gallery-main > img
   *     .gallery-thumbs > img[data-full="..."]
   * ------------------------------------------------------- */
  function initImageGallery() {
    const galleries = document.querySelectorAll('.product-gallery');
    if (!galleries.length) return;

    galleries.forEach(gallery => {
      const mainImg = gallery.querySelector('.gallery-main img');
      const thumbs  = gallery.querySelectorAll('.gallery-thumbs img');
      if (!mainImg || !thumbs.length) return;

      thumbs.forEach(thumb => {
        thumb.style.cursor = 'pointer';
        thumb.style.transition = 'opacity 0.3s ease, border-color 0.3s ease';
        thumb.style.border = '2px solid transparent';
        thumb.style.borderRadius = '8px';
        thumb.style.opacity = '0.6';

        thumb.addEventListener('click', () => {
          const fullSrc = thumb.getAttribute('data-full') || thumb.src;

          // Animate the swap
          mainImg.style.opacity = '0';
          mainImg.style.transform = 'scale(0.96)';

          setTimeout(() => {
            mainImg.src = fullSrc;
            mainImg.alt = thumb.alt || '';
            mainImg.style.opacity = '1';
            mainImg.style.transform = 'scale(1)';
          }, 250);

          // Update active thumb state
          thumbs.forEach(t => {
            t.style.opacity = '0.6';
            t.style.borderColor = 'transparent';
          });
          thumb.style.opacity = '1';
          thumb.style.borderColor = '#00d4ff';
        });
      });

      // Set first thumb as active
      if (thumbs[0]) {
        thumbs[0].style.opacity = '1';
        thumbs[0].style.borderColor = '#00d4ff';
      }

      // Main image transition styles
      Object.assign(mainImg.style, {
        transition: 'opacity 0.3s ease, transform 0.3s ease'
      });
    });
  }

  /* -------------------------------------------------------
   * 4. SPECIFICATION TABLE HIGHLIGHT
   * Highlight table rows on hover for better readability.
   * ------------------------------------------------------- */
  function initSpecTableHighlight() {
    const specTables = document.querySelectorAll('.spec-table, .specifications-table');
    if (!specTables.length) return;

    specTables.forEach(table => {
      const rows = table.querySelectorAll('tbody tr');
      rows.forEach(row => {
        row.style.transition = 'background 0.3s ease, transform 0.2s ease';
        row.style.cursor     = 'default';

        row.addEventListener('mouseenter', () => {
          row.style.background = 'rgba(0, 212, 255, 0.06)';
          row.style.transform  = 'translateX(4px)';
        });
        row.addEventListener('mouseleave', () => {
          row.style.background = 'transparent';
          row.style.transform  = 'translateX(0)';
        });
      });
    });
  }

  /* -------------------------------------------------------
   * 5. RELATED PRODUCTS CAROUSEL
   * Horizontal scroll container with prev/next buttons.
   * Expected HTML:
   *   .products-carousel-wrapper
   *     .carousel-btn.prev
   *     .products-carousel  (flex container, overflow-x)
   *       .product-card (repeated)
   *     .carousel-btn.next
   * ------------------------------------------------------- */
  function initProductCarousel() {
    const wrappers = document.querySelectorAll('.products-carousel-wrapper');
    if (!wrappers.length) return;

    wrappers.forEach(wrapper => {
      const carousel = wrapper.querySelector('.products-carousel');
      const prevBtn  = wrapper.querySelector('.carousel-btn.prev');
      const nextBtn  = wrapper.querySelector('.carousel-btn.next');
      if (!carousel) return;

      // Smooth scroll amount per click
      const scrollAmount = () => {
        const card = carousel.querySelector('.product-card');
        return card ? card.offsetWidth + 24 : 300; // card width + gap
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          carousel.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          carousel.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
        });
      }

      // Update button visibility based on scroll position
      const updateButtons = () => {
        const { scrollLeft, scrollWidth, clientWidth } = carousel;
        if (prevBtn) prevBtn.style.opacity = scrollLeft > 10 ? '1' : '0.3';
        if (nextBtn) nextBtn.style.opacity = scrollLeft < scrollWidth - clientWidth - 10 ? '1' : '0.3';
      };

      carousel.addEventListener('scroll', updateButtons, { passive: true });
      updateButtons();

      // Touch / drag scroll support (for mouse users without trackpad)
      let isDown    = false;
      let startX    = 0;
      let scrollPos = 0;

      carousel.addEventListener('mousedown', (e) => {
        isDown    = true;
        startX    = e.pageX - carousel.offsetLeft;
        scrollPos = carousel.scrollLeft;
        carousel.style.cursor     = 'grabbing';
        carousel.style.userSelect = 'none';
      });
      carousel.addEventListener('mouseleave', () => { isDown = false; carousel.style.cursor = 'grab'; });
      carousel.addEventListener('mouseup',    () => { isDown = false; carousel.style.cursor = 'grab'; });
      carousel.addEventListener('mousemove',  (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x    = e.pageX - carousel.offsetLeft;
        const walk = (x - startX) * 1.5;
        carousel.scrollLeft = scrollPos - walk;
      });

      carousel.style.cursor = 'grab';
    });
  }

  /* -------------------------------------------------------
   * 6. PRODUCT FILTER / SEARCH
   * Filters .product-card elements by text content matching
   * a search input's value.
   * Expected: input.product-search, .product-card elements
   * ------------------------------------------------------- */
  function initProductFilter() {
    const searchInput = document.querySelector('.product-search');
    if (!searchInput) return;

    const cards = document.querySelectorAll('.product-card');
    if (!cards.length) return;

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase().trim();

      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        const match = !query || text.includes(query);

        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        if (match) {
          card.style.display   = '';
          // Use rAF for smooth re-show
          requestAnimationFrame(() => {
            card.style.opacity   = '1';
            card.style.transform = 'scale(1)';
          });
        } else {
          card.style.opacity   = '0';
          card.style.transform = 'scale(0.95)';
          // Hide after fade to keep layout correct
          setTimeout(() => {
            if (!card.textContent.toLowerCase().includes(searchInput.value.toLowerCase().trim())) {
              card.style.display = 'none';
            }
          }, 300);
        }
      });

      // Show/hide "no results" message
      updateNoResults(cards);
    });
  }

  function updateNoResults(cards) {
    const container   = document.querySelector('.products-grid, .products-listing');
    if (!container) return;

    let existing = container.querySelector('.no-results-msg');
    const visible = [...cards].some(c => c.style.display !== 'none');

    if (!visible && !existing) {
      const msg = document.createElement('div');
      msg.className = 'no-results-msg';
      msg.innerHTML = `
        <p style="text-align:center;color:#8899aa;font-family:'Inter',sans-serif;
                  font-size:16px;padding:60px 20px;">
          No products found matching your search. Try a different keyword.
        </p>`;
      container.appendChild(msg);
    } else if (visible && existing) {
      existing.remove();
    }
  }

  /* -------------------------------------------------------
   * 7. CATEGORY FILTER TABS
   * Tabs with data-category attribute that show/hide cards
   * based on matching data-category on .product-card.
   * Expected:
   *   .category-tabs > .category-tab[data-category="all|valves|..."]
   *   .product-card[data-category="valves"]
   * ------------------------------------------------------- */
  function initCategoryTabs() {
    const tabs  = document.querySelectorAll('.category-tab');
    const cards = document.querySelectorAll('.product-card[data-category]');
    if (!tabs.length || !cards.length) return;

    tabs.forEach(tab => {
      tab.style.cursor = 'pointer';
      tab.addEventListener('click', () => {
        const category = tab.getAttribute('data-category');

        // Update active tab
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Filter cards
        cards.forEach(card => {
          const cardCat = card.getAttribute('data-category');
          const show    = category === 'all' || cardCat === category;

          card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

          if (show) {
            card.style.display = '';
            requestAnimationFrame(() => {
              card.style.opacity   = '1';
              card.style.transform = 'translateY(0) scale(1)';
            });
          } else {
            card.style.opacity   = '0';
            card.style.transform = 'translateY(10px) scale(0.96)';
            setTimeout(() => {
              // Re-check in case tab changed again
              if (!tab.classList.contains('active') || category === 'all') return;
              if (card.getAttribute('data-category') !== category) {
                card.style.display = 'none';
              }
            }, 400);
          }
        });
      });
    });
  }

  /* -------------------------------------------------------
   * 8. CTA → SCROLL TO ENQUIRY FORM
   * Buttons with class .cta-enquiry scroll to the enquiry
   * section OR open the modal if no inline form exists.
   * ------------------------------------------------------- */
  function initCTAScroll() {
    document.querySelectorAll('.cta-enquiry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();

        const productName = btn.getAttribute('data-product') || '';
        const enquirySection = document.getElementById('enquiry') || document.querySelector('.enquiry-section');

        if (enquirySection) {
          // Scroll to inline form
          const nav       = document.querySelector('.main-nav') || document.querySelector('nav');
          const navHeight = nav ? nav.offsetHeight : 0;
          const targetPos = enquirySection.getBoundingClientRect().top + window.scrollY - navHeight - 30;

          window.scrollTo({ top: targetPos, behavior: 'smooth' });

          // Pre-fill product name if input exists
          const productInput = enquirySection.querySelector('[name="product"]');
          if (productInput && productName) {
            productInput.value = productName;
            // Subtle highlight
            productInput.style.borderColor = '#00d4ff';
            setTimeout(() => { productInput.style.borderColor = ''; }, 2000);
          }
        } else if (typeof window.openEnquiryModal === 'function') {
          // Open modal form
          window.openEnquiryModal(productName);
        }
      });
    });
  }

  /* -------------------------------------------------------
   * 9. SHARE PRODUCT LINK
   * Copy the current product URL to clipboard.
   * Buttons with class .share-product.
   * ------------------------------------------------------- */
  function initShareLink() {
    document.querySelectorAll('.share-product').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const url = btn.getAttribute('data-url') || window.location.href;

        try {
          // Try native share API first (mobile)
          if (navigator.share) {
            await navigator.share({
              title: document.title,
              url: url
            });
            return;
          }

          // Fallback: clipboard
          await navigator.clipboard.writeText(url);

          // Visual feedback
          const originalHTML = btn.innerHTML;
          btn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="#25D366" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
                 style="vertical-align:middle;margin-right:6px;">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg> Link Copied!`;
          btn.style.color = '#25D366';

          setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.color = '';
          }, 2500);

          // Also show a toast if available
          if (typeof window.createToast === 'function') {
            window.createToast('Product link copied to clipboard!', 'success');
          }

        } catch (err) {
          console.error('Share failed:', err);
          // Fallback: select and copy from a temporary input
          const tmp = document.createElement('input');
          tmp.value = url;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);

          if (typeof window.createToast === 'function') {
            window.createToast('Product link copied to clipboard!', 'success');
          }
        }
      });
    });
  }

})();
