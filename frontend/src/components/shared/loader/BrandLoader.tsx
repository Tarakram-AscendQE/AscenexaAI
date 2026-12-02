import { useId } from 'react';

type Props = {
  /** Rendered height in px. */
  size?: number;
  /**
   * What the loader sits on. `light` (default) puts the mark on a navy tile, as in the app icon, so
   * the reverse colours stay visible on white and mist pages; `dark` draws the bare mark, for navy.
   */
  surface?: 'light' | 'dark';
  /** Announced to screen readers. Without one the loader is decorative and the text beside it says what is loading. */
  label?: string;
  className?: string;
};

/**
 * The AscenexaAI open-A symbol as a loader, in place of a spinner. Drawn from
 * src/assets/brand/ascenexaai-symbol-reverse.svg: the white stroke rising to the apex, then the lime
 * leg landing on the baseline.
 *
 * Each shape is a thick line along its centre, clipped to the shape's exact outline, so drawing the
 * line (stroke-dashoffset) reveals the solid shape with its flat, slanted cuts intact. A faint copy
 * stays as a track; the stroke rises, the leg lands, the mark holds, then wipes away in the same
 * order. Dark-surface loaders 28px and up also glow softly. Reduced motion shows the still mark
 * (brand-loader.css, loaded globally from styles/index.css).
 */
export function BrandLoader({ size = 40, surface = 'light', label, className }: Props) {
  const id = `brand-loader-${useId().replace(/[^\w-]/g, '')}`;
  const tile = surface === 'light';
  const view = tile ? TILE_VIEW : BARE_VIEW;
  const a11y = label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true };
  const classes = ['brand-loader', !tile && size >= 28 && 'brand-loader--glow', className].filter(Boolean).join(' ');
  return (
    <span {...a11y} className={classes} style={{ width: (size * view.w) / view.h, height: size }}>
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} width="100%" height="100%" fill="none" strokeLinecap="butt">
        <defs>
          <clipPath id={`${id}-rise`}>
            <polygon points={RISE_SHAPE} />
          </clipPath>
          <clipPath id={`${id}-leg`}>
            <polygon points={LEG_SHAPE} />
          </clipPath>
        </defs>
        {tile && <rect x={view.x} y={view.y} width={view.w} height={view.h} rx={view.w * 0.18} fill={NAVY} />}
        <g className="brand-loader__track">
          <polygon points={RISE_SHAPE} fill={WHITE} />
          <polygon points={LEG_SHAPE} fill={LIME} />
        </g>
        <path className="brand-loader__rise" d={RISE_PATH} pathLength={100} stroke={WHITE} strokeWidth={11.5} clipPath={`url(#${id}-rise)`} />
        <path className="brand-loader__leg" d={LEG_PATH} pathLength={100} stroke={LIME} strokeWidth={16} clipPath={`url(#${id}-leg)`} />
      </svg>
    </span>
  );
}

/* Geometry and colours from ascenexaai-symbol-reverse.svg (viewBox 0 0 87 81). */
const WHITE = '#ffffff';
const LIME = '#c2ee92';
const NAVY = '#101e2c';

/** The white stroke: a slanted bar, cut flat at the baseline (y 67.5) and the apex (y 13.5). */
const RISE_SHAPE = '13.5,67.5 43.5,13.5 55.5,13.5 25.5,67.5';
/** The lime leg: from a slanted cut under the apex down to the baseline. */
const LEG_SHAPE = '53.5,37.5 73.5,67.5 55.5,67.5 43.5,49.5';

/** Up the white bar's centre line (19.5,67.5 -> 49.5,13.5), run on past both cuts so the clip makes the ends. */
const RISE_PATH = 'M17.95 70.3 L51.05 10.7';
/** Down the leg's centre line (48.5,43.5 -> 64.5,67.5), likewise run on past both cuts. */
const LEG_PATH = 'M47.11 41.42 L67.5 72';

/** The mark on a square tile, in the app icon's proportions (the mark is 62% of the tile's width). */
const TILE_VIEW = { x: -4.9, y: -7.9, w: 96.8, h: 96.8 };
/** The bare mark with room around it for the glow. */
const BARE_VIEW = { x: 7.5, y: 7.5, w: 72, h: 66 };

export default BrandLoader;
