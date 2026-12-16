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
    await page.goto(pathToFileURL(resolve(asset)).href)
    assert.equal(new Set(await colors()).size, 5)
    async function download(trigger, suffix) {
      const wait = page.waitForEvent('download')
      await click(trigger)
      const result = await wait
      assert.ok(result.suggestedFilename().endsWith(suffix))
      return readFile(await result.path())
    }
    const size = async (width, height) => {
      const file = await download('#save', '.png')
      assert.deepEqual(Array.from(file.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10])
      assert.equal(file.readUInt32BE(16), width)
      assert.equal(file.readUInt32BE(20), height)
      assert.ok(file.length > 10000)
    }
    await size(3000, 3660)
    await click('[data-scene=glacier]')
    await click('[data-theme=dark]')
    await click('[data-format=story]')
    await click('#more')
    assert.equal((await colors()).length, 6)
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
    assert.deepEqual(failures, [])
    console.log('Offline import, picking, locks, three PNG sizes, CSS, copy fallback and bilingual layouts passed.')
  } finally {
    await browser.close()
  }
}
check().catch(error => { console.error(error); process.exitCode = 1 })
