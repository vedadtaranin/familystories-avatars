const AVATAR_CANVAS = 704;
const HEAD_MIDDLE_X = 392;
const FIGURE_WINDOW_X = HEAD_MIDDLE_X - AVATAR_CANVAS / 2;
export const AVATAR_FIGURE_VIEW_BOX = `${FIGURE_WINDOW_X} 0 ${AVATAR_CANVAS} ${AVATAR_CANVAS}`;
export function cleanAvatarSvg(svg) {
    return svg
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
        .replace(/(<clipPath id="clip-[^"]+"><rect) /, `$1 x="${FIGURE_WINDOW_X}" `)
        .replace(/viewBox="[^"]*"/, `viewBox="${AVATAR_FIGURE_VIEW_BOX}"`);
}
