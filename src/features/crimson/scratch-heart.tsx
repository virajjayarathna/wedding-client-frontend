'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { WEDDING_TIME_ZONE, formatTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Burst, haptic } from './fx';
import { Divider } from './ornaments';
import styles from './crimson.module.css';

const W = 260;
const H = 236;
/** Same outline as .heartClip in crimson.module.css (clip-path needs it inline there). */
const HEART_PATH = 'M130 230 C 62 182, 6 132, 6 74 C 6 34, 36 6, 74 6 C 100 6, 120 20, 130 40 C 140 20, 160 6, 186 6 C 224 6, 254 34, 254 74 C 254 132, 198 182, 130 230 Z';
const BRUSH = 38;
/**
 * Share of the whole canvas that must be cleared. The heart fills ~65% of
 * its box and the corners outside it can't be scratched, so 0.34 ≈ half
 * the heart.
 */
const REVEAL_AT = 0.34;
const MAX_SPARKS = 16;

function dateParts(iso: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: WEDDING_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return { weekday: get('weekday'), day: get('day'), month: get('month'), year: get('year') };
}

interface Spark {
  id: number;
  x: number;
  y: number;
  drift: number;
}

/**
 * A gold-foil heart the guest scratches to find the date. A ghost finger
 * shows how until the first touch; gold sparkles follow the fingertip, the
 * phone buzzes as the foil gives way, and revealing the date pops the heart
 * and throws a burst of hearts. The date underneath is ordinary text, so
 * screen readers always have it; the foil is a canvas inside a real button —
 * Enter/Space (a click with `detail === 0`) reveals it at once.
 */
