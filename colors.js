/* A small deterministic palette engine. The UI and Node tests share this file. */
(function (root, factory) {
  'use strict'
  if (typeof module === 'object' && module.exports) module.exports = factory()
  else root.Hues = Object.freeze(factory())
})(globalThis, function () {
  'use strict'

  const byte = n => Math.min(255, Math.max(0, Math.round(n)))
  function hex(rgb) {
    const channels = Array.from(rgb).slice(0, 3)
    if (channels.length !== 3 || !channels.every(Number.isFinite)) throw new TypeError('Invalid RGB value')
    return '#' + channels.map(n => byte(n).toString(16).padStart(2, '0')).join('').toUpperCase()
  }
  function rgb(input) {
    const value = input.trim().replace(/^#/, '')
    if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(value)) return null
    return (value.length === 3 ? value.replace(/./g, '$&$&') : value)
      .match(/../g).map(v => parseInt(v, 16))
  }
  function normalize(value) {
    const channels = rgb(value)
    return channels && hex(channels)
  }
  function linear(channel) {
    const c = channel / 255
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
  }
  function luminance(value) {
    const [r, g, b] = rgb(value).map(linear)
    return .2126 * r + .7152 * g + .0722 * b
  }
  function contrast(a, b) {
    const x = luminance(a), y = luminance(b)
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05)
  }
  const ink = color => luminance(color) > .1791288 ? '#000000' : '#FFFFFF'

  // Oklab makes distance-based selection less sensitive to differences in
  // saturation and hue than raw 8-bit RGB distances.
  function lab(rgb) {
    const [r, g, b] = rgb.map(linear)
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b)
    const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b)
    const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
    return [
      .2104542553 * l + .793617785 * m - .0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + .4505937099 * s,
      .0259040371 * l + .7827717662 * m - .808675766 * s
    ]
  }
  function distance(u, v) {
    return (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2
  }
  // Group near-identical samples before selecting centers. Track one actual
  // source pixel per bin and ignore invisible pixels instead of reading their RGB.
  function histogram(rgba) {
    const bins = new Map()
    for (let i = 0; i < rgba.length; i += 4) {
      const opacity = rgba[i + 3] / 255
      if (opacity < .03) continue
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2]
      const key = (r >> 3) * 1024 + (g >> 3) * 32 + (b >> 3)
      const bin = bins.get(key)
      if (bin) bin.weight += opacity
      else bins.set(key, { color: hex([r, g, b]), lab: lab([r, g, b]), weight: opacity })
    }
    return Array.from(bins.values()).sort((x, y) => y.weight - x.weight)
  }

  function nearest(point, centers) {
    let best = Infinity, index = -1
    for (let j = 0; j < centers.length; j++) {
      const d = distance(point, centers[j])
      if (d < best) { best = d; index = j }
    }
    return { index, d: best }
  }

  function extract(bins, count, { locked = [], mode = 'balanced' } = {}) {
    if (!Number.isInteger(count) || count < 1 || count > 12) throw new RangeError('Invalid count')
    if (!bins.length) throw new RangeError('No visible colors')
    const fixed = Array.from({ length: count }, (_, i) => locked[i] ? normalize(locked[i]) : null)
    const kept = fixed.filter(Boolean)
    const centers = kept.map(value => lab(rgb(value)))
    const aim = Math.min(count, kept.length + bins.length)
    const accent = mode === 'vivid'
    const influence = accent ? .26 : mode === 'dominant' ? .85 : .48

    // Pick initial centers with weighted farthest-first traversal.
    while (centers.length < aim) {
      let best = -1, center
      for (const point of bins) {
        const d = centers.length ? nearest(point.lab, centers).d : 1
        const chroma = Math.hypot(point.lab[1], point.lab[2])
        const score = d * point.weight ** influence * (accent ? 1 + 15 * chroma : 1)
        if (score > best) { best = score; center = point.lab }
      }
      if (best < 1e-12) break
      centers.push(center)
    }
    // Lloyd refinement keeps locked colors stationary. Snap every moving
    // center back to an actual sample, so rare hues cannot be invented.
    for (let iteration = 0; iteration < 8; iteration++) {
      const sums = centers.map(() => [0, 0, 0, 0])
      for (const point of bins) {
        const target = sums[nearest(point.lab, centers).index]
        const amount = point.weight ** (accent ? .52 : 1)
        for (let k = 0; k < 3; k++) target[k] += amount * point.lab[k]
        target[3] += amount
      }
      let shift = 0
      for (let j = kept.length; j < centers.length; j++) {
        const s = sums[j]
        if (s[3] <= 0) continue
        const center = s.slice(0, 3).map(v => v / s[3])
        shift += distance(centers[j], center)
        centers[j] = center
      }
      if (shift < 1e-8) break
    }
    const picks = centers.map(() => null)
    for (const point of bins) {
      const { index, d } = nearest(point.lab, centers)
      if (index >= kept.length && (!picks[index] || picks[index].d > d)) {
        picks[index] = { d, point }
      }
    }
    const found = picks.filter(Boolean).map(pick => pick.point).sort((a, b) => a.lab[0] - b.lab[0])
    const colors = fixed.slice()
    let pos = 0
    for (let i = 0; i < colors.length; i++) {
      if (!colors[i]) colors[i] = found[pos++ % found.length]?.color || bins[0].color
    }
    return colors
  }
  function css(colors) {
    const declarations = colors.map((color, index) => {
      const value = normalize(color)
      if (!value) throw new TypeError('Invalid color')
      return '  --color-' + (index + 1) + ': ' + value + ';'
    })
    return ':root {\n' + declarations.join('\n') + '\n}\n'
  }
  // A public link contains exactly five swatches. Never derive it from a
  // local file path, a referring URL or other editor state.
  const studio = 'https://technology1521.github.io/hueprint/'
  function shareLink(colors) {
    if (!Array.isArray(colors) || colors.length !== 5) throw new RangeError('Choose five colors')
    const hexes = Array.from(colors, color => {
      const value = typeof color === 'string' && normalize(color)
      if (!value) throw new TypeError('Invalid color')
      return value.slice(1)
    })
    return studio + '#' + hexes.join('-')
  }
  function readPalette(fragment) {
    if (typeof fragment !== 'string' || fragment.length !== 35 ||
        !/^#[a-f0-9]{6}(?:-[a-f0-9]{6}){4}$/i.test(fragment)) return null
    return fragment.slice(1).toUpperCase().split('-').map(value => '#' + value)
  }
  function placement(sourceW, sourceH, targetW, targetH, fit, centerX = .5, centerY = .5) {
    const scale = (fit === 'contain' ? Math.min : Math.max)(targetW / sourceW, targetH / sourceH)
    const width = sourceW * scale, height = sourceH * scale
    const x = (targetW - width) * (fit === 'contain' ? .5 : centerX)
    const y = (targetH - height) * (fit === 'contain' ? .5 : centerY)
    return { x, y, width, height }
  }
  return { hex, rgb, normalize, luminance, contrast, ink, histogram, extract, css, shareLink, readPalette, placement }
})
