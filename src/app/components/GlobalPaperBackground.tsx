import { useEffect, useRef } from 'react'

/** One composited texture layer, with no React updates during pointer movement. */
export function GlobalPaperBackground() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const finePointer = window.matchMedia('(pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0
    let frame = 0, previousTime = 0
    const enabled = () => finePointer.matches && !reducedMotion.matches && !document.hidden
    const paint = () => { layer.style.transform = `translate3d(${currentX.toFixed(3)}px, ${currentY.toFixed(3)}px, 0)` }
    const animate = (time: number) => {
      frame = 0
      if (!enabled()) return
      const delta = previousTime ? Math.min(time - previousTime, 50) : 1000 / 60
      previousTime = time
      const ease = 1 - Math.exp(-delta / 150)
      currentX += (targetX - currentX) * ease
      currentY += (targetY - currentY) * ease
      if (Math.abs(targetX - currentX) < 0.025 && Math.abs(targetY - currentY) < 0.025) {
        currentX = targetX; currentY = targetY; previousTime = 0
      } else frame = requestAnimationFrame(animate)
      paint()
    }
    const schedule = () => { if (!frame && enabled()) frame = requestAnimationFrame(animate) }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !enabled()) return
      targetX = -(event.clientX / window.innerWidth * 2 - 1) * 8
      targetY = -(event.clientY / window.innerHeight * 2 - 1) * 8
      schedule()
    }
    const reset = () => { targetX = 0; targetY = 0; schedule() }
    const preferencesChanged = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0; previousTime = 0
      targetX = targetY = currentX = currentY = 0
      paint()
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', reset)
    document.documentElement.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', preferencesChanged)
    finePointer.addEventListener('change', preferencesChanged)
    reducedMotion.addEventListener('change', preferencesChanged)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', reset)
      document.documentElement.removeEventListener('pointerleave', reset)
      document.removeEventListener('visibilitychange', preferencesChanged)
      finePointer.removeEventListener('change', preferencesChanged)
      reducedMotion.removeEventListener('change', preferencesChanged)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={layerRef} className="global-paper-background" aria-hidden="true" />
}
