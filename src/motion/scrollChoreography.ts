import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import type { SnowEngine } from '../canvas/snowEngine';
import type { ChimneyAnchor } from '../scenes/alpineVillageSvg';
import type { SleighSceneRefs } from '../scenes/sleighSkySvg';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

/**
 * Controller returned by scroll choreography for smooth anchor navigation and teardown.
 */
export interface ScrollController {
  readonly scrollToTop: () => void;
  readonly scrollToSelector: (selector: string) => void;
  readonly destroy: () => void;
}

/**
 * Initializes Lenis smooth scrolling synced strictly to gsap.ticker, hero SplitText reveals,
 * archival curtain transitions, scrubbed Act III Santa sleigh flight with golden stardust,
 * and subtle chimney smoke wisps. Respects `prefers-reduced-motion: reduce`.
 */
export function initScrollChoreography(
  snowEngine: SnowEngine,
  villageMount: HTMLElement,
  chimneys: readonly ChimneyAnchor[],
  sleighRefs: SleighSceneRefs,
): ScrollController {
  const mm = gsap.matchMedia();
  let lenis: Lenis | null = null;
  let smokeTimer: number | null = null;
  let heroSplit: SplitText | null = null;

  const updateScrollProgress = (): void => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
  };

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  const onTicker = (time: number): void => {
    lenis?.raf(time * 1000);
  };

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Sync Lenis strictly to gsap.ticker (zero dual-rAF jitter)
    lenis = new Lenis({
      duration: 1.15,
      autoRaf: false,
    });
    lenis.on('scroll', (instance: { velocity: number }) => {
      ScrollTrigger.update();
      snowEngine.setScrollVelocity(instance.velocity);
      updateScrollProgress();
    });
    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);

    // 2. Subtle hero Zermatt/Hallstatt backdrop parallax
    const heroBackdrop = document.getElementById('hero-backdrop');
    if (heroBackdrop) {
      gsap.to(heroBackdrop, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '#overture',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // 3. SplitText hero reveal AFTER webfonts settle for exact line metrics
    void document.fonts.ready.then(() => {
      const heroTitle = document.getElementById('hero-title');
      if (heroTitle) {
        heroSplit = SplitText.create(heroTitle, {
          type: 'lines',
          mask: 'lines',
        });
        gsap.from(heroSplit.lines, {
          yPercent: 105,
          opacity: 0,
          duration: 1.05,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }

      gsap.from('.overture__subtitle, .overture__telemetry, .overture__actions', {
        y: 20,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.25,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    });

    // 4. Archival plate clip-path curtain reveals
    const curtains = gsap.utils.toArray<HTMLElement>('.reveal-curtain');
    curtains.forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        },
      );
    });

    // 5. Gentle opposite-direction parallax on archival spreads
    const parallaxNodes = gsap.utils.toArray<HTMLElement>('[data-parallax]');
    parallaxNodes.forEach((el) => {
      const offset = Number(el.dataset.parallax ?? 0);
      if (!Number.isFinite(offset) || offset === 0) {
        return;
      }
      gsap.to(el, {
        y: offset,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    });

    // 6. Act III: Constellations traced by DrawSVGPlugin
    if (sleighRefs.constellationPaths.length > 0) {
      gsap.from(sleighRefs.constellationPaths, {
        drawSVG: '0%',
        duration: 1.4,
        stagger: 0.25,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#sleigh',
          start: 'top 76%',
          once: true,
        },
      });
    }

    // 7. Act III: Scroll-scrubbed Santa's sleigh flight + live golden stardust trail
    let lastEmit = 0;
    gsap.to(sleighRefs.sleighGroup, {
      motionPath: {
        path: sleighRefs.sleighArc,
        align: sleighRefs.sleighArc,
        alignOrigin: [0.5, 0.5],
        autoRotate: true,
      },
      ease: 'none',
      scrollTrigger: {
        trigger: '#sleigh',
        start: 'top 90%',
        end: 'bottom 10%',
        scrub: 0.85,
        onUpdate: () => {
          const now = performance.now();
          if (now - lastEmit < 55) {
            return;
          }
          lastEmit = now;
          const rect = sleighRefs.sleighGroup.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            snowEngine.emitStardust(
              rect.left + rect.width * 0.22,
              rect.top + rect.height * 0.55,
              2,
            );
          }
        },
      },
    });

    // 8. Act I: Subtle chimney smoke wisps while hero is visible
    smokeTimer = window.setInterval(() => {
      const rect = villageMount.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        return;
      }
      const chimney = chimneys[Math.floor(Math.random() * chimneys.length)];
      if (!chimney) {
        return;
      }
      snowEngine.emitSmoke(
        rect.left + rect.width * chimney.xRatio,
        rect.top + rect.height * chimney.yRatio,
      );
    }, 380);

    return () => {
      gsap.ticker.remove(onTicker);
      if (smokeTimer !== null) {
        window.clearInterval(smokeTimer);
        smokeTimer = null;
      }
      heroSplit?.revert();
      heroSplit = null;
      lenis?.destroy();
      lenis = null;
    };
  });

  // Wire smooth hash link scrolling when Lenis is active
  const anchorClickHandler = (event: MouseEvent): void => {
    const target = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!target) {
      return;
    }
    const href = target.getAttribute('href');
    if (!href || href.length <= 1) {
      return;
    }
    const destination = document.querySelector(href);
    if (!destination) {
      return;
    }
    event.preventDefault();
    if (lenis) {
      lenis.scrollTo(destination, { offset: -54 });
    } else {
      destination.scrollIntoView({ behavior: 'smooth' });
    }
  };
  document.addEventListener('click', anchorClickHandler);

  return {
    scrollToTop: () => {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.2 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    scrollToSelector: (selector: string) => {
      const destination = document.querySelector(selector);
      if (!destination) {
        return;
      }
      if (lenis) {
        lenis.scrollTo(destination, { offset: -54 });
      } else {
        destination.scrollIntoView({ behavior: 'smooth' });
      }
    },
    destroy: () => {
      document.removeEventListener('click', anchorClickHandler);
      window.removeEventListener('scroll', updateScrollProgress);
      mm.revert();
    },
  };
}
