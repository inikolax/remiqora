/**
 * Drawing helpers shared by the Sampler's piano roll, drum grid and loop lane (canvas, so a few thousand notes stay
 * smooth): a canvas sized to its box at the screen's pixel ratio, the bar ruler and the time grid. The colours are the
 * score editor's (a dark panel, violet notes).
 */

import { noteLabel } from '../../audio/score/theory'

export const COLORS = {
  bg: '#16161e',
  rowBlack: '#13131a',
  rowScale: '#1b1b25',
  rowC: '#2a2a36',
  line: 'rgba(255,255,255,0.035)',
  beat: 'rgba(255,255,255,0.07)',
  bar: 'rgba(255,255,255,0.16)',
  note: '#9333ea',
  noteHi: '#c084fc',
  noteEdge: 'rgba(255,255,255,0.18)',
  sel: '#e9d5ff',
  ghost: 'rgba(154,154,171,0.16)',
  playhead: '#f472b6',
  loop: 'rgba(168,85,247,0.16)',
  loopEdge: 'rgba(216,180,254,0.7)',
  text: '#9a9aab',
  textHi: '#e4e4ec',
  band: 'rgba(216,180,254,0.12)',
  bandEdge: 'rgba(216,180,254,0.6)',
}

/** The 2D context of a canvas sized to its CSS box (crisp on a HiDPI screen); null when it has no size. */
export function fitCanvas(c: HTMLCanvasElement | null, w: number, h: number): CanvasRenderingContext2D | null {
  if (!c || w <= 0 || h <= 0) return null
  const dpr = window.devicePixelRatio || 1
  const W = Math.round(w * dpr)
  const H = Math.round(h * dpr)
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
  c.style.width = `${w}px`
  c.style.height = `${h}px`
  const g = c.getContext('2d')
  if (!g) return null
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  return g
}

export interface TimeView {
  /** Pixels per tick. */
  ppt: number
  /** Ticks scrolled off at the left. */
  scrollPx: number
  width: number
  ticksPerBar: number
  ticksPerBeat: number
  /** The grid step in ticks. */
  step: number
  totalTicks: number
}

/** Vertical lines of the grid over [0, h): steps faint, beats stronger, bars strongest; only what is in view. */
export function drawTimeLines(g: CanvasRenderingContext2D, v: TimeView, h: number): void {
  const first = Math.max(0, Math.floor(v.scrollPx / v.ppt / v.step) * v.step)
  const last = Math.min(v.totalTicks, (v.scrollPx + v.width) / v.ppt)
  // a grid too fine to see draws only beats
  const step = v.step * v.ppt < 4 ? v.ticksPerBeat : v.step
  for (let tk = Math.floor(first / step) * step; tk <= last + 1e-6; tk += step) {
    const x = Math.round(tk * v.ppt - v.scrollPx) + 0.5
    g.fillStyle = tk % v.ticksPerBar === 0 ? COLORS.bar : tk % v.ticksPerBeat === 0 ? COLORS.beat : COLORS.line
    g.fillRect(x - 0.5, 0, 1, h)
  }
  // the song's end
  const endX = v.totalTicks * v.ppt - v.scrollPx
  if (endX < v.width) {
    g.fillStyle = 'rgba(0,0,0,0.35)'
    g.fillRect(endX, 0, v.width - endX, h)
  }
}

/** The bar ruler: bar numbers, beat ticks, the looped range, the playhead's head. */
export function drawRuler(g: CanvasRenderingContext2D, v: TimeView, h: number, loop: [number, number] | null, playhead: number | null): void {
  g.fillStyle = '#1a1a22'
  g.fillRect(0, 0, v.width, h)
  if (loop) {
    const a = loop[0] * v.ppt - v.scrollPx
    const b = loop[1] * v.ppt - v.scrollPx
    g.fillStyle = COLORS.loop
    g.fillRect(a, 0, b - a, h)
    g.fillStyle = COLORS.loopEdge
    g.fillRect(a, h - 3, b - a, 3)
  }
  g.font = '11px Inter, system-ui, sans-serif'
  g.textBaseline = 'middle'
  const barPx = v.ticksPerBar * v.ppt
  // label every bar, or every 2nd / 4th when bars are narrow
  const every = barPx >= 34 ? 1 : barPx >= 17 ? 2 : barPx >= 8 ? 4 : 8
  const bars = Math.ceil(v.totalTicks / v.ticksPerBar)
  const b0 = Math.max(0, Math.floor(v.scrollPx / barPx))
  for (let b = b0; b <= bars && b * barPx - v.scrollPx < v.width; b++) {
    const x = Math.round(b * barPx - v.scrollPx) + 0.5
    g.fillStyle = COLORS.bar
    g.fillRect(x - 0.5, h * 0.35, 1, h * 0.65)
    if (b < bars && b % every === 0) {
      g.fillStyle = COLORS.text
      g.fillText(String(b + 1), x + 4, h * 0.42)
    }
    if (barPx >= 40) {
      for (let k = 1; k * v.ticksPerBeat < v.ticksPerBar; k++) {
        const bx = Math.round((b * v.ticksPerBar + k * v.ticksPerBeat) * v.ppt - v.scrollPx) + 0.5
        g.fillStyle = COLORS.beat
        g.fillRect(bx - 0.5, h * 0.7, 1, h * 0.3)
      }
    }
  }
  g.fillStyle = COLORS.bar
  g.fillRect(0, h - 1, v.width, 1)
  if (playhead != null) {
    const x = playhead * v.ppt - v.scrollPx
    if (x >= -6 && x <= v.width + 6) {
      g.fillStyle = COLORS.playhead
      g.beginPath()
      g.moveTo(x - 5, h - 9)
      g.lineTo(x + 5, h - 9)
      g.lineTo(x, h - 2)
      g.fill()
    }
  }
}

/** The playhead's line over a body. */
export function drawPlayhead(g: CanvasRenderingContext2D, v: TimeView, h: number, playhead: number | null): void {
  if (playhead == null) return
  const x = Math.round(playhead * v.ppt - v.scrollPx) + 0.5
  if (x < 0 || x > v.width) return
  g.fillStyle = COLORS.playhead
  g.fillRect(x - 0.5, 0, 1.5, h)
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2)
  g.beginPath()
  g.moveTo(x + rr, y)
  g.arcTo(x + w, y, x + w, y + h, rr)
  g.arcTo(x + w, y + h, x, y + h, rr)
  g.arcTo(x, y + h, x, y, rr)
  g.arcTo(x, y, x + w, y, rr)
  g.closePath()
}

/** A row's or a note's name, spelled for the key when given (the one helper the sound menus and the arranger use too). */
export const pitchName = (p: number, key?: string): string => noteLabel(p, key)
export const isBlack = (p: number): boolean => [1, 3, 6, 8, 10].includes(((p % 12) + 12) % 12)
