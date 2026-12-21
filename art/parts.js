import { BEARD_ORDER, BEARD_PARTS, INK as BEARD_INK } from './beards.js';
import { GLASSES_ORDER, GLASSES_PARTS, INK as GLASSES_INK } from './glasses.js';
export { BEARD_ORDER, GLASSES_ORDER };
const PLACEMENT = { facialHair: [58, 333], accessories: [190, 243] };
const PROBE_A = '#0a1b2c';
const PROBE_B = '#2c1b0a';
const TEXTURE_OPACITY = '0.45';
const TEXTURE_RIM_WIDTH = '1.4';
const TEXTURE_SHADES = new Set(['#3a2a20', '#9a8f86', '#2c2016', '#b9aea3']);
const color = (name) => ({ type: 'color', name });
const COLOR_KEYS = new Set(['fill', 'stroke', 'stop-color']);
function parseSvg(svg) {
    const root = { children: [] };
    const stack = [root];
    const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g;
    let match;
    let consumed = 0;
    while ((match = tag.exec(svg))) {
        if (svg.slice(consumed, match.index).trim())
            throw new Error(`Unexpected text in part SVG near: ${svg.slice(consumed, match.index + 40)}`);
        consumed = tag.lastIndex;
        const [, closing, name, rawAttributes, selfClosing] = match;
        if (closing) {
            const open = stack.pop();
            if (open.name !== name)
                throw new Error(`Mismatched </${name}> in part SVG.`);
            continue;
        }
        const attributes = {};
        for (const [, key, value] of rawAttributes.matchAll(/([\w:-]+)="([^"]*)"/g))
            attributes[key] = value;
        const element = { name, type: 'element', attributes, children: [] };
        stack[stack.length - 1].children.push(element);
        if (!selfClosing)
            stack.push(element);
    }
    if (stack.length !== 1 || svg.slice(consumed).trim())
        throw new Error('Unclosed or trailing content in part SVG.');
    return root.children;
}
function idMap(elements, prefix) {
    const ids = new Map();
    const visit = (list) => list.forEach((element) => {
        if (element.attributes.id && !ids.has(element.attributes.id))
            ids.set(element.attributes.id, `${prefix}-${ids.size + 1}`);
        visit(element.children);
    });
    visit(elements);
    return ids;
}
function toDefinitionElements(probeA, probeB, { prefix, ink, beardColor }) {
    const idsA = idMap(probeA, prefix);
    const idsB = idMap(probeB, prefix);
    const rename = (value, ids) => value.replace(/url\(#([\w-]+)\)/g, (whole, id) => (ids.has(id) ? `url(#${ids.get(id)})` : whole));
    const walk = (a, b) => a.map((element, index) => {
        const other = b[index];
        if (!other || other.name !== element.name)
            throw new Error(`${prefix}: the drawing changes shape with the colour.`);
        const attributes = {};
        const texture = {};
        for (const [key, value] of Object.entries(element.attributes)) {
            const otherValue = other.attributes[key] ?? '';
            const lower = value.toLowerCase();
            if (key === 'id') {
                attributes.id = idsA.get(value);
            }
            else if (!COLOR_KEYS.has(key)) {
                if (rename(value, idsA) !== rename(otherValue, idsB))
                    throw new Error(`${prefix}: its ${key} changes with the colour.`);
                attributes[key] = rename(value, idsA);
            }
            else if (beardColor && lower === PROBE_A && otherValue.toLowerCase() === PROBE_B) {
                attributes[key] = color('beard');
            }
            else if (beardColor && (value !== otherValue || TEXTURE_SHADES.has(lower))) {
                texture[key] = true;
            }
            else if (lower === ink.toLowerCase()) {
                attributes[key] = color('ink');
            }
            else {
                attributes[key] = rename(value, idsA);
            }
        }
        if (texture.fill) {
            attributes.fill = color('beard');
            attributes.stroke = color('ink');
            attributes['stroke-width'] = TEXTURE_RIM_WIDTH;
            attributes['stroke-opacity'] = TEXTURE_OPACITY;
        }
        if (texture.stroke) {
            attributes.stroke = color('ink');
            attributes['stroke-opacity'] = TEXTURE_OPACITY;
        }
        if (texture['stop-color']) {
            attributes['stop-color'] = color('ink');
            attributes['stop-opacity'] = TEXTURE_OPACITY;
        }
        const converted = { name: element.name, type: 'element', attributes };
        if (element.children.length)
            converted.children = walk(element.children, other.children);
        return converted;
    });
    return walk(probeA, probeB);
}
const MAX_DOTS_PATH = 8000;
function mergeDots(elements) {
    const result = [];
    for (const element of elements) {
        if (element.children)
            element.children = mergeDots(element.children);
        const { cx, cy, r, ...look } = element.attributes;
        const previous = result[result.length - 1];
        if (element.name !== 'circle' || !r) {
            result.push(element);
            continue;
        }
        const dot = `M${Number(cx) - Number(r)} ${cy}a${r} ${r} 0 1 0 ${2 * Number(r)} 0a${r} ${r} 0 1 0 ${-2 * Number(r)} 0`;
        if (previous?.dots && JSON.stringify(previous.look) === JSON.stringify(look) && previous.attributes.d.length < MAX_DOTS_PATH) {
            previous.attributes.d += dot;
        }
        else {
            result.push({ name: 'path', type: 'element', attributes: { d: dot, ...look }, dots: true, look });
        }
    }
    return result.map(({ dots, look, ...element }) => element);
}
function partVariant(svgA, svgB, options, [dx, dy]) {
    return {
        elements: [{
                name: 'g',
                type: 'element',
                attributes: { transform: `translate(${-dx} ${-dy})` },
                children: mergeDots(toDefinitionElements(parseSvg(svgA), parseSvg(svgB), options)),
            }],
    };
}
export function withFamilyStoriesParts(definition) {
    const copy = JSON.parse(JSON.stringify(definition));
    const beards = copy.components.facialHair.variants;
    const glasses = copy.components.accessories.variants;
    for (const { id, draw } of BEARD_PARTS) {
        if (beards[id])
            throw new Error(`Open Peeps already has a beard called ${id}.`);
        beards[id] = partVariant(draw(PROBE_A), draw(PROBE_B), { prefix: `fs-beard-${id}`, ink: BEARD_INK, beardColor: true }, PLACEMENT.facialHair);
    }
    for (const { id, draw } of GLASSES_PARTS) {
        if (glasses[id])
            throw new Error(`Open Peeps already has glasses called ${id}.`);
        const svg = draw();
        glasses[id] = partVariant(svg, svg, { prefix: `fs-glasses-${id}`, ink: GLASSES_INK, beardColor: false }, PLACEMENT.accessories);
    }
    return copy;
}
