import { Circle, Eraser, Pencil, Redo2, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointer } from 'react'
import { id, listen, patch, remove } from '../firebase/rooms'
import type { Point, Stroke } from '../game/types'
import { Button } from './ui/button'

const palette = ['#191919', '#e53935', '#ff9e2c', '#f4cb38', '#43a858', '#2868e0', '#8b40d5', '#d53883']
const pointKey = (index: number) => String(index).padStart(4, '0')
type Board = Record<string, Stroke>
type Current = { id: string; count: number; pointer: number }

export function Canvas({ code, card, editable, fail }: { code: string; card: string; editable: boolean; fail: (text: string) => void }) {
  const element = useRef<HTMLCanvasElement>(null)
  const remote = useRef<Board>({})
  const local = useRef<Board>({})
  const current = useRef<Current | null>(null)
  const buffer = useRef<Record<string, unknown>>({})
  const redo = useRef<string[]>([])
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const frame = useRef<number>(0)
  const [color, setColor] = useState(palette[0])
  const [erase, setErase] = useState(false)
  const [width, setWidth] = useState(5)
  const [toolState, refresh] = useState(0)
  const prefix = 'drawings/' + card
  const board = () => ({ ...remote.current, ...local.current })
  const queueRender = () => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const canvas = element.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const w = canvas.width
      const h = canvas.height
      ctx.clearRect(0, 0, w, h)
      for (const stroke of Object.values(board()).sort((a, b) => a.order - b.order)) {
        const points = Object.keys(stroke.points ?? {}).sort().map(key => stroke.points[key])
        if (!points.length || stroke.hidden) continue
        ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over'
        ctx.strokeStyle = stroke.color
        ctx.fillStyle = stroke.color
        ctx.lineWidth = stroke.width * w / 800
        ctx.lineJoin = ctx.lineCap = 'round'
        ctx.beginPath()
        const [first] = points
        if (points.length === 1) {
          ctx.arc(first.x * w, first.y * h, ctx.lineWidth / 2, 0, 2 * Math.PI); ctx.fill()
          continue
        }
        ctx.moveTo(first.x * w, first.y * h)
        for (let i = 1; i + 1 < points.length; i++) {
          const [p, next] = [points[i], points[i + 1]]
          ctx.quadraticCurveTo(p.x * w, p.y * h, (p.x + next.x) * w / 2, (p.y + next.y) * h / 2)
        }
        const end = points[points.length - 1]
        ctx.lineTo(end.x * w, end.y * h)
        ctx.stroke()
      }
    })
  }
  useEffect(() => {
    const unsubscribe = listen<Board>(code, prefix, value => {
      remote.current = value ?? {}
      for (const [key, stroke] of Object.entries(local.current)) {
        const result = remote.current[key]
        if (key !== current.current?.id && result && stroke.hidden === result.hidden &&
          Object.keys(result.points ?? {}).length >= Object.keys(stroke.points).length) delete local.current[key]
      }
      queueRender()
      refresh(value => value + 1)
    })
    const canvas = element.current
    const observer = new ResizeObserver(() => {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(rect.width * ratio)
      canvas.height = Math.round(rect.height * ratio)
      queueRender()
    })
    if (canvas) observer.observe(canvas)
    return () => { unsubscribe(); observer.disconnect(); cancelAnimationFrame(frame.current); clearTimeout(timer.current) }
  }, [code, prefix])
  const report = () => fail('Die Zeichenaktion konnte nicht gespeichert werden.')
  const flush = () => {
    clearTimeout(timer.current)
    timer.current = undefined
    const pending = buffer.current
    buffer.current = {}
    if (Object.keys(pending).length) void patch(code, pending).catch(report)
  }
  const point = (event: { clientX: number; clientY: number }): Point => {
    const rect = element.current!.getBoundingClientRect()
    const clamp = (value: number) => Math.round(Math.min(1, Math.max(0, value)) * 10000) / 10000
    return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) }
  }
  const begin = (event: ReactPointer<HTMLCanvasElement>) => {
    if (!editable || current.current || event.button !== 0) return
    const order = Math.max(-1, ...Object.values(board()).map(stroke => stroke.order)) + 1
    if (order > 2000) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const key = id()
    const stroke = { color, erase, width, order, points: { '0000': point(event) } }
    current.current = { id: key, count: 1, pointer: event.pointerId }
    local.current[key] = stroke
    redo.current = []
    void patch(code, { [prefix + '/' + key]: { ...stroke, points: { ...stroke.points } } }).catch(report)
    queueRender()
  }
  const move = (event: ReactPointer<HTMLCanvasElement>) => {
    const stroke = current.current
    if (!editable || !stroke || stroke.pointer !== event.pointerId) return
    const native = event.nativeEvent
    for (const sample of native.getCoalescedEvents?.().length ? native.getCoalescedEvents() : [native]) {
      if (stroke.count >= 9999) break
      const points = local.current[stroke.id].points
      const next = point(sample)
      const previous = points[pointKey(stroke.count - 1)]
      if (Math.hypot(previous.x - next.x, previous.y - next.y) < .0014) continue
      const index = pointKey(stroke.count++)
      points[index] = next
      buffer.current[prefix + '/' + stroke.id + '/points/' + index] = next
    }
    timer.current ??= setTimeout(flush, 48)
    queueRender()
  }
  const end = (event: ReactPointer<HTMLCanvasElement>) => {
    if (current.current?.pointer !== event.pointerId) return
    flush()
    current.current = null
    refresh(value => value + 1)
  }
  const toggle = (key: string, hidden: boolean) => {
    const stroke = board()[key]
    if (!stroke || current.current) return
    local.current[key] = { ...stroke, hidden }
    void patch(code, { [prefix + '/' + key + '/hidden']: hidden }).catch(report)
    queueRender()
    refresh(value => value + 1)
  }
  const visible = Object.entries(board()).filter(([, stroke]) => !stroke.hidden).sort((a, b) => b[1].order - a[1].order)
  return <section className="drawing" data-updates={toolState}>
    {editable && <div className="draw-tools" aria-label="Zeichenwerkzeuge">
      <div className="tool-cluster">
        <Button size="icon" variant={erase ? 'neutral' : 'default'} aria-label="Stift" aria-pressed={!erase} onClick={() => setErase(false)}><Pencil /></Button>
        <Button size="icon" variant={erase ? 'default' : 'neutral'} aria-label="Radiergummi" aria-pressed={erase} onClick={() => setErase(true)}><Eraser /></Button>
        <label className="width-tool"><Circle size={15} /><input aria-label="Strichstärke" type="range" min={2} max={25} value={width} onChange={event => setWidth(+event.target.value)} /></label>
      </div>
      <div className="swatches">{palette.map(shade => <button key={shade} className="swatch" type="button" aria-label={'Farbe ' + shade} aria-pressed={color === shade && !erase} style={{ background: shade }} onClick={() => { setColor(shade); setErase(false) }} />)}</div>
      <div className="tool-cluster">
        <Button size="icon" variant="neutral" aria-label="Rückgängig" disabled={!visible.length} onClick={() => { const [key] = visible[0]; redo.current.push(key); toggle(key, true) }}><Undo2 /></Button>
        <Button size="icon" variant="neutral" aria-label="Wiederholen" disabled={!redo.current.length} onClick={() => { const key = redo.current.pop(); if (key) toggle(key, false) }}><Redo2 /></Button>
        <Button size="icon" variant="neutral" aria-label="Zeichenfläche leeren" disabled={!Object.keys(board()).length} onClick={() => {
          if (current.current || !confirm('Zeichenfläche wirklich leeren?')) return
          flush(); local.current = {}; remote.current = {}; redo.current = []; queueRender(); refresh(value => value + 1)
          void remove(code, prefix).catch(report)
        }}><Trash2 /></Button>
      </div>
    </div>}
    <canvas className={editable ? 'editable' : ''} ref={element} aria-label="Zeichenfläche" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onLostPointerCapture={end} onPointerCancel={end} />
  </section>
}
