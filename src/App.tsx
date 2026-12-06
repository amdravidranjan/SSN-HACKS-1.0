import { useEffect } from 'react'
import { hasWebGL } from '@/config/quality'
import { useWorld } from '@/state/world'
import { Experience } from '@/ui/Experience'
import { ClassicView } from '@/ui/ClassicView'
import { Toast } from '@/ui/Toast'

const FONTS = ['800 40px "Unbounded"', '600 40px "Unbounded"', '500 24px "Geist Mono"', '500 24px "Geist"', 'italic 40px "Instrument Serif"', '40px "Instrument Serif"']

export default function App() {
  const classic = useWorld((s) => s.classic)

  useEffect(() => {
    if (!hasWebGL()) useWorld.getState().set({ classic: true })
    // In-world signage is painted to canvas, so the world build waits for the brand fonts.
    // The intro screen does not, so it shows immediately while the fonts load.
    const timeout = new Promise((r) => window.setTimeout(r, 1200))
    Promise.race([Promise.all(FONTS.map((f) => document.fonts.load(f))), timeout]).finally(() => useWorld.getState().set({ fontsReady: true }))
  }, [])

  useEffect(() => {
    document.title = 'SSN HACKS 1.0 — The Archipelago'
  }, [])

  return (
    <>
      {classic ? <ClassicView /> : <Experience />}
      <Toast />
    </>
  )
}
