import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useApp } from '../context';
import { isNarrow, withWidth } from '../domain/nutrition';
import type { Range } from '../domain/types';
import { rangeText } from '../i18n';
import { Icon } from './parts';

/** Room at both ends for the handles, which sit just outside the range. */
const EDGE = 26;
const HOLD = 400;
const DOUBLE_TAP = 350;
/** Movement in pixels that still counts as holding still. */
const STILL = 6;

type Part = 'whole' | 'from' | 'to';
interface Drag {
  id: number;
  x: number;
  y: number;
  start: Range;
  /** Null while it can still become a hold. "pull" waits to see which way the finger goes. */
  part: Part | 'pull' | null;
  grabbed: Part;
}

/**
 * A range on a scale. Dragging the knob moves the range. Holding it and then pulling
 * stretches it, after which both ends have a handle of their own.
 */
export function RangeSlider(props: {
  id: string;
  label: string;
  range: Range;
  /** Lowest step allowed. */
  floor: number;
  /** Why it cannot go lower. */
  floorText: string | null;
  /** Last step on the scale. Past it is one more stop: no maximum. */
  end: number;
  onChange: (range: Range) => void;
  /** Held and let go without pulling. */
  onHold: () => void;
}) {
  const { t } = useApp();
  const { range, floor, end } = props;
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const timer = useRef(0);
  const lastTap = useRef(0);
  /** The finger pulls below the floor. */
  const [blocked, setBlocked] = useState(false);
  const noteId = `${props.id}-floor`;
  const [mode, setMode] = useState<Part | 'pull' | null>(null);

  const stops = end + 1;
  const upper = range.to ?? stops;
  const split = !isNarrow(range) || mode === 'from' || mode === 'to';
  const at = (step: number) => `calc(${EDGE}px + (100% - ${2 * EDGE}px) * ${step / stops})`;

  const pixelsPerStep = () => (track.current!.clientWidth - 2 * EDGE) / stops;
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

  function moved(part: Part, start: Range, by: number): Range {
    const to = start.to ?? stops;
    if (part === 'from') return { from: clamp(start.from + by, floor, to - 1 - (start.to === null ? 1 : 0)), to: start.to };
    if (part === 'to') {
      const next = clamp(to + by, start.from + 1, stops);
      return { from: start.from, to: next === stops ? null : next };
    }
    if (start.to === null) return { from: clamp(start.from + by, floor, end - 1), to: null };
    const from = clamp(start.from + by, floor, Math.max(floor, end - (start.to - start.from)));
    return { from, to: from + start.to - start.from };
  }
  const change = (next: Range) => {
    if (next.from !== range.from || next.to !== range.to) props.onChange(next);
  };

  function down(e: PointerEvent<HTMLDivElement>) {
    if (drag.current || e.button !== 0) return;
    const x = e.clientX - track.current!.getBoundingClientRect().left;
    const step = pixelsPerStep();
    const left = EDGE + range.from * step;
    const right = EDGE + upper * step;
    // The nearest of the two handles and the middle. Outside the range is always a handle.
    let grabbed: Part = 'whole';
    if (split) {
      if (x < left || x - left < Math.min(18, (right - left) / 4)) grabbed = 'from';
      else if (x > right || right - x < Math.min(18, (right - left) / 4)) grabbed = 'to';
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: range, part: null, grabbed };
    if (!split) {
      timer.current = window.setTimeout(() => {
        if (!drag.current) return;
        drag.current.part = 'pull';
        setMode('pull');
      }, HOLD);
    }
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (d.part === null) {
      if (Math.abs(dx) < STILL) return;
      clearTimeout(timer.current);
      d.part = d.grabbed;
      setMode(d.part);
    } else if (d.part === 'pull') {
      if (Math.abs(dx) < STILL) return;
      d.part = dx > 0 ? 'to' : 'from';
      setMode(d.part);
    }
    const by = Math.round(dx / pixelsPerStep());
    setBlocked(d.part !== 'to' && floor > 0 && d.start.from + by < floor);
    change(moved(d.part, d.start, by));
  }

  function finish(cancelled: boolean) {
    const d = drag.current;
    if (!d) return;
    clearTimeout(timer.current);
    drag.current = null;
    setMode(null);
    setBlocked(false);
    if (cancelled) return;
    if (d.part === 'pull') return props.onHold();
    if (d.part !== null) return;
    if (Date.now() - lastTap.current < DOUBLE_TAP && !isNarrow(range)) {
      lastTap.current = 0;
      change(withWidth(range, 1, floor));
    } else {
      lastTap.current = Date.now();
    }
  }

  useEffect(() => {
    // Once a drag has begun, the page must not scroll along with the finger.
    const element = track.current!;
    const stay = (e: TouchEvent) => { if (drag.current?.part && e.cancelable) e.preventDefault(); };
    element.addEventListener('touchmove', stay, { passive: false });
    return () => {
      element.removeEventListener('touchmove', stay);
      clearTimeout(timer.current);
    };
  }, []);

  const keys = (part: Part) => (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4, Home: -stops, End: stops }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    // With Shift, the arrow keys stretch a range that has only one knob.
    change(moved(part === 'whole' && e.shiftKey ? 'to' : part, range, by));
    // One knob and two handles replace each other, so keep the focus on the slider.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) track.current?.querySelector<HTMLElement>('.to, .knob')?.focus();
    });
  };
  const aria = (part: Part) => ({
    role: 'slider', tabIndex: 0, onKeyDown: keys(part),
    'aria-label': part === 'whole' ? props.label : `${props.label}, ${t(part === 'from' ? 'lowest' : 'highest')}`,
    'aria-describedby': props.floorText ? noteId : undefined,
    'aria-valuemin': floor * 5, 'aria-valuemax': end * 5,
    'aria-valuenow': Math.min(end, part === 'to' ? upper : range.from) * 5, 'aria-valuetext': rangeText(range, t),
  });

  return (
    <>
    <div ref={track} id={props.id} className={`range${mode ? ' active' : ''}${mode === 'pull' ? ' pull' : ''}${blocked ? ' blocked' : ''}`}
      style={{ '--from': at(range.from), '--to': at(upper), '--floor': at(floor) } as CSSProperties}
      onPointerDown={down} onPointerMove={move} onPointerUp={() => finish(false)} onPointerCancel={() => finish(true)}
      onContextMenu={(e) => e.preventDefault()}>
      <i className="range-track" />
      <i className="range-below" />
      <i className="range-fill" />
      {floor > 0 && <i className="range-floor" />}
      {floor > 0 && <span className="range-lock"><Icon name="lock" /></span>}
      {split ? (
        <>
          <span className="handle from" {...aria('from')} />
          <span className="handle to" {...aria('to')} />
        </>
      ) : (
        <span className="handle knob" {...aria('whole')}>
          <Icon name="chevron" /><Icon name="chevron" />
        </span>
      )}
    </div>
    {props.floorText && <p id={noteId} className={`floor-text${blocked ? ' blocked' : ''}`}>{props.floorText}</p>}
    </>
  );
}
