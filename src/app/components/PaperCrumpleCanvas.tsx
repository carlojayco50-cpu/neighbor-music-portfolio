import { useEffect, useRef } from 'react'

interface PaperCrumpleProps {
  targetX: number
  targetY: number
  onComplete: () => void
}

interface Vertex {
  fx: number
  fy: number
  bx: number
  by: number
  bz: number
  wx: number
  wy: number
  wz: number
  u: number
  v: number
}

interface Tri {
  i0: number
  i1: number
  i2: number
  shadeJitter: number
}

// Preload the real photographic crumpled paper texture once globally so frame-1 is instant
let cachedPaperImg: HTMLImageElement | null = null
function getPaperTexture(): HTMLImageElement {
  if (!cachedPaperImg) {
    const img = new Image()
    img.src = '/images/crumpled-yellow-paper.jpg'
    cachedPaperImg = img
  }
  return cachedPaperImg
}
// Eagerly warm cache on module import
if (typeof window !== 'undefined') getPaperTexture()

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeInQuart(t: number) {
  return t * t * t * t
}

function clamp(v: number, lo: number, hi: number) {
  return v < lo ? lo : v > hi ? hi : v
}

/**
 * Builds an offscreen photographic broadsheet texture matching the actual Screening Sheet
 * (real crumpled-yellow-paper.jpg grain + notebook ruling lines + header rule + cinema box + ink lines)
 * so every 3D folded triangle carries real photographic paper fiber instead of flat low-poly colors.
 */
function buildBroadsheetTexture(vw: number, vh: number, isDark: boolean): HTMLCanvasElement {
  const tw = 640
  const th = Math.max(360, Math.round((vh / Math.max(1, vw)) * tw))
  const off = document.createElement('canvas')
  off.width = tw
  off.height = th
  const g = off.getContext('2d')
  if (!g) return off

  // 1. Base parchment
  g.fillStyle = isDark ? '#191815' : '#f3e29b'
  g.fillRect(0, 0, tw, th)

  // 2. Repeating notebook ruling lines
  g.strokeStyle = isDark ? 'rgba(230,215,163,0.06)' : 'rgba(28,27,24,0.10)'
  g.lineWidth = 1
  const lineStep = Math.max(12, Math.round(th / 26))
  for (let y = lineStep; y < th; y += lineStep) {
    g.beginPath()
    g.moveTo(0, y + 0.5)
    g.lineTo(tw, y + 0.5)
    g.stroke()
  }

  // 3. Real photographic crumpled paper grain (tiled cleanly)
  const img = getPaperTexture()
  if (img.complete && img.naturalWidth > 0) {
    g.save()
    g.globalCompositeOperation = isDark ? 'screen' : 'multiply'
    g.globalAlpha = isDark ? 0.14 : 0.36
    const scale = Math.max(tw / img.naturalWidth, th / img.naturalHeight)
    const dw = img.naturalWidth * scale
    const dh = img.naturalHeight * scale
    g.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh)
    g.restore()
  }

  // 4. Subtle printed broadsheet landmarks (double masthead rule, video frame, editorial copy lines)
  const ink = isDark ? 'rgba(230,215,163,' : 'rgba(28,27,24,'
  const padX = Math.round(tw * 0.055)
  const topY = Math.round(th * 0.105)
  g.fillStyle = `${ink}0.65)`
  g.fillRect(padX, topY, tw - padX * 2, 1.5)
  g.fillRect(padX, topY + 3.5, tw - padX * 2, 1)

  const isDesktop = vw >= 1001
  const mediaW = isDesktop ? Math.round((tw - padX * 2) * 0.54) : tw - padX * 2
  const mediaH = Math.round(mediaW * (9 / 16))
  const mediaY = topY + 18

  // Dark cinema frame
  g.fillStyle = isDark ? 'rgba(12,11,9,0.92)' : 'rgba(28,27,24,0.88)'
  g.fillRect(padX, mediaY, mediaW, mediaH)
  g.strokeStyle = `${ink}0.5)`
  g.lineWidth = 1
  g.strokeRect(padX + 0.5, mediaY + 0.5, mediaW - 1, mediaH - 1)

  // Subtle printed paragraph lines below video
  g.fillStyle = `${ink}0.24)`
  const titleY = mediaY + mediaH + 20
  g.fillRect(padX, titleY, mediaW * 0.42, 8)
  g.fillStyle = `${ink}0.15)`
  for (let i = 0; i < 6; i++) {
    const ly = titleY + 22 + i * 11
    if (ly > th - 14) break
    g.fillRect(padX, ly, mediaW * (i === 5 ? 0.62 : 0.92), 3.5)
  }

  // Right column lyrics lines on desktop
  if (isDesktop) {
    const rx = padX + mediaW + 24
    const rw = tw - padX - rx
    g.fillStyle = `${ink}0.22)`
    g.fillRect(rx - 12, mediaY, 1, th - mediaY - 16)
    g.fillRect(rx, mediaY + 4, rw * 0.32, 6)
    g.fillStyle = `${ink}0.14)`
    for (let i = 0; i < 16; i++) {
      const ly = mediaY + 24 + i * 12
      if (ly > th - 16) break
      const wFrac = 0.48 + ((i * 37) % 40) / 100
      g.fillRect(rx, ly, rw * wFrac, 3)
    }
  }

  // 5. Fine organic paper fiber noise pass so even close-up folds have authentic tactile grain
  const rand = mulberry32(42071)
  g.fillStyle = isDark ? 'rgba(230,215,163,0.04)' : 'rgba(74,60,30,0.045)'
  for (let i = 0; i < 1400; i++) {
    const x = rand() * tw
    const y = rand() * th
    g.fillRect(x, y, 1.5, 1.5)
  }

  return off
}

