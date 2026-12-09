// Main script for animations, interactions, and interactivity
// Astro 5.x + View Transitions compatible

interface ScrollObserverOptions {
  root?: Element | null;
  rootMargin?: string;
  threshold?: number | number[];
}

class AnimationController {
  private observers: IntersectionObserver[] = [];
  private prefersReducedMotion: boolean;

  constructor() {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  private init(): void {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  private setup(): void {
    this.initScrollAnimations();
    this.initHeaderScroll();
    this.initMobileMenu();
    this.initStickyCTA();
    this.initCounters();
    this.initBeforeAfterSliders();
    this.initReviewsCarousel();
    this.initFAQAccordion();
    this.initBookingForm();
    this.initSmoothScroll();
    this.initParallax();
  }

  // Scroll-triggered animations using Intersection Observer
  private initScrollAnimations(): void {
    if (this.prefersReducedMotion) {
      document.querySelectorAll('[data-animate]').forEach((el) => {
        (el as HTMLElement).style.opacity = '1';
        (el as HTMLElement).style.transform = 'none';
      });
      return;
    }

    const observerOptions: ScrollObserverOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const delay = parseInt(el.dataset['delay'] || '0', 10);
          // const animation = el.dataset['animate']; // reserved for future use

          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }

          el.classList.add('animate-in');
          observer.unobserve(el);
        }
      });
    }, observerOptions);

    document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el));
    this.observers.push(observer);
  }

  // Header scroll effect
  private initHeaderScroll(): void {
    const header = document.querySelector('header[data-header]') as HTMLElement | null;
    if (!header) return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateHeader = () => {
      const scrolled = window.scrollY > 50;
      header.setAttribute('data-scrolled', scrolled.toString());

      // Hide/show header on scroll direction
      if (window.scrollY > lastScrollY && window.scrollY > 200) {
        header.style.transform = 'translateY(-100%)';
      } else {
        header.style.transform = 'translateY(0)';
      }
      lastScrollY = window.scrollY;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Mobile menu toggle
  private initMobileMenu(): void {
    const toggle = document.querySelector('[data-mobile-menu-toggle]') as HTMLButtonElement | null;
    const menu = document.querySelector('[data-mobile-menu]') as HTMLElement | null;
    const overlay = document.querySelector('[data-mobile-overlay]') as HTMLElement | null;
    const links = document.querySelectorAll('[data-mobile-nav-link]');

    if (!toggle || !menu || !overlay) return;

    const openMenu = () => {
      toggle.setAttribute('aria-expanded', 'true');
      menu.classList.remove('hidden');
      overlay.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      menu.classList.add('hidden');
      overlay.classList.add('hidden');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    overlay.addEventListener('click', closeMenu);

    links.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    });
  }

  // Sticky CTA on mobile
  private initStickyCTA(): void {
    const stickyCTA = document.querySelector('[data-sticky-cta]') as HTMLElement | null;
    const hero = document.querySelector(
      'section[aria-labelledby="hero-title"]'
    ) as HTMLElement | null;

    if (!stickyCTA || !hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            stickyCTA.classList.remove('hidden');
          } else {
            stickyCTA.classList.add('hidden');
          }
        });
      },
      { rootMargin: '-100px 0px 0px 0px' }
    );

    observer.observe(hero);
    this.observers.push(observer);
  }

  // Counter animation
  private initCounters(): void {
    if (this.prefersReducedMotion) return;

    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const target = parseFloat(el.dataset['target'] || '0');
            const duration = 2000;
            const start = performance.now();

            const animate = (now: number) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
              const current = Math.floor(target * eased);
              const targetStr = el.dataset['target'] || '0';
              el.textContent = current.toLocaleString() + (targetStr.includes('+') ? '+' : '');
              if (progress < 1) {
                requestAnimationFrame(animate);
              } else {
                el.textContent = targetStr;
              }
            };

            requestAnimationFrame(animate);
            counterObserver.unobserve(el);
          }
        });
      },
      { rootMargin: '0px 0px -20% 0px' }
    );

    counters.forEach((el) => counterObserver.observe(el));
    this.observers.push(counterObserver);
  }

  // Before/After image sliders
  private initBeforeAfterSliders(): void {
    const sliders = document.querySelectorAll('.before-after-slider') as NodeListOf<HTMLElement>;

    sliders.forEach((slider) => {
      const afterImage = slider.querySelector('.after-image') as HTMLElement | null;
      const handle = slider.querySelector('[data-slider-handle]') as HTMLElement | null;
      const grip = slider.querySelector('[data-grip]') as HTMLElement | null;

      if (!afterImage || !handle || !grip) return;

      let isDragging = false;

      const getClientX = (e: MouseEvent | TouchEvent): number => {
        if (e instanceof TouchEvent) {
          return e.touches[0]?.clientX ?? 0;
        }
        return e.clientX;
      };

      const updateSlider = (clientX: number) => {
        const rect = slider.getBoundingClientRect();
        const x = clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));

        afterImage.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
        handle.style.left = `${percentage}%`;
        handle.setAttribute('aria-valuenow', Math.round(percentage).toString());
      };

      const onMouseMove = (e: MouseEvent | TouchEvent) => {
        if (!isDragging) return;
        const clientX = getClientX(e);
        updateSlider(clientX);
      };

      const onMouseUp = () => {
        isDragging = false;
        slider.classList.remove('dragging');
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('touchmove', onMouseMove);
        document.removeEventListener('touchend', onMouseUp);
      };

      const onMouseDown = (_e: MouseEvent | TouchEvent) => {
        isDragging = true;
        slider.classList.add('dragging');
        // const clientX = getClientX(_e); // reserved for future use
        // const rect = slider.getBoundingClientRect(); // reserved for future use
        // const startX = clientX - rect.left; // reserved for future use
        // const startLeft = (startX / rect.width) * 100; // reserved for future use

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('touchmove', onMouseMove, { passive: true });
        document.addEventListener('touchend', onMouseUp);
      };

      grip.addEventListener('mousedown', onMouseDown);
      grip.addEventListener('touchstart', onMouseDown, { passive: true });

      // Click on slider to move
      slider.addEventListener('click', (e: MouseEvent) => {
        if (e.target === grip || handle.contains(e.target as Node)) return;
        updateSlider(e.clientX);
      });

      // Keyboard support
      handle.addEventListener('keydown', (e: KeyboardEvent) => {
        let percentage = parseFloat(handle.style.left) || 50;
        switch (e.key) {
          case 'ArrowLeft':
            percentage = Math.max(0, percentage - 5);
            break;
          case 'ArrowRight':
            percentage = Math.min(100, percentage + 5);
            break;
          case 'Home':
            percentage = 0;
            break;
          case 'End':
            percentage = 100;
            break;
          default:
            return;
        }
        e.preventDefault();
        afterImage.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
        handle.style.left = `${percentage}%`;
        handle.setAttribute('aria-valuenow', Math.round(percentage).toString());
      });
    });
  }

  // Reviews carousel
  private initReviewsCarousel(): void {
    const track = document.querySelector('[data-track]') as HTMLElement | null;
    const prevBtn = document.querySelector('[data-prev]') as HTMLButtonElement | null;
    const nextBtn = document.querySelector('[data-next]') as HTMLButtonElement | null;
    const dots = document.querySelectorAll('[data-dot]');

    if (!track || !prevBtn || !nextBtn) return;

    let currentIndex = 0;
    let itemsPerView = 1;
    let itemWidth = 0;
    let maxIndex = 0;

    const updateCarousel = () => {
      const container = track.parentElement as HTMLElement | null;
      if (!container) return;
      const containerWidth = container.offsetWidth;

      if (window.innerWidth >= 1024) {
        itemsPerView = 3;
      } else if (window.innerWidth >= 640) {
        itemsPerView = 2;
      } else {
        itemsPerView = 1;
      }

      itemWidth = containerWidth / itemsPerView;
      const children = Array.from(track.children) as HTMLElement[];
      children.forEach((child) => {
        child.style.width = `${itemWidth}px`;
        child.style.flexShrink = '0';
      });

      maxIndex = Math.max(0, children.length - itemsPerView);
      currentIndex = Math.min(currentIndex, maxIndex);
      translateTrack();
      updateDots();
    };

    const translateTrack = () => {
      track.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
    };

    const updateDots = () => {
      dots.forEach((dot, i) => {
        dot.classList.toggle('bg-gold-500', i === currentIndex);
        dot.classList.toggle('bg-navy-600', i !== currentIndex);
        dot.setAttribute('aria-selected', (i === currentIndex).toString());
      });
    };

    const goToSlide = (index: number) => {
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      translateTrack();
      updateDots();
    };

    prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => goToSlide(i));
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchStartIndex = 0;

    track.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        const touch = e.touches[0];
        if (touch) {
          touchStartX = touch.clientX;
          touchStartIndex = currentIndex;
        }
      },
      { passive: true }
    );

    track.addEventListener(
      'touchmove',
      (e: TouchEvent) => {
        const touch = e.touches[0];
        if (!touch) return;
        const deltaX = touch.clientX - touchStartX;
        const threshold = itemWidth * 0.3;
        if (Math.abs(deltaX) > threshold) {
          const direction = deltaX > 0 ? -1 : 1;
          goToSlide(touchStartIndex + direction);
        }
      },
      { passive: true }
    );

    // Auto-slide
    let autoSlideInterval: number;
    const startAutoSlide = () => {
      autoSlideInterval = window.setInterval(() => {
        goToSlide(currentIndex + 1 > maxIndex ? 0 : currentIndex + 1);
      }, 5000);
    };

    const stopAutoSlide = () => clearInterval(autoSlideInterval);

    track.addEventListener('mouseenter', stopAutoSlide);
    track.addEventListener('mouseleave', startAutoSlide);
    track.addEventListener('touchstart', stopAutoSlide, { passive: true });
    track.addEventListener('touchend', startAutoSlide);

    window.addEventListener('resize', updateCarousel);
    updateCarousel();
    startAutoSlide();
  }

  // FAQ Accordion
  private initFAQAccordion(): void {
    const triggers = document.querySelectorAll('[data-faq-trigger]');

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('[data-faq-item]') as HTMLElement | null;
        const content = item?.querySelector('[data-faq-content]') as HTMLElement | null;
        const isOpen = item?.classList.contains('is-open') ?? false;

        // Close all other items
        document.querySelectorAll('[data-faq-item].is-open').forEach((openItem) => {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            const openContent = openItem.querySelector('[data-faq-content]') as HTMLElement | null;
            if (openContent) openContent.hidden = true;
            const openTrigger = openItem.querySelector(
              '[data-faq-trigger]'
            ) as HTMLButtonElement | null;
            if (openTrigger) openTrigger.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle current
        if (isOpen) {
          item?.classList.remove('is-open');
          if (content) content.hidden = true;
          trigger.setAttribute('aria-expanded', 'false');
        } else {
          item?.classList.add('is-open');
          if (content) content.hidden = false;
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // Booking form handling
  private initBookingForm(): void {
    const form = document.getElementById('booking-form') as HTMLFormElement | null;
    const success = document.getElementById('form-success') as HTMLElement | null;
    const error = document.getElementById('form-error') as HTMLElement | null;
    const resetBtn = document.getElementById('form-reset') as HTMLButtonElement | null;
    const retryBtn = document.getElementById('form-retry') as HTMLButtonElement | null;
    const submitBtn = form?.querySelector('[data-submit-btn]') as HTMLButtonElement | null;
    const btnText = submitBtn?.querySelector('.btn-text') as HTMLElement | null;
    const btnLoading = submitBtn?.querySelector('.btn-loading') as HTMLElement | null;

    if (!form) return;

    // Phone input formatting
    const phoneInput = form.querySelector('#phone') as HTMLInputElement | null;
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        let value = target.value.replace(/\D/g, '');
        if (value.startsWith('373')) value = value.slice(3);
        if (value.startsWith('0')) value = value.slice(1);

        let formatted = '+373 ';
        if (value.length > 0) formatted += value.slice(0, 2);
        if (value.length > 2) formatted += ' ' + value.slice(2, 5);
        if (value.length > 5) formatted += ' ' + value.slice(5, 7);
        if (value.length > 7) formatted += ' ' + value.slice(7, 9);

        target.value = formatted.trim();
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Show loading state
      submitBtn?.setAttribute('disabled', 'true');
      btnText?.classList.add('hidden');
      btnLoading?.classList.remove('hidden');

      // const _formData = new FormData(form); // used when fetch is enabled

      try {
        // In production, this would be your actual endpoint
        // const response = await fetch(form.action, { method: 'POST', body: _formData });
        // For demo, simulate success
        await new Promise((resolve) => setTimeout(resolve, 1500));

        form.classList.add('hidden');
        success?.classList.remove('hidden');
      } catch {
        form.classList.add('hidden');
        error?.classList.remove('hidden');
      } finally {
        submitBtn?.removeAttribute('disabled');
        btnText?.classList.remove('hidden');
        btnLoading?.classList.add('hidden');
      }
    });

    resetBtn?.addEventListener('click', () => {
      form.reset();
      form.classList.remove('hidden');
      success?.classList.add('hidden');
    });

    retryBtn?.addEventListener('click', () => {
      form.classList.remove('hidden');
      error?.classList.add('hidden');
    });
  }

  // Smooth scroll for anchor links
  private initSmoothScroll(): void {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();

        const header = document.querySelector('header[data-header]') as HTMLElement | null;
        const headerHeight = header?.offsetHeight ?? 0;
        const targetPosition =
          target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });

        // Focus for accessibility
        (target as HTMLElement).focus({ preventScroll: true });
      });
    });
  }

  // Parallax effect for hero background
  private initParallax(): void {
    if (this.prefersReducedMotion) return;

    const parallaxLayers = document.querySelectorAll('.parallax-layer');
    if (!parallaxLayers.length) return;

    let ticking = false;

    const updateParallax = () => {
      const scrollY = window.scrollY;

      parallaxLayers.forEach((layer, i) => {
        const speed = 0.1 + i * 0.05;
        const y = scrollY * speed;
        (layer as HTMLElement).style.transform = `translate3d(0, ${y}px, 0)`;
      });

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Cleanup on page unload (for View Transitions)
  public destroy(): void {
    this.observers.forEach((observer) => observer.disconnect());
    this.observers = [];
  }
}

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
  const controller = new AnimationController();

  // Handle Astro View Transitions
  document.addEventListener('astro:after-swap', () => {
    controller.destroy();
    new AnimationController();
  });

  // Export for debugging
  (window as Window & { __ANIMATION_CONTROLLER__?: AnimationController }).__ANIMATION_CONTROLLER__ =
    controller;
}

export {};
