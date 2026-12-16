'use strict'

const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { readFile } = require('node:fs/promises')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const hues = require('../colors.js')

async function check() {
  const browser = await chromium.launch({ channel: process.env.HUE_BROWSER || undefined })
  try {
    const context = await browser.newContext({ offline: true, locale: 'en-US', viewport: { width: 1440, height: 940 } })
    const page = await context.newPage()
    page.setDefaultTimeout(8000)
    const failures = []
    page.on('request', req => { if (/^https?:/.test(req.url())) failures.push(req.url()) })
    page.on('pageerror', err => failures.push(err.message))
    page.on('console', msg => { if (msg.type() === 'error') failures.push(msg.text()) })
    const $ = selector => page.locator(selector)
    const click = selector => $(selector).click()
    const colors = () => $('.swatch').evaluateAll(list => list.map(el => el.title))
    const asset = process.argv[2] || resolve(__dirname, '../index.html')
    const localPage = pathToFileURL(resolve(asset)).href
    await page.goto(localPage)
    assert.equal(new Set(await colors()).size, 5)
    async function download(trigger, suffix) {
      const [result] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), click(trigger)])
      assert.ok(result.suggestedFilename().endsWith(suffix))
      return readFile(await result.path())
    }
    const size = async (width, height) => {
      const file = await download('#save', '.png')
      assert.deepEqual(Array.from(file.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10])
      assert.equal(file.readUInt32BE(16), width)
      assert.equal(file.readUInt32BE(20), height)
      assert.ok(file.length > 10000)
      return file
    }
    await size(3000, 3660)
    await click('[data-scene=glacier]')
    await click('[data-theme=dark]')
    await click('[data-format=story]')
    await click('#more')
    assert.equal((await colors()).length, 6)
    assert.equal(await $('#share').isDisabled(), true)
    assert.ok(await $('#five').isVisible())
    await $('#hex').fill('f35')
    await $('#hex').press('Enter')
    await click('#lock')
    await click('#right')
    await click('[data-scene=bloom]')
    await $('#mode').selectOption('dominant')
    await click('#less')
    assert.equal((await colors())[1], '#FF3355')
    await $('.swatch').nth(1).click()
    assert.equal(await $('#hex').isEditable(), false)
    await click('#reset')
    assert.equal(await $('#hex').isEditable(), true)
    await click('[data-theme=light]')
    await click('[data-format=print]')
    // Import a photo with a known middle band. Picking the center should
    // always resolve to that exact value, even on a scaled proof.
    const source = await page.evaluate(() => {
      const canvas = document.createElement('canvas')
      canvas.width = 900
      canvas.height = 400
      const ctx = canvas.getContext('2d')
      for (const [i, color] of ['#223355', '#CC8844', '#319B72'].entries()) {
        ctx.fillStyle = color
        ctx.fillRect(i * 300, 0, 300, 400)
      }
      return canvas.toDataURL('image/png').split(',')[1]
    })
    await $('#file').setInputFiles({ name: 'bands.png', mimeType: 'image/png', buffer: Buffer.from(source, 'base64') })
    await page.waitForFunction(() => document.querySelector('#sourceName').textContent === 'bands.png')
    await $('.swatch').first().click()
    await $('#poster').click()
    assert.equal(await $('#hex').inputValue(), '#CC8844')
    assert.equal(await $('#lock').getAttribute('aria-pressed'), 'true')
    await click('#fit')
    assert.equal(await $('#panLabel').isVisible(), false)
    await $('#title').fill('色卡 01')
    await $('#subtitle').fill('A test of color')
    const css = await download('#css', '.css')
    assert.equal(css.toString(), hues.css(await colors()))
    await click('[data-format=square]')
    await size(3000, 3000)
    await click('[data-format=story]')
    await size(2700, 4800)
    // Keep the real system clipboard unchanged. Check what gets passed to
    // the clipboard and the browser-denied fallback separately.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        async writeText(text) { window.lastText = text }
      } })
    })
    await click('#copy')
    assert.equal(await page.evaluate(() => window.lastText), '#CC8844')
    await click('#copyAll')
    assert.equal(await page.evaluate(() => window.lastText), (await colors()).join('\n'))
    // The same local file creates a public palette link without exposing
    // its own path or a photo's filename, title, caption or metadata.
    const edited = await colors()
    const base = 'https://technology1521.github.io/hueprint/'
    const expected = base + '#' + edited.map(value => value.slice(1)).join('-')
    assert.match(await $('#privacy').textContent(), /Anyone.*hex values.*photo.*filename.*pixels.*EXIF/)
    await click('#share')
    assert.equal(await page.evaluate(() => window.lastText), expected)
    assert.equal(page.url(), localPage)
    await click('#cardView')
    assert.equal(await $('#fit').isHidden(), true)
    assert.equal(await $('#title').inputValue(), 'Color study')
    await $('#title').fill('Pattern library')
    await click('#photoView')
    assert.equal(await $('#title').inputValue(), '色卡 01')
    assert.equal(await $('#subtitle').inputValue(), 'A test of color')
    assert.equal(await $('#lock').getAttribute('aria-pressed'), 'true')
    await click('#cardView')
    assert.equal(await $('#title').inputValue(), 'Pattern library')
    assert.deepEqual(await colors(), edited)
    await click('#photoView')
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }) })
    await click('#copyAll')
    assert.equal(await $('#fallback').inputValue(), (await colors()).join('\n'))
    await click('#done')
    await $('#file').setInputFiles({ name: 'broken.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('invalid') })
    await page.waitForFunction(() => document.querySelector('#toast').textContent.includes('Could not read'))
    assert.equal(await $('#sourceName').innerText(), 'bands.png')
    await click('#expand')
    await page.keyboard.press('Escape')
    assert.equal(await $('#proof').getAttribute('class') || '', '')
    for (const lang of ['en', 'zh-CN']) {
      if (lang === 'zh-CN') await click('#lang')
      assert.equal(await $('html').getAttribute('lang'), lang)
      for (const width of [320, 360, 390, 540, 768, 852, 1024, 1440]) {
        await page.setViewportSize({ width, height: 860 })
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
        assert.ok(fits, lang + ' overflows at ' + width)
      }
    }
    // Open a fresh copy of the offline editor with the exact shared
    // fragment. A shared palette has no source image and no extraction.
    await page.goto(localPage + new URL(expected).hash)
    await page.reload()
    assert.deepEqual(await colors(), edited)
    assert.equal(await $('#cardView').getAttribute('aria-pressed'), 'true')
    assert.ok(await $('#photoView').isDisabled())
    assert.ok(await $('#mode').isHidden())
    assert.ok(await $('#hex').isEditable())
    const proof = await $('#poster').boundingBox()
    await $('#poster').click({ position: { x: proof.width / 2, y: proof.height / 2 } })
    assert.equal(await $('#hex').inputValue(), edited[2])
    await $('#poster').press('ArrowDown')
    assert.equal(await $('#hex').inputValue(), edited[3])
    await $('.swatch').nth(3).press('ArrowUp')
    assert.equal(await $('#hex').inputValue(), edited[2])
    await $('#hex').fill('af2')
    await $('#hex').press('Enter')
    await click('#right')
    const changed = await colors()
    assert.equal(changed[3], '#AAFF22')
    await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: undefined }) })
    for (const [trigger, text] of [['#copyCss', hues.css(changed)], ['#share', hues.shareLink(changed)]]) {
      await click(trigger)
      assert.ok(await $('#manual').isVisible())
      assert.equal(await $('#fallback').inputValue(), text)
      assert.equal(await $('#fallback').evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), text)
      await page.keyboard.press('Escape')
    }
    await $('#title').fill('周末色卡')
    await click('#lang')
    assert.equal(await $('#title').inputValue(), '周末色卡')
    assert.match(await $('#privacy').textContent(), /五个 HEX 色值.*照片.*文件名.*像素.*EXIF/)
    assert.equal((await download('#css', '.css')).toString(), hues.css(changed))
    const card = await size(3000, 3660)
    // Read flat areas of the exported PNG, independent of the proof canvas.
    const pixels = await page.evaluate(async data => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + data
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 5
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      for (let i = 0; i < 5; i++) {
        ctx.drawImage(img, 1660, 800 + i * 548, 1, 1, 0, i, 1, 1)
      }
      return Array.from(ctx.getImageData(0, 0, 1, 5).data)
    }, card.toString('base64'))
    assert.deepEqual(pixels, changed.flatMap(color => [...hues.rgb(color), 255]))
    await click('#reset')
    assert.deepEqual(await colors(), edited)
    for (const lang of ['zh-CN', 'en']) {
      if (lang === 'en') await click('#lang')
      for (const width of [320, 390, 852, 1440]) {
        await page.setViewportSize({ width, height: 820 })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        assert.ok(await $('#share').isEnabled())
      }
    }
    const next = ['#000000', '#FFFFFF', '#112233', '#112233', '#FF4400']
    await page.goto(localPage + new URL(hues.shareLink(next)).hash.toLowerCase())
    await page.waitForFunction(() => document.querySelector('.swatch').title === '#000000')
    assert.deepEqual(await colors(), next)
    await page.goto(localPage + '#000000-abcxyz')
    await $('#badLink').waitFor({ state: 'visible' })
    assert.deepEqual(await colors(), next)
    await click('#lock')
    await click('[data-scene=glacier]')
    assert.equal((await colors())[0], '#000000')
    assert.equal(await $('#photoView').getAttribute('aria-pressed'), 'true')
    assert.ok(await $('#mode').isVisible())
    assert.deepEqual(failures, [])
    console.log('PASS offline import, picks, locks, three photo sizes, five-color link, edited card pixels, CSS, keyboard, fallback and bilingual layouts.')
  } finally {
    await browser.close()
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 })