/**
 * Draws an affine-mapped photographic triangle with 0.6px centroid bleed (zero seam cracks!)
 * followed by smooth per-vertex Gouraud-style directional light & crease shadow shading (zero wireframe lines!).
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  tex: HTMLCanvasElement,
  x0: number, y0: number, u0: number, v0: number,
  x1: number, y1: number, u1: number, v1: number,
  x2: number, y2: number, u2: number, v2: number,
  shade0: number, shade1: number, shade2: number,
  creaseIntensity: number,
  isDark: boolean
) {
  // Expand vertices by 0.65px from centroid to completely eliminate sub-pixel seams between triangles
  const cx = (x0 + x1 + x2) / 3
  const cy = (y0 + y1 + y2) / 3
  const bleed = (x: number, y: number): [number, number] => {
    const dx = x - cx
    const dy = y - cy
    const len = Math.hypot(dx, dy) || 1
    return [x + (dx / len) * 0.65, y + (dy / len) * 0.65]
  }
  const [bx0, by0] = bleed(x0, y0)
  const [bx1, by1] = bleed(x1, y1)
  const [bx2, by2] = bleed(x2, y2)

  // Solve 2x3 affine matrix mapping texture pixels -> screen triangle
  const du1 = u1 - u0
  const dv1 = v1 - v0
  const du2 = u2 - u0
  const dv2 = v2 - v0
  const det = du1 * dv2 - du2 * dv1
  if (Math.abs(det) < 1e-4) return

  const invDet = 1 / det
  const dx1 = x1 - x0
  const dy1 = y1 - y0
  const dx2 = x2 - x0
  const dy2 = y2 - y0

  const a = (dx1 * dv2 - dx2 * dv1) * invDet
  const b = (dy1 * dv2 - dy2 * dv1) * invDet
  const c = (dx2 * du1 - dx1 * du2) * invDet
  const d = (dy2 * du1 - dy1 * du2) * invDet
  const e = x0 - a * u0 - c * v0
  const f = y0 - b * u0 - d * v0

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(bx0, by0)
  ctx.lineTo(bx1, by1)
  ctx.lineTo(bx2, by2)
  ctx.closePath()
  ctx.clip()

  // 1. Paint real photographic paper texture mapped onto the 3D fold
  ctx.save()
  ctx.transform(a, b, c, d, e, f)
  ctx.drawImage(tex, 0, 0)
  ctx.restore()

  // 2. Smooth per-vertex Gouraud-style gradient shadow/highlight (creates soft realistic curved folds!)
  if (creaseIntensity > 0.02) {
    // Order vertices from brightest -> darkest to orient the linear shading gradient across the fold
    const pts = [
      { x: x0, y: y0, s: shade0 },
      { x: x1, y: y1, s: shade1 },
      { x: x2, y: y2, s: shade2 },
    ]
    pts.sort((p, q) => q.s - p.s)
    const bright = pts[0]
    const dark = pts[2]

    const grad = ctx.createLinearGradient(bright.x, bright.y, dark.x, dark.y)

    const toOverlay = (s: number) => {
      // s > 1 => soft warm catchlight on ridge; s < 1 => warm sepia/charcoal crease shadow
      const delta = (s - 1) * creaseIntensity
      if (delta >= 0) {
        const op = clamp(delta * (isDark ? 0.34 : 0.52), 0, 0.42)
        return isDark
          ? `rgba(235,220,170,${op.toFixed(3)})`
          : `rgba(255,250,224,${op.toFixed(3)})`
      } else {
        const op = clamp(-delta * (isDark ? 0.85 : 0.72), 0, 0.74)
        return isDark
          ? `rgba(5,4,3,${op.toFixed(3)})`
          : `rgba(54,40,14,${op.toFixed(3)})`
      }
    }

    grad.addColorStop(0, toOverlay(bright.s))
    grad.addColorStop(0.5, toOverlay(pts[1].s))
    grad.addColorStop(1, toOverlay(dark.s))

    ctx.fillStyle = grad
    ctx.fillRect(
      Math.min(bx0, bx1, bx2) - 1,
      Math.min(by0, by1, by2) - 1,
      Math.max(bx0, bx1, bx2) - Math.min(bx0, bx1, bx2) + 2,
      Math.max(by0, by1, by2) - Math.min(by0, by1, by2) + 2
    )
  }

  ctx.restore()
}

/**
 * Photorealistic 60fps 3D Affine-Textured Paper Crumple Engine.
 * Maps the actual crumpled-yellow-paper.jpg photographic texture & broadsheet layout onto
 * an organic 3D triangulated mesh with smooth per-vertex Gouraud crease gradients,
 * deep inner-fold ambient occlusion, and zero low-poly wireframe lines.
 */
