export type Theme = 'light' | 'dark';

export interface EclipseOrigin {
  x: number;
  y: number;
}

export interface ElementRectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type ThemeTransitionMode = 'view-transition' | 'fallback' | 'instant';

export const ECLIPSE_DURATION_MS = 680;
export const ECLIPSE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

export const getInitialTheme = (): Theme => {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem('curiosity-theme') as Theme | null;
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
};

export const applyThemeToDocument = (theme: Theme) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('curiosity-theme', theme);
  } catch {
    // ignore
  }
};

export const resolveEclipseOrigin = (
  rect: ElementRectLike | null | undefined,
  viewportWidth: number,
  viewportHeight: number
): EclipseOrigin => {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);

  if (!rect || (rect.width === 0 && rect.height === 0)) {
    return { x: safeW / 2, y: safeH / 2 };
  }

  const rawX = rect.left + rect.width / 2;
  const rawY = rect.top + rect.height / 2;

  return {
    x: Math.min(safeW, Math.max(0, rawX)),
    y: Math.min(safeH, Math.max(0, rawY)),
  };
};

export const computeEclipseRadius = (
  originX: number,
  originY: number,
  viewportWidth: number,
  viewportHeight: number
): number => {
  const maxDx = Math.max(originX, viewportWidth - originX);
  const maxDy = Math.max(originY, viewportHeight - originY);
  return Math.ceil(Math.hypot(maxDx, maxDy));
};

export const resolveThemeTransitionMode = (
  prefersReducedMotion: boolean,
  hasStartViewTransition: boolean
): ThemeTransitionMode => {
  if (prefersReducedMotion) return 'instant';
  return hasStartViewTransition ? 'view-transition' : 'fallback';
};

let activeRingEl: HTMLDivElement | null = null;

const spawnEclipseRing = (origin: EclipseOrigin, radius: number, nextTheme: Theme) => {
  if (typeof document === 'undefined') return;

  if (activeRingEl && activeRingEl.parentNode) {
    activeRingEl.parentNode.removeChild(activeRingEl);
    activeRingEl = null;
  }

  const ring = document.createElement('div');
  ring.className = 'theme-eclipse-ring';
  ring.setAttribute('aria-hidden', 'true');
  ring.setAttribute('data-target-theme', nextTheme);
  ring.style.left = `${origin.x}px`;
  ring.style.top = `${origin.y}px`;
  document.body.appendChild(ring);
  activeRingEl = ring;

  const diameter = radius * 2;
  const animation = ring.animate(
    [
      {
        width: '0px',
        height: '0px',
        opacity: 0.9,
      },
      {
        width: `${diameter * 0.65}px`,
        height: `${diameter * 0.65}px`,
        opacity: 0.55,
        offset: 0.6,
      },
      {
        width: `${diameter}px`,
        height: `${diameter}px`,
        opacity: 0,
      },
    ],
    {
      duration: ECLIPSE_DURATION_MS,
      easing: ECLIPSE_EASING,
      fill: 'forwards',
    }
  );

  const cleanup = () => {
    if (ring.parentNode) {
      ring.parentNode.removeChild(ring);
    }
    if (activeRingEl === ring) {
      activeRingEl = null;
    }
  };

  animation.onfinish = cleanup;
  animation.oncancel = cleanup;
};

export interface EclipseTransitionOptions {
  nextTheme: Theme;
  triggerElement?: HTMLElement | null;
  commitThemeState: () => void;
}

export const runEclipseThemeTransition = ({
  nextTheme,
  triggerElement,
  commitThemeState,
}: EclipseTransitionOptions): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    commitThemeState();
    return;
  }

  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const hasViewTransition = typeof document.startViewTransition === 'function';
  const mode = resolveThemeTransitionMode(prefersReducedMotion, hasViewTransition);

  if (mode === 'instant') {
    applyThemeToDocument(nextTheme);
    commitThemeState();
    return;
  }

  const rect = triggerElement ? triggerElement.getBoundingClientRect() : null;
  const origin = resolveEclipseOrigin(rect, window.innerWidth, window.innerHeight);
  const endRadius = computeEclipseRadius(
    origin.x,
    origin.y,
    window.innerWidth,
    window.innerHeight
  );

  if (mode === 'fallback' || !hasViewTransition) {
    document.documentElement.classList.add('theme-fallback-transition');
    applyThemeToDocument(nextTheme);
    commitThemeState();
    spawnEclipseRing(origin, endRadius, nextTheme);
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-fallback-transition');
    }, ECLIPSE_DURATION_MS);
    return;
  }

  document.documentElement.classList.add('theme-eclipse-active');

  const transition = document.startViewTransition(() => {
    applyThemeToDocument(nextTheme);
    commitThemeState();
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${endRadius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        {
          duration: ECLIPSE_DURATION_MS,
          easing: ECLIPSE_EASING,
          pseudoElement: '::view-transition-new(root)',
        }
      );
      spawnEclipseRing(origin, endRadius, nextTheme);
    })
    .catch(() => {
      // Transition was skipped or superseded by a rapid toggle
    });

  transition.finished
    .catch(() => {
      // Ignore abort errors on rapid toggling
    })
    .finally(() => {
      document.documentElement.classList.remove('theme-eclipse-active');
    });
};
