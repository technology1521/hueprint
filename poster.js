/* One layout definition drives the interactive proof and full-size PNG. */
globalThis.HuePoster = (() => {
  'use strict'
  const sizes = {
    print: [1000, 1220],
    square: [1000, 1000],
    story: [900, 1600]
  }
  const font = 'Georgia, "Songti SC", SimSun, serif'
  const mono = 'Consolas, "Courier New", monospace'
  const sans = '"Trebuchet MS", "Microsoft YaHei", sans-serif'
  function layout(type) {
    const [width, height] = sizes[type]
    const pad = type === 'story' ? 58 : 52
    const top = type === 'story' ? 240 : type === 'print' ? 175 : 151
    const tail = type === 'story' ? 375 : type === 'print' ? 345 : 262
    const box = { x: pad, y: top, w: width - pad * 2, h: height - top - tail }
    const colors = { x: pad, y: height - tail + 29, w: box.w, h: tail - (type === 'square' ? 155 : 185) }
    return { width, height, pad, box, colors }
  }
  function render(canvas, source, options, targetWidth) {
    const { colors, title, subtitle, type, dark, fit, panX, panY, codes } = options
    const { width, height, pad, box, colors: bar } = layout(type)
    const story = type === 'story', square = type === 'square'
    const factor = targetWidth / width
    if (canvas.width !== targetWidth || canvas.height !== Math.round(height * factor)) {
      canvas.width = targetWidth
      canvas.height = Math.round(height * factor)
    }
    const ctx = canvas.getContext('2d')
    ctx.setTransform(factor, 0, 0, factor, 0, 0)
    const paper = dark ? '#1d2223' : '#fffcf4'
    const ink = dark ? '#fffdf5' : '#172621'
    const secondary = dark ? '#c8cbc5' : '#4a5349'
    const r = width - pad
    const draw = (str, x, y, size, family, color, align = 'left', style = '', tracking = 0, max = Infinity) => {
      ctx.textAlign = align
      ctx.fillStyle = color
      ctx.textBaseline = 'alphabetic'
      ctx.letterSpacing = tracking + 'px'
      ctx.font = (style ? style + ' ' : '') + size + 'px ' + family
      let output = String(str)
      if (ctx.measureText(output).width > max) {
        const available = Math.max(size * .62, size * max / ctx.measureText(output).width)
        ctx.font = (style ? style + ' ' : '') + available + 'px ' + family
        const parts = Array.from(output)
        while (parts.length && ctx.measureText(output).width > max) {
          parts.pop()
          output = parts.join('').trimEnd() + '…'
        }
      }
      ctx.fillText(output, x, y)
      ctx.letterSpacing = '0px'
    }
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    // Quiet masthead and a rosette made from the actual palette.
    const baseline = box.y - (square ? 28 : 33)
    const center = { x: r - 38, y: baseline - 36 }
    ctx.save()
    ctx.translate(center.x, center.y)
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6)
      ctx.fillStyle = colors[Math.floor(i * colors.length / 12)]
      ctx.fillRect(-4.1, -37, 8.2, 27)
    }
    ctx.restore()
    draw(title || 'Untitled', pad - 4, baseline, story ? 91 : square ? 82 : 94, font, ink, 'left', '', -3.2, box.w - 125)
    const image = Hues.placement(source.width, source.height, box.w, box.h, fit, panX, panY)
    ctx.save()
    ctx.beginPath()
    ctx.rect(box.x, box.y, box.w, box.h)
    ctx.clip()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, box.x + image.x, box.y + image.y, image.width, image.height)
    ctx.restore()
    const chunk = bar.w / colors.length
    for (let i = 0; i < colors.length; i++) {
      const x = bar.x + chunk * i
      ctx.fillStyle = colors[i]
      ctx.fillRect(x, bar.y, chunk + (i + 1 === colors.length ? 0 : .6), bar.h)
      if (codes) draw(colors[i], x + chunk / 2, bar.y + bar.h + 34, 21, mono, ink, 'center', '', .2, chunk - 8)
    }
    const footer = height - (square ? 42 : 52)
    const lineY = footer - (square ? 28 : 41)
    ctx.fillStyle = secondary
    ctx.fillRect(pad, lineY, box.w, 1.1)
    draw(subtitle, pad, footer + (square ? 4 : 9), story ? 23 : 24, sans, secondary, 'left', '', 1.1, box.w - 220)
    const count = String(colors.length).padStart(2, '0')
    draw(count + '   /   sRGB', r, footer + (square ? 3 : 8), 20, mono, secondary, 'right', '', 1)
    return { width, height, image: { x: box.x + image.x, y: box.y + image.y, w: image.width, h: image.height }, box, bar }
  }
  function hit(geometry, x, y) {
    const { box, image, bar } = geometry
    const inside = r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h
    if (inside(bar)) return { swatch: (x - bar.x) / bar.w }
    if (!inside(box) || !inside(image)) return null
    return { x: (x - image.x) / image.w, y: (y - image.y) / image.h }
  }
  return { render, hit, layout }
})()
