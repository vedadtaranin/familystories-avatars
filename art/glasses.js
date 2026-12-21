export const INK = '#1a120c';
const f = (v) => String(Math.round(v * 10) / 10);
const outline = (d, sw = 8, color = INK, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shine = (d, sw = 5, color = '#ffffff', opacity = 0.85) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" opacity="${opacity}"/>`;
const rrect = (cx, cy, w, h, r) => `M${f(cx - w / 2 + r)} ${f(cy - h / 2)}H${f(cx + w / 2 - r)}Q${f(cx + w / 2)} ${f(cy - h / 2)} ${f(cx + w / 2)} ${f(cy - h / 2 + r)}V${f(cy + h / 2 - r)}Q${f(cx + w / 2)} ${f(cy + h / 2)} ${f(cx + w / 2 - r)} ${f(cy + h / 2)}H${f(cx - w / 2 + r)}Q${f(cx - w / 2)} ${f(cy + h / 2)} ${f(cx - w / 2)} ${f(cy + h / 2 - r)}V${f(cy - h / 2 + r)}Q${f(cx - w / 2)} ${f(cy - h / 2)} ${f(cx - w / 2 + r)} ${f(cy - h / 2)}Z`;
const circle = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0Z`;
const ellipse = (cx, cy, rx, ry) => `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;
function roundedPolygon(points, r) {
    const n = points.length;
    const norm = ([x, y]) => { const len = Math.hypot(x, y) || 1; return [x / len, y / len]; };
    let d = '';
    for (let i = 0; i < n; i += 1) {
        const prev = points[(i - 1 + n) % n];
        const curr = points[i];
        const next = points[(i + 1) % n];
        const toPrev = norm([prev[0] - curr[0], prev[1] - curr[1]]);
        const toNext = norm([next[0] - curr[0], next[1] - curr[1]]);
        const p1 = [curr[0] + toPrev[0] * r, curr[1] + toPrev[1] * r];
        const p2 = [curr[0] + toNext[0] * r, curr[1] + toNext[1] * r];
        d += i === 0 ? `M${f(p1[0])} ${f(p1[1])}` : `L${f(p1[0])} ${f(p1[1])}`;
        d += `Q${f(curr[0])} ${f(curr[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return `${d}Z`;
}
const wayfarerLens = (cx, cy, wTop, wBottom, h) => roundedPolygon([
    [cx - wTop / 2, cy - h / 2],
    [cx + wTop / 2, cy - h / 2],
    [cx + wBottom / 2, cy + h / 2],
    [cx - wBottom / 2, cy + h / 2],
], 10);
const halfRimEye = (cx, cy, w, h, domeSw, lineSw) => {
    const rx = w / 2, ry = h / 2;
    const dome = `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(cy)}`;
    const bottom = `M${f(cx - rx)} ${f(cy)}Q${f(cx)} ${f(cy + 10)} ${f(cx + rx)} ${f(cy)}`;
    const ticks = `M${f(cx - rx)} ${f(cy)}l0 7M${f(cx + rx)} ${f(cy)}l0 7`;
    return outline(dome, domeSw) + outline(bottom, lineSw) + outline(ticks, lineSw);
};
const ARMS = (sw = 7, color = INK) => outline('M358 364L292 372', sw, color) + outline('M568 362L592 358', sw, color);
const BRIDGE = (sw = 7, color = INK) => outline('M453 366Q468 354 487 366', sw, color);
const DARK_METAL = '#3a352f';
const oldFillPath = (d, fill, sw = 10) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const oldStrokePath = (d, sw = 7, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oldRrect = (cx, cy, w, h, r) => `M${cx - w / 2 + r} ${cy - h / 2}H${cx + w / 2 - r}Q${cx + w / 2} ${cy - h / 2} ${cx + w / 2} ${cy - h / 2 + r}V${cy + h / 2 - r}Q${cx + w / 2} ${cy + h / 2} ${cx + w / 2 - r} ${cy + h / 2}H${cx - w / 2 + r}Q${cx - w / 2} ${cy + h / 2} ${cx - w / 2} ${cy + h / 2 - r}V${cy - h / 2 + r}Q${cx - w / 2} ${cy - h / 2} ${cx - w / 2 + r} ${cy - h / 2}Z`;
const oldLensPair = (shape, sw = 8, color = INK, fill = 'none') => `<path d="${shape(405, 372, 96)}${shape(527, 372, 80)}" fill="${fill}" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const oldBridge = (sw = 7, color = INK) => oldStrokePath('M453 366Q468 354 487 366', sw, color);
const oldArms = (sw = 7, color = INK) => oldStrokePath('M358 364L292 372', sw, color) + oldStrokePath('M568 362L592 358', sw, color);
const butterflyStroke = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const BUTTERFLY_NEAR = [[458, 352], [426, 340], [386, 331], [344, 318], [336, 336], [342, 368], [358, 400], [396, 414], [436, 408], [458, 388]];
const BUTTERFLY_FAR = [[487, 353], [514, 343], [548, 334], [580, 322], [584, 342], [578, 372], [562, 400], [530, 410], [500, 402], [487, 384]];
function smooth(points, closed = true, tension = 1) {
    const n = points.length;
    const at = (i) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(points[0][0])} ${f(points[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i += 1) {
        const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
        const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
        d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? `${d}Z` : d;
}
let gradSerial = 0;
export const GLASSES_PARTS = [
    { id: 'classicSquare', name: 'Klassisch eckig', draw: () => oldLensPair((x, y, w) => oldRrect(x, y, w, 64, 14), 7) + oldBridge() + oldArms() },
    { id: 'narrowRectangle', name: 'Schmal rechteckig', draw: () => outline(rrect(405, 372, 102, 42, 8) + rrect(527, 372, 86, 40, 7), 7.5) + BRIDGE(7) + ARMS(7) },
    { id: 'softSquare', name: 'Weiche Eckform', draw: () => outline(rrect(405, 372, 104, 66, 30) + rrect(527, 372, 88, 58, 26), 9) + BRIDGE() + ARMS() },
    {
        id: 'ovalMetal',
        name: 'Ovale Metallfassung',
        draw: () => {
            const METAL = '#5b6672';
            return outline(ellipse(405, 372, 50, 44) + ellipse(527, 372, 42, 36), 5, METAL) + BRIDGE(4, METAL) + ARMS(4, METAL);
        },
    },
    { id: 'rimless', name: 'Randlos', draw: () => oldLensPair((x, y, w) => oldRrect(x, y, w, 60, 22), 3, '#8a7f76') + oldBridge(5) + oldArms(5) },
    { id: 'halfRim', name: 'Halbrandbrille', draw: () => halfRimEye(405, 372, 100, 64, 13, 3) + halfRimEye(527, 372, 82, 56, 11, 3) + BRIDGE(6) + ARMS(6) },
    { id: 'largeMetal', name: 'Große Metallfassung', draw: () => outline(rrect(405, 372, 108, 68, 6) + rrect(527, 372, 90, 58, 5), 5) + BRIDGE(5) + ARMS(5) },
    {
        id: 'hornRimmed',
        name: 'Hornbrille (m)',
        draw: () => oldLensPair((x, y, w) => oldRrect(x, y, w + 6, 62, 10), 15) + oldBridge(11) + oldArms(10),
    },
    {
        id: 'halfMoonReading',
        name: 'Halbmond-Lesebrille',
        draw: () => `<path d="M360 392H450Q450 426 405 428Q360 426 360 392ZM488 392H566Q566 424 527 426Q488 424 488 392Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`
            + oldStrokePath('M450 396Q468 386 488 396', 6) + oldStrokePath('M360 394L292 380', 6) + oldStrokePath('M566 394L592 388', 6),
    },
    {
        id: 'withChain',
        name: 'Mit Brillenkette',
        draw: () => oldLensPair((x, y, w) => oldRrect(x, y, w, 62, 20), 7) + oldBridge() + oldArms()
            + `<path d="M296 374C286 460 300 560 340 640" fill="none" stroke="#c9a24a" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>`,
    },
    {
        id: 'hexagonal',
        name: 'Sechseckig',
        draw: () => {
            const hexLens = (cx, cy, w, h) => roundedPolygon([
                [cx - w * 0.28, cy - h / 2], [cx + w * 0.28, cy - h / 2],
                [cx + w / 2, cy], [cx + w * 0.28, cy + h / 2],
                [cx - w * 0.28, cy + h / 2], [cx - w / 2, cy],
            ], 7);
            return outline(hexLens(405, 372, 96, 62) + hexLens(527, 372, 80, 54), 5, DARK_METAL) + BRIDGE(5, DARK_METAL) + ARMS(5, DARK_METAL);
        },
    },
    {
        id: 'delicateOvalGold',
        name: 'Zart oval, gold (w)',
        draw: () => oldLensPair((x, y, w) => `M${x - w * 0.45} ${y}a${w * 0.45} ${w * 0.32} 0 1 0 ${w * 0.9} 0a${w * 0.45} ${w * 0.32} 0 1 0 ${-w * 0.9} 0Z`, 5, '#c9a24a')
            + oldBridge(4, '#c9a24a') + oldArms(4, '#c9a24a'),
    },
    { id: 'tinyRound', name: 'Sehr klein und rund', draw: () => outline(circle(405, 372, 23) + circle(527, 372, 20), 4, DARK_METAL) + BRIDGE(3, DARK_METAL) + ARMS(3, DARK_METAL) },
    {
        id: 'smallRoundThickRim',
        name: 'Klein und rund, dicker Rand',
        draw: () => outline(circle(405, 372, 23) + circle(527, 372, 20), 10.5, INK) + BRIDGE(9.5, INK) + ARMS(8, INK),
    },
    {
        id: 'browline',
        name: 'Browline (m)',
        draw: () => `<path d="M356 348H454V362Q430 356 405 358Q380 356 356 362Z M486 348H570V360Q548 354 527 356Q506 354 486 360Z" fill="${INK}"/>`
            + oldLensPair((x, y, w) => oldRrect(x, y + 4, w, 60, 18), 4) + oldBridge(6) + oldArms(8),
    },
    {
        id: 'panto',
        name: 'Panto (m)',
        draw: () => `<path d="M360 352H450Q454 410 405 412Q356 410 360 352ZM488 352H568Q570 406 527 408Q486 406 488 352Z" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`
            + oldStrokePath('M450 360Q468 346 488 360', 7) + oldArms(8),
    },
    {
        id: 'aviator',
        name: 'Pilotenbrille (m)',
        draw: () => `<path d="M358 350H452Q456 400 420 414Q370 420 360 380Z M488 350H570Q572 396 544 410Q500 414 490 382Z" fill="none" stroke="#8a7f76" stroke-width="6" stroke-linejoin="round"/>`
            + oldStrokePath('M452 352Q470 344 488 352M454 360Q470 356 486 360', 5, '#8a7f76') + oldArms(5, '#8a7f76'),
    },
    {
        id: 'coloredFrame',
        name: 'Farbige Fassung (w)',
        draw: () => oldLensPair((x, y, w) => oldRrect(x, y, w + 8, 66, 26), 11, '#b85a2c') + oldBridge(9, '#b85a2c') + oldArms(8, '#b85a2c'),
    },
    {
        id: 'bigRound',
        name: 'Groß und rund (w)',
        draw: () => oldLensPair((x, y, w) => `M${x - w * 0.62} ${y}a${w * 0.62} ${w * 0.62} 0 1 0 ${w * 1.24} 0a${w * 0.62} ${w * 0.62} 0 1 0 ${-w * 1.24} 0Z`, 6)
            + oldStrokePath('M464 366Q470 358 478 366', 6) + oldArms(6),
    },
    {
        id: 'butterfly',
        name: 'Schmetterling (w)',
        draw: () => butterflyStroke(smooth(BUTTERFLY_NEAR) + smooth(BUTTERFLY_FAR), 9)
            + butterflyStroke('M458 362Q472 352 487 362', 8)
            + butterflyStroke('M340 330L292 368', 8) + butterflyStroke('M582 330L594 326', 8),
    },
    {
        id: 'catEye',
        name: 'Katzenauge (w)',
        draw: () => `<path d="M356 352Q400 336 452 350Q454 392 422 404Q380 412 360 388Q350 372 356 352ZM486 350Q530 338 574 348Q576 384 548 400Q512 408 492 386Q484 370 486 350Z" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`
            + oldStrokePath('M356 352L346 340M574 348L584 336', 9) + oldBridge() + oldArms(),
    },
    {
        id: 'wayfarerSun',
        name: 'Wayfarer-Sonnenbrille',
        draw: () => {
            const near = wayfarerLens(405, 372, 112, 88, 64);
            const far = wayfarerLens(527, 372, 92, 72, 56);
            return outline(near + far, 9, INK, '#2b2f36')
                + shine('M372 352q16 -8 26 -2', 5)
                + shine('M497 354q12 -6 20 -2', 4)
                + BRIDGE(9) + ARMS(9);
        },
    },
    {
        id: 'squareGradientSun',
        name: 'Eckige Sonnenbrille mit Verlauf',
        draw: () => {
            const id = `fsGradR11_${gradSerial += 1}`;
            const defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14181f"/><stop offset="1" stop-color="#8b95a3"/></linearGradient></defs>`;
            const near = `<path d="${rrect(405, 372, 120, 70, 10)}" fill="url(#${id})" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
            const far = `<path d="${rrect(527, 372, 98, 60, 8)}" fill="url(#${id})" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
            return defs + near + far
                + shine('M368 348q22 -10 36 -2', 5)
                + shine('M497 352q16 -7 26 -2', 4)
                + BRIDGE(9)
                + ARMS(9);
        },
    },
    {
        id: 'aviatorGradient',
        name: 'Pilotenbrille mit Verlauf',
        draw: () => {
            const GOLD = '#c9a24a';
            const nearTear = 'M358 350H452Q456 400 420 414Q370 420 360 380Z';
            const farTear = 'M488 350H570Q572 396 544 410Q500 414 490 382Z';
            const nearTop = 'M358 350H452Q455 378 440 386Q400 392 366 380Q359 366 358 350Z';
            const farTop = 'M488 350H570Q572 374 556 384Q516 390 494 380Q489 366 488 350Z';
            return outline(nearTear + farTear, 5, GOLD, '#6b4a35')
                + `<path d="${nearTop}${farTop}" fill="#161c24" opacity="0.82"/>`
                + shine('M372 358q14 -7 24 -2', 4)
                + shine('M500 360q10 -5 18 -2', 3)
                + outline('M453 358Q468 348 487 358', 5, GOLD)
                + outline('M456 366Q468 360 484 366', 3, GOLD)
                + ARMS(4, GOLD);
        },
    },
    {
        id: 'clubmasterSun',
        name: 'Clubmaster-Sonnenbrille',
        draw: () => {
            const METAL = '#5b6672';
            const near = rrect(405, 376, 96, 60, 18);
            const far = rrect(527, 376, 80, 60, 18);
            const browBand = (cx, w, topY, r, bandH, arch) => {
                const left = cx - w / 2, right = cx + w / 2;
                return `M${f(left + r)} ${f(topY)}H${f(right - r)}Q${f(right)} ${f(topY)} ${f(right)} ${f(topY + r)}L${f(right)} ${f(topY + bandH)}Q${f(cx)} ${f(topY + bandH - arch)} ${f(left)} ${f(topY + bandH)}L${f(left)} ${f(topY + r)}Q${f(left)} ${f(topY)} ${f(left + r)} ${f(topY)}Z`;
            };
            const brow = browBand(405, 96, 346, 18, 26, 6) + browBand(527, 80, 346, 18, 23, 5);
            return `<path d="${near}${far}" fill="#241b20" stroke="${METAL}" stroke-width="5" stroke-linejoin="round"/>`
                + `<path d="${brow}" fill="${INK}"/>`
                + shine('M374 368q14 -6 22 -2', 4)
                + shine('M499 370q10 -5 18 -2', 3)
                + BRIDGE(6, METAL)
                + ARMS(6, METAL);
        },
    },
    {
        id: 'oversizedRound',
        name: 'Übergroße Runde (w)',
        draw: () => outline(circle(405, 372, 66) + circle(527, 372, 54), 4, '#2a1f26', '#4a3a42')
            + shine('M368 344q20 -11 34 -3', 5)
            + shine('M496 347q15 -8 26 -3', 4)
            + BRIDGE(4, '#2a1f26') + ARMS(4, '#2a1f26'),
    },
    {
        id: 'roundSun',
        name: 'Runde Sonnenbrille',
        draw: () => oldLensPair((x, y, w) => `M${x - w / 2} ${y}a${w / 2} ${w / 2} 0 1 0 ${w} 0a${w / 2} ${w / 2} 0 1 0 ${-w} 0Z`, 6, INK, INK)
            + `<path d="M392 352q10 -6 18 -2M514 352q8 -5 14 -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` + oldBridge(6) + oldArms(6),
    },
    {
        id: 'sportGlasses',
        name: 'Sportbrille',
        draw: () => `<path d="M352 350Q470 330 588 350Q590 392 548 402Q500 408 476 384Q466 378 456 384Q430 408 384 400Q350 392 352 350Z" fill="#7c8fb0" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="M372 360q60 -12 110 -6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>`
            + oldArms(9),
    },
    {
        id: 'monocle',
        name: 'Monokel',
        draw: () => `<circle cx="527" cy="372" r="40" fill="none" stroke="${INK}" stroke-width="7"/><path d="M548 404C560 460 540 540 520 600" fill="none" stroke="#c9a24a" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>`,
    },
];
export const GLASSES_ORDER = [
    'glasses', 'classicSquare', 'narrowRectangle', 'softSquare',
    'glasses2', 'ovalMetal', 'rimless', 'halfRim',
    'largeMetal', 'glasses5', 'glasses3',
    'hornRimmed', 'halfMoonReading', 'withChain', 'hexagonal',
    'delicateOvalGold', 'tinyRound', 'smallRoundThickRim', 'browline', 'panto',
    'aviator', 'coloredFrame', 'bigRound', 'butterfly',
    'catEye', 'glasses4', 'sunglasses', 'wayfarerSun', 'squareGradientSun',
    'sunglasses2', 'aviatorGradient', 'clubmasterSun', 'oversizedRound', 'roundSun',
    'sportGlasses', 'monocle',
];
