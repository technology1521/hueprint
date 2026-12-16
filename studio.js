/* global HueArt, HuePoster, Hues */
(() => {
  'use strict'

  const $ = id => document.getElementById(id)
  const all = query => document.querySelectorAll(query)
  const requestedLanguage = new URLSearchParams(location.search).get('lang')
  let language = ['en','zh'].includes(requestedLanguage) ? Number(requestedLanguage === 'zh') : Number(/^zh/i.test(navigator.language))
  const words = {
    local: ['Photos stay on this device', '照片只在本机处理'],
    lang: ['中文', 'English'],
    load: ['Open photo', '打开照片'],
    save: ['Export PNG', '导出 PNG'],
    photoView: ['Photo', '照片海报'],
    cardView: ['Color card', '独立色卡'],
    shareHeading: ['Share five colors', '分享五色'],
    privacy: ['Anyone with the link can see the five hex values. It contains no photo, filename, image pixels or EXIF.', '拿到链接的人都能看到五个 HEX 色值。链接不含照片、文件名、原图像素或 EXIF。'],
    share: ['Copy palette link', '复制色板链接'],
    five: ['Choose exactly five colors to copy a link.', '将色块数量调至 5 个即可复制链接。'],
    badLink: ['This link needs five valid hex colors. The linked palette could not be opened.', '链接需要五个有效的 HEX 色值，未能打开分享色板。'],
    copiedLink: ['Five-color link copied', '已复制五色链接'],
    copyCss: ['Copy CSS', '复制 CSS'],
    copiedCss: ['CSS copied', '已复制 CSS'],
    shared: ['Shared palette', '分享色板'],
    cardCaption: ['Swatch collection', '色彩采集'],
    cardHint: ['Choose a row or use the arrow keys', '点击一行或用方向键选色'],
    cardCodes: ['Show values', '显示数值'],
    restore: ['Restore colors', '恢复原色'],
    sharedTip: ['Edit a swatch and copy a new link to share your version. Lock any colors you want to keep before opening a photo.', '编辑色块后重新复制链接，就能分享你的版本。打开照片前可锁定想保留的颜色。'],
    fit: ['Fit photo', '显示全图'],
    fill: ['Fill frame', '填满画框'],
    expand: ['Expand poster', '放大海报'],
    shrink: ['Return to studio', '回到工作台'],
    picker: ['Select a swatch, then click the image to sample a color', '选中色块，再点击图片取色'],
    hint: ['Click the image to pick color {n}', '点击图片为第 {n} 个色块取色'],
    locked: ['Unlock color {n} to edit it', '解锁第 {n} 个色块后可编辑'],
    picked: ['Picked {hex} · locked', '已取色并锁定 {hex}'],
    drop: ['Drop a photo to begin', '松开以导入照片'],
    source: ['Sample prints', '示例插画'],
    coast: ['Citrus coast', '柑橘海岸'],
    glacier: ['Blue hour', '暮色山湖'],
    bloom: ['In bloom', '花开时节'],
    palette: ['Palette', '色板'],
    less: ['Remove an unlocked color', '移除一个未锁定色块'],
    more: ['Add a color', '增加一个色块'],
    mode: ['Color extraction', '自动取色方式'],
    balanced: ['Balanced', '均衡'],
    vivid: ['Vivid', '鲜艳'],
    dominant: ['Dominant', '主色'],
    choose: ['Edit this color', '调整该颜色'],
    hex: ['Hex color', '十六进制色值'],
    invalid: ['Enter a 3 or 6 digit hex color.', '请填写 3 位或 6 位十六进制色值。'],
    copy: ['Copy hex value', '复制 HEX 色值'],
    copied: ['Copied {hex}', '已复制 {hex}'],
    copiedAll: ['Copied all hex values', '已复制全部 HEX 色值'],
    lock: ['Lock this color', '锁定当前色块'],
    unlock: ['Unlock this color', '解锁当前色块'],
    left: ['Move left', '向左移动'],
    right: ['Move right', '向右移动'],
    reset: ['Unlock & resample', '全部解锁并重取'],
    design: ['Poster', '海报'],
    light: ['Light paper', '浅色纸张'],
    dark: ['Dark paper', '深色纸张'],
    title: ['Title', '标题'],
    subtitle: ['Caption', '题注'],
    print: ['Print', '竖版'],
    codes: ['Show hex', '显示色值'],
    pan: ['Crop position', '裁剪位置'],
    css: ['Export CSS', '导出 CSS'],
    copyAll: ['Copy palette', '复制色板'],
    tip: ['Pick a color on the image to lock it. Locked colors stay when you switch photos or change the palette.', '点击图片取色并锁定。切换图片或重新取色时，已锁定的色块会保留。'],
    error: ['Could not read this image. Try a JPEG, PNG, WebP, AVIF or BMP.', '图片读取失败，请尝试 JPEG、PNG、WebP、AVIF 或 BMP。'],
    limit: ['Use an image up to 40 MiB and 50 megapixels.', '请选择不超过 40 MiB、5000 万像素的图片。'],
    invisible: ['This image has no visible colors.', '此图片没有可见的颜色。'],
    sparse: ['This photo has few distinct colors. Some swatches repeat.', '图片颜色较少，部分色块会重复。'],
    manual: ['Select and copy the text below.', '请选中并复制以下内容。'],
    done: ['Done', '完成'],
    failed: ['Could not create this download. Try a smaller photo or close other tabs.', '无法生成下载文件，请试用更小的照片或关闭其他标签页。'],
    invalidPixel: ['Pick a visible pixel inside the photo.', '请在图片内选取可见像素。'],
    lockedSwatch: ['Locked', '已锁定'],
    customTitle: ['Color study', '配色研究'],
    customSubtitle: ['From my camera', '来自我的镜头'],
    poster: ['Photo palette studio', '照片配色工作台']
  }
  const t = (key, args = {}) => words[key][language].replace(/\{(\w+)\}/g, (_, name) => args[name])
  const icons = {
    lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0v3m-5 5v2',
    unlock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zm1 0V7a5 5 0 0 1 10 0m-5 8v2',
    language: 'M2 6h12M8 3v3M4 9q2 5 7 7M11 6q-1 8-9 12m10 3 5-13 5 13m-8-5h6',
    photo: 'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 17l6-6 4 4 4-4 4 4M16 7a1.5 1.5 0 1 1-3 0a1.5 1.5 0 1 1 3 0Z',
    save: 'M12 3v13m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
    fit: 'M2 8V3h5M17 3h5v5m0 8v5h-5M7 21H2v-5M6 8h12v8H6Z',
    expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    shrink: 'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4',
    dropper: 'M14 7l4-4q4-2 3 3l-5 5M10 6l8 8m-6-6-8 8-1 5 5-1 8-8',
    minus: 'M5 12h14',
    plus: 'M5 12h14m-7-7v14',
    copy: 'M10 9h10q1 0 1 1v10q0 1-1 1H10q-1 0-1-1V10q0-1 1-1zM4 15H3V3h12v1',
    reset: 'M3 11a9 9 0 1 1 1 6M3 5v6h6',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    light: 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    dark: 'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
    code: 'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
    link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 1 0 7 7l2-2'
  }
  const ns = 'http://www.w3.org/2000/svg'
  function icon(name, root = document.createElement('i')) {
    const svg = document.createElementNS(ns, 'svg')
    const path = document.createElementNS(ns, 'path')
    root.dataset.icon = name
    root.setAttribute('aria-hidden', 'true')
    svg.setAttribute('viewBox', '0 0 24 24')
    path.setAttribute('d', icons[name])
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', 'currentColor')
    path.setAttribute('stroke-width', '1.75')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('stroke-linejoin', 'round')
    svg.append(path)
    root.replaceChildren(svg)
    return root
  }
  function tip(el, key) {
    el.title = t(key)
    el.setAttribute('aria-label', el.title)
  }
  const pressed = (el, value) => el.setAttribute('aria-pressed', String(value))
  let toast
  function notify(key, args = {}) {
    clearTimeout(toast)
    $('toast').textContent = t(key, args)
    $('toast').hidden = false
    toast = setTimeout(() => { $('toast').hidden = true }, 3200)
  }

  const scenes = {
    coast: ['Citrus Coast', 'Summer atlas   /   01'],
    glacier: ['Blue Hour', 'Mountain atlas   /   02'],
    bloom: ['In Bloom', 'Botanical atlas   /   03']
  }
  const state = {
    title: '', subtitle: '', colors: [], locked: [], index: 0, count: 5,
    mode: 'balanced', codes: true, dark: false, type: 'print',
    panX: .5, panY: .5, fit: 'cover', scene: 'coast', card: false
  }
  let shared = null
  const cardText = { title: null, subtitle: null }
  const settings = () => state.card ? {
    ...state, title: cardText.title ?? t('customTitle'), subtitle: cardText.subtitle ?? t('cardCaption')
  } : state
  function showFields() {
    const { title, subtitle } = settings()
    $('title').value = title
    $('subtitle').value = subtitle
  }
  const poster = $('poster')
  const scratch = document.createElement('canvas')
  const pixels = scratch.getContext('2d', { willReadFrequently: true })
  let source, bins, geometry, isPicking = false, request = 0
  const current = () => state.colors[state.index]
  const locked = () => !!state.locked[state.index]
  const setText = (id, value) => { $(id).textContent = value }
  function preview() {
    geometry = HuePoster.render(poster, source, settings(), state.type === 'story' ? 1080 : 1200)
    const { width, height, image, box } = geometry
    setText('dimensions', width * 3 + ' × ' + height * 3 + ' px')
    const crop = image && (Math.abs(image.w - box.w) > 1 || Math.abs(image.h - box.h) > 1)
    $('panLabel').hidden = state.fit === 'contain' || !crop
    $('fit').hidden = $('pick').hidden = state.card
    $('cardHint').hidden = !state.card
    $('photoView').disabled = !source
    pressed($('photoView'), !state.card)
    pressed($('cardView'), state.card)
    poster.classList.toggle('card', state.card)
    if (!state.card) tip(poster, 'picker')
    setText('showCodes', t(state.card ? 'cardCodes' : 'codes'))
    setText('designHeading', t(state.card ? 'cardView' : 'design'))
    setText('resetText', t(shared ? 'restore' : 'reset'))
    setText('tip', t(shared ? 'sharedTip' : 'tip'))
    if (shared) setText('sourceName', t('shared'))
    $('fit').querySelector('span').textContent = t(state.fit === 'cover' ? 'fit' : 'fill')
    pressed($('fit'), state.fit === 'contain')
    pressed($('pick'), isPicking)
    for (const e of all('[data-scene]')) pressed(e, state.scene === e.dataset.scene)
    for (const e of all('[data-format]')) pressed(e, state.type === e.dataset.format)
    for (const e of all('[data-theme]')) pressed(e, state.dark === (e.dataset.theme === 'dark'))
  }
  function drawPalette() {
    while ($('swatches').children.length > state.count) $('swatches').lastChild.remove()
    state.colors.forEach((color, i) => {
      let swatch = $('swatches').children[i]
      if (!swatch) {
        swatch = document.createElement('button')
        swatch.className = 'swatch'
        swatch.onclick = () => select(i)
        $('swatches').append(swatch)
      }
      const number = document.createElement('small')
      number.textContent = String(i + 1).padStart(2, '0')
      swatch.replaceChildren(number)
      if (state.locked[i]) swatch.prepend(icon('lock'))
      swatch.style.backgroundColor = color
      swatch.style.color = Hues.ink(color)
      swatch.title = color
      swatch.setAttribute('aria-label', number.textContent + ' · ' + color + (state.locked[i] ? ' · ' + t('lockedSwatch') : ''))
      pressed(swatch, state.index === i)
    })
    $('countControl').hidden = $('mode').hidden = !!shared
    $('share').disabled = state.count !== 5
    $('five').hidden = state.count === 5
    $('share').setAttribute('aria-describedby', state.count === 5 ? 'privacy' : 'privacy five')
    setText('count', state.count)
    setText('rgb', 'RGB  ' + Hues.rgb(current()).join('  /  '))
    const isLocked = locked()
    $('lock').replaceChildren(icon(isLocked ? 'lock' : 'unlock'))
    tip($('lock'), isLocked ? 'unlock' : 'lock')
    pressed($('lock'), isLocked)
    $('color').value = current()
    $('color').parentElement.style.backgroundColor = current()
    $('color').disabled = isLocked
    $('hex').readOnly = isLocked
    $('hex').value = current()
    $('less').disabled = state.count === 3 || state.locked.every(Boolean)
    $('more').disabled = state.count === 8
    $('left').disabled = state.index === 0
    $('right').disabled = state.index === state.count - 1
    setText('pickHint', t(isLocked ? 'locked' : 'hint', { n: state.index + 1 }))
    if (state.card) describeCard()
    $('mode').value = state.mode
    if (isLocked) togglePicker(false)
  }
  function select(i) {
    state.index = i
    drawPalette()
  }
  function refresh() {
    drawPalette()
    preview()
  }
  function extract() {
    state.colors = Hues.extract(bins, state.count, {
      mode: state.mode,
      locked: state.colors.map((color, i) => state.locked[i] ? color : null)
    })
    if (new Set(state.colors).size < state.count) notify('sparse')
    refresh()
  }
  function togglePicker(on) {
    isPicking = on
    pressed($('pick'), on)
    poster.classList.toggle('picking', on)
  }
  function describeCard() {
    const row = String(state.index + 1).padStart(2, '0') + ' · ' + current()
    setText('cardHint', row + '   /   ' + t('cardHint'))
    poster.setAttribute('aria-label', $('cardHint').textContent)
    poster.title = t('cardHint')
  }
  function switchView(card) {
    if (!card && !source) return
    state.card = card
    togglePicker(false)
    $('sampleInfo').hidden = true
    showFields()
    if (card) describeCard()
    preview()
  }
  $('photoView').onclick = () => switchView(false)
  $('cardView').onclick = () => switchView(true)

  function restoreColors() {
    state.colors = shared.slice()
    state.locked = shared.map(() => false)
    state.index = 0
    refresh()
  }
  function readLink() {
    const colors = Hues.readPalette(location.hash)
    $('badLink').hidden = true
    if (!colors) {
      if (!state.colors.length) sample('coast')
      if (location.hash) {
        $('badLink').hidden = false
        notify('badLink')
      }
      return
    }
    request++
    source = bins = null
    shared = colors
    Object.assign(state, {
      scene: null, title: '', subtitle: '', count: shared.length,
      card: true, type: 'print', codes: true, dark: false
    })
    $('codes').checked = true
    $('sampleInfo').hidden = true
    cardText.title = cardText.subtitle = null
    togglePicker(false)
    showFields()
    restoreColors()
  }

  function install(image, scene, filename) {
    const ratio = Math.min(1, 248 / Math.max(image.width, image.height))
    scratch.width = Math.max(1, Math.round(image.width * ratio))
    scratch.height = Math.max(1, Math.round(image.height * ratio))
    pixels.imageSmoothingQuality = 'high'
    pixels.drawImage(image, 0, 0, scratch.width, scratch.height)
    const result = Hues.histogram(pixels.getImageData(0, 0, scratch.width, scratch.height).data)
    if (!result.length) { notify('invisible'); return }
    bins = result
    shared = null
    state.card = false
    $('badLink').hidden = true
    source = image
    state.scene = scene
    state.panX = state.panY = .5
    $('pan').value = 50
    state.locked = Array.from({ length: state.count }, (_, i) => !!state.locked[i])
    state.index = Math.max(0, state.locked.indexOf(false))
    const [title, subtitle] = scenes[scene] || [t('customTitle'), t('customSubtitle')]
    $('title').value = state.title = title
    $('subtitle').value = state.subtitle = subtitle
    setText('sourceName', filename || '')
    togglePicker(false)
    extract()
  }
  function sample(scene) {
    request++
    install(HueArt(scene), scene, '')
  }

  async function openFile(file) {
    if (!file) return
    const id = ++request
    if (!/^(image\/(jpeg|png|webp|avif|bmp))?$/i.test(file.type)) return notify('error')
    if (file.size > 40 * 1024 * 1024) return notify('limit')
    let bitmap
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      if (request !== id) return
      if (bitmap.width * bitmap.height > 50000000) return notify('limit')
      const scale = Math.min(1, 4800 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      install(canvas, null, file.name)
    } catch { if (id === request) notify('error') }
    finally { bitmap?.close() }
  }
  $('load').onclick = () => $('file').click()
  $('file').onchange = e => { openFile(e.target.files[0]); e.target.value = '' }
  window.ondragover = e => {
    if (!e.dataTransfer.types.includes('Files')) return
    e.preventDefault()
    $('drop').hidden = false
  }
  window.ondragleave = e => { if (!e.relatedTarget) $('drop').hidden = true }
  window.ondrop = e => {
    e.preventDefault()
    $('drop').hidden = true
    openFile(e.dataTransfer.files[0])
  }
  window.onpaste = e => {
    if (e.clipboardData?.files[0]) {
      e.preventDefault()
      openFile(e.clipboardData.files[0])
    }
  }

  function changeCount(delta) {
    if (delta < 0) {
      const index = state.locked.lastIndexOf(false)
      if (index === -1) return
      state.locked.splice(index, 1)
      state.colors.splice(index, 1)
      if (index < state.index) state.index--
    } else state.locked.push(false)
    state.count += delta
    state.index = Math.min(state.index, state.count - 1)
    extract()
  }
  $('less').onclick = () => changeCount(-1)
  $('more').onclick = () => changeCount(1)
  $('mode').onchange = e => { state.mode = e.target.value; extract() }
  $('reset').onclick = () => {
    if (shared) return restoreColors()
    state.locked.fill(false)
    extract()
  }
  $('lock').onclick = () => { state.locked[state.index] = !locked(); drawPalette() }
  function move(delta) {
    const from = state.index, to = from + delta
    for (const list of [state.colors, state.locked]) {
      const item = list[from]
      list[from] = list[to]
      list[to] = item
    }
    state.index = to
    refresh()
  }
  $('left').onclick = () => move(-1)
  $('right').onclick = () => move(1)
  function setColor(value, lock = false) {
    if (locked()) return
    const color = Hues.normalize(value)
    if (!color) { notify('invalid'); $('hex').value = current(); return }
    state.colors[state.index] = color
    state.locked[state.index] = lock
    refresh()
  }
  $('hex').onchange = e => setColor(e.target.value)
  $('hex').onkeydown = e => {
    if (e.key === 'Enter') e.target.blur()
    if (e.key === 'Escape') { e.target.value = current(); e.target.blur() }
  }
  $('color').oninput = e => setColor(e.target.value)
  $('pick').onclick = () => {
    if (locked()) { state.locked[state.index] = false; drawPalette() }
    togglePicker(!isPicking)
    if (isPicking) poster.scrollIntoView({ block: 'center', behavior: 'auto' })
  }

  function inspect(e) {
    const rect = poster.getBoundingClientRect()
    const hit = HuePoster.hit(geometry,
      (e.clientX - rect.left) * geometry.width / rect.width,
      (e.clientY - rect.top) * geometry.height / rect.height)
    if (!hit || 'swatch' in hit) return hit
    const x = Math.min(source.width - 1, Math.floor(source.width * hit.x))
    const y = Math.min(source.height - 1, Math.floor(source.height * hit.y))
    const point = source.getContext('2d').getImageData(x, y, 1, 1).data
    if (point[3] < 8) return null
    return { color: Hues.hex(point) }
  }
  poster.onpointermove = e => {
    const info = $('sampleInfo')
    info.hidden = true
    if (e.pointerType === 'touch') return
    const pos = inspect(e)
    if (!pos?.color) return
    info.hidden = false
    info.style.left = Math.min(innerWidth - 124, e.clientX + 16) + 'px'
    info.style.top = Math.max(8, e.clientY - 48) + 'px'
    $('pixel').style.backgroundColor = pos.color
    setText('picked', pos.color)
  }
  poster.onpointerleave = () => { $('sampleInfo').hidden = true }
  poster.onclick = e => {
    const pos = inspect(e)
    if (!pos) return state.card ? undefined : notify('invalidPixel')
    if ('swatch' in pos) return select(Math.floor(pos.swatch * state.count))
    if (locked()) return notify('locked', { n: state.index + 1 })
    setColor(pos.color, true)
    notify('picked', { hex: pos.color })
  }
  for (const field of ['title', 'subtitle']) {
    $(field).oninput = e => {
      const text = state.card ? cardText : state
      text[field] = e.target.value
      preview()
    }
  }
  for (const el of all('[data-theme]')) el.onclick = () => { state.dark = el.dataset.theme === 'dark'; preview() }
  for (const el of all('[data-format]')) el.onclick = () => { state.type = el.dataset.format; preview() }
  $('fit').onclick = () => { state.fit = state.fit === 'cover' ? 'contain' : 'cover'; preview() }
  $('codes').onchange = e => { state.codes = e.target.checked; preview() }
  $('pan').oninput = e => { state.panX = state.panY = Number(e.target.value) / 100; preview() }
  function expand() {
    const wide = $('proof').classList.toggle('expanded')
    for (const el of all('header, aside')) el.inert = wide
    $('expand').replaceChildren(icon(wide ? 'shrink' : 'expand'))
    tip($('expand'), wide ? 'shrink' : 'expand')
    $('expand').focus({ preventScroll: true })
  }
  $('expand').onclick = expand
  document.onkeydown = e => {
    if ($('manual').open) return
    if (e.key === 'Escape') {
      if ($('proof').classList.contains('expanded')) expand()
      togglePicker(false)
    }
    const keyStep = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]
    if (keyStep && (e.target === poster || e.target.classList.contains('swatch'))) {
      e.preventDefault()
      select((state.index + keyStep + state.count) % state.count)
      if (e.target !== poster) $('swatches').children[state.index].focus()
    }
  }

  function download(name, blob) {
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.href = url
    link.download = name
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 12000)
  }
  const filename = () => settings().title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').trim().slice(0, 66) || 'Hueprint'
  $('save').onclick = async () => {
    $('save').disabled = true
    const name = filename()
    const output = document.createElement('canvas')
    try {
      const width = HuePoster.layout(state.type).width
      HuePoster.render(output, source, settings(), width * 3)
      const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('PNG')
      download(name + '.png', blob)
    } catch { notify('failed') }
    finally {
      output.width = output.height = 1
      $('save').disabled = false
    }
  }
  $('css').onclick = () => download(filename() + '.css',
    new Blob([Hues.css(state.colors)], { type: 'text/css;charset=utf-8' }))
  async function copy(text, message = 'copied') {
    try {
      await navigator.clipboard.writeText(text)
      notify(message, { hex: text })
    } catch {
      $('fallback').value = text
      if (!$('manual').open) $('manual').showModal()
      $('fallback').focus()
      $('fallback').select()
    }
  }
  $('copy').onclick = () => copy(current())
  $('copyAll').onclick = () => copy(state.colors.join('\n'), 'copiedAll')
  $('copyCss').onclick = () => copy(Hues.css(state.colors), 'copiedCss')
  $('share').onclick = () => copy(Hues.shareLink(state.colors), 'copiedLink')
  $('done').onclick = () => $('manual').close()

  function translate() {
    document.documentElement.lang = language ? 'zh-CN' : 'en'
    document.title = 'Hueprint — ' + t('poster')
    for (const el of all('[data-label]')) el.textContent = t(el.dataset.label)
    for (const el of all('[data-tip]')) tip(el, el.dataset.tip)
    tip($('load'), 'load')
    tip($('save'), 'save')
    if (state.colors.length) {
      showFields()
      refresh()
    }
  }
  $('lang').onclick = () => { language = 1 - language; translate() }
  for (const el of all('[data-icon]')) icon(el.dataset.icon, el)
  translate()
  readLink()
  window.addEventListener('hashchange', readLink)
  for (const el of all('[data-scene]')) {
    const thumb = el.querySelector('canvas')
    const scene = el.dataset.scene
    const art = scene === 'coast' && source ? source : HueArt(scene, .4)
    thumb.getContext('2d').drawImage(art, 0, art.height / 9, art.width, art.height * 7 / 9, 0, 0, thumb.width, thumb.height)
    el.onclick = () => sample(scene)
  }
})()
