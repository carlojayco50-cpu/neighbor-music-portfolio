import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ExternalLink, Play, Square, X } from 'lucide-react'
import { youtubeVideos, videoChannels } from '../../data/videos'
import { songStory } from '../../data/site'
import { songLyrics } from '../../data/lyrics'
import { useMusic } from './ListeningDesk'
import { PaperCrumpleCanvas } from './PaperCrumpleCanvas'

type VideoItem = (typeof youtubeVideos)[number]

interface VhsStyle {
  color: string
  dark: boolean
  year: string
  mood: string
}

// Color-matched to each song's vinyl jacket in RecordShelf for seamless portfolio consistency.
const VHS_META: Record<string, VhsStyle> = {
  '6uMyhsPpHt8': { color: '#8f3f38', dark: true,  year: '2022', mood: 'ORIGINAL BALLAD' },
  'NBZIJ61TjM8': { color: '#2f3d56', dark: true,  year: '2022', mood: 'OPM ACOUSTIC' },
  'cpBVKWPShzE': { color: '#d4ab38', dark: false, year: '2022', mood: 'INDIE SERENADE' },
  'Ctaev7lhOPQ': { color: '#b86b66', dark: true,  year: '2022', mood: 'ACOUSTIC ORIGINAL' },
  '51wbetWzIbs': { color: '#4a5d47', dark: true,  year: '2022', mood: 'BEDROOM TAKE' },
  '9wRW_14aJ0U': { color: '#566b7d', dark: true,  year: '2021', mood: 'DREAM POP ACOUSTIC' },
  'iFT9uE76PJg': { color: '#2c2a26', dark: true,  year: '2021', mood: 'CONFESSIONAL ORIGINAL' },
  'U8QO5TEZWRE': { color: '#c66a35', dark: true,  year: '2021', mood: 'INDIE ORIGINAL' },
}

const COUNT = youtubeVideos.length // 8
const COPIES = 3
const TOTAL = COUNT * COPIES // 24 virtual tapes for seamless curved arc
const PERSPECTIVE = 1400

const INK_CIRCLES = [
  { cx: 150, cy: 190, delay: 0 },
  { cx: 360, cy: 310, delay: 95 },
  { cx: 250, cy: 85,  delay: 175 },
  { cx: 95,  cy: 340, delay: 235 },
  { cx: 430, cy: 145, delay: 290 },
  { cx: 280, cy: 360, delay: 340 },
  { cx: 240, cy: 220, delay: 135 },
]

function smoothstep(x: number) {
  const c = Math.max(0, Math.min(1, x))
  return c * c * (3 - 2 * c)
}

function relIndex(v: number, s: number) {
  let r = ((v - s) % TOTAL + TOTAL) % TOTAL
  if (r >= TOTAL / 2) r -= TOTAL
  return r
}

function shortTitle(title: string) {
  return title.split('//')[0].trim()
}

