'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const hues = require('../colors.js')

function repeat(value, n) {
  return Array.from({ length: n }, () => [...hues.rgb(value), 255]).flat()
}

const inks = ['#112233', '#F2A002', '#CEF3E6', '#C9554B', '#4A5780']
const bands = new Uint8ClampedArray(inks.flatMap((ink, i) => repeat(ink, (i + 1) * 10)))

test('hex input round trips, including short and mixed-case forms', () => {
  assert.equal(hues.normalize(' caF '), '#CCAAFF')
  assert.equal(hues.normalize('#ee4D37'), '#EE4D37')
  assert.equal(hues.normalize('#00FF'), null)
  assert.equal(hues.normalize('34zz88'), null)
  assert.equal(hues.normalize('#000000;'), null)
  assert.equal(hues.hex([-1, 260, 1.5]), '#00FF02')
})

test('transparent samples contribute no RGB or weight', () => {
  const bins = hues.histogram([11, 11, 11, 0, 255, 255, 255, 128, 255, 255, 255, 127])
  assert.equal(bins.length, 1)
  assert.equal(bins[0].color, '#FFFFFF')
  assert.equal(bins[0].weight, 1)
  assert.throws(() => hues.extract(hues.histogram([0, 0, 0, 0]), 3), RangeError)
})

test('each extraction mode recovers the five separated bands without inventing colors', () => {
  const bins = hues.histogram(bands)
  for (const mode of ['balanced', 'vivid', 'dominant']) {
    const colors = hues.extract(bins, 5, { mode })
    assert.deepEqual(colors.slice().sort(), inks.slice().sort())
    assert.deepEqual(hues.extract(bins, 5, { mode }), colors)
    assert.ok(hues.extract(bins, 3, { mode }).every(value => inks.includes(value)))
  }
})

test('locked slots survive changes of mode and coexist with matching source colors', () => {
  const bins = hues.histogram(bands)
  const locked = [null, '#f36', null, null, '#112233']
  for (const mode of ['balanced', 'vivid', 'dominant']) {
    const palette = hues.extract(bins, 5, { mode, locked })
    assert.equal(palette[1], '#FF3366')
    assert.equal(palette[4], '#112233')
    assert.equal(new Set(palette).size, 5)
  }
})

test('monochrome images and all-locked palettes have predictable output', () => {
  const bins = hues.histogram(repeat('#432100', 30))
  assert.deepEqual(hues.extract(bins, 3), ['#432100', '#432100', '#432100'])
  assert.deepEqual(hues.extract(bins, 5, { locked: inks }), inks)
  assert.deepEqual(hues.extract(bins, 3, { locked: ['#432100'] }), ['#432100', '#432100', '#432100'])
})

test('legible foreground for light, dark and midtone colors', () => {
  for (let i = 0; i < 256; i++) {
    const color = hues.hex([i, i, i])
    assert.ok(hues.contrast(hues.ink(color), color) >= 4.5)
  }
  assert.equal(hues.contrast('#fff', '#000'), 21)
})

test('CSS export matches palette order and accepts only valid colors', () => {
  assert.equal(hues.css(['#fff', '#f80250']), ':root {\n  --color-1: #FFFFFF;\n  --color-2: #F80250;\n}\n')
  assert.throws(() => hues.css(['#fff;', 'bad']), TypeError)
})

test('fit preserves the full photo while fill crops along the long dimension', () => {
  assert.deepEqual(hues.placement(400, 200, 200, 200, 'contain'), { width: 200, height: 100, x: 0, y: 50 })
  assert.deepEqual(hues.placement(400, 200, 200, 200, 'cover'), { width: 400, height: 200, x: -100, y: 0 })
  assert.deepEqual(hues.placement(200, 400, 200, 200, 'cover', .5, 1), { width: 200, height: 400, x: 0, y: -200 })
})

test('poster hit testing ignores paper and respects crop offsets', () => {
  require('../poster.js')
  const { box, colors: bar } = HuePoster.layout('print')
  const image = { x: box.x, y: box.y - 120, w: box.w, h: box.h + 240 }
  const geometry = { box, image, bar }
  assert.equal(HuePoster.hit(geometry, box.x + 4, box.y - 2), null)
  assert.deepEqual(HuePoster.hit(geometry, box.x + box.w / 2, box.y + box.h / 2), { x: .5, y: .5 })
  assert.deepEqual(HuePoster.hit(geometry, bar.x + bar.w / 4, bar.y + 3), { swatch: .25 })
})

test('share links contain exactly five ordered canonical colors, including repeated swatches', () => {
  const input = ['#Fff', '#ff0', '#123456', 'abc', '#FFF']
  const expected = 'https://technology1521.github.io/hueprint/#FFFFFF-FFFF00-123456-AABBCC-FFFFFF'
  assert.equal(hues.shareLink(input), expected)
  const parsed = hues.readPalette(new URL(expected.toLowerCase()).hash)
  assert.deepEqual(parsed, ['#FFFFFF', '#FFFF00', '#123456', '#AABBCC', '#FFFFFF'])
  assert.equal(hues.shareLink(parsed), expected)
  assert.deepEqual(input, ['#Fff', '#ff0', '#123456', 'abc', '#FFF'])
})

test('mistyped links and extra data never yield a partial or substituted palette', () => {
  const valid = '#010203-04abcd-dead00-010101-101010'
  for (const value of [null, '', 0, valid.slice(1), valid + '\n', valid + '-ffffff', valid.slice(0, -7),
    valid + '?caption=Title', valid + '#', valid.replace('abcd', 'abcd%'), valid.replace('00', 'xy'),
    '#fff-fff-fff-fff-fff', 'https://example.org/' + valid]) {
    assert.equal(hues.readPalette(value), null)
  }
  assert.throws(() => hues.shareLink(['000', 'fff', '222']), RangeError)
  assert.throws(() => hues.shareLink([...inks, '#FFF']), RangeError)
  assert.throws(() => hues.shareLink(['#fff', '#123', '#33ddcc', null, '#fee']), TypeError)
  assert.throws(() => hues.shareLink(['#fff', '#123', '#33ddcc', '#fff?name=secret', '#fee']), TypeError)
})

test('vertical card hits select a swatch, and the paper never samples a photo', () => {
  require('../poster.js')
  const geometry = { bar: { x: 5, y: 10, w: 100, h: 200 }, image: null }
  assert.deepEqual(HuePoster.hit(geometry, 90, 10), { swatch: 0 })
  assert.deepEqual(HuePoster.hit(geometry, 90, 160), { swatch: .75 })
  assert.equal(HuePoster.hit(geometry, 16, 210), null)
  assert.equal(HuePoster.hit(geometry, 4, 160), null)
})
