import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const PROXY_PREFIX = 'https://images.higgs.ai/?default=1&output=webp&w=2048&q=85&url=';
const SHEET_SIZE = 2048;

const SHADOWS = [
  { cx: 345, cy: 650, w: 170, h: 24 },
  { cx: 720, cy: 708, w: 320, h: 30 },
  { cx: 1318, cy: 638, w: 160, h: 22 },
  { cx: 1045, cy: 760, w: 150, h: 22 },
];

export const AURA_FLAVOURS = [
  {
    name: 'Berry',
    viLabel: 'Dâu Tằm & Việt Quất',
    bg: '#C2B0DC',
    tint: '#F5F0FA',
    sheet:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_8803e421-29b1-4c24-8efd-54cae3f479b4.png',
    boxes: [
      [233, 60, 598, 917],
      [1209, 272, 569, 573],
      [265, 1230, 579, 572],
      [1192, 1192, 626, 641],
    ],
    bottle: { x: 518, y: 138, w: 372 },
    pieces: [
      { item: 2, x: 383, y: 178, w: 104, rot: 0, mirror: false, layer: 'fruit' },
      { item: 3, x: 960, y: 232, w: 118, rot: 0, mirror: false, layer: 'fruit' },
      { item: 1, x: 295, y: 478, w: 129, rot: -8, mirror: false, layer: 'fruit' },
      { item: 1, x: 1247, y: 455, w: 123, rot: 15, mirror: false, layer: 'fruit' },
      { item: 2, x: 968, y: 590, w: 110, rot: 30, mirror: false, layer: 'fruit' },
      { item: 1, x: -15, y: 590, w: 255, rot: 0, mirror: false, layer: 'corner' },
      { item: 3, x: 1282, y: 40, w: 200, rot: 0, mirror: false, layer: 'corner' },
    ],
  },
  {
    name: 'Kiwi',
    viLabel: 'Kiwi & Trà Xanh Mát',
    bg: '#B4D58A',
    tint: '#F2F8EA',
    sheet:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_b5695e60-72da-4b5b-bfb7-a091d528af75.png',
    boxes: [
      [217, 90, 610, 874],
      [1204, 257, 619, 601],
      [250, 1197, 619, 522],
      [1200, 1186, 633, 650],
    ],
    bottle: { x: 504, y: 135, w: 403 },
    pieces: [
      { item: 2, x: 376, y: 170, w: 144, rot: -150, mirror: true, layer: 'fruit' },
      { item: 3, x: 960, y: 228, w: 152, rot: 0, mirror: false, layer: 'fruit' },
      { item: 1, x: 303, y: 460, w: 168, rot: 0, mirror: false, layer: 'fruit' },
      { item: 2, x: 1187, y: 462, w: 148, rot: -25, mirror: false, layer: 'fruit' },
      { item: 2, x: 946, y: 606, w: 150, rot: 10, mirror: true, layer: 'fruit' },
      { item: 1, x: -10, y: 575, w: 260, rot: 0, mirror: false, layer: 'corner' },
      { item: 3, x: 1285, y: 30, w: 200, rot: 0, mirror: false, layer: 'corner' },
    ],
  },
  {
    name: 'Banana',
    viLabel: 'Chuối Kem & Bạc Xỉu',
    bg: '#F3DA8A',
    tint: '#FEF9E7',
    sheet:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_6cf14029-4bce-4c9a-b9fc-1c5b185082e3.png',
    boxes: [
      [194, 76, 579, 873],
      [1205, 228, 596, 597],
      [230, 1181, 624, 648],
      [1193, 1182, 646, 659],
    ],
    bottle: { x: 512, y: 135, w: 383 },
    pieces: [
      { item: 1, x: 387, y: 147, w: 123, rot: 0, mirror: false, layer: 'fruit' },
      { item: 2, x: 970, y: 223, w: 136, rot: -10, mirror: true, layer: 'fruit' },
      { item: 3, x: 298, y: 483, w: 132, rot: 15, mirror: false, layer: 'fruit' },
      { item: 2, x: 1245, y: 462, w: 150, rot: 20, mirror: false, layer: 'fruit' },
      { item: 3, x: 950, y: 582, w: 130, rot: -12, mirror: false, layer: 'fruit' },
      { item: 3, x: 0, y: 585, w: 235, rot: 0, mirror: false, layer: 'corner' },
      { item: 1, x: 1280, y: 30, w: 190, rot: 0, mirror: false, layer: 'corner' },
    ],
  },
  {
    name: 'Strawberry',
    viLabel: 'Dâu Tây & Trà Đào',
    bg: '#F2AFC0',
    tint: '#FDF0F4',
    sheet:
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_055135_cbfb5a8d-c52b-4358-a6ee-d941c6c42285.png',
    boxes: [
      [226, 88, 594, 887],
      [1190, 216, 561, 653],
      [257, 1168, 604, 662],
      [1240, 1169, 632, 686],
    ],
    bottle: { x: 512, y: 135, w: 386 },
    pieces: [
      { item: 1, x: 372, y: 142, w: 128, rot: 0, mirror: false, layer: 'fruit' },
      { item: 2, x: 955, y: 225, w: 117, rot: 20, mirror: false, layer: 'fruit' },
      { item: 3, x: 290, y: 455, w: 140, rot: -10, mirror: false, layer: 'fruit' },
      { item: 3, x: 1250, y: 432, w: 135, rot: 15, mirror: false, layer: 'fruit' },
      { item: 2, x: 962, y: 558, w: 146, rot: -15, mirror: false, layer: 'fruit' },
      { item: 1, x: -10, y: 555, w: 245, rot: 0, mirror: false, layer: 'corner' },
      { item: 1, x: 1285, y: 35, w: 200, rot: 20, mirror: false, layer: 'corner' },
    ],
  },
];

