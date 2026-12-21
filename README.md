# FamilyStories Avatars

Illustrated SVG portraits for every generation. Choose a hairstyle, expression, glasses, beard and frame. Render the result locally in JavaScript, with no photo, API key or network request.

**[Explore the portraits](https://familystories.love/avatars)** · [Figma Community](https://www.figma.com/community/file/1716650368594681405) · [Installation](#render-your-first-portrait) · [Licenses](LICENSE)

![Six examples including a silver bun with cat-eye glasses, short waves, a flat cap with a grey beard, a bob, afro puffs and a hijab](preview/portraits.png)

I’m [Vedad Taranin](https://github.com/vedadtaranin), founder of [FamilyStories](https://familystories.love). FamilyStories is a private app where families use guided questions to record life stories in their own voices, write down memories, add photos and turn the stories into a book.

When a family builds a tree, there may be no photo of a grandparent. A familiar detail can still make a portrait feel like them. Think of a particular pair of reading glasses, a flat cap or a beard that turned grey years before the hair did.

I built this extension of [Pablo Stanley’s Open Peeps](https://www.openpeeps.com/) using [DiceBear](https://www.dicebear.com/styles/open-peeps/). It adds **54 hairstyles and head coverings, 29 eyewear designs and 19 beards** to the original collection. Hair and beard colors are independent.

## Inside the FamilyStories app

Start with a hairstyle you recognize, then try different colors, glasses and expressions until the portrait feels like you. The dice button gives you a new starting point.

<img src="preview/avatar-builder.png" width="320" alt="Create your avatar in FamilyStories on iPhone. The first of six steps shows a portrait preview, a Shuffle button, seven hair colors and a grid of hairstyles." />

The [FamilyStories](https://familystories.love) app supplies the editor shown here. The library supplies the SVG portraits and frames. To build a similar picker, keep the current choices in one object. Render each thumbnail with `portrait({ ...choices, hairstyle, size: 96 })`. When someone picks a style, update `choices.hairstyle` and call `portrait(choices)` for the large preview.

## Render your first portrait

Use Node.js 22.12 or newer and an ES module. Install directly from GitHub.

```sh
npm install github:vedadtaranin/familystories-avatars#v1.0.0
```

Save this as `portrait.mjs`, then run `node portrait.mjs`. Open the resulting `portrait.svg` in a browser to see the third portrait above.

```js
import { writeFileSync } from 'node:fs';
import { portrait } from 'familystories-avatars';

const svg = portrait({
  frame: 'autumn',
  hairstyle: 'flatCap',
  hairColor: '724133',
  beard: 'classicFullBeard',
  beardColor: 'e8e1e1',
  glasses: 'halfMoonReading',
  clothingColor: '7c8fb0',
  backgroundColor: 'e3e8f0'
});
writeFileSync('portrait.svg', svg);
```

In a web project with JSON module support, import the same function and assign the result to an image. Give the image an accessible label when it identifies a person.

```js
import { portrait } from 'familystories-avatars';

const image = new Image(160, 160);
image.alt = 'Portrait of Ada';
image.src = 'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(portrait({ frame: 'blossoms', glasses: 'catEye', face: 'smileBig' }));
document.body.append(image);
```

Use a separate image for each portrait so SVG clip identifiers stay isolated. The library includes the artwork locally. No portrait data is sent anywhere.

## Pick the details

All options are optional. See the [complete lists and defaults](options.js) and [six example recipes](examples.js).

| Option | Choices |
| --- | --- |
| `hairstyle` | 102 head variants including hats and bare heads |
| `face` | 16 expressions including `smile`, `cheeky` and `eyesClosed` |
| `glasses`, `beard` | 36 eyewear designs and 35 facial hair designs, or `none` |
| `hairColor`, `beardColor`, `skinColor`, `clothingColor`, `backgroundColor` | Pick a value from the corresponding palette in [options.js](options.js), without #. Unknown values fall back to defaults. The beard follows the hair unless specified. |
| `size`, `shape` | Integer from 24 to 4096 pixels, default 512. Use `circle` or `square` with rounded corners. |
| `frame` | One of the 11 designs below. Defaults to `classic`. |
| `ring`, `ringDark` | Custom accent colors in #RRGGBB format for designs that use them |

## Frames for portraits, photos and initials

![The eleven frames in circular and rounded square versions](preview/frames.png)

Left to right, the designs are `classic`, `laurel`, `blossoms`, `pearls`, `lace`, `hearts`, `stars`, `confetti`, `pastel`, `daisies` and `autumn`.

To use the frames alone, load the independent module. Place your cropped photo or initials between the two SVG layers. The geometry gives the image position, side length and corner radius in pixels.

```js
import { avatarFrameGeometry, buildAvatarFrameMarkup, avatarFrameSvgDocument }
  from 'familystories-avatars/frames';

const colors = { ring: '#be734a', ringDark: '#874d3a' };
const { inset, diskSize, innerRadius } = avatarFrameGeometry(256, 'laurel', 'square');
const { under, over } = buildAvatarFrameMarkup('laurel', 256, colors, 'square');
const tile = `<rect x="${inset}" y="${inset}" width="${diskSize}" height="${diskSize}" rx="${innerRadius}" fill="#ddeedc"/>`;
const initials = '<text x="128" y="146" font-size="54" text-anchor="middle">VT</text>';
const svg = avatarFrameSvgDocument(256, under + tile + initials + over);
```

The low-level frame helpers accept trusted SVG markup and colors. Validate external input before use.

## How it works

The [color pass](art/color.js) fills solid hair shapes with the chosen color, then clips an ink stroke to the inside of each shape. Narrow lines around ears and jaws stay dark. The [frame geometry](frames.js) spaces ornaments along the perimeter so they follow rounded corners without stretching.

Clone the repository and run `npm ci`, `npm run build` and `npm test` to rebuild the style and check every option. Edit the sources in [art](art), then rebuild the generated `style.json`. The original definition comes from DiceBear styles 10.6.0.

## Credit and licensing

The [software is MIT licensed](LICENSE). The original [Open Peeps](https://www.openpeeps.com/) artwork by Pablo Stanley via DiceBear remains [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The new and adapted artwork and frame designs are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Commercial use is welcome. Keep the software license with distributed code. Credit the artwork in a suitable place, include the license link and indicate any changes.

Suggested credit for unmodified designs

> [FamilyStories Avatars](https://github.com/vedadtaranin/familystories-avatars) by Vedad Taranin and [FamilyStories](https://familystories.love), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Based on Open Peeps by Pablo Stanley via DiceBear (CC0).
