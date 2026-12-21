export const OPEN_PEEPS_NATIVE_HAIR = [
    'bangs',
    'cornrows',
    'grayBun',
    'grayMedium',
    'grayShort',
    'mediumBangs2',
    'mohawk',
    'mohawk2',
    'noHair3',
    'short4',
];
export const OPEN_PEEPS_NATIVE_BEARDS = ['full4', 'moustache9'];
const NATIVE_WITH_INK_MASS = new Set(['cornrows']);
export const OPEN_PEEPS_HAIR_RIM = 12;
export const OPEN_PEEPS_BEARD_RIM = 5;
export const OPEN_PEEPS_FINE_BEARD_RIM = 3;
const FINE_BEARDS = new Set(['moustache1', 'moustache4']);
const GLINT_MAX_AREA = 1000;
const GLINT_MAX_THICKNESS = 10;
const GLINTS_AS_MARKS = new Set(['cornrows2']);
const GLINT_MARK_WIDTH = '5';
export const OPEN_PEEPS_FABRIC_HEADWEAR = ['hatHip'];
const FABRIC_HEADWEAR = new Set(OPEN_PEEPS_FABRIC_HEADWEAR);
const CURLY_INSIDE_PICTURE = new Set(['longAfro']);
const CURL_INSET = 26;
const CURL_STEP = 44;
const CURL_BULGE = 0.62;
const FINE_RIM_IN_HAIR = new Map([
    ['twists', { rim: 5, hairArea: 'M100 40H660V292L560 302L480 302L400 322L330 352L300 396L150 396Z' }],
]);
const color = (name) => ({ type: 'color', name });
function cropEllipseFor(definition, component) {
    const canvas = definition.canvas;
    const placement = canvas.elements.find((element) => element.type === 'component' && element.name === component);
    const transform = String(placement?.attributes?.transform ?? '');
    const numbers = (transform.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    let [scaleX, scaleY, offsetX, offsetY] = [1, 1, 0, 0];
    if (transform.startsWith('matrix')) {
        [scaleX, , , scaleY, offsetX, offsetY] = numbers;
    }
    else if (transform.startsWith('translate')) {
        [offsetX, offsetY] = [numbers[0] ?? 0, numbers[1] ?? 0];
    }
    const radius = Math.min(canvas.width, canvas.height) / 2;
    const round = (value) => Math.round(value * 100) / 100;
    return {
        cx: round((canvas.width / 2 - offsetX) / scaleX),
        cy: round((canvas.height / 2 - offsetY) / scaleY),
        rx: round(radius / scaleX),
        ry: round(radius / scaleY),
    };
}
function cropBand(crop, clipId, rim) {
    return {
        name: 'ellipse',
        type: 'element',
        attributes: {
            cx: String(crop.cx),
            cy: String(crop.cy),
            rx: String(crop.rx),
            ry: String(crop.ry),
            fill: 'none',
            stroke: color('ink'),
            'stroke-width': String(rim * 2),
            'clip-path': `url(#${clipId})`,
        },
    };
}
function clipDefinition(id, d, rule) {
    return {
        name: 'defs',
        type: 'element',
        children: [{
                name: 'clipPath',
                type: 'element',
                attributes: { id },
                children: [{
                        name: 'path',
                        type: 'element',
                        attributes: { d, ...(typeof rule === 'string' ? { 'clip-rule': rule } : {}) },
                    }],
            }],
    };
}
function fillName(value, inherited) {
    if (value && typeof value === 'object' && 'name' in value)
        return String(value.name);
    return typeof value === 'string' ? value : inherited;
}
function tintedShape(original, rule, id, rim, colorName, crop, glintsAsMarks) {
    const ruleAttributes = typeof rule === 'string' ? { 'fill-rule': rule } : {};
    const { glints, solid, marks } = rule === 'evenodd'
        ? glintsOf(original, GLINT_MAX_AREA, GLINT_MAX_THICKNESS)
        : { glints: null, solid: original, marks: null };
    const d = glints && glintsAsMarks ? solid : original;
    const glintFill = !glints ? [] : glintsAsMarks
        ? [
            { name: 'path', type: 'element', attributes: { d: glints, fill: color(colorName) } },
            {
                name: 'path',
                type: 'element',
                attributes: { d: marks, fill: 'none', stroke: color('ink'), 'stroke-width': GLINT_MARK_WIDTH, 'stroke-linecap': 'round' },
            },
        ]
        : [{ name: 'path', type: 'element', attributes: { d: glints, fill: color(colorName) } }];
    return [
        clipDefinition(id, d, rule),
        { name: 'path', type: 'element', attributes: { d, ...ruleAttributes, fill: color(colorName) } },
        ...glintFill,
        {
            name: 'path',
            type: 'element',
            attributes: {
                d,
                fill: 'none',
                stroke: color('ink'),
                'stroke-width': String(rim * 2),
                'stroke-linejoin': 'round',
                'clip-path': `url(#${id})`,
            },
        },
        cropBand(crop, id, rim),
    ];
}
function tintInk(elements, context, inherited) {
    const result = [];
    for (const element of elements) {
        const attributes = element.attributes ?? {};
        const fill = fillName(attributes.fill, inherited);
        if (element.name === 'path' && fill === 'ink' && typeof attributes.d === 'string') {
            const id = `${context.idPrefix}-${context.counter.next++}`;
            result.push(...tintedShape(attributes.d, attributes['fill-rule'], id, context.rim, context.colorName, context.crop, Boolean(context.glintsAsMarks)));
        }
        else if (element.name === 'g' && element.children) {
            const { fill: groupFill, ...groupAttributes } = attributes;
            const children = tintInk(element.children, context, fill).map((child) => (groupFill !== undefined && child.name === 'path' && child.attributes && child.attributes.fill === undefined && child.attributes.stroke === undefined
                ? { ...child, attributes: { ...child.attributes, fill: groupFill } }
                : child));
            result.push({ ...element, attributes: groupAttributes, children });
        }
        else {
            result.push(element);
        }
    }
    return result;
}
function bandColoredShapes(elements, context, inherited) {
    const result = [];
    for (const element of elements) {
        const attributes = element.attributes ?? {};
        const fill = fillName(attributes.fill, inherited);
        if (element.name === 'path' && fill === context.colorName && typeof attributes.d === 'string') {
            const id = `${context.idPrefix}-${context.counter.next++}`;
            result.push(clipDefinition(id, attributes.d, attributes['fill-rule']), element, cropBand(context.crop, id, context.rim));
        }
        else if (element.children) {
            result.push({ ...element, children: bandColoredShapes(element.children, context, fill) });
        }
        else {
            result.push(element);
        }
    }
    return result;
}
function curlInsidePicture(d, crop) {
    const [outline] = splitOutlines(parsePath(d));
    const points = flatten(outline, 12);
    const limit = Math.min(crop.rx, crop.ry) - CURL_INSET;
    const isOutside = ([x, y]) => Math.hypot(x - crop.cx, y - crop.cy) > limit;
    const start = points.findIndex((point) => !isOutside(point));
    if (start < 0)
        return d;
    const ring = [...points.slice(start), ...points.slice(0, start)];
    const angle = ([x, y]) => Math.atan2(y - crop.cy, x - crop.cx);
    const wrap = (value) => {
        let result = value;
        while (result <= -Math.PI)
            result += 2 * Math.PI;
        while (result > Math.PI)
            result -= 2 * Math.PI;
        return result;
    };
    const round = (value) => Math.round(value * 10) / 10;
    let path = `M${round(ring[0][0])} ${round(ring[0][1])}`;
    let index = 1;
    while (index < ring.length) {
        if (!isOutside(ring[index])) {
            path += `L${round(ring[index][0])} ${round(ring[index][1])}`;
            index += 1;
            continue;
        }
        const first = index;
        while (index < ring.length && isOutside(ring[index]))
            index += 1;
        const last = index - 1;
        const before = ring[first - 1];
        const after = ring[(last + 1) % ring.length];
        const from = angle(before);
        let span = wrap(angle(after) - from);
        if (Math.sign(wrap(angle(ring[Math.floor((first + last) / 2)]) - from)) !== Math.sign(span)) {
            span = span > 0 ? span - 2 * Math.PI : span + 2 * Math.PI;
        }
        const count = Math.max(2, Math.round((Math.abs(span) * limit) / CURL_STEP));
        const arc = Array.from({ length: count + 1 }, (_, step) => {
            const at = from + (span * step) / count;
            return [crop.cx + Math.cos(at) * limit, crop.cy + Math.sin(at) * limit];
        });
        path += `L${round(arc[0][0])} ${round(arc[0][1])}`;
        for (let step = 1; step < arc.length; step += 1) {
            const radius = Math.hypot(arc[step][0] - arc[step - 1][0], arc[step][1] - arc[step - 1][1]) * CURL_BULGE * (0.85 + (0.3 * ((step * 7) % 5)) / 4);
            path += `A${round(radius)} ${round(radius)} 0 0 ${span > 0 ? 1 : 0} ${round(arc[step][0])} ${round(arc[step][1])}`;
        }
        if (last + 1 < ring.length)
            path += `L${round(after[0])} ${round(after[1])}`;
        index = last + 2;
    }
    return `${path}Z`;
}
function fineRimInHair(elements, idPrefix, rim, hairArea) {
    const hairClip = `${idPrefix}-hair-area`;
    const restClip = `${idPrefix}-rest-area`;
    const result = [{
            name: 'defs',
            type: 'element',
            children: [
                { name: 'clipPath', type: 'element', attributes: { id: hairClip }, children: [{ name: 'path', type: 'element', attributes: { d: hairArea } }] },
                {
                    name: 'clipPath',
                    type: 'element',
                    attributes: { id: restClip },
                    children: [{ name: 'path', type: 'element', attributes: { d: `M0 0H733V921H0Z${hairArea}`, 'clip-rule': 'evenodd' } }],
                },
            ],
        }];
    for (const element of elements) {
        const clip = element.attributes?.['clip-path'];
        const isRim = element.name === 'path' && element.attributes?.fill === 'none' && typeof clip === 'string' && clip.startsWith(`url(#${idPrefix}-`);
        if (!isRim) {
            result.push(element);
            continue;
        }
        result.push({ name: 'g', type: 'element', attributes: { 'clip-path': `url(#${hairClip})` }, children: [{ ...element, attributes: { ...element.attributes, 'stroke-width': String(rim * 2) } }] }, { name: 'g', type: 'element', attributes: { 'clip-path': `url(#${restClip})` }, children: [element] });
    }
    return result;
}
function renameColor(elements, from, to) {
    return elements.map((element) => {
        const attributes = element.attributes ? { ...element.attributes } : undefined;
        if (attributes) {
            for (const key of ['fill', 'stroke']) {
                if (fillName(attributes[key], undefined) === from && typeof attributes[key] === 'object') {
                    attributes[key] = color(to);
                }
            }
        }
        return {
            ...element,
            ...(attributes ? { attributes } : {}),
            ...(element.children ? { children: renameColor(element.children, from, to) } : {}),
        };
    });
}
export function remixOpenPeepsDefinition(definition, extraNativeHair = []) {
    const remixed = JSON.parse(JSON.stringify(definition));
    const components = remixed.components;
    const colors = remixed.colors;
    colors.beard = JSON.parse(JSON.stringify(colors.headContrast));
    const headCrop = cropEllipseFor(remixed, 'head');
    const beardCrop = cropEllipseFor(remixed, 'facialHair');
    const nativeHair = new Set([...OPEN_PEEPS_NATIVE_HAIR, ...extraNativeHair]);
    for (const [name, variant] of Object.entries(components.head.variants)) {
        const context = {
            idPrefix: `fs-hair-${name}`,
            rim: OPEN_PEEPS_HAIR_RIM,
            colorName: FABRIC_HEADWEAR.has(name) ? 'clothing' : 'headContrast',
            crop: headCrop,
            counter: { next: 0 },
            glintsAsMarks: GLINTS_AS_MARKS.has(name),
        };
        if (CURLY_INSIDE_PICTURE.has(name)) {
            const ink = variant.elements.find((element) => fillName(element.attributes?.fill, undefined) === 'ink');
            if (typeof ink?.attributes?.d !== 'string')
                throw new Error(`${name} changed: its ink drawing was not found.`);
            ink.attributes.d = curlInsidePicture(ink.attributes.d, headCrop);
        }
        if (!nativeHair.has(name)) {
            variant.elements = tintInk(variant.elements, context, undefined);
            const fine = FINE_RIM_IN_HAIR.get(name);
            if (fine)
                variant.elements = fineRimInHair(variant.elements, context.idPrefix, fine.rim, fine.hairArea);
        }
        else if (NATIVE_WITH_INK_MASS.has(name)) {
            variant.elements = tintInk(bandColoredShapes(variant.elements, context, undefined), context, undefined);
        }
        else {
            variant.elements = bandColoredShapes(variant.elements, context, undefined);
        }
    }
    const nativeBeards = new Set(OPEN_PEEPS_NATIVE_BEARDS);
    for (const [name, variant] of Object.entries(components.facialHair.variants)) {
        const context = {
            idPrefix: `fs-beard-${name}`,
            rim: FINE_BEARDS.has(name) ? OPEN_PEEPS_FINE_BEARD_RIM : OPEN_PEEPS_BEARD_RIM,
            colorName: 'beard',
            crop: beardCrop,
            counter: { next: 0 },
        };
        variant.elements = nativeBeards.has(name)
            ? bandColoredShapes(renameColor(variant.elements, 'headContrast', 'beard'), context, undefined)
            : tintInk(variant.elements, context, undefined);
    }
    remixed.$comment = 'Generated by scripts/generate-open-peeps-tintable.js from openPeepsDefinition.json (Open Peeps by Pablo Stanley, CC0 1.0): every hairstyle and beard takes a colour. Do not edit by hand.';
    return remixed;
}
const ARGUMENTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function parsePath(d) {
    const tokens = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) ?? [];
    const commands = [];
    let index = 0;
    let command = null;
    let x = 0;
    let y = 0;
    let startX = 0;
    let startY = 0;
    const next = () => Number(tokens[index++]);
    const flag = () => {
        const token = tokens[index];
        if (token.length > 1 && /^[01]/.test(token)) {
            tokens[index] = token.slice(1);
            return Number(token[0]);
        }
        index += 1;
        return Number(token);
    };
    while (index < tokens.length) {
        if (/[a-zA-Z]/.test(tokens[index]))
            command = tokens[index++];
        if (command === null)
            throw new Error('A path must start with a command.');
        const upper = command.toUpperCase();
        const relative = command !== upper;
        if (upper === 'Z') {
            commands.push({ c: 'Z', p: [] });
            x = startX;
            y = startY;
            command = null;
            continue;
        }
        const args = upper === 'A'
            ? [next(), next(), next(), flag(), flag(), next(), next()]
            : Array.from({ length: ARGUMENTS[upper] }, next);
        const offset = (value, position) => value + (relative ? (position % 2 ? y : x) : 0);
        if (upper === 'M') {
            [x, y] = [offset(args[0], 0), offset(args[1], 1)];
            [startX, startY] = [x, y];
            commands.push({ c: 'M', p: [x, y] });
            command = relative ? 'l' : 'L';
            continue;
        }
        if (upper === 'H') {
            x = relative ? x + args[0] : args[0];
            commands.push({ c: 'L', p: [x, y] });
            continue;
        }
        if (upper === 'V') {
            y = relative ? y + args[0] : args[0];
            commands.push({ c: 'L', p: [x, y] });
            continue;
        }
        const absolute = upper === 'A'
            ? [...args.slice(0, 5), offset(args[5], 0), offset(args[6], 1)]
            : args.map(offset);
        commands.push({ c: upper, p: absolute });
        [x, y] = [absolute[absolute.length - 2], absolute[absolute.length - 1]];
    }
    return commands;
}
function splitOutlines(commands) {
    const outlines = [];
    for (const command of commands) {
        if (command.c === 'M')
            outlines.push([command]);
        else
            outlines[outlines.length - 1]?.push(command);
    }
    return outlines;
}
function serialize(outline) {
    const number = (value) => String(Math.round(value * 100) / 100);
    return outline.map((command) => command.c + command.p.map(number).join(' ')).join('');
}
function arcPoints(x1, y1, args, steps) {
    let [rx, ry] = [Math.abs(args[0]), Math.abs(args[1])];
    const [, , rotation, large, sweep, x2, y2] = args;
    if (!rx || !ry)
        return [[x2, y2]];
    const phi = (rotation * Math.PI) / 180;
    const cos = Math.cos(phi);
    const sin = Math.sin(phi);
    const dx = (x1 - x2) / 2;
    const dy = (y1 - y2) / 2;
    const x1p = cos * dx + sin * dy;
    const y1p = -sin * dx + cos * dy;
    const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lambda > 1) {
        rx *= Math.sqrt(lambda);
        ry *= Math.sqrt(lambda);
    }
    const sign = large === sweep ? -1 : 1;
    const numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
    const factor = sign * Math.sqrt(Math.max(0, numerator / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
    const cxp = (factor * rx * y1p) / ry;
    const cyp = (-factor * ry * x1p) / rx;
    const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
    const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
    const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const start = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let delta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!sweep && delta > 0)
        delta -= 2 * Math.PI;
    else if (sweep && delta < 0)
        delta += 2 * Math.PI;
    return Array.from({ length: steps }, (_, step) => {
        const t = start + (delta * (step + 1)) / steps;
        return [
            cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin,
            cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos,
        ];
    });
}
function flatten(outline, steps = 8) {
    const points = [];
    let x = 0;
    let y = 0;
    let cubic = null;
    let quadratic = null;
    for (const { c, p } of outline) {
        if (c === 'Z')
            continue;
        if (c === 'M' || c === 'L' || c === 'T' && !quadratic) {
            [x, y] = [p[0], p[1]];
            points.push([x, y]);
            cubic = null;
            quadratic = null;
            continue;
        }
        if (c === 'C' || c === 'S') {
            const [x1, y1] = c === 'C' ? [p[0], p[1]] : cubic ? [2 * x - cubic[0], 2 * y - cubic[1]] : [x, y];
            const [x2, y2, ex, ey] = c === 'C' ? p.slice(2) : p;
            for (let step = 1; step <= steps; step += 1) {
                const t = step / steps;
                const u = 1 - t;
                points.push([
                    u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex,
                    u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey,
                ]);
            }
            cubic = [x2, y2];
            quadratic = null;
            [x, y] = [ex, ey];
            continue;
        }
        if (c === 'Q' || c === 'T') {
            const [x1, y1] = c === 'Q' ? [p[0], p[1]] : quadratic ? [2 * x - quadratic[0], 2 * y - quadratic[1]] : [x, y];
            const [ex, ey] = c === 'Q' ? [p[2], p[3]] : [p[0], p[1]];
            for (let step = 1; step <= steps; step += 1) {
                const t = step / steps;
                const u = 1 - t;
                points.push([u * u * x + 2 * u * t * x1 + t * t * ex, u * u * y + 2 * u * t * y1 + t * t * ey]);
            }
            quadratic = [x1, y1];
            cubic = null;
            [x, y] = [ex, ey];
            continue;
        }
        if (c === 'A') {
            points.push(...arcPoints(x, y, p, steps));
            [x, y] = [p[5], p[6]];
            cubic = null;
            quadratic = null;
        }
    }
    return points;
}
function area(points) {
    let sum = 0;
    for (let index = 0; index < points.length; index += 1) {
        const [x1, y1] = points[index];
        const [x2, y2] = points[(index + 1) % points.length];
        sum += x1 * y2 - x2 * y1;
    }
    return Math.abs(sum) / 2;
}
function perimeter(points) {
    let sum = 0;
    for (let index = 0; index < points.length; index += 1) {
        const [x1, y1] = points[index];
        const [x2, y2] = points[(index + 1) % points.length];
        sum += Math.hypot(x2 - x1, y2 - y1);
    }
    return sum;
}
function contains(polygon, [x, y]) {
    let inside = false;
    for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
        const [xi, yi] = polygon[index];
        const [xj, yj] = polygon[previous];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
            inside = !inside;
    }
    return inside;
}
function glintsOf(d, maxArea, maxThickness) {
    const outlines = splitOutlines(parsePath(d));
    const polygons = outlines.map((outline) => flatten(outline));
    const isGlint = outlines.map((_, index) => {
        const polygon = polygons[index];
        if (polygon.length < 3)
            return false;
        const depth = polygons.filter((other, otherIndex) => otherIndex !== index && other.length > 2 && contains(other, polygon[0])).length;
        if (depth % 2 === 0)
            return false;
        const size = area(polygon);
        return size < maxArea && (2 * size) / perimeter(polygon) < maxThickness;
    });
    const glints = outlines.filter((_, index) => isGlint[index]);
    return {
        glints: glints.length ? glints.map(serialize).join('') : null,
        solid: outlines.filter((_, index) => !isGlint[index]).map(serialize).join(''),
        marks: glints.length ? polygons.filter((_, index) => isGlint[index]).map(lengthwiseStroke).join('') : null,
    };
}
function lengthwiseStroke(polygon) {
    let best = [polygon[0], polygon[0]];
    let longest = -1;
    for (let i = 0; i < polygon.length; i += 1) {
        for (let j = i + 1; j < polygon.length; j += 1) {
            const length = Math.hypot(polygon[j][0] - polygon[i][0], polygon[j][1] - polygon[i][1]);
            if (length > longest) {
                longest = length;
                best = [polygon[i], polygon[j]];
            }
        }
    }
    const round = (value) => Math.round(value * 10) / 10;
    return `M${round(best[0][0])} ${round(best[0][1])}L${round(best[1][0])} ${round(best[1][1])}`;
}