const LAYER_FACTORS = {
  word: 0.4,
  shadow: 0.3,
  bottle: 0.15,
  fruit: 0.55,
  corner: 0.75,
};

const COVER_TABLE = [
  [0, 0],
  [0.031, 0.006],
  [0.134, 0.012],
  [0.206, 0.023],
  [0.278, 0.047],
  [0.34, 0.07],
  [0.412, 0.105],
  [0.485, 0.158],
  [0.546, 0.246],
  [0.583, 0.55],
  [0.62, 0.825],
  [0.69, 0.9],
  [0.79, 0.94],
  [0.85, 0.956],
  [0.93, 0.975],
  [1, 1],
];

const WIPE_DURATION = 970;
const AUTOPLAY_INTERVAL = 2600;
const INTERACTION_PAUSE = 6000;

function proxyUrl(originalUrl) {
  return PROXY_PREFIX + encodeURIComponent(originalUrl);
}

function cover(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  for (let i = 0; i < COVER_TABLE.length - 1; i++) {
    const [t0, c0] = COVER_TABLE[i];
    const [t1, c1] = COVER_TABLE[i + 1];
    if (t >= t0 && t <= t1) {
      const k = (t - t0) / (t1 - t0);
      const s = 3 * k * k - 2 * k * k * k;
      return c0 + (c1 - c0) * s;
    }
  }
  return 1;
}

function easeOutQuad(x) {
  const c = x < 0 ? 0 : x > 1 ? 1 : x;
  return 1 - (1 - c) * (1 - c);
}

function getSpriteStyle(sheetUrl, box, x, y, w) {
  const [bx, by, bw, bh] = box;
  const s = w / bw;
  const h = bh * s;
  const bgSize = SHEET_SIZE * s;
  const bgX = -bx * s;
  const bgY = -by * s;

  return {
    outer: {
      left: `calc(${x} * var(--u))`,
      top: `calc(${y} * var(--u))`,
      width: `calc(${w} * var(--u))`,
      height: `calc(${h.toFixed(4)} * var(--u))`,
    },
    inner: {
      backgroundImage: `url("${sheetUrl}")`,
      backgroundSize: `calc(${bgSize.toFixed(4)} * var(--u)) calc(${bgSize.toFixed(4)} * var(--u))`,
      backgroundPosition: `calc(${bgX.toFixed(4)} * var(--u)) calc(${bgY.toFixed(4)} * var(--u))`,
    },
  };
}

