# Hueprint

**[Try Hueprint](https://technology1521.github.io/hueprint/?lang=en)** · [Download the offline HTML](https://github.com/technology1521/hueprint/releases/latest/download/hueprint.html) · [简体中文](README.zh-CN.md) · [MIT](LICENSE)

**Share an editable five-color palette without sending your photo.** Pick a rust red from a roof, lock it, and try another photo for the greens and blues. Send a palette link, print a color card or copy the CSS. Your photos stay in your browser.

![Hueprint with the original Citrus Coast illustration, a five-color poster and editable swatches](docs/studio.png)

## Send a palette to a designer

[Open this five-color palette](https://technology1521.github.io/hueprint/#182F29-396D63-C7DDB2-F5C66A-E7502B) to try it without a photo. Select a row to edit its hex value. You can also focus the card or a swatch and use the arrow keys to move between colors.

1. With exactly five swatches, choose **Copy palette link**. Anyone with the link can see the five hex values in order. The link omits the photo, filename, image pixels, EXIF, titles and captions.
2. Open the link to edit, reorder or **Restore colors**. **Copy CSS** puts the current variables on your clipboard. Copy a new link to share your changes. The original link keeps its original colors.
3. Choose **Color card** to print the swatches with hex and RGB labels. Enter your own title and caption, choose a paper color and click **Export PNG**. You can also make a card directly from a 3–8 color photo palette.

![A five-color card on light paper beside an edited version on dark paper with Chinese typography](docs/cards.png)

The app builds links locally, even in the offline HTML. The link opens the public Hueprint page. To use a downloaded copy offline, append the part starting with `#` to the local page address and press Enter. Keep a copy of the link if you need those colors later.

## Make your first print

[Watch a 12-second example](https://technology1521.github.io/notes/lock-a-color/) and keep a coastal orange next to the blues of a mountain lake.

1. Open the editor and try one of the three original illustrations. You can also **open, drop or paste** a local image.
2. Choose **3–8 colors** and try **Balanced**, **Vivid** or **Dominant**. Select a swatch, then click the image to sample a pixel and lock its color.
3. Unlock a swatch to edit its hex value or use the color picker. Use the arrows to reorder it. Locked colors stay when you change photos, extraction modes or the palette size.
4. Enter a title and caption. Choose light or dark paper, turn the hex labels on or off and adjust the crop. **Fit photo** shows the complete image.
5. Choose **Export PNG** to save your print. Copy the selected hex code, **Copy palette** for one hex per line, or **Export CSS** for a ready-to-use stylesheet.

![PNG examples exported from Hueprint showing the three original illustrations in print, square and story formats](docs/prints.png)

| Poster or color card | PNG dimensions |
| --- | --- |
| Print | 3000 × 3660 px |
| Square | 3000 × 3000 px |
| Story | 2700 × 4800 px |

The CSS follows the swatch order. For example, add the downloaded file to your page and use its variables in your own rules.

```css
.gallery {
  color: var(--color-1);
  background: var(--color-5);
  border-top: 0.5rem solid var(--color-3);
}
```

## What runs locally

Use the single HTML download, or [download the source ZIP](https://github.com/technology1521/hueprint/archive/refs/heads/main.zip), extract the whole folder and open `index.html` in a recent browser. No installation or build step. The illustrations are drawn on your device. The editor uploads nothing, stores no projects and includes no analytics. Export before closing the tab.

- The browser decodes JPEG, PNG, WebP, AVIF or BMP according to its own format support. The limit is 40 MiB and 50 megapixels per image. Large images are reduced to 4,800 pixels on their longest edge for editing.
- Automatic extraction samples the whole image, including parts outside the poster crop. It groups similar pixels, finds separated colors in Oklab, refines the groups and chooses colors present in the sample. The modes change how strongly common colors influence the result. A monochrome source can produce repeated swatches.
- Sampling reads the working image. Transparent pixels are ignored. Semitransparent samples use their RGB values before compositing onto the paper. Poster text uses local fonts, so line widths can vary across devices. Long titles are shortened on the poster.
- Clipboard access can depend on your browser. If copying is blocked, Hueprint selects the text in a dialog for manual copying.

## Development

The app uses plain HTML, CSS and JavaScript. `colors.js` extracts palettes, `art.js` draws original examples, `poster.js` draws the proof and PNG, and `studio.js` handles controls and downloads.

Run the core tests with Node.js 20 or newer.

```sh
node --test tests/colors.test.cjs
```

With Playwright and Chromium available to Node, run `node tests/browser.cjs` for the optional offline browser check. Pass the path to a standalone HTML build as an argument to test that file instead. Set `HUE_BROWSER=chrome` to use an existing Chrome installation. The check imports an image with known colors, samples a pixel, exercises locks and reordering, reads all three PNG dimensions and the CSS file, checks five-color links and exported card pixels, and verifies the bilingual layouts and copy fallback.

The code and all three original illustrations are included under the [MIT license](LICENSE).

[Report a problem](https://github.com/technology1521/hueprint/issues/new) with a built-in sample. Include the steps, expected result and actual result. Keep personal photos private.
