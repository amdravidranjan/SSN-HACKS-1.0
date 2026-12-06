import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsDown, ChevronsUp } from 'lucide-react'
import { useWorld } from '@/state/world'
import { runtime } from '@/world/runtime'

function Pad({ children, axis, value, label }: { children: ReactNode; axis: 'x' | 'y' | 'z'; value: number; label: string }) {
  const press = (on: boolean) => {
    runtime.move[axis] = on ? value : 0
  }
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        press(true)
      }}
      onPointerUp={() => press(false)}
      onPointerCancel={() => press(false)}
      onPointerLeave={() => press(false)}
      className="glass grid size-11 place-items-center rounded-full text-ivory/80 select-none active:bg-ivory/15"
    >
      {children}
    </button>
  )
}

export function TouchControls() {
  const mode = useWorld((s) => s.mode)
  const panel = useWorld((s) => s.panel)
  const [coarse, setCoarse] = useState(false)
  useEffect(() => setCoarse(window.matchMedia('(pointer: coarse)').matches), [])
  if (!coarse || mode !== 'explore' || panel) return null
  return (
    <div className="fixed bottom-24 left-4 z-30 flex items-end gap-3" style={{ animation: 'marker-in 0.6s both' }}>
      <div className="grid grid-cols-3 gap-1.5">
        <span />
        <Pad axis="z" value={1} label="Move forward">
          <ChevronUp className="size-4" />
        </Pad>
        <span />
        <Pad axis="x" value={-1} label="Move left">
          <ChevronLeft className="size-4" />
        </Pad>
        <span />
        <Pad axis="x" value={1} label="Move right">
          <ChevronRight className="size-4" />
        </Pad>
        <span />
        <Pad axis="z" value={-1} label="Move back">
          <ChevronDown className="size-4" />
        </Pad>
        <span />
      </div>
      <div className="flex flex-col gap-1.5">
        <Pad axis="y" value={1} label="Rise">
          <ChevronsUp className="size-4" />
        </Pad>
        <Pad axis="y" value={-1} label="Descend">
          <ChevronsDown className="size-4" />
        </Pad>
      </div>
    </div>
  )
}