export default function AuraHeroSlider({ onFlavourChange }) {
  const { user, isStaff } = useAuth();
  const { cart } = useCart();

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const slideRefs = useRef([]);
  const wordRefs = useRef([]);
  const layerRefs = useRef(AURA_FLAVOURS.map(() => ({})));
  const tabRefs = useRef([]);
  const underlineRef = useRef(null);
  const uiRevealRefs = useRef({});

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobileState, setIsMobileState] = useState(false);

  const currentIndexRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const currentURef = useRef(1);
  const lastInteractionRef = useRef(0);
  const autoplayTimerRef = useRef(null);
  const openingFinishedRef = useRef(false);
  const openingAnimsRef = useRef([]);
  const rafRef = useRef(null);

  // Deterministic per-mount random bob timings for all 28 fruit pieces
  const bobTimings = useMemo(
    () =>
      AURA_FLAVOURS.map((f) =>
        f.pieces.map((p) => ({
          rot: `${p.rot}deg`,
          dur: `${(3.2 + Math.random() * 1.8).toFixed(3)}s`,
          delay: `${(-Math.random() * 4).toFixed(3)}s`,
        }))
      ),
    []
  );

  // Preload all 4 WebP sprite sheets
  useEffect(() => {
    AURA_FLAVOURS.forEach((f) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = proxyUrl(f.sheet);
    });
  }, []);

  const updateUnderline = (idx, animate) => {
    const uEl = underlineRef.current;
    const tab = tabRefs.current[idx];
    if (!uEl || !tab) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    uEl.classList.toggle('is-animated', animate && !reduced);
    uEl.style.width = `${tab.offsetWidth}px`;
    uEl.style.transform = `translateX(${tab.offsetLeft}px)`;
  };

  const clearSlideTransforms = (idx) => {
    const sEl = slideRefs.current[idx];
    if (sEl) sEl.style.clipPath = '';
    const layers = layerRefs.current[idx];
    if (layers) {
      Object.values(layers).forEach((el) => {
        if (el) el.style.transform = '';
      });
    }
  };

  const finishOpening = () => {
    if (openingFinishedRef.current) return;
    openingFinishedRef.current = true;
    openingAnimsRef.current.forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    openingAnimsRef.current = [];
    rootRef.current?.classList.remove('is-opening');
    clearSlideTransforms(0);
    Object.values(uiRevealRefs.current).forEach((el) => {
      if (el) {
        el.style.opacity = '';
        el.style.translate = '';
      }
    });
  };

  const scheduleAutoplay = (delayMs) => {
    if (autoplayTimerRef.current) clearTimeout(autoplayTimerRef.current);
    autoplayTimerRef.current = setTimeout(() => {
      if (document.hidden || isTransitioningRef.current) {
        scheduleAutoplay(AUTOPLAY_INTERVAL);
        return;
      }
      const since = Date.now() - lastInteractionRef.current;
      if (lastInteractionRef.current > 0 && since < INTERACTION_PAUSE) {
        scheduleAutoplay(INTERACTION_PAUSE - since);
        return;
      }
      goTo(currentIndexRef.current + 1, 1, false);
    }, delayMs);
  };

  const goTo = (targetIndex, dir, fromUser = true) => {
    const nextIndex = ((targetIndex % AURA_FLAVOURS.length) + AURA_FLAVOURS.length) % AURA_FLAVOURS.length;
    const currIndex = currentIndexRef.current;
    if (nextIndex === currIndex || isTransitioningRef.current) return;

    if (!openingFinishedRef.current) finishOpening();

    if (fromUser) {
      lastInteractionRef.current = Date.now();
      scheduleAutoplay(INTERACTION_PAUSE);
    }

    const slideA = slideRefs.current[currIndex];
    const slideB = slideRefs.current[nextIndex];
    const layersA = layerRefs.current[currIndex];
    const layersB = layerRefs.current[nextIndex];
    if (!slideA || !slideB) return;

    setActiveIndex(nextIndex);
    updateUnderline(nextIndex, true);
    onFlavourChange?.(AURA_FLAVOURS[nextIndex]);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      clearSlideTransforms(currIndex);
      clearSlideTransforms(nextIndex);
      slideA.classList.remove('is-visible');
      slideA.style.zIndex = '0';
      slideB.classList.add('is-visible');
      slideB.style.zIndex = '2';
      currentIndexRef.current = nextIndex;
      if (!fromUser) scheduleAutoplay(AUTOPLAY_INTERVAL);
      return;
    }

    isTransitioningRef.current = true;
    const frameWidth = 1440 * currentURef.current;

    clearSlideTransforms(nextIndex);
    slideB.style.zIndex = '1';
    slideB.classList.add('is-visible');
    slideA.style.zIndex = '2';

    Object.entries(LAYER_FACTORS).forEach(([key, factor]) => {
      const el = layersB[key];
      if (el) el.style.transform = `translate3d(${(dir * factor * frameWidth).toFixed(3)}px, 0, 0)`;
    });

    const startTime = performance.now();

    const tick = (now) => {
      const t = (now - startTime) / WIPE_DURATION;
      const c = cover(Math.min(t, 1));
      const fw = 1440 * currentURef.current;

      if (dir >= 0) {
        slideA.style.clipPath = `inset(0 ${(c * 100).toFixed(4)}% 0 0)`;
      } else {
        slideA.style.clipPath = `inset(0 0 0 ${(c * 100).toFixed(4)}%)`;
      }

      const driftA = -dir * c * 0.14 * fw;
      Object.values(layersA).forEach((el) => {
        if (el) el.style.transform = `translate3d(${driftA.toFixed(3)}px, 0, 0)`;
      });

      const k = easeOutQuad((t - 0.5) / 0.42);
      Object.entries(LAYER_FACTORS).forEach(([key, factor]) => {
        const el = layersB[key];
        if (el) {
          const offset = dir * (1 - k) * factor * fw;
          el.style.transform = `translate3d(${offset.toFixed(3)}px, 0, 0)`;
        }
      });

      if (t < 1 || k < 1) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      clearSlideTransforms(currIndex);
      clearSlideTransforms(nextIndex);

      slideRefs.current.forEach((el, i) => {
        if (!el) return;
        if (i === nextIndex) {
          el.classList.add('is-visible');
          el.style.zIndex = '2';
        } else {
          el.classList.remove('is-visible');
          el.style.zIndex = '0';
        }
      });

      currentIndexRef.current = nextIndex;
      isTransitioningRef.current = false;
      if (!fromUser) scheduleAutoplay(AUTOPLAY_INTERVAL);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const measureInkWidthAt100 = (word, letterSpacingEm) => {
      ctx.font = '700 100px Poppins, "Be Vietnam Pro", system-ui, sans-serif';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      const m = ctx.measureText(word);
      const raw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      return raw + (word.length - 1) * letterSpacingEm * 100;
    };

    const layout = (animateUnderline = false) => {
      const root = rootRef.current;
      if (!root) return;
      const vw = root.clientWidth || window.innerWidth;
      const vh = root.clientHeight || window.innerHeight;
      const mobile = vw <= 820 || vh > vw;
      setIsMobileState(mobile);
      root.classList.toggle('is-mobile', mobile);

      let u;
      if (mobile) {
        u = Math.min(vw / 640, Math.max(120, vh - 200) / 620);
        root.style.setProperty('--fy', '8px');
      } else {
        u = Math.min(vw / 1440, vh / 900);
        root.style.setProperty('--fy', '0px');
      }
      currentURef.current = u;
      root.style.setProperty('--u', `${u}px`);

      AURA_FLAVOURS.forEach((f, idx) => {
        const wEl = wordRefs.current[idx];
        if (!wEl) return;
        const w100Def = measureInkWidthAt100(f.name, 0.005);
        const defaultAt445 = (w100Def / 100) * 445;

        let fontSize = 445;
        let letterSpacing = '0.005em';

        if (!mobile) {
          if (defaultAt445 > 1330) {
            letterSpacing = '-0.035em';
            const w100Tight = measureInkWidthAt100(f.name, -0.035);
            fontSize = Math.min(445, 1400 / (w100Tight / 100));
          }
        } else {
          const visibleWidth = Math.min(1440, vw / u) * 0.92;
          const isLong = defaultAt445 > 1330;
          letterSpacing = isLong ? '-0.035em' : '0.005em';
          const w100 = measureInkWidthAt100(f.name, isLong ? -0.035 : 0.005);
          fontSize = Math.min(445, visibleWidth / (w100 / 100));
        }

        const baseline = 403.5 + (0.698 * fontSize) / 2;
        const topDesign = baseline - 0.85 * fontSize;
        wEl.style.fontSize = `calc(${fontSize.toFixed(3)} * var(--u))`;
        wEl.style.letterSpacing = letterSpacing;
        wEl.style.top = `calc(${topDesign.toFixed(3)} * var(--u))`;
      });

      updateUnderline(currentIndexRef.current, animateUnderline);
    };

    const runOpening = () => {
      layout(false);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        finishOpening();
        scheduleAutoplay(AUTOPLAY_INTERVAL);
        return;
      }

      const easing = 'cubic-bezier(0.22, 0.8, 0.3, 1)';
      const fw = 1440 * currentURef.current;
      const berryLayers = layerRefs.current[0];
      const anims = [];

      Object.entries(LAYER_FACTORS).forEach(([key, factor]) => {
        const el = berryLayers[key];
        if (!el) return;
        anims.push(
          el.animate(
            [
              { transform: `translate3d(${(factor * fw).toFixed(2)}px, 0, 0)` },
              { transform: 'translate3d(0px, 0, 0)' },
            ],
            { duration: 900, delay: 0, easing, fill: 'both' }
          )
        );
      });

      const uiOrder = [
        ['logo', 250],
        ['tabs', 330],
        ['account', 410],
        ['prev', 490],
        ['shop', 570],
        ['next', 650],
      ];
      uiOrder.forEach(([key, delay]) => {
        const el = uiRevealRefs.current[key];
        if (!el) return;
        anims.push(
          el.animate(
            [
              { opacity: 0, translate: '0 14px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 1000, delay, easing, fill: 'both' }
          )
        );
      });

      openingAnimsRef.current = anims;
      Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(finishOpening);
      scheduleAutoplay(AUTOPLAY_INTERVAL);
    };

    layout(false);
    const failsafe = setTimeout(finishOpening, 3000);
    if (document.fonts?.ready) {
      document.fonts.ready.then(runOpening);
    } else {
      runOpening();
    }

    const onResize = () => layout(false);
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') goTo(currentIndexRef.current + 1, 1, true);
      else if (e.key === 'ArrowLeft') goTo(currentIndexRef.current - 1, -1, true);
    };
    const onVisibility = () => {
      if (!document.hidden) scheduleAutoplay(AUTOPLAY_INTERVAL);
    };

    let swipeStart = null;
    const stageEl = stageRef.current;
    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      swipeStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const onPointerUp = (e) => {
      if (!swipeStart || e.pointerId !== swipeStart.id) return;
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goTo(currentIndexRef.current + 1, 1, true);
        else goTo(currentIndexRef.current - 1, -1, true);
      }
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    stageEl?.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      clearTimeout(failsafe);
      if (autoplayTimerRef.current) clearTimeout(autoplayTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
      stageEl?.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="blendy-hero-root is-opening"
      style={{ backgroundColor: AURA_FLAVOURS[activeIndex].bg }}
      aria-label="Aura Cafe Signature Smoothies"
    >
      {/* 4 Stacked Slides */}
      <div ref={stageRef} className="absolute inset-0 overflow-hidden">
        {AURA_FLAVOURS.map((flavour, idx) => {
          const sheetUrl = proxyUrl(flavour.sheet);
          const bottleStyle = getSpriteStyle(
            sheetUrl,
            flavour.boxes[0],
            flavour.bottle.x,
            flavour.bottle.y,
            flavour.bottle.w
          );
          const fruitPieces = flavour.pieces
            .map((p, pIdx) => ({ p, pIdx }))
            .filter((x) => x.p.layer === 'fruit');
          const cornerPieces = flavour.pieces
            .map((p, pIdx) => ({ p, pIdx }))
            .filter((x) => x.p.layer === 'corner');

          return (
            <div
              key={flavour.name}
              ref={(el) => (slideRefs.current[idx] = el)}
              className={`blendy-slide ${idx === 0 ? 'is-visible' : ''}`}
              style={{ background: flavour.bg, zIndex: idx === 0 ? 2 : 0 }}
              aria-hidden={idx !== activeIndex}
            >
              <div className="blendy-frame">
                {/* 1. Word layer */}
                <div
                  ref={(el) => (layerRefs.current[idx].word = el)}
                  className="blendy-layer blendy-layer-word"
                >
                  <div ref={(el) => (wordRefs.current[idx] = el)} className="blendy-word">
                    {flavour.name}
                  </div>
                </div>

                {/* 2. Shadow layer */}
                <div
                  ref={(el) => (layerRefs.current[idx].shadow = el)}
                  className="blendy-layer blendy-layer-shadow"
                >
                  {SHADOWS.map((sh, sIdx) => (
                    <div
                      key={sIdx}
                      className="blendy-floor-shadow"
                      style={{
                        left: `calc(${sh.cx - sh.w / 2} * var(--u))`,
                        top: `calc(${sh.cy - sh.h / 2} * var(--u))`,
                        width: `calc(${sh.w} * var(--u))`,
                        height: `calc(${sh.h} * var(--u))`,
                      }}
                    />
                  ))}
                </div>

                {/* 3. Bottle layer */}
                <div
                  ref={(el) => (layerRefs.current[idx].bottle = el)}
                  className="blendy-layer blendy-layer-bottle"
                >
                  <div className="blendy-sprite-outer" style={bottleStyle.outer}>
                    <div className="blendy-sprite-inner" style={bottleStyle.inner} />
                  </div>
                </div>

                {/* 4. Sharp floating fruits layer */}
                <div
                  ref={(el) => (layerRefs.current[idx].fruit = el)}
                  className="blendy-layer blendy-layer-fruit"
                >
                  {fruitPieces.map(({ p, pIdx }) => {
                    const st = getSpriteStyle(sheetUrl, flavour.boxes[p.item], p.x, p.y, p.w);
                    const timing = bobTimings[idx][pIdx];
                    return (
                      <div
                        key={pIdx}
                        className={`blendy-sprite-outer ${p.mirror ? 'is-mirrored' : ''}`}
                        style={st.outer}
                      >
                        <div
                          className="blendy-sprite-inner blendy-fruit-bob"
                          style={{
                            ...st.inner,
                            '--rot': timing.rot,
                            '--bob-dur': timing.dur,
                            '--bob-delay': timing.delay,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* 5. Blurred foreground corner pieces */}
                <div
                  ref={(el) => (layerRefs.current[idx].corner = el)}
                  className="blendy-layer blendy-layer-corner"
                >
                  {cornerPieces.map(({ p, pIdx }) => {
                    const st = getSpriteStyle(sheetUrl, flavour.boxes[p.item], p.x, p.y, p.w);
                    const timing = bobTimings[idx][pIdx];
                    return (
                      <div
                        key={pIdx}
                        className={`blendy-sprite-outer ${p.mirror ? 'is-mirrored' : ''}`}
                        style={st.outer}
                      >
                        <div
                          className="blendy-sprite-inner blendy-fruit-bob"
                          style={{
                            ...st.inner,
                            '--rot': timing.rot,
                            '--bob-dur': timing.dur,
                            '--bob-delay': timing.delay,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Exact Blendy Floating UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        {/* Top Header */}
        <header
          className="absolute flex items-center"
          style={
            isMobileState
              ? { top: 16, left: 20, right: 20, height: 40 }
              : {
                  top: 'calc(26 * var(--n))',
                  left: 'calc(50 * var(--n))',
                  right: 'calc(50 * var(--n))',
                  height: 'calc(50 * var(--n))',
                }
          }
        >
          <Link
            to="/"
            ref={(el) => (uiRevealRefs.current.logo = el)}
            className="blendy-ui-reveal blendy-ui-text pointer-events-auto font-display font-extrabold text-white whitespace-nowrap leading-none"
            style={{
              fontSize: isMobileState ? '34px' : 'calc(51 * var(--n))',
              letterSpacing: '-0.02em',
            }}
          >
            Aura Cafe
          </Link>

          {/* Flavour Tabs */}
          <nav
            ref={(el) => (uiRevealRefs.current.tabs = el)}
            aria-label="Chọn hương vị"
            className="blendy-ui-reveal pointer-events-auto absolute left-1/2 -translate-x-1/2 flex items-center font-medium whitespace-nowrap"
            style={
              isMobileState
                ? { top: 52, gap: 22, fontSize: 15 }
                : { gap: 'calc(88 * var(--n))', fontSize: 'calc(21 * var(--n))' }
            }
          >
            {AURA_FLAVOURS.map((f, idx) => (
              <button
                key={f.name}
                type="button"
                ref={(el) => (tabRefs.current[idx] = el)}
                onClick={() => {
                  if (idx === currentIndexRef.current) {
                    lastInteractionRef.current = Date.now();
                    scheduleAutoplay(INTERACTION_PAUSE);
                    return;
                  }
                  goTo(idx, idx > currentIndexRef.current ? 1 : -1, true);
                }}
                aria-current={idx === activeIndex ? 'true' : undefined}
                className="blendy-ui-text text-white cursor-pointer"
                style={{ padding: 'calc(6 * var(--n)) 0' }}
              >
                {f.name}
              </button>
            ))}
            <span ref={underlineRef} className="blendy-tab-underline" aria-hidden="true" />
          </nav>

          {/* Right Account / Cart / Admin links */}
          <div
            ref={(el) => (uiRevealRefs.current.account = el)}
            className="blendy-ui-reveal pointer-events-auto ml-auto flex items-center font-medium whitespace-nowrap"
            style={
              isMobileState
                ? { gap: 10, fontSize: 15 }
                : { gap: 'calc(22 * var(--n))', fontSize: 'calc(21 * var(--n))' }
            }
          >
            <Link to="/cart" className="blendy-ui-text text-white hover:opacity-80 transition">
              Giỏ ({cart.totalCount || 0})
            </Link>
            <span className="blendy-ui-text opacity-90" aria-hidden="true">
              |
            </span>
            {user ? (
              <Link
                to={isStaff ? '/admin/dashboard' : '/profile'}
                className="blendy-ui-text text-white hover:opacity-80 transition"
              >
                {isStaff ? 'Quản trị' : user.tenDangNhap}
              </Link>
            ) : (
              <Link to="/login" className="blendy-ui-text text-white hover:opacity-80 transition">
                Đăng nhập
              </Link>
            )}
          </div>
        </header>

        {/* Bottom-left Previous Arrow */}
        <button
          type="button"
          ref={(el) => (uiRevealRefs.current.prev = el)}
          onClick={() => goTo(currentIndexRef.current - 1, -1, true)}
          aria-label="Previous flavour"
          className="blendy-ui-reveal pointer-events-auto absolute flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform"
          style={{
            filter: 'drop-shadow(0 1px 6px rgba(90,70,40,0.18))',
            ...(isMobileState
              ? { width: 48, height: 48, bottom: 12, left: 8 }
              : {
                  width: 'calc(52 * var(--n))',
                  height: 'calc(52 * var(--n))',
                  bottom: 'calc(30 * var(--n))',
                  left: 'calc(36 * var(--n))',
                }),
          }}
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              isMobileState
                ? { width: 24, height: 24 }
                : { width: 'calc(28 * var(--n))', height: 'calc(28 * var(--n))' }
            }
          >
            <path d="M24 14H4 M12 6l-8 8 8 8" />
          </svg>
        </button>

        {/* Bottom-center SHOP NOW */}
        <Link
          to="/menu"
          ref={(el) => (uiRevealRefs.current.shop = el)}
          className="blendy-ui-reveal blendy-ui-text pointer-events-auto absolute left-1/2 -translate-x-1/2 font-semibold text-white whitespace-nowrap hover:opacity-80 transition"
          style={{
            letterSpacing: '0.2em',
            padding: 'calc(10 * var(--n)) calc(16 * var(--n))',
            ...(isMobileState
              ? { fontSize: 15, bottom: 22 }
              : { fontSize: 'calc(21 * var(--n))', bottom: 'calc(36 * var(--n))' }),
          }}
        >
          SHOP NOW
        </Link>

        {/* Bottom-right Next Arrow */}
        <button
          type="button"
          ref={(el) => (uiRevealRefs.current.next = el)}
          onClick={() => goTo(currentIndexRef.current + 1, 1, true)}
          aria-label="Next flavour"
          className="blendy-ui-reveal pointer-events-auto absolute flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform"
          style={{
            filter: 'drop-shadow(0 1px 6px rgba(90,70,40,0.18))',
            ...(isMobileState
              ? { width: 48, height: 48, bottom: 12, right: 8 }
              : {
                  width: 'calc(52 * var(--n))',
                  height: 'calc(52 * var(--n))',
                  bottom: 'calc(30 * var(--n))',
                  right: 'calc(36 * var(--n))',
                }),
          }}
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              isMobileState
                ? { width: 24, height: 24 }
                : { width: 'calc(28 * var(--n))', height: 'calc(28 * var(--n))' }
            }
          >
            <path d="M4 14h20 M16 6l8 8-8 8" />
          </svg>
        </button>
      </div>
    </section>
  );
}

