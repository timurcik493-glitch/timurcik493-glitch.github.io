import { useEffect, useRef } from 'react'

// Таблица непрерывного шума для прозрачных слоёв пара.
function noiseField() {
  const values = Float32Array.from({ length: 65536 }, () => Math.random())
  return (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y)
    const a = x - i,
      b = y - j
    const u = a * a * (3 - 2 * a),
      v = b * b * (3 - 2 * b)
    const k = (i + j * 256) & 65535
    const p = values[k] * (1 - u) + values[(k + 1) & 65535] * u
    const q = values[(k + 256) & 65535] * (1 - u) + values[(k + 257) & 65535] * u
    return p * (1 - v) + q * v
  }
}

export default function Atmosphere({ mode = 'cover', still }) {
  const ref = useRef(null)
  useEffect(() => {
    if (still) return
    const el = ref.current
    const buffer = document.createElement('canvas')
    let ctx, vapor
    try {
      ctx = el.getContext('2d')
      vapor = buffer.getContext('2d')
    } catch {
      return
    }
    if (!ctx || !vapor) return

    const style = getComputedStyle(el)
    const color = (key) => style.getPropertyValue(key).trim()
    const spark = color('--spark')
    const mist = color('--mist')
    const cover = mode === 'cover'
    const hot = mode === 'sear'
    const size = 128
    buffer.width = size
    buffer.height = size
    const pixels = vapor.createImageData(size, size)
    const noise = noiseField()
    const seeds = Array.from({ length: hot ? 85 : 22 }, () => ({
      x: Math.random(),
      phase: Math.random(),
      speed: 0.1 + Math.random() * 0.24,
      r: 0.45 + Math.random() ** 3 * 1.8,
    }))

    let width,
      height,
      frame,
      last = -Infinity,
      visible = true
    function resize() {
      const ratio = Math.min(1.5, window.devicePixelRatio || 1)
      width = el.clientWidth
      height = el.clientHeight
      el.width = Math.round(width * ratio)
      el.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    function smoke(t) {
      for (let j = 0; j < size; j++) {
        const y = j / size
        const rise = y * 4 + t * 0.36
        const strength = Math.sin(Math.PI * y) ** 2
        for (let i = 0; i < size; i++) {
          const x = i / size
          const warp = noise(x * 3 + t * 0.1, rise) - 0.5
          const drift = x + warp * 0.32 + Math.sin(rise) * 0.08
          const n = noise(9 * drift, rise * 1.4) * 0.72 + noise(20 * drift, rise * 3) * 0.28
          const center = 1 - Math.min(1, Math.abs(drift - 0.5) * (1.7 + 2.4 * y))
          pixels.data[(j * size + i) * 4 + 3] = 215 * Math.max(0, n - 0.31) * strength * center
        }
      }
      vapor.putImageData(pixels, 0, 0)
      vapor.globalCompositeOperation = 'source-in'
      vapor.fillStyle = mist
      vapor.fillRect(0, 0, size, size)
      vapor.globalCompositeOperation = 'source-over'
      const span = Math.min(width * 1.32, height * 1.18)
      ctx.globalAlpha = mode === 'dry' ? 0.28 : 0.88
      ctx.drawImage(
        buffer,
        width * (cover ? 0.66 : 0.52) - span / 2,
        -height * 0.07,
        span,
        height * (cover ? 0.87 : 0.75),
      )
    }
    function render(ms) {
      if (!visible || document.hidden) return
      frame = requestAnimationFrame(render)
      if (ms - last < 42) return
      last = ms
      const t = ms / 1000
      ctx.clearRect(0, 0, width, height)
      smoke(t)
      if (!hot && !cover) return
      ctx.fillStyle = spark
      ctx.strokeStyle = spark
      for (const seed of seeds) {
        const a = (seed.phase + seed.speed * t) % 1
        const x =
          width * ((cover ? 0.64 : 0.5) + (seed.x - 0.5) * (0.54 + a * 0.42)) +
          Math.sin(t * 1.7 + seed.x * 17) * 15 * a
        const y = height * ((cover ? 0.74 : 0.76) - a * 0.78)
        ctx.globalAlpha = Math.sin(a * Math.PI) * (hot ? 0.94 : 0.6)
        ctx.beginPath()
        ctx.arc(x, y, seed.r, 0, 2 * Math.PI)
        ctx.fill()
        if (hot && seed.r > 1) {
          ctx.globalAlpha *= 0.42
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + 2, y + seed.speed * 25)
          ctx.stroke()
        }
      }
    }
    function wake() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) frame = requestAnimationFrame(render)
    }
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        wake()
      })
    resize()
    observer?.observe(el)
    wake()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', wake)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', wake)
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, width, height)
    }
  }, [mode, still])
  return <canvas className="atmosphere" ref={ref} aria-hidden="true" />
}
