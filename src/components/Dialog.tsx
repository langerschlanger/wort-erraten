import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from './ui/button'
export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); close() }}>
    <div className="dialog-title"><h2>{title}</h2><Button size="icon" variant="neutral" aria-label="Schließen" onClick={close}><X /></Button></div>
    {children}
  </dialog>
}
