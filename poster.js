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
  // The card uses one full-width strip per color. It is drawn from swatches
  // alone so a recipient can print it without opening the original image.
  function drawCard(ctx, draw, bar, colors, codes) {
    const step = bar.h / colors.length
    const size = Math.min(65, step * .48)
    colors.forEach((color, i) => {
      const y = bar.y + i * step
      const mid = y + step / 2
      const text = Hues.ink(color)
      ctx.fillStyle = color
      ctx.fillRect(bar.x, y, bar.w, step + (i + 1 === colors.length ? 0 : 1))
      draw(String(i + 1).padStart(2, '0'), bar.x + 32, mid + 9, 25, mono, text)
      if (!codes) return
      draw(color, bar.x + 114, mid + size * .33, size, mono, text, 'left', 'bold', -1.8)
      const value = Hues.rgb(color).map(n => String(n).padStart(3, ' ')).join('  ')
      const right = bar.x + bar.w - 34
      draw('RGB', right, mid - 10, 19, mono, text, 'right', '', 2)
      draw(value, right, mid + 26, 26, mono, text, 'right')
    })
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
    const footer = height - (square ? 42 : 52)
    const lineY = footer - (square ? 28 : 41)
    let image = null
    if (options.card) {
      bar.y = box.y
      bar.h = lineY - bar.y - (square ? 23 : 32)
      drawCard(ctx, draw, bar, colors, codes)
    } else {
      const fitBox = Hues.placement(source.width, source.height, box.w, box.h, fit, panX, panY)
      image = { x: box.x + fitBox.x, y: box.y + fitBox.y, w: fitBox.width, h: fitBox.height }
      ctx.save()
      ctx.beginPath()
      ctx.rect(box.x, box.y, box.w, box.h)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(source, image.x, image.y, image.w, image.h)
      ctx.restore()
      const chunk = bar.w / colors.length
      for (let i = 0; i < colors.length; i++) {
        const x = bar.x + chunk * i
        ctx.fillStyle = colors[i]
        ctx.fillRect(x, bar.y, chunk + (i + 1 === colors.length ? 0 : .6), bar.h)
        if (codes) draw(colors[i], x + chunk / 2, bar.y + bar.h + 34, 21, mono, ink, 'center', '', .2, chunk - 8)
      }
    }
    ctx.fillStyle = secondary
    ctx.fillRect(pad, lineY, box.w, 1.1)
    draw(subtitle, pad, footer + (square ? 4 : 9), story ? 23 : 24, sans, secondary, 'left', '', 1.1, box.w - 220)
    const count = String(colors.length).padStart(2, '0')
    draw(count + '   /   sRGB', r, footer + (square ? 3 : 8), 20, mono, secondary, 'right', '', 1)
    return { width, height, image, box, bar }
  }
  function hit(geometry, x, y) {
    const { box, image, bar } = geometry
    const inside = r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h
    if (inside(bar)) return { swatch: image ? (x - bar.x) / bar.w : (y - bar.y) / bar.h }
    if (!image || !inside(box) || !inside(image)) return null
    return { x: (x - image.x) / image.w, y: (y - image.y) / image.h }
  }
  return { render, hit, layout }
})()
