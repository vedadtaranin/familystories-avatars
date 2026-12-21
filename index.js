import { Avatar, Style } from '@dicebear/core';
import definition from './style.json' with { type: 'json' };
import { normalizeAvatarRecipe, avatarRecipeToDiceBearOptions } from './options.js';
import { avatarFrameGeometry, buildAvatarFrameMarkup, avatarFrameSvgDocument, isAvatarFrameId } from './frames.js';
import { cleanAvatarSvg } from './center.js';
export * from './options.js';
export { AVATAR_FRAME_IDS } from './frames.js';

const style = new Style(definition);
const credit = '<desc>FamilyStories Avatars by Vedad Taranin and FamilyStories (https://familystories.love), https://creativecommons.org/licenses/by/4.0/ . Adapted from Open Peeps by Pablo Stanley via DiceBear (CC0).</desc>';

// Use the same opening for the portrait, the background and the frame.
export function portrait(options = {}) {
  const { frame = 'classic', shape = 'circle', size = 512, ring = '#be734a', ringDark = '#874d3a' } = options;
  if (!isAvatarFrameId(frame) || !['circle', 'square'].includes(shape)) throw new RangeError('Unknown frame or shape');
  if (!Number.isInteger(size) || size < 24 || size > 4096) throw new RangeError('Use an integer size from 24 to 4096');
  for (const color of [ring, ringDark]) {
    if (typeof color !== 'string' || !/^#[a-f0-9]{6}$/i.test(color)) throw new TypeError('Expected #RRGGBB');
  }
  const recipe = normalizeAvatarRecipe(options);
  const figure = cleanAvatarSvg(new Avatar(style, avatarRecipeToDiceBearOptions(recipe)).toString());
  const { inset, diskSize, innerRadius } = avatarFrameGeometry(size, frame, shape);
  const { under, over } = buildAvatarFrameMarkup(frame, size, { ring, ringDark }, shape);
  const bounds = `x="${inset}" y="${inset}" width="${diskSize}" height="${diskSize}"`;
  const opening = `<rect ${bounds} rx="${innerRadius}"/>`;
  const content = figure.replace(/<svg\b[^>]*>/, `<svg ${bounds} viewBox="40 0 704 704">`);
  return avatarFrameSvgDocument(size, credit + under +
    `<defs><clipPath id="portrait">${opening}</clipPath></defs>` +
    `<g clip-path="url(#portrait)" fill="#${recipe.backgroundColor}">${opening}${content}</g>` + over);
}