export function VhsArchive({
  initialIndex = 0,
  onSelectIndex,
}: {
  initialIndex?: number
  onSelectIndex?: (index: number) => void
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const music = useMusic()

  const shelfRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const playRingRef = useRef<HTMLButtonElement>(null)
  const rulerDotRef = useRef<HTMLSpanElement>(null)
  const titleMaskRef = useRef<HTMLDivElement>(null)
  const subMaskRef = useRef<HTMLDivElement>(null)
  const tapeRefs = useRef<(HTMLDivElement | null)[]>([])
  const coverRefs = useRef<(HTMLDivElement | null)[]>([])
  const spineRefs = useRef<(HTMLDivElement | null)[]>([])

  // Screening sheet + Rip Open / 3D Canvas Crumple Close refs
  const detailRef = useRef<HTMLDivElement>(null)
  const ripLeftRef = useRef<HTMLDivElement>(null)
  const ripRightRef = useRef<HTMLDivElement>(null)
  const ripGlintRef = useRef<HTMLDivElement>(null)
  const inkCircleRefs = useRef<(SVGCircleElement | null)[]>([])
  const detailLineRefs = useRef<(HTMLDivElement | null)[]>([])
  const detailAnimsRef = useRef<Animation[]>([])
  const closingRef = useRef(false)

  // Mutable animation engine state (single RAF loop — zero per-frame React re-renders)
  const engine = useRef({
    s: COUNT + initialIndex,
    T: COUNT + initialIndex,
    activeIdx: initialIndex,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragT0: COUNT + initialIndex,
    hoveredV: -1,
    lifts: new Float32Array(TOTAL),
    mx: 0,
    my: 0,
    pointerInside: false,
    tiltX: 0,
    tiltY: 0,
    dotPos: initialIndex,
    detailOpen: false,
    H: 300,
    ws: 54,
    d: 180,
    gap: 11,
    U: 390,
    XS: new Float32Array(1),
    stageW: 900,
    stageH: 400,
    wheelSnapTimer: 0,
    lastCaptionSwap: 0,
  })

  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [detailVideo, setDetailVideo] = useState<VideoItem | null>(null)
  const [detailPlaying, setDetailPlaying] = useState(false)
  const [ripActive, setRipActive] = useState(false)
  const [crumpleTarget, setCrumpleTarget] = useState<{ x: number; y: number } | null>(null)

  const pauseMusic = useCallback(() => {
    if (music.playing && music.track) music.listen(music.track)
  }, [music])

  // Masked slide caption swap (Web Animations API — max 2 items in mask, instant swap on rapid <220ms scrub)
  const swapCaption = useCallback((idx: number, dir: number) => {
    const video = youtubeVideos[idx]
    if (!video) return
    const meta = VHS_META[video.id] ?? { color: '#2c2a26', dark: true, year: '2022', mood: 'ORIGINAL' }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const now = performance.now()
    const elapsed = now - engine.current.lastCaptionSwap
    engine.current.lastCaptionSwap = now
    const instant = reduced || dir === 0 || (elapsed > 0 && elapsed < 220)
    const d = dir === 0 ? 1 : Math.sign(dir)

    const animateSlot = (host: HTMLDivElement | null, text: string) => {
      if (!host) return
      const olds = Array.from(host.children) as HTMLElement[]
      const next = document.createElement('span')
      next.className = 'vhs-mask-item'
      next.textContent = text

      if (instant) {
        olds.forEach(el => {
          el.getAnimations().forEach(a => a.cancel())
          el.remove()
        })
        host.appendChild(next)
        return
      }

      // Keep at most ONE outgoing item; discard any older overlapping items immediately
      const leaving = olds.pop()
      olds.forEach(el => {
        el.getAnimations().forEach(a => a.cancel())
        el.remove()
      })

      host.appendChild(next)
      next.animate(
        [{ transform: `translateY(${d * 108}%)` }, { transform: 'translateY(0%)' }],
        { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
      )
      if (leaving) {
        const currentTransform = getComputedStyle(leaving).transform
        leaving.getAnimations().forEach(a => a.cancel())
        const anim = leaving.animate(
          [
            { transform: currentTransform === 'none' ? 'translateY(0%)' : currentTransform },
            { transform: `translateY(${-d * 108}%)` },
          ],
          { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
        )
        anim.onfinish = () => leaving.remove()
      }
    }

    animateSlot(titleMaskRef.current, shortTitle(video.title))
    animateSlot(
      subMaskRef.current,
      `TAPE ${String(idx + 1).padStart(2, '0')} · ${meta.year} — ${meta.mood} · ${video.duration}`
    )
  }, [])

  // Measure shelf geometry & precompute non-linear screen-x integral XS
  const measureGeometry = useCallback(() => {
    const shelf = shelfRef.current
    if (!shelf) return
    const rect = shelf.getBoundingClientRect()
    const st = engine.current
    const isPhone = rect.width < 640
    const H = isPhone
      ? Math.max(210, Math.min(rect.width * 0.62, 265))
      : Math.max(245, Math.min(rect.width * 0.30, 325))

    st.H = H
    st.ws = H * (152 / 840)
    st.d = H * (520 / 900)
    st.gap = H * 0.036
    st.U = H * (isPhone ? 1.05 : 1.32)
    st.stageW = rect.width
    st.stageH = rect.height

    shelf.style.setProperty('--vhs-h', `${H.toFixed(1)}px`)
    shelf.style.setProperty('--vhs-ws', `${st.ws.toFixed(1)}px`)
    shelf.style.setProperty('--vhs-d', `${st.d.toFixed(1)}px`)

    const steps = Math.ceil((3 * st.U) / 2) + 2
    const xs = new Float32Array(steps)
    let acc = 0
    for (let i = 1; i < steps; i++) {
      const u = i * 2
      acc += 2 / (1 + Math.pow(u / st.U, 1.6))
      xs[i] = acc
    }
    st.XS = xs
  }, [])

  const getActiveCoverRect = useCallback(() => {
    const st = engine.current
    let bestV = 0
    let bestAbs = Infinity
    for (let v = 0; v < TOTAL; v++) {
      const r = Math.abs(relIndex(v, st.s))
      if (r < bestAbs) {
        bestAbs = r
        bestV = v
      }
    }
    return coverRefs.current[bestV]?.getBoundingClientRect() ?? null
  }, [])

  // OPEN: Organic SVG Deckle-Fiber Broadsheet Tear (autoPlay=true gives instant 1-click playback from any Play button!)
  const openDetail = useCallback((idx: number, autoPlay = false) => {
    const st = engine.current
    const video = youtubeVideos[idx]
    if (!video || closingRef.current) return

    st.T = Math.round(st.T)
    st.s = st.T
    st.detailOpen = true
    if (autoPlay) pauseMusic()
    setDetailPlaying(autoPlay)
    setCrumpleTarget(null)
    setDetailVideo(video)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setRipActive(!reduced)

    requestAnimationFrame(() => {
      const sheet = detailRef.current
      if (!sheet) return
      detailAnimsRef.current.forEach(a => a.cancel())
      detailAnimsRef.current = []

      if (!reduced) {
        const sheetAnim = sheet.animate(
          [
            { transform: 'translate3d(0, 14px, 0) scale(0.984)', filter: 'brightness(0.94)' },
            { transform: 'translate3d(0, 0, 0) scale(1)', filter: 'brightness(1)' },
          ],
          { duration: 640, delay: 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
        )
        detailAnimsRef.current.push(sheetAnim)

        const glint = ripGlintRef.current
        if (glint) {
          const glintAnim = glint.animate(
            [
              { transform: 'translate3d(0, -100%, 0)', opacity: 0 },
              { transform: 'translate3d(0, 0%, 0)', opacity: 0.55, offset: 0.45 },
              { transform: 'translate3d(0, 100%, 0)', opacity: 0 },
            ],
            { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
          )
          detailAnimsRef.current.push(glintAnim)
        }

        const leftHalf = ripLeftRef.current
        const rightHalf = ripRightRef.current
        if (leftHalf && rightHalf) {
          const leftAnim = leftHalf.animate(
            [
              { transform: 'perspective(1800px) translate3d(0%, 0%, 0) rotateY(0deg) rotateZ(0deg)' },
              { transform: 'perspective(1800px) translate3d(-2.2%, 0.3%, 0) rotateY(4deg) rotateZ(-0.4deg)', offset: 0.18 },
              { transform: 'perspective(1800px) translate3d(-106%, 1.6%, 0) rotateY(17deg) rotateZ(-2.4deg)' },
            ],
            { duration: 680, delay: 32, easing: 'cubic-bezier(.74,0,.18,1)', fill: 'forwards' }
          )
          const rightAnim = rightHalf.animate(
            [
              { transform: 'perspective(1800px) translate3d(0%, 0%, 0) rotateY(0deg) rotateZ(0deg)' },
              { transform: 'perspective(1800px) translate3d(2.8%, -0.3%, 0) rotateY(-5deg) rotateZ(0.5deg)', offset: 0.16 },
              { transform: 'perspective(1800px) translate3d(107%, -1.8%, 0) rotateY(-19deg) rotateZ(2.8deg)' },
            ],
            { duration: 660, delay: 0, easing: 'cubic-bezier(.74,0,.18,1)', fill: 'forwards' }
          )
          leftAnim.onfinish = () => setRipActive(false)
          detailAnimsRef.current.push(leftAnim, rightAnim)
        }
      }

      detailLineRefs.current.forEach((line, i) => {
        if (!line) return
        const a = line.animate(
          [{ transform: 'translateY(108%)' }, { transform: 'translateY(0%)' }],
          {
            duration: reduced ? 1 : 640,
            delay: reduced ? 0 : 210 + i * 55,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'both',
          }
        )
        detailAnimsRef.current.push(a)
      })

      if (!autoPlay) {
        inkCircleRefs.current.forEach((circle, i) => {
          if (!circle) return
          const spec = INK_CIRCLES[i]
          if (reduced) {
            circle.setAttribute('r', '720')
            return
          }
          circle.setAttribute('r', '0')
          const a = circle.animate(
            [{ r: '0px' }, { r: '720px' }],
            {
              duration: 980,
              delay: 200 + spec.delay,
              easing: 'cubic-bezier(.22,.61,.36,1)',
              fill: 'both',
            }
          )
          detailAnimsRef.current.push(a)
        })
      }
    })
  }, [pauseMusic])

  // CLOSE: Real-Time 3D Triangulated Paper-Mesh Crumple Ball Physics (HTML5 Canvas 60fps)
  const finishCrumple = useCallback(() => {
    closingRef.current = false
    engine.current.detailOpen = false
    setCrumpleTarget(null)
  }, [])

  const closeDetail = useCallback(() => {
    const st = engine.current
    if (closingRef.current) return
    closingRef.current = true
    setRipActive(false)
    setDetailPlaying(false)
    detailAnimsRef.current.forEach(a => a.cancel())
    detailAnimsRef.current = []

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      closingRef.current = false
      st.detailOpen = false
      setDetailVideo(null)
      return
    }

    const coverRect = getActiveCoverRect()
    const tx = coverRect ? coverRect.left + coverRect.width / 2 : window.innerWidth / 2
    const ty = coverRect ? coverRect.top + coverRect.height / 2 : window.innerHeight * 0.55

    // Seamless frame-1 handoff: swap flat broadsheet for the 176-triangle 3D crumpling paper mesh!
    setDetailVideo(null)
    setCrumpleTarget({ x: tx, y: ty })
  }, [getActiveCoverRect])

  // Lock body scroll while detail sheet or 3D crumple animation is active + Escape key handler
  useEffect(() => {
    if (!detailVideo && !crumpleTarget) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailVideo) closeDetail()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [detailVideo, crumpleTarget, closeDetail])

  // Main single-RAF curved 3D arc animation loop
  useEffect(() => {
    measureGeometry()
    const st = engine.current
    swapCaption(st.activeIdx, 0)

    const shelf = shelfRef.current
    const ro = new ResizeObserver(measureGeometry)
    if (shelf) ro.observe(shelf)

    let raf = 0
    let lastTime = performance.now()
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      const reduced = reducedQuery.matches

      // 1. Spring motion
      const k = st.dragging ? 18 : 5.4
      if (reduced) {
        st.s = st.T
      } else {
        st.s += (st.T - st.s) * (1 - Math.exp(-k * dt))
      }

      if (st.s > COUNT * 4 || st.s < -COUNT * 4) {
        const shift = Math.round(st.s / COUNT) * COUNT - COUNT
        st.s -= shift
        st.T -= shift
      }

      // 2. Active film index & masked caption swap
      const nextIdx = ((Math.round(st.s) % COUNT) + COUNT) % COUNT
      if (nextIdx !== st.activeIdx) {
        const dir = st.T >= st.s ? 1 : -1
        st.activeIdx = nextIdx
        setActiveIndex(nextIdx)
        onSelectIndex?.(nextIdx)
        swapCaption(nextIdx, dir)
      }

      // 3. Cover 3D pointer tilt
      const settled = Math.abs(st.T - st.s) < 0.3 && !st.detailOpen
      let targetTiltX = 0
      let targetTiltY = 0
      if (!reduced && st.pointerInside && settled) {
        const cx = st.stageW / 2
        const cy = st.stageH / 2
        const dx = st.mx - cx
        const dy = st.my - cy
        if (Math.abs(dx) < st.d * 0.58 && Math.abs(dy) < st.H * 0.55) {
          targetTiltY = (dx / (st.d * 0.58)) * 8
          targetTiltX = -(dy / (st.H * 0.55)) * 5
        } else {
          targetTiltY = (dx / Math.max(1, st.stageW)) * 3.5
        }
      }
      const tiltEase = reduced ? 1 : 1 - Math.exp(-7 * dt)
      st.tiltX += (targetTiltX - st.tiltX) * tiltEase
      st.tiltY += (targetTiltY - st.tiltY) * tiltEase

      // 4. Curved 3D bowl geometry per tape
      const { H, ws, d, gap, U, XS } = st
      const xsMax = XS.length - 1
      const liftEase = reduced ? 1 : 1 - Math.exp(-12 * dt)

      for (let v = 0; v < TOTAL; v++) {
        const el = tapeRefs.current[v]
        if (!el) continue

        const r = relIndex(v, st.s)
        const absR = Math.abs(r)
        const B = absR < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5
        const u = r * (ws + gap) + (d - ws + 1.45 * gap) * B
        const absU = Math.abs(u)

        if (absU > U * 1.92) {
          el.style.visibility = 'hidden'
          continue
        }
        el.style.visibility = 'visible'

        const o = smoothstep(Math.max(0, 1 - absR))
        const sc = 1 / (1 + Math.pow(absU / U, 1.6))
        const invSc = 1 / sc

        const targetLift = st.hoveredV === v && absR > 0.5 && !st.dragging ? 1 : 0
        st.lifts[v] += (targetLift - st.lifts[v]) * liftEase
        const lift = st.lifts[v]

        const xsIdx = Math.min(xsMax, Math.floor(absU / 2))
        const xScreen = Math.sign(u) * XS[xsIdx]

        const z = PERSPECTIVE * (1 - invSc) + o * H * 0.1
        const x = xScreen * invSc
        const y = (H * 0.5 * (1 - sc) * 0.44 + o * H * 0.01 - lift * H * 0.065) * invSc

        const rotY = Math.sign(u) * Math.min(1, absU / U) * 26 * (1 - o) - 90 * o + st.tiltY * o
        const rotX = st.tiltX * o

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`
        el.style.zIndex = String(Math.round(3000 + z))

        const sp = spineRefs.current[v]
        if (sp) {
          const spineShade = Math.min(0.62, o * 0.55 + (1 - sc) * 0.34)
          sp.style.setProperty('--shade', spineShade.toFixed(3))
        }
        const cv = coverRefs.current[v]
        if (cv) {
          const coverShade = (1 - o) * 0.82
          cv.style.setProperty('--shade', coverShade.toFixed(3))
        }
      }

      // 5. Play ring pop scale & position on lower-left corner of artwork frame
      const ring = playRingRef.current
      if (ring) {
        const ringScale = st.detailOpen ? 0 : smoothstep(Math.max(0, 1 - Math.abs(st.T - st.s) * 3))
        ring.style.transform = `translate3d(${(-d / 2 - 2).toFixed(1)}px, ${(H * 0.14).toFixed(1)}px, 0) scale(${ringScale.toFixed(3)})`
        ring.style.pointerEvents = ringScale > 0.7 ? 'auto' : 'none'
      }

      // 6. Gliding timeline ruler dot
      const dot = rulerDotRef.current
      if (dot) {
        const targetPos = ((st.s % COUNT) + COUNT) % COUNT
        const diff = targetPos - st.dotPos
        if (Math.abs(diff) > COUNT / 2 || reduced) {
          st.dotPos = targetPos
        } else {
          st.dotPos += diff * (1 - Math.exp(-14 * dt))
        }
        const pct = (st.dotPos / Math.max(1, COUNT - 1)) * 100
        dot.style.left = `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.clearTimeout(st.wheelSnapTimer)
    }
  }, [measureGeometry, onSelectIndex, swapCaption])

  const stepBy = useCallback((delta: number) => {
    const st = engine.current
    if (st.detailOpen) return
    st.T = Math.round(st.T) + delta
  }, [])

  const jumpToIndex = useCallback((targetIdx: number) => {
    const st = engine.current
    if (st.detailOpen) return
    const curMod = ((Math.round(st.T) % COUNT) + COUNT) % COUNT
    let diff = targetIdx - curMod
    if (diff > COUNT / 2) diff -= COUNT
    if (diff < -COUNT / 2) diff += COUNT
    st.T = Math.round(st.T) + diff
  }, [])

  // Pointer drag scrubbing — capture pointer ONLY after crossing 5px drag threshold
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || engine.current.detailOpen) return
    if ((e.target as HTMLElement).closest('.vhs-play-ring')) return
    const st = engine.current
    st.dragging = true
    st.dragMoved = false
    st.dragStartX = e.clientX
    st.dragT0 = st.T
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = engine.current
    const rect = e.currentTarget.getBoundingClientRect()
    st.mx = e.clientX - rect.left
    st.my = e.clientY - rect.top
    st.pointerInside = true

    if (!st.dragging) return
    const dx = e.clientX - st.dragStartX
    if (!st.dragMoved && Math.abs(dx) > 5) {
      st.dragMoved = true
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* optional */ }
    }
    if (st.dragMoved) {
      st.T = st.dragT0 - dx / Math.max(24, st.ws + st.gap)
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = engine.current
    if (!st.dragging) return
    st.dragging = false
    if (st.dragMoved) {
      st.T = Math.round(st.T)
    } else if (!st.detailOpen) {
      // Geometry-based hit-test guarantees clicks on 3D rotated cover & curved spines always register cleanly
      const rect = e.currentTarget.getBoundingClientRect()
      const cx = rect.width / 2
      const cy = rect.height / 2
      const dx = e.clientX - rect.left - cx
      const dy = e.clientY - rect.top - cy
      if (Math.abs(dy) <= st.H * 0.56) {
        if (Math.abs(dx) <= st.d * 0.54) {
          openDetail(st.activeIdx)
        } else {
          // Find the closest visible side spine to the clicked horizontal screen coordinate
          let bestR = 0
          let bestDist = Infinity
          const { ws, d, gap, U, XS } = st
          const xsMax = XS.length - 1
          for (let v = 0; v < TOTAL; v++) {
            const r = relIndex(v, st.s)
            const absR = Math.abs(r)
            if (absR < 0.45) continue
            const B = absR < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5
            const u = r * (ws + gap) + (d - ws + 1.45 * gap) * B
            const absU = Math.abs(u)
            if (absU > U * 1.92) continue
            const xScreen = Math.sign(u) * XS[Math.min(xsMax, Math.floor(absU / 2))]
            const dist = Math.abs(dx - xScreen)
            if (dist < bestDist) {
              bestDist = dist
              bestR = r
            }
          }
          if (bestDist < 54 && bestR !== 0) {
            st.T = Math.round(st.T + bestR)
          }
        }
      }
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const st = engine.current
    if (st.detailOpen) return
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return
    e.preventDefault()
    st.T += (e.deltaX / Math.max(24, st.ws + st.gap)) * 0.45
    window.clearTimeout(st.wheelSnapTimer)
    st.wheelSnapTimer = window.setTimeout(() => {
      st.T = Math.round(st.T)
    }, 150)
  }

  const onTapeClick = (_v: number) => {
    // Handled deterministically by geometry hit-testing in onPointerUp to avoid 3D preserve-3d double-firing.
  }

  const activeVideo = youtubeVideos[activeIndex] ?? youtubeVideos[0]
  const detailMeta = detailVideo ? VHS_META[detailVideo.id] : null
  const detailStory = detailVideo ? songStory(detailVideo.title) : null
  const detailLyrics = detailVideo ? songLyrics(detailVideo.title) : null
  const detailNum = detailVideo ? youtubeVideos.findIndex(v => v.id === detailVideo.id) + 1 : 1

  return (
    <div className="vhs-archive-wrap">
      {/* Organic Deckle-Fiber SVG Filter for Open Tear Transition */}
      <svg className="vhs-svg-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id={`vhs-deckle-filter-${uid}`} x="-12%" y="-4%" width="124%" height="108%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.11" numOctaves="4" seed="19" result="fibers" />
            <feDisplacementMap in="SourceGraphic" in2="fibers" scale="15" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Curved 3D VHS Shelf Stage */}
      <div
        ref={shelfRef}
        className="vhs-shelf-stage"
        role="region"
        aria-label="Curved 3D VHS video archive — drag horizontally or use arrow keys to browse"
        tabIndex={0}
        onKeyDown={(e) => {
          if (engine.current.detailOpen) return
          if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1) }
          else if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1) }
          else if (e.key === 'Enter') { e.preventDefault(); openDetail(activeIndex) }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => { engine.current.pointerInside = false; engine.current.hoveredV = -1 }}
        onWheel={onWheel}
      >
        <div className="vhs-bg-mark vhs-bg-left" aria-hidden="true">VHS</div>
        <div className="vhs-bg-mark vhs-bg-right" aria-hidden="true">03</div>
        <div className="vhs-floor-shadow" aria-hidden="true" />

        <div ref={stageRef} className="vhs-stage">
          {Array.from({ length: TOTAL }, (_, v) => {
            const video = youtubeVideos[v % COUNT]
            const meta = VHS_META[video.id] ?? { color: '#2c2a26', dark: true, year: '2022', mood: 'ORIGINAL' }
            const cleanTitle = shortTitle(video.title)
            return (
              <div
                key={v}
                ref={(el) => { tapeRefs.current[v] = el }}
                className="vhs-tape"
                onPointerEnter={() => { engine.current.hoveredV = v }}
                onPointerLeave={() => { if (engine.current.hoveredV === v) engine.current.hoveredV = -1 }}
                onClick={() => onTapeClick(v)}
              >
                <div
                  ref={(el) => { spineRefs.current[v] = el }}
                  className={`vhs-face vhs-sp${meta.dark ? ' is-dark' : ' is-light'}`}
                  style={{ '--tape-bg': meta.color } as CSSProperties}
                >
                  <span className="vhs-sp-num">{String((v % COUNT) + 1).padStart(2, '0')}</span>
                  <span className="vhs-sp-title">{cleanTitle}</span>
                  <span className="vhs-sp-brand">NEBOR</span>
                  <span className="vhs-sp-badge">VHS</span>
                </div>

                <div
                  ref={(el) => { coverRefs.current[v] = el }}
                  className={`vhs-face vhs-cv${meta.dark ? ' is-dark' : ' is-light'}`}
                  style={{ '--tape-bg': meta.color } as CSSProperties}
                >
                  <div className="vhs-cv-head">
                    <span>A NEBOR ORIGINAL</span>
                    <span>{video.duration}</span>
                  </div>
                  <div className="vhs-cv-art">
                    <img
                      src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                      alt={`${video.title} VHS cover`}
                      loading="lazy"
                      draggable={false}
                    />
                  </div>
                  <div className="vhs-cv-foot">
                    <strong>{cleanTitle}</strong>
                    <div className="vhs-cv-meta">
                      <span>{meta.year}</span>
                      <span className="vhs-cv-tag">HI-FI VHS</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <button
          ref={playRingRef}
          type="button"
          className="vhs-play-ring"
          aria-label={`Play ${activeVideo.title}`}
          onClick={(e) => {
            e.stopPropagation()
            openDetail(activeIndex, true)
          }}
        >
          <Play size={15} fill="currentColor" />
        </button>
      </div>

      {/* Masked Sliding Caption + Editorial Arrows */}
      <div className="vhs-caption-bar">
        <button
          type="button"
          className="vhs-arrow"
          aria-label="Previous VHS tape"
          onClick={() => stepBy(-1)}
        >
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M6 1L1 6l5 5M1 6h23" />
          </svg>
        </button>

        <div className="vhs-caption-copy">
          <div ref={titleMaskRef} className="vhs-mask vhs-mask-title" aria-live="polite" />
          <div className="vhs-caption-rule" aria-hidden="true" />
          <div ref={subMaskRef} className="vhs-mask vhs-mask-sub" />
          <div className="vhs-caption-actions">
            <button type="button" className="vhs-open-btn" onClick={() => openDetail(activeIndex, true)}>
              <Play size={13} fill="currentColor" /> Play tape
            </button>
            <a
              className="vhs-direct-link"
              href={`https://www.youtube.com/watch?v=${activeVideo.id}`}
              target="_blank"
              rel="noreferrer"
            >
              YouTube ↗
            </a>
          </div>
        </div>

        <button
          type="button"
          className="vhs-arrow"
          aria-label="Next VHS tape"
          onClick={() => stepBy(1)}
        >
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M18 1l5 5-5 5M23 6H0" />
          </svg>
        </button>
      </div>

      {/* Broadsheet Tape Counter Ruler */}
      <div className="vhs-ruler" role="group" aria-label="Jump to video tape">
        <div className="vhs-ruler-track">
          <div className="vhs-ruler-line" aria-hidden="true" />
          <span ref={rulerDotRef} className="vhs-ruler-dot" aria-hidden="true" />
          {youtubeVideos.map((v, i) => (
            <button
              key={v.id}
              type="button"
              className={`vhs-ruler-stop${i === activeIndex ? ' is-current' : ''}`}
              style={{ left: `${(i / Math.max(1, COUNT - 1)) * 100}%` }}
              aria-label={`Jump to tape ${i + 1}: ${shortTitle(v.title)}`}
              aria-pressed={i === activeIndex}
              onClick={() => jumpToIndex(i)}
            >
              <span className="vhs-ruler-tick" aria-hidden="true" />
              <span className="vhs-ruler-label">{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
        <p className="meta vhs-ruler-hint">DRAG HORIZONTALLY OR CLICK ANY SPINE · CLICK CENTER COVER TO SCREEN</p>
      </div>

      {/* Full-Screen 2-Column Broadsheet Screening Sheet (Desktop: Video + Story | Lyrics; Mobile/Tablet: Video + Story only) */}
      {detailVideo && (
        <>
          <div className="vhs-detail-backdrop" aria-hidden="true" />
          <div
            ref={detailRef}
            className="vhs-detail-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`vhs-detail-title-${uid}`}
          >
            <header className="vhs-detail-top">
              <button type="button" className="vhs-detail-close" onClick={closeDetail}>
                <X size={15} /> CLOSE
              </button>
              <span className="meta">
                THE NEBOR JOURNAL — VHS ARCHIVE · TAPE {String(detailNum).padStart(2, '0')}
              </span>
            </header>

            <div className="vhs-detail-grid">
              {/* Column 1: Screening Video Player + Track Header + Behind the Song */}
              <div className="vhs-detail-col-media">
                <div className="vhs-detail-screen">
                  {detailPlaying ? (
                    <iframe
                      key={detailVideo.id}
                      title={`${detailVideo.title} on YouTube`}
                      src={`https://www.youtube-nocookie.com/embed/${detailVideo.id}?autoplay=1&rel=0&playsinline=1`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      className="vhs-ink-poster-btn"
                      aria-label={`Play ${detailVideo.title}`}
                      onClick={() => {
                        pauseMusic()
                        setDetailPlaying(true)
                      }}
                    >
                      <svg className="vhs-ink-svg" viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice">
                        <defs>
                          <filter id={`vhs-ink-filter-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
                            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="noise" />
                            <feDisplacementMap in="SourceGraphic" in2="noise" scale="110" xChannelSelector="R" yChannelSelector="G" />
                          </filter>
                          <mask id={`vhs-ink-mask-${uid}`}>
                            <g filter={`url(#vhs-ink-filter-${uid})`}>
                              {INK_CIRCLES.map((c, idx) => (
                                <circle
                                  key={idx}
                                  ref={el => { inkCircleRefs.current[idx] = el }}
                                  cx={c.cx}
                                  cy={c.cy}
                                  r="0"
                                  fill="white"
                                />
                              ))}
                            </g>
                          </mask>
                        </defs>
                        <image
                          href={`https://i.ytimg.com/vi/${detailVideo.id}/hqdefault.jpg`}
                          width="480"
                          height="360"
                          preserveAspectRatio="xMidYMid slice"
                          mask={`url(#vhs-ink-mask-${uid})`}
                        />
                      </svg>
                      <span className="video-play">
                        <Play size={22} fill="currentColor" /> <span>Play tape</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="vhs-detail-header">
                  <div className="vhs-detail-mask">
                    <div ref={el => { detailLineRefs.current[0] = el }} className="meta vhs-detail-kicker">
                      TAPE {String(detailNum).padStart(2, '0')} · {detailMeta?.year ?? '2022'} · {detailMeta?.mood ?? 'ORIGINAL'} · {detailVideo.duration}
                    </div>
                  </div>
                  <div className="vhs-detail-title-row">
                    <div className="vhs-detail-mask">
                      <div ref={el => { detailLineRefs.current[1] = el }}>
                        <h2 id={`vhs-detail-title-${uid}`} className="vhs-detail-title">
                          {shortTitle(detailVideo.title)}
                        </h2>
                      </div>
                    </div>
                    <div className="vhs-detail-actions">
                      {!detailPlaying ? (
                        <button
                          type="button"
                          className="ink-button"
                          onClick={() => {
                            pauseMusic()
                            setDetailPlaying(true)
                          }}
                        >
                          <Play size={14} fill="currentColor" /> Play tape
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="record-secondary-btn"
                          onClick={() => setDetailPlaying(false)}
                        >
                          <Square size={13} fill="currentColor" /> Stop tape
                        </button>
                      )}
                      <a
                        className="vhs-direct-link"
                        href={`https://www.youtube.com/watch?v=${detailVideo.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        YouTube <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                </div>

                <section className="vhs-detail-story-section">
                  <div className="vhs-detail-mask">
                    <div ref={el => { detailLineRefs.current[2] = el }}>
                      <h3 className="vhs-detail-subhead">Behind the song</h3>
                    </div>
                  </div>
                  <div className="vhs-detail-mask">
                    <div ref={el => { detailLineRefs.current[3] = el }} className="vhs-detail-story">
                      {detailStory ? (
                        detailStory.map((para, i) => <p key={i}>{para}</p>)
                      ) : (
                        <p>An original music video from the Nebor / Neighbor archive. Press play and let the tape roll.</p>
                      )}
                      <p className="vhs-detail-credit">Written, performed &amp; recorded by Nebor / Neighbor.</p>
                    </div>
                  </div>
                </section>
              </div>

              {/* Column 2: Full Editorial Lyrics Sheet (matching Songbook layout) */}
              <section className="vhs-detail-col-lyrics" aria-label={`${shortTitle(detailVideo.title)} lyrics`}>
                <div className="vhs-lyrics-head">
                  <div className="vhs-detail-mask">
                    <div ref={el => { detailLineRefs.current[4] = el }}>
                      <h3 className="vhs-detail-subhead">Lyrics</h3>
                    </div>
                  </div>
                  <span className="meta">{videoChannels.youtube.handle}</span>
                </div>
                <div className="vhs-detail-lyrics-text" tabIndex={0}>
                  {detailLyrics ?? 'Lyrics for this recording have not been transcribed here yet.'}
                </div>
              </section>
            </div>
          </div>

          {/* Organic Deckle-Fiber Broadsheet Tear Overlay (Open Transition) */}
          {ripActive && (
            <div className="vhs-rip-overlay" aria-hidden="true">
              <div ref={ripLeftRef} className="vhs-rip-half vhs-rip-left">
                <div
                  className="vhs-rip-sheet"
                  style={{ filter: `url(#vhs-deckle-filter-${uid})` }}
                >
                  <div className="vhs-rip-paper" />
                  <div className="vhs-rip-pulp" />
                </div>
              </div>
              <div ref={ripRightRef} className="vhs-rip-half vhs-rip-right">
                <div
                  className="vhs-rip-sheet"
                  style={{ filter: `url(#vhs-deckle-filter-${uid})` }}
                >
                  <div className="vhs-rip-paper" />
                  <div className="vhs-rip-pulp" />
                </div>
              </div>
              <div ref={ripGlintRef} className="vhs-rip-glint" />
            </div>
          )}
        </>
      )}

      {/* 3D Triangulated Faceted Crumpled Paper Physics Canvas (Close Transition) */}
      {crumpleTarget && (
        <PaperCrumpleCanvas
          targetX={crumpleTarget.x}
          targetY={crumpleTarget.y}
          onComplete={finishCrumple}
        />
      )}
    </div>
  )
}