export function ScratchHeart({ weddingDate, occasion }: { weddingDate: string; occasion: 'homecoming' | 'wedding' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const strokesRef = useRef(0);
  const sparkIdRef = useRef(0);
  const [revealed, setRevealed] = useState(false);
  const [touched, setTouched] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [burstKey, setBurstKey] = useState(0);
  const rimId = useId();
  const { weekday, day, month, year } = dateParts(weddingDate);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    let cancelled = false;
    const css = getComputedStyle(canvas);
    const token = (name: string) => css.getPropertyValue(name).trim() || 'gray';

    const paint = () => {
      if (cancelled || strokesRef.current > 0) return; // never repaint over scratches
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      const foil = ctx.createLinearGradient(0, 0, W, H);
      foil.addColorStop(0, token('--primary-deep'));
      foil.addColorStop(0.28, token('--ornament'));
      foil.addColorStop(0.5, token('--primary-light'));
      foil.addColorStop(0.72, token('--ornament'));
      foil.addColorStop(1, token('--primary-deep'));
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, W, H);

      const sheen = ctx.createLinearGradient(0, H * 0.2, W, H * 0.7);
      sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0.35)');
      sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, W, H);

      const serif = css.getPropertyValue('--ff-cormorant').trim() || 'serif';
      const sans = css.getPropertyValue('--font-sans').trim() || 'sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = token('--foreground');
      ctx.globalAlpha = 0.78;
      ctx.font = `italic 500 28px ${serif}`;
      ctx.fillText('Scratch here', W / 2, 104);
      ctx.font = `500 9px ${sans}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
      ctx.fillText('TO FIND OUR', W / 2, 136);
      ctx.fillText(occasion === 'homecoming' ? 'HOMECOMING DATE' : 'WEDDING DATE', W / 2, 154);
      ctx.globalAlpha = 1;
    };

    paint();
    const serif = css.getPropertyValue('--ff-cormorant').trim();
    if (serif && document.fonts) void document.fonts.load(`italic 500 28px ${serif}`).then(paint, () => undefined);
    return () => {
      cancelled = true;
    };
  }, [occasion]);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) * W) / rect.width, y: ((event.clientY - rect.top) * H) / rect.height };
  };

  const clearedShare = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let index = 3; index < data.length; index += 4 * 24) {
      total += 1;
      if ((data.at(index) ?? 255) < 32) clear += 1;
    }
    return total === 0 ? 0 : clear / total;
  };

  const reveal = () => {
    setRevealed(true);
    setBurstKey((key) => key + 1);
    haptic([14, 40, 14, 40, 26]);
  };

  const addSpark = (at: { x: number; y: number }) => {
    sparkIdRef.current += 1;
    const id = sparkIdRef.current;
    setSparks((current) => [...current.slice(-(MAX_SPARKS - 1)), { id, x: at.x, y: at.y, drift: ((id * 37) % 40) - 20 }]);
  };

  const scratch = (to: { x: number; y: number }) => {
    const ctx = canvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const from = lastRef.current ?? to;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = BRUSH;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    lastRef.current = to;
    strokesRef.current += 1;
    if (strokesRef.current % 3 === 0) addSpark(to);
    if (strokesRef.current % 14 === 0) haptic(6);
    if (strokesRef.current % 10 === 0 && clearedShare() >= REVEAL_AT) reveal();
  };

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    setTouched(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    lastRef.current = null;
    scratch(point(event));
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (revealed || lastRef.current === null) return;
    scratch(point(event));
  };
  const onPointerEnd = () => {
    lastRef.current = null;
    if (!revealed && clearedShare() >= REVEAL_AT) reveal();
  };

  const line = (index: number) => ({ '--i': index }) as CSSProperties;

  return (
    <div className={cn(styles.heartWrap, 'has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-4 has-[button:focus-visible]:outline-primary-ink')}>
      <span aria-hidden="true" className={styles.heartGlow} />
      <div className={styles.heart} data-done={revealed}>
        <div className={cn(styles.heartClip, styles.heartInside, 'flex flex-col items-center pt-9 text-center')} aria-live="polite">
          <p className={cn(styles.caps, styles.dateLine, 'text-[0.6rem]')} style={line(0)}>
            {weekday}
          </p>
          <p className={cn(styles.display, styles.dateLine, 'mt-1 text-[1.45rem] tracking-[0.12em]')} style={line(1)}>
            {month}
          </p>
          <p className={cn(styles.display, styles.crimson, styles.dateLine, 'text-[2.6rem] leading-none')} style={line(2)}>
            {day}
          </p>
          <p className={cn(styles.caps, styles.dateLine, 'mt-1 text-[0.66rem]')} style={line(3)}>
            {year}
          </p>
          <Divider className="mt-1 scale-75" />
          <p className={cn(styles.caps, styles.dateLine, 'mt-0.5 text-[0.6rem]')} style={line(4)}>
            {formatTime(weddingDate)}
          </p>
        </div>

        <button
          type="button"
          inert={revealed}
          aria-label={`Scratch here to find our ${occasion} date`}
          onClick={(event) => {
            if (event.detail === 0) reveal(); // keyboard activation only
          }}
          className={cn(styles.heartClip, 'block outline-none focus-visible:ring-0')}
        >
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            data-done={revealed}
            className={cn(styles.heartCanvas, 'size-full')}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          />
        </button>

        <svg className={styles.heartRim} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <defs>
            <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--primary-light)' }} />
              <stop offset="0.4" style={{ stopColor: 'var(--ornament)' }} />
              <stop offset="0.7" style={{ stopColor: 'var(--primary-light)' }} />
              <stop offset="1" style={{ stopColor: 'var(--primary-deep)' }} />
            </linearGradient>
          </defs>
          <path d={HEART_PATH} fill="none" stroke={`url(#${rimId})`} strokeWidth="7" />
          <path d={HEART_PATH} fill="none" stroke={`url(#${rimId})`} strokeWidth="1" transform="translate(130 118) scale(0.92) translate(-130 -118)" opacity="0.8" />
        </svg>
      </div>

      {!touched && !revealed && <span aria-hidden="true" className={styles.finger} />}
      {sparks.map((spark) => (
        <span
          key={spark.id}
          aria-hidden="true"
          className={styles.spark}
          style={{ left: spark.x, top: spark.y, '--sx': `${spark.drift}px` } as CSSProperties}
          onAnimationEnd={() => setSparks((current) => current.filter((item) => item.id !== spark.id))}
        />
      ))}
      <Burst fireKey={burstKey} count={16} radius={150} />
    </div>
  );
}