export function PaperCrumpleCanvas({ targetX, targetY, onComplete }: PaperCrumpleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onCompleteRef = useRef(onComplete)
  useEffect(() => { onCompleteRef.current = onComplete }, [onComplete])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onCompleteRef.current()
      return
    }

    const vw = window.innerWidth
    const vh = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(vw * dpr)
    canvas.height = Math.round(vh * dpr)
    canvas.style.width = `${vw}px`
    canvas.style.height = `${vh}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const isDark = document.documentElement.dataset.theme === 'dark'
    const texCanvas = buildBroadsheetTexture(vw, vh, isDark)
    const tw = texCanvas.width
    const th = texCanvas.height

    // Higher-resolution organic mesh for genuinely realistic curved paper folds
    const COLS = vw < 640 ? 9 : 12
    const ROWS = vw < 640 ? 10 : 9
    const rand = mulberry32(Math.floor(performance.now()) ^ 0x9e3779b9)

    const wadBaseR = Math.min(vw, vh) * (vw < 640 ? 0.27 : 0.215)
    const vertices: Vertex[] = []

    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        const isEdgeX = c === 0 || c === COLS
        const isEdgeY = r === 0 || r === ROWS
        const u = clamp(c / COLS + (isEdgeX ? 0 : (rand() - 0.5) * (0.62 / COLS)), 0, 1)
        const v = clamp(r / ROWS + (isEdgeY ? 0 : (rand() - 0.5) * (0.62 / ROWS)), 0, 1)

        const fx = (u - 0.5) * vw
        const fy = (v - 0.5) * vh

        // Stage 1: organic diagonal pinch-folds (like hands squeezing the broadsheet inward)
        const distNorm = Math.hypot(u - 0.5, v - 0.5) * 2
        const waveFold = Math.sin(u * 13.5 + v * 9.2) * 0.6 + Math.cos(u * 7.8 - v * 14.1) * 0.4
        const bucklePull = 0.80 - distNorm * 0.14 + (rand() - 0.5) * 0.06
        const bx = fx * bucklePull + (rand() - 0.5) * 34
        const by = fy * bucklePull + (rand() - 0.5) * 34
        const bz = waveFold * (55 + rand() * 85) * (0.45 + distNorm * 0.55)

        // Stage 2: realistic crumpled paper wad with deep tucked valleys and sharp outer ridges
        const theta = Math.atan2(v - 0.5, u - 0.5) + (rand() - 0.5) * 0.92
        const phi = clamp(distNorm * 1.48 + (rand() - 0.5) * 0.48, 0.10, Math.PI - 0.10)
        const ridgeBump = 0.54 + rand() * 0.58 + waveFold * 0.12
        const facetRadius = wadBaseR * clamp(ridgeBump, 0.42, 1.18)
        const wx = Math.sin(phi) * Math.cos(theta) * facetRadius
        const wy = Math.sin(phi) * Math.sin(theta) * facetRadius
        const wz = Math.cos(phi) * facetRadius + waveFold * 26

        vertices.push({ fx, fy, bx, by, bz, wx, wy, wz, u: u * tw, v: v * th })
      }
    }

    const tris: Tri[] = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i00 = r * (COLS + 1) + c
        const i10 = i00 + 1
        const i01 = i00 + (COLS + 1)
        const i11 = i01 + 1
        if ((c + r) % 2 === 0) {
          tris.push({ i0: i00, i1: i10, i2: i11, shadeJitter: (rand() - 0.5) * 0.06 })
          tris.push({ i0: i00, i1: i11, i2: i01, shadeJitter: (rand() - 0.5) * 0.06 })
        } else {
          tris.push({ i0: i00, i1: i10, i2: i01, shadeJitter: (rand() - 0.5) * 0.06 })
          tris.push({ i0: i10, i1: i11, i2: i01, shadeJitter: (rand() - 0.5) * 0.06 })
        }
      }
    }

    const nVerts = vertices.length
    const projX = new Float32Array(nVerts)
    const projY = new Float32Array(nVerts)
    const viewX = new Float32Array(nVerts)
    const viewY = new Float32Array(nVerts)
    const viewZ = new Float32Array(nVerts)
    // Smooth per-vertex lighting accumulator (averaged from adjacent faces for real curved-paper shading!)
    const vNormX = new Float32Array(nVerts)
    const vNormY = new Float32Array(nVerts)
    const vNormZ = new Float32Array(nVerts)
    const vShade = new Float32Array(nVerts)
    const sorted = tris.map((_, idx) => ({ idx, z: 0 }))

    const L1 = { x: -0.48, y: -0.56, z: 0.67 }
    const L2 = { x: 0.60, y: 0.28, z: 0.75 }

    const cx0 = vw / 2
    const cy0 = vh / 2
    const dxTarget = targetX - cx0
    const dyTarget = targetY - cy0
    const FOCAL = 960
    const DURATION = 860
    const start = performance.now()
    let raf = 0

    const renderFrame = (now: number) => {
      const p = clamp((now - start) / DURATION, 0, 1)
      ctx.clearRect(0, 0, vw, vh)

      const s1 = easeOutCubic(clamp(p / 0.25, 0, 1))
      const s2 = easeInOutCubic(clamp((p - 0.16) / 0.50, 0, 1))
      const s3 = easeInQuart(clamp((p - 0.62) / 0.38, 0, 1))

      const globalX = cx0 + dxTarget * s3
      const globalY = cy0 + dyTarget * s3 - Math.sin(s3 * Math.PI) * 56
      const globalScale = 1 - s3 * 0.94
      const globalAlpha = p > 0.84 ? clamp(1 - (p - 0.84) / 0.16, 0, 1) : 1

      const rotX = s2 * 0.54 + s3 * 0.92
      const rotY = -s2 * 0.68 - s3 * 1.28
      const rotZ = s1 * -0.035 + s2 * 0.32 + s3 * 1.12

      const cosX = Math.cos(rotX), sinX = Math.sin(rotX)
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY)
      const cosZ = Math.cos(rotZ), sinZ = Math.sin(rotZ)

      // 1. Transform all vertices in 3D space
      for (let i = 0; i < nVerts; i++) {
        const vt = vertices[i]
        const ix = vt.fx + (vt.bx - vt.fx) * s1
        const iy = vt.fy + (vt.by - vt.fy) * s1
        const iz = vt.bz * s1

        const x = (ix + (vt.wx - ix) * s2) * globalScale
        const y = (iy + (vt.wy - iy) * s2) * globalScale
        const z = (iz + (vt.wz - iz) * s2) * globalScale

        const y1 = y * cosX - z * sinX
        const z1 = y * sinX + z * cosX
        const x2 = x * cosY + z1 * sinY
        const z2 = -x * sinY + z1 * cosY
        const x3 = x2 * cosZ - y1 * sinZ
        const y3 = x2 * sinZ + y1 * cosZ

        viewX[i] = x3
        viewY[i] = y3
        viewZ[i] = z2

        const persp = FOCAL / Math.max(220, FOCAL - z2)
        projX[i] = globalX + x3 * persp
        projY[i] = globalY + y3 * persp

        vNormX[i] = 0
        vNormY[i] = 0
        vNormZ[i] = 0
      }

      // 2. Accumulate smooth vertex normals + sort triangles back-to-front
      for (let i = 0; i < tris.length; i++) {
        const t = tris[i]
        const a = t.i0, b = t.i1, c = t.i2
        const ux = viewX[b] - viewX[a], uy = viewY[b] - viewY[a], uz = viewZ[b] - viewZ[a]
        const wx = viewX[c] - viewX[a], wy = viewY[c] - viewY[a], wz = viewZ[c] - viewZ[a]
        let nx = uy * wz - uz * wy
        let ny = uz * wx - ux * wz
        let nz = ux * wy - uy * wx
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz }

        vNormX[a] += nx; vNormY[a] += ny; vNormZ[a] += nz
        vNormX[b] += nx; vNormY[b] += ny; vNormZ[b] += nz
        vNormX[c] += nx; vNormY[c] += ny; vNormZ[c] += nz

        sorted[i].idx = i
        sorted[i].z = (viewZ[a] + viewZ[b] + viewZ[c]) / 3
      }
      sorted.sort((a, b) => a.z - b.z)

      // 3. Compute per-vertex realistic paper illumination (key light + rim + inner-fold ambient occlusion!)
      const invWadR = 1 / Math.max(1, wadBaseR * globalScale)
      for (let i = 0; i < nVerts; i++) {
        const len = Math.hypot(vNormX[i], vNormY[i], vNormZ[i]) || 1
        const nx = vNormX[i] / len
        const ny = vNormY[i] / len
        const nz = vNormZ[i] / len
        const d1 = Math.max(0, nx * L1.x + ny * L1.y + nz * L1.z)
        const d2 = Math.max(0, nx * L2.x + ny * L2.y + nz * L2.z)
        // Ambient occlusion: vertices tucked deep inside the crumpled ball darken naturally
        const rNorm = Math.hypot(viewX[i], viewY[i], viewZ[i]) * invWadR
        const ao = 1 - s2 * clamp((0.92 - rNorm) * 0.58, 0, 0.45)
        vShade[i] = (0.48 + d1 * 0.68 + d2 * 0.22) * ao
      }

      // 4. Soft grounded studio shadow beneath the crumpled paper ball
      if (s2 > 0.06 && globalAlpha > 0.02) {
        const shR = wadBaseR * (1.28 - s2 * 0.14) * globalScale
        const grad = ctx.createRadialGradient(
          globalX + 12 * globalScale,
          globalY + shR * 0.68,
          shR * 0.12,
          globalX + 12 * globalScale,
          globalY + shR * 0.68,
          shR * 1.45
        )
        const shOp = Math.min(1, s2 * 1.25) * (isDark ? 0.62 : 0.30) * globalAlpha
        grad.addColorStop(0, `rgba(22,18,12,${shOp.toFixed(3)})`)
        grad.addColorStop(0.55, `rgba(22,18,12,${(shOp * 0.42).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(22,18,12,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(globalX + 12 * globalScale, globalY + shR * 0.68, shR * 1.38, shR * 0.48, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // 5. Paint every textured 3D paper triangle with smooth Gouraud crease shading (zero CAD wireframes!)
      ctx.globalAlpha = globalAlpha
      const creaseIntensity = clamp(s1 * 0.62 + s2 * 0.68, 0, 1)

      for (let k = 0; k < sorted.length; k++) {
        const t = tris[sorted[k].idx]
        const a = t.i0, b = t.i1, c = t.i2
        const va = vertices[a], vb = vertices[b], vc = vertices[c]

        // Blend 55% crisp face normal + 45% smooth vertex normal so sharp paper creases AND curved paper bends both read!
        const ux = viewX[b] - viewX[a], uy = viewY[b] - viewY[a], uz = viewZ[b] - viewZ[a]
        const wx = viewX[c] - viewX[a], wy = viewY[c] - viewY[a], wz = viewZ[c] - viewZ[a]
        let fnx = uy * wz - uz * wy
        let fny = uz * wx - ux * wz
        let fnz = ux * wy - uy * wx
        const fnLen = Math.hypot(fnx, fny, fnz) || 1
        fnx /= fnLen; fny /= fnLen; fnz /= fnLen
        const underside = fnz < 0
        if (underside) { fnx = -fnx; fny = -fny; fnz = -fnz }

        const fd1 = Math.max(0, fnx * L1.x + fny * L1.y + fnz * L1.z)
        const fd2 = Math.max(0, fnx * L2.x + fny * L2.y + fnz * L2.z)
        const faceShade = (underside ? 0.38 : 0.52) + fd1 * 0.66 + fd2 * 0.18 + t.shadeJitter

        const sh0 = faceShade * 0.55 + vShade[a] * 0.45
        const sh1 = faceShade * 0.55 + vShade[b] * 0.45
        const sh2 = faceShade * 0.55 + vShade[c] * 0.45

        drawTexturedTriangle(
          ctx,
          texCanvas,
          projX[a], projY[a], va.u, va.v,
          projX[b], projY[b], vb.u, vb.v,
          projX[c], projY[c], vc.u, vc.v,
          sh0, sh1, sh2,
          creaseIntensity,
          isDark
        )
      }

      ctx.globalAlpha = 1

      if (p < 1) {
        raf = requestAnimationFrame(renderFrame)
      } else {
        onCompleteRef.current()
      }
    }

    raf = requestAnimationFrame(renderFrame)
    return () => cancelAnimationFrame(raf)
  }, [targetX, targetY])

  return <canvas ref={canvasRef} className="vhs-crumple-canvas" aria-hidden="true" />
}
