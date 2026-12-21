export const FAMILY_STORIES_HAIRSTYLES = [
    'curlyPerm',
    'pixie',
    'sidePartBob',
    'ponytail',
    'sidePart',
    'horseshoe',
    'slickedBack',
    'shortCurls',
    'beehive',
    'pigtails',
    'mullet',
    'manBun',
    'longBraid',
    'softWaves',
    'chignon',
    'shortVolume',
    'shoulderLength',
    'tuckedChinLength',
    'longPonytail',
    'everydayShort',
    'buzzCut',
    'deepReceding',
    'thinningFront',
    'wavyBack',
    'longCenterPart',
    'halfUp',
    'longWaves',
    'curlyShoulder',
    'chinBob',
    'ballerinaBun',
    'fingerWaveBob',
    'afroPuffs',
    'thinCrown',
    'vintageSideWave',
    'caesarCut',
    'sideSweep',
    'afroFade',
    'cornrowsBack',
    'shortWaves',
    'napePonytail',
    'surferHair',
    'spiky',
    'longFringe',
    'baldStubble',
    'fadeLongerTop',
    'capForward',
    'longFaceStrands',
    'recedingTemples',
    'texturedCrop',
    'militaryCut',
    'capForwardShort',
    'flatCap',
    'beret',
    'hijabPlain',
];
export const FAMILY_STORIES_FABRIC_ONLY = ['hijabPlain'];
const OUTLINE = '13';
const STRAND = '9';
const r = (value) => String(Math.round(value * 10) / 10);
const color = (name) => ({ type: 'color', name });
function smooth(points, closed = true) {
    const count = points.length;
    const at = (index) => points[closed ? (index + count) % count : Math.max(0, Math.min(count - 1, index))];
    let d = `M${r(points[0][0])} ${r(points[0][1])}`;
    for (let index = 0; index < (closed ? count : count - 1); index += 1) {
        const [p0, p1, p2, p3] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
    }
    return closed ? `${d}Z` : d;
}
const continued = (points) => smooth(points, false).replace(/^M[^C]*/, '');
function scallops(points, bulge, start = true) {
    let d = start ? `M${r(points[0][0])} ${r(points[0][1])}` : '';
    for (let index = 1; index < points.length; index += 1) {
        const [x0, y0] = points[index - 1];
        const [x1, y1] = points[index];
        const radius = Math.hypot(x1 - x0, y1 - y0) * bulge;
        d += `A${r(radius)} ${r(radius)} 0 0 1 ${r(x1)} ${r(y1)}`;
    }
    return d;
}
function resample(anchors, count) {
    const dense = [];
    for (let index = 0; index < anchors.length - 1; index += 1) {
        const p0 = anchors[Math.max(0, index - 1)];
        const p1 = anchors[index];
        const p2 = anchors[index + 1];
        const p3 = anchors[Math.min(anchors.length - 1, index + 2)];
        for (let step = 0; step < 20; step += 1) {
            const t = step / 20;
            const t2 = t * t;
            const t3 = t2 * t;
            const axis = (k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
                + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
            dense.push([axis(0), axis(1)]);
        }
    }
    dense.push(anchors[anchors.length - 1]);
    const lengths = [0];
    for (let index = 1; index < dense.length; index += 1) {
        lengths.push(lengths[index - 1] + Math.hypot(dense[index][0] - dense[index - 1][0], dense[index][1] - dense[index - 1][1]));
    }
    const total = lengths[lengths.length - 1];
    return Array.from({ length: count }, (_, step) => {
        const target = (total * step) / (count - 1);
        let index = 1;
        while (index < lengths.length - 1 && lengths[index] < target)
            index += 1;
        const t = (target - lengths[index - 1]) / (lengths[index] - lengths[index - 1] || 1);
        return [
            dense[index - 1][0] + (dense[index][0] - dense[index - 1][0]) * t,
            dense[index - 1][1] + (dense[index][1] - dense[index - 1][1]) * t,
        ];
    });
}
function wavy(points, amount) {
    return points.map(([x, y], index) => {
        if (index === 0 || index === points.length - 1)
            return [x, y];
        const [px, py] = points[index - 1];
        const [nx, ny] = points[index + 1];
        const length = Math.hypot(nx - px, ny - py);
        const push = index % 2 ? amount : -amount * 0.3;
        return [x - ((ny - py) / length) * push, y + ((nx - px) / length) * push];
    });
}
const hair = (d) => ({
    name: 'path',
    type: 'element',
    attributes: { d, fill: color('headContrast'), stroke: color('ink'), 'stroke-width': OUTLINE, 'stroke-linejoin': 'round' },
});
const strand = (d, width = STRAND) => ({
    name: 'path',
    type: 'element',
    attributes: { d, fill: 'none', stroke: color('ink'), 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
});
const fabric = (d) => ({
    name: 'path',
    type: 'element',
    attributes: { d, fill: color('clothing'), stroke: color('ink'), 'stroke-width': '11', 'stroke-linejoin': 'round' },
});
const tie = ([x, y], size = 15) => fabric(smooth([[x - size, y], [x, y - size * 0.8], [x + size, y], [x, y + size * 0.8]]));
const thinStrand = (d, outer = '15', inner = '6') => [
    strand(d, outer),
    {
        name: 'path',
        type: 'element',
        attributes: { d, fill: 'none', stroke: color('headContrast'), 'stroke-width': inner, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    },
];
const curlMark = (x, y, radius, width = '8', turn = 1) => strand(`M${r(x - radius)} ${r(y)}A${r(radius)} ${r(radius)} 0 1 ${turn} ${r(x + radius * 0.9)} ${r(y - radius * 0.3)}`, width);
function braid(spine, width, count, taper = 0.04) {
    const points = resample(spine, count + 1);
    const segments = [];
    for (let index = 0; index < count; index += 1) {
        const [x0, y0] = points[index];
        const [x1, y1] = points[index + 1];
        const dx = x1 - x0;
        const dy = y1 - y0;
        const length = Math.hypot(dx, dy);
        const nx = -dy / length;
        const ny = dx / length;
        const w = width * (1 - index * taper);
        const side = index % 2 ? 1 : -1;
        const mid = [x0 + dx * 0.55 + nx * side * w * 0.12, y0 + dy * 0.55 + ny * side * w * 0.12];
        segments.push(hair(smooth([
            [x0 - dx * 0.15, y0 - dy * 0.15],
            [mid[0] + nx * w * 0.5, mid[1] + ny * w * 0.5],
            [x1 + dx * 0.12, y1 + dy * 0.12],
            [mid[0] - nx * w * 0.5, mid[1] - ny * w * 0.5],
        ])));
    }
    const end = points[count];
    const before = points[count - 1];
    return { segments, end, direction: [end[0] - before[0], end[1] - before[1]] };
}
function tuft([x, y], [dx, dy], size) {
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    const at = (along, across) => [x + ux * along - uy * across, y + uy * along + ux * across];
    return hair(smooth([
        at(0, -size * 0.35), at(size * 0.8, -size * 0.55), at(size * 1.25, -size * 0.2), at(size * 1.05, size * 0.05),
        at(size * 1.3, size * 0.35), at(size * 0.8, size * 0.5), at(0, size * 0.35),
    ]));
}
const PULLED_BACK_CAP = [
    [566, 330], [566, 290], [548, 240], [506, 200], [440, 176], [370, 172], [304, 188], [252, 220], [218, 266], [206, 320],
    [212, 372], [238, 396], [266, 402], [296, 386], [330, 352], [374, 322], [432, 302], [496, 294], [542, 306],
];
function horseshoeBand() {
    const outer = wavy([[342, 374], [320, 348], [290, 330], [256, 320], [224, 322], [198, 340], [180, 374], [172, 420], [176, 466], [192, 504], [220, 524], [246, 526]], 6);
    const inner = [[246, 526], [232, 504], [210, 480], [200, 450], [200, 418], [212, 398], [240, 390], [270, 398], [290, 428], [302, 448], [314, 424], [324, 398], [342, 374]];
    return hair(smooth(outer, false) + continued(inner) + 'Z');
}
function farSidePoints(bottom) {
    return [[500, 218], [538, 244], [562, 280], [578, 322], [592, 372], [600, 430], [602, 500], [600, bottom], [566, bottom + 10], [500, bottom + 4], [462, bottom - 10], [456, Math.min(600, bottom - 30)], [470, 480], [480, 300]];
}
const farSide = (bottom) => hair(smooth(farSidePoints(bottom)));
const SIDE_SWEPT_FOREHEAD = [[298, 384], [334, 350], [378, 318], [436, 296], [496, 286], [546, 296], [574, 324]];
const BLUNT_FRINGE = [[306, 380], [334, 330], [382, 322], [440, 320], [500, 322], [546, 326], [574, 324]];
function longNearPoints(bottom, forehead = SIDE_SWEPT_FOREHEAD) {
    return [
        [430, 176], [350, 174], [278, 198], [226, 244], [196, 312], [184, 392], [176, 480], [168, 580], [164, bottom - 20], [176, bottom + 6],
        [232, bottom + 12], [296, bottom + 4], [324, bottom - 30], [322, 640], [318, 612], [300, 578], [276, 540], [254, 506], [228, 494],
        [204, 466], [200, 428], [216, 404], [244, 394], [270, 400], ...forehead, [566, 272], [524, 222], [472, 190],
    ];
}
function longHair(bottom, wave = 0, forehead = SIDE_SWEPT_FOREHEAD) {
    const near = longNearPoints(bottom, forehead);
    const far = farSidePoints(bottom);
    return { far: hair(smooth(wave ? wavy(far, wave) : far)), near: hair(smooth(wave ? wavy(near, wave) : near)) };
}
function stubble(skull, clipId, zone, opacity, seed) {
    let state = seed;
    const random = () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const inside = ([x, y]) => {
        let result = false;
        for (let i = 0, j = zone.length - 1; i < zone.length; j = i, i += 1) {
            const [xi, yi] = zone[i];
            const [xj, yj] = zone[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
                result = !result;
        }
        return result;
    };
    const distanceToEdge = ([x, y]) => {
        let nearest = Infinity;
        for (let i = 0, j = zone.length - 1; i < zone.length; j = i, i += 1) {
            const [x1, y1] = zone[j];
            const [x2, y2] = zone[i];
            const dx = x2 - x1;
            const dy = y2 - y1;
            const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
            nearest = Math.min(nearest, Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)));
        }
        return nearest;
    };
    const [minX, maxX] = [Math.min(...zone.map(([x]) => x)), Math.max(...zone.map(([x]) => x))];
    const [minY, maxY] = [Math.min(...zone.map(([, y]) => y)), Math.max(...zone.map(([, y]) => y))];
    let ticks = '';
    for (let gridY = minY; gridY <= maxY; gridY += 26) {
        for (let gridX = minX; gridX <= maxX; gridX += 26) {
            const point = [gridX + (random() - 0.5) * 16, gridY + (random() - 0.5) * 16];
            if (!inside(point) || distanceToEdge(point) < 14)
                continue;
            const angle = Math.atan2(point[1] - STUBBLE_CROWN[1], point[0] - STUBBLE_CROWN[0]) + (random() - 0.5) * 0.8;
            const size = 6 + random() * 2;
            ticks += `M${r(point[0])} ${r(point[1])}L${r(point[0] + Math.cos(angle) * size)} ${r(point[1] + Math.sin(angle) * size)}`;
        }
    }
    return insideSkull(skull, clipId, [hairWash(smooth(zone), opacity), strand(ticks, '3.5')]);
}
const hairWash = (d, opacity) => ({
    name: 'path',
    type: 'element',
    attributes: { d, fill: color('headContrast'), 'fill-opacity': String(opacity) },
});
function insideSkull(skull, clipId, elements) {
    const clip = `url(#${clipId})`;
    return [
        { name: 'defs', type: 'element', children: [{ name: 'clipPath', type: 'element', attributes: { id: clipId }, children: [{ name: 'path', type: 'element', attributes: { d: skull } }] }] },
        ...elements.map((element) => ({ ...element, attributes: { ...element.attributes, 'clip-path': clip } })),
    ];
}
const fabricWithOpening = (outer, opening) => {
    const shape = fabric(`${smooth(outer)} ${smooth(opening)}`);
    return { ...shape, attributes: { ...shape.attributes, 'fill-rule': 'evenodd' } };
};
const CAP_PONYTAIL = [
    [222, 335], [182, 346], [156, 392], [146, 450], [146, 510], [152, 570], [162, 625], [176, 665], [188, 688], [202, 672],
    [206, 630], [200, 560], [196, 490], [200, 420], [210, 368],
];
const CAP_VISOR = [
    [332, 330], [356, 302], [396, 282], [440, 270], [486, 266], [528, 272], [558, 284], [575, 300], [606, 307], [636, 316], [658, 327],
    [664, 339], [650, 349], [608, 353], [566, 340], [520, 332], [470, 328], [420, 328], [372, 330], [340, 332],
];
const CAP_VISOR_UNDERSIDE = smooth([[378, 322], [460, 314], [540, 316], [598, 324], [630, 332]], false);
const underCapHair = () => [
    hair(smooth([[232, 392], [262, 398], [294, 382], [330, 348], [372, 318], [384, 336], [344, 364], [318, 394], [312, 436], [296, 446], [284, 420], [266, 414], [238, 410]])),
    strand(smooth([[300, 400], [302, 428]], false), '5'),
];
const FLAT_CAP = [
    [206, 320], [214, 270], [250, 232], [310, 206], [380, 194], [450, 196], [520, 212], [580, 240], [616, 262], [622, 282], [600, 294],
    [560, 300], [520, 298], [480, 298], [440, 304], [400, 314], [360, 330], [330, 352], [296, 386], [266, 402], [238, 396], [212, 372],
];
const FLAT_CAP_PEAK = [[470, 300], [540, 296], [600, 294], [636, 298], [644, 312], [612, 320], [560, 320], [500, 316], [468, 312]];
const BERET = [[548, 268], [532, 226], [484, 190], [410, 170], [330, 170], [258, 186], [200, 214], [166, 248], [170, 280], [210, 294], [266, 292], [334, 284], [404, 276], [478, 270]];
const HIJAB = [
    [400, 174], [322, 172], [256, 192], [206, 232], [176, 288], [164, 350], [160, 410], [162, 468], [172, 524], [150, 580], [132, 635],
    [124, 685], [140, 725], [200, 742], [280, 748], [380, 750], [480, 748], [560, 742], [620, 725], [636, 685], [628, 635], [610, 580],
    [604, 518], [608, 460], [606, 402], [612, 354], [604, 310], [580, 272], [548, 242], [490, 216], [444, 186],
];
const HIJAB_OPENING = [
    [372, 304], [422, 288], [478, 288], [518, 296], [540, 306], [552, 330], [558, 368], [558, 424], [552, 474], [538, 528], [496, 576],
    [442, 598], [388, 598], [334, 576], [304, 528], [296, 474], [296, 424], [304, 368], [322, 320],
];
const CURTAIN_PARTING = [440, 212];
const CURTAIN_NEAR = [
    [430, 176], [350, 174], [278, 198], [226, 244], [196, 312], [184, 392], [176, 480], [168, 580], [164, 700], [176, 726], [232, 732],
    [296, 724], [324, 690], [322, 640], [318, 612], [300, 578], [276, 540], [254, 506], [228, 494], [204, 466], [200, 428], [216, 404],
    [244, 394], [270, 400],
    [288, 432], [292, 496], [304, 556], [322, 592], [338, 584], [332, 540], [326, 480], [328, 420], [338, 370],
    [356, 318], [390, 268], [414, 238], CURTAIN_PARTING, [446, 190],
];
const CURTAIN_FAR = [
    CURTAIN_PARTING, [470, 194], [520, 222], [562, 268], [588, 326], [596, 398], [592, 468], [578, 520], [562, 512], [566, 462],
    [566, 398], [556, 342], [530, 296], [492, 256], [458, 230],
];
const RECEDING_TEMPLES = [
    [298, 434], [286, 410], [266, 398], [238, 392], [214, 380], [206, 332], [218, 274], [254, 228], [306, 198], [372, 184], [442, 184],
    [500, 200], [540, 230], [560, 268], [562, 300], [522, 254], [500, 228], [476, 222], [452, 244], [424, 282], [400, 296], [376, 286],
    [352, 248], [328, 228], [308, 234], [292, 272], [298, 322], [302, 360], [312, 394], [302, 420],
];
const TEXTURED_CROP = [
    [298, 434], [286, 410], [266, 398], [238, 392], [214, 380], [206, 332], [218, 274], [254, 228], [306, 198], [372, 184], [442, 184],
    [500, 200], [540, 230], [560, 268], [562, 300], [538, 288], [516, 306], [494, 288], [472, 304], [450, 288], [428, 304], [406, 290],
    [384, 304], [362, 292], [344, 312], [318, 332], [302, 372], [298, 410], [298, 420],
];
const MILITARY_TOP = [
    [244, 270], [262, 226], [306, 194], [372, 180], [442, 180], [500, 196], [542, 226], [562, 264], [564, 298], [540, 300], [496, 294],
    [448, 298], [402, 312], [362, 332], [338, 346], [324, 322], [304, 296], [276, 278],
];
const MILITARY_TEXTURE = [[300, 230], [360, 212], [420, 206], [480, 216], [530, 244], [330, 262], [400, 250], [470, 252], [520, 276], [380, 290], [440, 282]];
const THIN_CROWN_SIDES = [[296, 440], [284, 416], [266, 400], [236, 392], [210, 378], [204, 330], [212, 290], [236, 266], [262, 262], [288, 280], [312, 312], [330, 350], [312, 392], [300, 424]];
const THIN_CROWN_STRANDS = ['M300 240q70 -36 150 -30', 'M314 264q76 -30 160 -18', 'M336 290q70 -24 150 -10', 'M296 214q60 -24 126 -22', 'M366 200q56 -6 110 8', 'M380 312q60 -14 130 -2', 'M444 226q46 6 90 32'];
const SHORT_SIDES = [[298, 434], [286, 410], [266, 398], [238, 392], [214, 380], [206, 332], [218, 274]];
const SHORT_FRONT = [[540, 300], [496, 294], [448, 298], [402, 312], [362, 332], [332, 360], [312, 394], [302, 420]];
const CLOSE_CROP = [...SHORT_SIDES, [254, 228], [306, 198], [372, 184], [442, 184], [500, 200], [540, 230], [560, 268], [562, 300], ...SHORT_FRONT];
const CLOSE_CROP_TEXTURE = [[300, 230], [360, 214], [420, 210], [480, 222], [270, 280], [330, 262], [400, 250], [470, 256], [530, 262], [250, 330], [300, 320]];
const STUBBLE_CROWN = [380, 190];
const STUBBLE_ZONE = [
    ...SHORT_SIDES, [240, 210], [290, 174], [364, 154], [436, 152], [502, 170], [548, 204], [574, 242], [578, 282], ...SHORT_FRONT,
];
const FADE_TOP = [
    [206, 332], [218, 274], [226, 232], [258, 198], [290, 178], [322, 188], [356, 170], [390, 180], [424, 164], [458, 176],
    [492, 166], [526, 184], [554, 210], [576, 240], [584, 266], [572, 292], [546, 302], [514, 298], [484, 298], [454, 306],
    [426, 316], [402, 322], [384, 326], [368, 320], [348, 298], [320, 274], [292, 264], [262, 260], [238, 260],
];
const fadeLine = () => strand(smooth([[526, 292], [505, 291], [470, 287], [433, 290], [397, 301], [366, 316], [343, 338], [327, 365], [319, 385]], false), '7');
const EVERYDAY_SHORT = [
    [296, 440], [284, 416], [266, 400], [236, 392], [210, 378], [204, 330], [216, 272], [252, 224], [306, 190], [374, 174], [444, 172],
    [504, 188], [548, 220], [574, 262], [578, 300], [562, 318], [548, 302], [532, 322], [512, 302], [494, 318], [470, 300], [432, 304],
    [392, 318], [354, 338], [326, 366], [306, 400], [298, 424],
];
const SLICKED_BACK = [
    [298, 432], [284, 408], [262, 398], [232, 394], [210, 380], [204, 330], [216, 272], [252, 222], [306, 188], [374, 168], [446, 168],
    [506, 186], [550, 218], [568, 252], [560, 266], [534, 250], [502, 258], [474, 282], [432, 288], [390, 302], [350, 324], [320, 354], [304, 392],
];
function chinLengthOverTheEar() {
    return {
        behind: [farSide(560)],
        over: [
            hair(smooth([
                [416, 176], [344, 176], [276, 200], [224, 244], [196, 300], [182, 366], [176, 432], [180, 494], [198, 542], [228, 572], [266, 584],
                [302, 570], [318, 536], [322, 486], [318, 434], [326, 392], [344, 356], [372, 326], [410, 300], [456, 284], [500, 278], [528, 272],
                [550, 252], [548, 216], [506, 192], [456, 180], [420, 178],
            ])),
            strand(smooth([[248, 234], [216, 300], [202, 380]], false), '8'),
            strand(smooth([[420, 192], [488, 214], [538, 260]], false), '8'),
            strand(smooth([[236, 512], [230, 548], [252, 574]], false), '7'),
        ],
    };
}
const DRAWINGS = {
    curlyPerm: () => {
        const outer = resample([[236, 486], [194, 450], [180, 392], [182, 330], [200, 270], [236, 218], [290, 180], [352, 160], [418, 156], [478, 168], [528, 196], [562, 238], [580, 288], [574, 332]], 17);
        const hairline = resample([[574, 332], [540, 304], [492, 292], [440, 298], [392, 314], [350, 336], [318, 366]], 7);
        const d = scallops(outer, 0.6) + scallops(hairline, 0.6, false)
            + continued([[318, 366], [296, 396], [266, 406], [240, 394], [214, 404], [202, 436], [210, 468], [236, 486]]) + 'Z';
        const curls = [[300, 232, 16], [372, 204, 15], [446, 206, 16], [512, 236, 15], [250, 300, 15], [540, 286, 12], [226, 366, 14], [330, 290, 13], [410, 260, 13], [476, 262, 12]];
        return { behind: [], over: [hair(d), ...curls.map(([x, y, radius]) => curlMark(x, y, radius))] };
    },
    pixie: () => {
        const d = smooth([[238, 478], [212, 440], [204, 392], [208, 338], [226, 280], [264, 228], [318, 192], [384, 178], [448, 184], [506, 210], [546, 250], [568, 296], [566, 336]], false)
            + 'L548 318L534 344L516 316L498 338L478 314L456 330'
            + continued([[456, 330], [412, 330], [368, 342], [330, 364], [302, 396], [272, 404], [246, 392], [220, 404], [212, 440], [238, 478]]) + 'Z';
        return {
            behind: [],
            over: [
                hair(d),
                strand(smooth([[300, 214], [380, 206], [460, 222], [520, 262]], false)),
                strand(smooth([[270, 262], [352, 250], [430, 262]], false)),
                strand('M232 452L222 480', '8'),
            ],
        };
    },
    sidePartBob: () => ({
        behind: [farSide(588)],
        over: [
            hair(smooth([[336, 184], [284, 184], [232, 216], [194, 272], [174, 350], [168, 440], [170, 530], [180, 596], [218, 616], [274, 620], [326, 608], [350, 590], [340, 500], [332, 420], [338, 358], [356, 320], [398, 288], [452, 272], [508, 272], [550, 292], [570, 326], [566, 282], [536, 234], [484, 198], [420, 180], [362, 178]])),
            strand(smooth([[330, 200], [420, 206], [500, 236], [548, 282]], false), '8'),
            strand(smooth([[262, 232], [224, 300], [206, 390], [210, 480], [228, 570]], false), '8'),
        ],
    }),
    ponytail: () => {
        const tail = smooth([[208, 318], [168, 324], [140, 368], [130, 440], [142, 516], [164, 584], [150, 632], [186, 598], [196, 520], [190, 440], [196, 380], [214, 346]]);
        return {
            behind: [],
            over: [
                hair(tail),
                hair(smooth(PULLED_BACK_CAP)),
                fabric(smooth([[190, 312], [214, 306], [226, 334], [206, 352], [186, 342]])),
                strand(smooth([[540, 262], [460, 214], [360, 206], [260, 250], [222, 312]], false)),
                strand(smooth([[500, 292], [420, 270], [320, 290], [250, 330]], false)),
                strand(smooth([[170, 380], [160, 460], [170, 540]], false)),
            ],
        };
    },
    sidePart: () => {
        const d = smooth([[296, 440], [284, 416], [268, 400], [238, 392], [212, 382], [204, 334], [214, 276], [250, 226], [304, 190], [372, 174], [440, 172], [500, 186], [546, 216], [574, 256], [586, 290], [572, 314], [546, 302], [500, 292], [452, 294], [404, 306], [362, 326], [328, 356], [306, 392], [298, 420]]);
        return {
            behind: [],
            over: [
                hair(d),
                strand(smooth([[418, 180], [340, 196], [270, 232]], false), '8'),
                strand(smooth([[360, 214], [450, 212], [520, 236], [566, 272]], false), '8'),
                strand(smooth([[320, 246], [410, 244], [492, 264]], false), '8'),
            ],
        };
    },
    horseshoe: () => {
        return {
            behind: [],
            over: [
                horseshoeBand(),
                strand(smooth([[276, 346], [244, 340], [216, 356]], false), '7'),
                strand(smooth([[190, 400], [188, 440], [198, 478]], false), '7'),
            ],
        };
    },
    slickedBack: () => {
        return {
            behind: [],
            over: [
                hair(smooth(SLICKED_BACK)),
                strand(smooth([[520, 238], [430, 214], [320, 222], [236, 276]], false), '8'),
                strand(smooth([[470, 270], [380, 252], [284, 270], [222, 326]], false), '8'),
                strand(smooth([[396, 296], [320, 302], [250, 346]], false), '8'),
            ],
        };
    },
    shortCurls: () => {
        const outer = resample([[294, 436], [270, 402], [238, 392], [208, 376], [198, 330], [206, 276], [236, 222], [290, 184], [360, 166], [432, 164], [496, 180], [546, 214], [576, 258], [582, 300], [562, 318]], 16);
        const hairline = resample([[562, 318], [520, 300], [470, 296], [420, 304], [372, 322], [334, 350], [310, 386], [300, 420], [294, 436]], 8);
        const curls = [[300, 230, 14], [380, 204, 14], [462, 210, 14], [526, 248, 12], [250, 290, 13], [340, 272, 12], [420, 256, 12]];
        return {
            behind: [],
            over: [hair(scallops(outer, 0.6) + scallops(hairline, 0.55, false) + 'Z'), ...curls.map(([x, y, radius]) => curlMark(x, y, radius))],
        };
    },
    beehive: () => {
        const d = smooth([[548, 306], [566, 256], [560, 190], [530, 128], [478, 86], [410, 68], [344, 72], [286, 96], [244, 140], [218, 200], [206, 270], [206, 340], [212, 388], [196, 420], [176, 436], [196, 456], [232, 444], [256, 410], [292, 388], [336, 352], [388, 320], [446, 300], [504, 296]]);
        return {
            behind: [],
            over: [
                hair(d),
                strand(smooth([[520, 296], [538, 220], [510, 140], [448, 98]], false), '8'),
                strand(smooth([[450, 300], [466, 220], [430, 140], [370, 104]], false), '8'),
                strand(smooth([[360, 330], [340, 250], [300, 180], [262, 150]], false), '8'),
            ],
        };
    },
    pigtails: () => {
        const cap = [[566, 330], [568, 288], [550, 238], [506, 198], [440, 174], [370, 170], [304, 186], [252, 220], [216, 268], [204, 330], [210, 390], [238, 400], [268, 404], [298, 386], [334, 350], [380, 322], [436, 302], [496, 296], [542, 308]];
        const near = braid([[206, 420], [168, 470], [140, 530], [118, 590]], 56, 4);
        const far = braid([[590, 384], [620, 444], [640, 506], [656, 568]], 50, 4);
        return {
            behind: [
                hair(smooth([[520, 244], [566, 274], [594, 320], [608, 372], [606, 410], [582, 408], [566, 368], [552, 320], [530, 290]])),
                ...far.segments,
                tie(far.end, 14),
                tuft(far.end, far.direction, 34),
            ],
            over: [
                ...near.segments,
                tie(near.end, 15),
                tuft(near.end, near.direction, 38),
                hair(smooth(cap)),
                strand(smooth([[440, 176], [380, 210], [330, 280]], false), '8'),
                strand(smooth([[520, 236], [470, 250]], false), '8'),
            ],
        };
    },
    mullet: () => {
        const back = smooth([[236, 360], [196, 420], [180, 520], [192, 606], [168, 660], [226, 640], [270, 662], [300, 612], [300, 520], [290, 440]]);
        const top = smooth([[294, 436], [272, 404], [238, 392], [208, 374], [202, 320], [216, 262], [250, 216], [296, 186], [312, 160], [338, 180], [376, 160], [398, 150], [418, 168], [456, 156], [484, 152], [496, 176], [534, 188], [570, 226], [586, 272], [584, 306], [562, 318], [520, 302], [470, 298], [420, 306], [374, 322], [336, 350], [312, 386], [300, 414]]);
        return {
            behind: [hair(back), strand(smooth([[230, 470], [222, 560], [236, 630]], false), '8')],
            over: [hair(top), strand(smooth([[330, 206], [420, 196], [510, 214]], false), '8')],
        };
    },
    manBun: () => {
        const bun = smooth([[218, 200], [224, 140], [268, 108], [318, 118], [340, 162], [322, 204], [270, 222]]);
        return {
            behind: [],
            over: [
                hair(bun),
                hair(smooth(PULLED_BACK_CAP)),
                tie([276, 212], 18),
                strand(smooth([[540, 262], [460, 226], [370, 214], [300, 220]], false), '8'),
                strand(smooth([[500, 292], [420, 270], [330, 262], [262, 262]], false), '8'),
                strand(smooth([[250, 150], [280, 132], [310, 150]], false), '7'),
            ],
        };
    },
    longBraid: () => {
        const plait = braid([[214, 470], [206, 540], [212, 610], [222, 680]], 58, 5, 0.03);
        return {
            behind: [...plait.segments, tie(plait.end, 15), tuft(plait.end, plait.direction, 36)],
            over: [
                hair(smooth(PULLED_BACK_CAP)),
                strand(smooth([[540, 262], [460, 216], [360, 208], [270, 246], [226, 318]], false), '8'),
                strand(smooth([[500, 292], [420, 270], [320, 288], [256, 330], [230, 380]], false), '8'),
            ],
        };
    },
    softWaves: () => ({
        behind: [],
        over: [
            hair(smooth(wavy([[250, 476], [214, 452], [196, 404], [192, 344], [208, 280], [244, 226], [300, 188], [370, 170], [442, 170], [506, 190], [552, 226], [576, 276], [572, 322], [546, 314], [512, 302], [470, 300], [424, 310], [382, 330], [346, 360], [320, 392], [296, 404], [268, 404], [244, 392], [220, 404], [216, 436]], 7))),
            strand(smooth([[300, 214], [360, 236], [430, 214], [500, 238], [548, 276]], false), '8'),
            strand(smooth([[240, 290], [290, 270], [340, 294], [396, 278]], false), '8'),
            strand(smooth([[214, 370], [236, 340], [262, 356]], false), '8'),
        ],
    }),
    chignon: () => ({
        behind: [],
        over: [
            hair(smooth([[196, 380], [150, 392], [138, 440], [160, 484], [206, 492], [236, 462], [232, 414]])),
            hair(smooth(PULLED_BACK_CAP)),
            strand(smooth([[540, 262], [460, 216], [360, 206], [270, 240], [220, 300], [210, 360]], false), '8'),
            strand(smooth([[500, 292], [420, 270], [330, 286], [260, 330], [230, 380]], false), '8'),
            strand(smooth([[160, 430], [184, 418], [208, 440]], false), '7'),
        ],
    }),
    shortVolume: () => ({
        behind: [],
        over: [
            hair(smooth(wavy([[236, 470], [206, 440], [194, 392], [196, 330], [214, 262], [256, 196], [320, 150], [396, 134], [470, 142], [530, 174], [570, 222], [586, 276], [574, 318], [548, 310], [520, 290], [480, 282], [436, 292], [394, 312], [354, 338], [324, 372], [300, 400], [272, 404], [246, 392], [222, 404], [216, 440]], 5))),
            strand(smooth([[310, 186], [400, 168], [490, 186], [548, 230]], false), '8'),
            strand(smooth([[262, 250], [340, 222], [430, 222], [500, 250]], false), '8'),
            strand(smooth([[230, 340], [270, 300], [330, 280]], false), '8'),
        ],
    }),
    shoulderLength: () => ({
        behind: [farSide(630)],
        over: [
            hair(smooth([[430, 176], [350, 174], [278, 198], [226, 244], [196, 312], [184, 392], [178, 470], [170, 550], [168, 632], [232, 650], [292, 642], [318, 612], [300, 578], [276, 540], [254, 506], [228, 494], [204, 466], [200, 428], [216, 404], [244, 394], [270, 400], [298, 384], [334, 350], [378, 318], [436, 296], [496, 286], [546, 296], [574, 324], [566, 272], [524, 222], [472, 190]])),
            strand(smooth([[250, 236], [218, 300], [200, 380]], false), '8'),
            strand(smooth([[196, 520], [192, 590], [204, 640]], false), '8'),
            strand(smooth([[420, 192], [488, 216], [538, 262]], false), '8'),
        ],
    }),
    tuckedChinLength: () => chinLengthOverTheEar(),
    longPonytail: () => ({
        behind: [
            hair(smooth([[222, 338], [176, 352], [150, 410], [144, 490], [150, 570], [164, 650], [176, 730], [214, 748], [228, 680], [226, 600], [228, 520], [232, 440], [238, 380]])),
            strand(smooth([[176, 420], [170, 520], [182, 640]], false), '8'),
            strand(smooth([[206, 440], [204, 560], [210, 680]], false), '8'),
        ],
        over: [
            hair(smooth(PULLED_BACK_CAP)),
            tie([214, 348], 17),
            strand(smooth([[540, 262], [460, 216], [360, 206], [270, 240], [226, 300]], false), '8'),
            strand(smooth([[500, 292], [420, 270], [320, 288], [256, 320]], false), '8'),
        ],
    }),
    everydayShort: () => ({
        behind: [],
        over: [
            hair(smooth(EVERYDAY_SHORT)),
            strand(smooth([[300, 226], [390, 210], [470, 222], [540, 262]], false), '8'),
            strand(smooth([[290, 268], [380, 256], [450, 276]], false), '8'),
        ],
    }),
    buzzCut: () => ({
        behind: [],
        over: [
            hair(smooth(CLOSE_CROP)),
            ...CLOSE_CROP_TEXTURE.map(([x, y]) => strand(`M${x} ${y}l6 -3`, '6')),
        ],
    }),
    deepReceding: () => ({
        behind: [],
        over: [
            hair(smooth([[296, 440], [284, 416], [266, 400], [236, 392], [210, 378], [204, 330], [216, 272], [250, 224], [304, 192], [372, 178], [430, 180], [472, 196], [496, 222], [494, 246], [470, 254], [436, 244], [396, 238], [356, 244], [324, 264], [304, 300], [298, 346], [300, 392], [298, 420]])),
            strand(smooth([[300, 220], [370, 206], [440, 206], [482, 226]], false), '8'),
            strand(smooth([[262, 288], [300, 256], [350, 240]], false), '8'),
        ],
    }),
    thinningFront: () => ({
        behind: [],
        over: [
            hair(smooth([[296, 440], [284, 416], [266, 400], [236, 392], [210, 378], [204, 330], [216, 272], [250, 226], [296, 198], [340, 188], [352, 212], [334, 250], [320, 298], [314, 346], [306, 392], [298, 420]])),
            ...thinStrand(smooth([[350, 200], [410, 186], [470, 196], [516, 222]], false)),
            ...thinStrand(smooth([[344, 230], [404, 222], [462, 232], [506, 256]], false)),
            ...thinStrand(smooth([[336, 262], [392, 258], [446, 272]], false)),
            strand(smooth([[262, 300], [290, 260], [320, 226]], false), '8'),
        ],
    }),
    wavyBack: () => ({
        behind: [],
        over: [
            hair(smooth(wavy([[298, 432], [282, 404], [248, 396], [214, 402], [196, 450], [180, 470], [178, 420], [180, 360], [196, 290], [232, 226], [290, 180], [362, 154], [440, 150], [506, 168], [552, 204], [574, 246], [566, 272], [532, 262], [488, 272], [444, 290], [398, 308], [356, 332], [326, 364], [306, 400]], 5))),
            strand(smooth([[520, 226], [440, 196], [350, 196], [270, 232], [222, 296]], false), '8'),
            strand(smooth([[470, 262], [390, 238], [300, 250], [236, 312]], false), '8'),
            strand(smooth([[396, 300], [320, 296], [252, 346], [214, 420]], false), '8'),
        ],
    }),
    longCenterPart: () => {
        const { far, near } = longHair(730);
        return {
            behind: [far],
            over: [
                near,
                strand('M404 180Q414 206 418 236', '7'),
                strand(smooth([[250, 236], [216, 310], [198, 400]], false), '8'),
                strand(smooth([[196, 520], [190, 620], [200, 720]], false), '8'),
                strand(smooth([[440, 196], [500, 222], [540, 266]], false), '8'),
            ],
        };
    },
    halfUp: () => {
        const { far, near } = longHair(710);
        return {
            behind: [far],
            over: [
                hair(smooth([[262, 206], [262, 162], [298, 138], [336, 150], [344, 186], [316, 212]])),
                near,
                tie([300, 208], 16),
                strand(smooth([[340, 200], [420, 196], [490, 222], [540, 266]], false), '8'),
                strand(smooth([[250, 250], [214, 330], [198, 420]], false), '8'),
                strand(smooth([[196, 530], [192, 620], [200, 700]], false), '8'),
            ],
        };
    },
    longWaves: () => {
        const { far, near } = longHair(720, 10);
        return {
            behind: [far],
            over: [
                near,
                strand(smooth(wavy([[250, 236], [214, 310], [200, 400], [196, 480]], 9), false), '8'),
                strand(smooth(wavy([[198, 530], [186, 610], [200, 700]], 9), false), '8'),
                strand(smooth(wavy([[420, 190], [480, 212], [530, 250], [556, 290]], 7), false), '8'),
            ],
        };
    },
    curlyShoulder: () => {
        const far = resample([[500, 200], [556, 236], [592, 300], [606, 390], [608, 480], [604, 580], [590, 650], [540, 676], [490, 668]], 13);
        const outer = resample([[322, 620], [300, 668], [240, 674], [182, 640], [168, 560], [170, 470], [180, 380], [196, 300], [232, 232], [290, 184], [362, 160], [436, 160], [504, 184], [552, 226], [578, 280], [574, 326]], 22);
        const hairline = resample([[574, 326], [540, 300], [492, 290], [440, 296], [390, 314], [346, 342], [312, 378], [290, 400]], 7);
        const curls = [[300, 230, 14], [380, 200, 14], [460, 206, 14], [524, 244, 12], [240, 300, 13], [220, 380, 13], [200, 470, 13], [200, 560, 13], [240, 630, 12]];
        return {
            behind: [hair(scallops(far, 0.62) + 'L460 600L470 480L480 300Z')],
            over: [
                hair(scallops(outer, 0.6) + scallops(hairline, 0.55, false)
                    + continued([[290, 400], [262, 400], [240, 392], [214, 404], [202, 440], [210, 478], [240, 498], [262, 512], [286, 548], [306, 582], [322, 620]]) + 'Z'),
                ...curls.map(([x, y, radius]) => curlMark(x, y, radius)),
            ],
        };
    },
    chinBob: () => ({
        behind: [hair(smooth([[566, 288], [594, 330], [602, 396], [592, 458], [566, 500], [540, 480], [550, 420], [552, 356], [544, 308]]))],
        over: [
            hair(smooth([[402, 172], [344, 176], [280, 200], [230, 244], [202, 302], [192, 356], [196, 404], [206, 452], [222, 500], [244, 542], [278, 566], [326, 574], [304, 528], [284, 476], [272, 420], [278, 396], [300, 384], [330, 352], [374, 322], [432, 302], [494, 294], [542, 302], [566, 270], [524, 220], [470, 188], [432, 170]])),
            strand('M400 172L394 210L390 248', '8'),
            strand(smooth([[236, 258], [210, 322], [200, 384]], false), '8'),
        ],
    }),
    ballerinaBun: () => ({
        behind: [],
        over: [
            hair(smooth(PULLED_BACK_CAP)),
            hair(smooth([[318, 152], [322, 100], [356, 66], [402, 60], [442, 82], [458, 124], [444, 166], [404, 186], [360, 182], [328, 168]])),
            tie([368, 168], 17),
            strand(smooth([[340, 100], [376, 84], [412, 100]], false), '7'),
            strand(smooth([[344, 140], [380, 152], [416, 138]], false), '7'),
            strand(smooth([[540, 262], [460, 216], [360, 206], [270, 240], [220, 300], [210, 360]], false), '8'),
            strand(smooth([[500, 292], [420, 270], [330, 286], [260, 330], [230, 380]], false), '8'),
        ],
    }),
    fingerWaveBob: () => ({
        behind: [],
        over: [
            hair(smooth([[300, 460], [270, 480], [240, 468], [222, 438], [208, 390], [200, 336], [210, 276], [238, 226], [280, 190], [332, 166], [390, 152], [450, 152], [504, 168], [546, 198], [572, 234], [582, 268], [578, 300], [562, 320], [548, 304], [530, 322], [508, 306], [478, 296], [440, 300], [400, 312], [364, 330], [336, 350], [318, 380], [308, 412], [306, 444]])),
            strand(smooth([[240, 225], [290, 258], [344, 214], [400, 250], [452, 212], [504, 246], [544, 220]], false)),
            strand(smooth([[214, 292], [264, 322], [318, 280], [374, 316], [428, 276], [480, 312], [528, 284], [556, 310]], false)),
            strand(smooth([[204, 342], [250, 370], [300, 332], [344, 358]], false)),
            curlMark(256, 460, 15, '8', 0),
        ],
    }),
    afroPuffs: () => {
        const curls = [[250, 110, 14], [300, 90, 13], [330, 140, 12], [268, 172, 13], [430, 100, 13], [480, 80, 13], [520, 122, 12], [460, 172, 13]];
        return {
            behind: [],
            over: [
                hair(smooth(CLOSE_CROP)),
                strand(smooth([[300, 226], [390, 210], [470, 222], [540, 262]], false), '8'),
                hair(smooth([[195, 180], [181, 140], [189, 96], [225, 64], [273, 50], [321, 58], [353, 88], [363, 132], [353, 176], [321, 204], [277, 214], [233, 208]])),
                hair(smooth([[413, 185], [403, 145], [411, 102], [441, 70], [485, 56], [525, 62], [550, 92], [556, 130], [550, 168], [527, 192], [491, 204], [451, 198]])),
                ...curls.map(([x, y, radius]) => curlMark(x, y, radius)),
            ],
        };
    },
    thinCrown: ({ skull }) => ({
        behind: [],
        over: [
            ...insideSkull(skull, 'fs-wash-thinCrown', [hairWash(smooth(EVERYDAY_SHORT), 0.42)]),
            hair(smooth(THIN_CROWN_SIDES)),
            ...insideSkull(skull, 'fs-strands-thinCrown', THIN_CROWN_STRANDS.map((d) => strand(d, '4'))),
            strand(smooth([[246, 300], [272, 284]], false), '7'),
            strand(smooth([[226, 340], [246, 324]], false), '7'),
        ],
    }),
    vintageSideWave: () => ({
        behind: [],
        over: [
            hair(smooth([[296, 444], [280, 420], [262, 404], [232, 396], [206, 384], [196, 332], [208, 270], [248, 214], [300, 176], [326, 152], [366, 140], [410, 136], [454, 142], [500, 158], [540, 188], [568, 222], [588, 256], [598, 288], [582, 312], [556, 300], [510, 290], [462, 292], [414, 304], [374, 318], [330, 350], [308, 394], [298, 426]])),
            strand(smooth(wavy([[440, 150], [380, 164], [326, 196], [284, 238]], 9), false), '8'),
            strand(smooth(wavy([[490, 178], [430, 192], [374, 222], [330, 256]], 8), false), '8'),
            strand(smooth(wavy([[530, 214], [474, 224], [420, 246], [378, 272]], 7), false), '8'),
            strand(smooth(wavy([[560, 254], [506, 260], [452, 276]], 6), false), '8'),
        ],
    }),
    caesarCut: () => ({
        behind: [],
        over: [
            hair(smooth([[298, 434], [286, 410], [266, 398], [238, 392], [214, 380], [206, 332], [218, 274], [254, 228], [302, 198], [366, 182], [434, 182], [494, 198], [536, 226], [556, 254], [558, 282], [548, 296], [510, 300], [470, 299], [430, 299], [390, 300], [350, 302], [316, 308], [296, 330], [290, 364], [294, 398], [296, 416]])),
            ...[[336, 300], [372, 300], [408, 300], [444, 299], [480, 297]].map(([x, y]) => strand(`M${x} ${y}l2 12`, '6')),
            strand(smooth([[300, 224], [366, 208], [432, 208], [490, 224]], false), '8'),
        ],
    }),
    sideSweep: () => ({
        behind: [],
        over: [
            hair(smooth([[298, 430], [284, 406], [264, 394], [236, 388], [212, 374], [206, 330], [218, 278], [250, 238], [276, 208], [312, 172], [358, 148], [408, 138], [458, 146], [504, 166], [540, 194], [566, 226], [584, 258], [590, 286], [572, 306], [544, 292], [512, 276], [478, 268], [456, 288], [432, 304], [392, 318], [354, 338], [326, 366], [306, 400], [298, 424]])),
            strand(smooth([[236, 250], [260, 282], [272, 316]], false), '7'),
            ...[[362, 154], [402, 142], [442, 148], [478, 168]].map(([x, y]) => strand(`M${x} ${y}l9 -10`, '6')),
            ...[[250, 300], [230, 336]].map(([x, y]) => strand(`M${x} ${y}l6 -3`, '6')),
        ],
    }),
    afroFade: () => {
        const curls = [
            [300, 236, 13], [360, 214, 13], [420, 205, 13], [478, 214, 12], [524, 244, 12],
            [268, 278, 12], [326, 258, 12], [388, 246, 12], [446, 248, 11], [500, 266, 11],
            [246, 318, 11], [296, 304, 10], [344, 296, 10], [330, 200, 11], [410, 192, 11], [468, 200, 11],
        ];
        return {
            behind: [],
            over: [
                hair(smooth([...SHORT_SIDES, [244, 206], [284, 166], [338, 144], [392, 136], [446, 138], [500, 152], [544, 182], [566, 218], [560, 268], [562, 300], ...SHORT_FRONT])),
                ...curls.map(([x, y, radius], index) => curlMark(x, y, radius, '8', index % 2)),
                fadeLine(),
            ],
        };
    },
    cornrowsBack: () => {
        const rows = [
            [[316, 200], [260, 168], [210, 270]],
            [[360, 190], [295, 160], [206, 305]],
            [[408, 184], [335, 158], [208, 338]],
            [[456, 186], [378, 160], [214, 368]],
            [[504, 196], [420, 166], [228, 392]],
        ];
        return {
            behind: [],
            over: [
                hair(smooth(CLOSE_CROP)),
                ...rows.flatMap(([[fx, fy], [mx, my], [bx, by]]) => thinStrand(`M${fx} ${fy}Q${mx} ${my} ${bx} ${by}`, '10', '4')),
            ],
        };
    },
    shortWaves: () => ({
        behind: [],
        over: [
            hair(smooth(CLOSE_CROP)),
            ...CLOSE_CROP_TEXTURE.map(([x, y]) => strand(`M${x - 10} ${y}Q${x} ${y - 7} ${x + 10} ${y}`, '6')),
            fadeLine(),
        ],
    }),
    napePonytail: () => ({
        behind: [hair(smooth([[214, 516], [176, 526], [150, 564], [140, 618], [148, 672], [168, 710], [194, 716], [210, 694], [202, 652], [196, 606], [202, 562], [214, 530]]))],
        over: [
            hair(smooth(SLICKED_BACK)),
            hair(smooth([[204, 378], [168, 388], [148, 428], [152, 472], [172, 506], [204, 522], [222, 500], [214, 458], [220, 418], [210, 388]])),
            strand(smooth([[520, 238], [430, 214], [320, 222], [236, 276]], false), '8'),
            strand(smooth([[470, 270], [380, 252], [284, 270], [222, 326]], false), '8'),
            strand(smooth([[396, 296], [320, 302], [252, 344], [222, 380]], false), '8'),
            tie([204, 520], 16),
        ],
    }),
    surferHair: () => {
        const { far, near } = longHair(650, 11);
        return {
            behind: [far],
            over: [
                near,
                strand(smooth(wavy([[250, 236], [214, 310], [200, 400]], 8), false), '8'),
                strand(smooth(wavy([[196, 520], [188, 590], [200, 640]], 8), false), '8'),
                strand(smooth(wavy([[404, 190], [460, 210], [510, 250], [540, 290]], 7), false), '8'),
                strand(smooth([[420, 182], [438, 216], [430, 250]], false), '7'),
            ],
        };
    },
    longFringe: () => {
        const { far, near } = longHair(740, 0, BLUNT_FRINGE);
        return {
            behind: [far],
            over: [
                near,
                strand('M382 268L386 316', '7'),
                strand('M424 262L426 314', '7'),
                strand('M466 262L466 314', '7'),
                strand('M508 266L504 316', '7'),
                strand('M548 278L540 320', '7'),
                strand(smooth([[250, 236], [214, 310], [200, 400]], false), '8'),
                strand(smooth([[196, 520], [190, 610], [200, 700]], false), '8'),
            ],
        };
    },
    capForward: () => ({
        behind: [
            hair(smooth(CAP_PONYTAIL)),
            tie([220, 336], 13),
            strand(smooth([[178, 410], [168, 510], [178, 620]], false), '7'),
            strand(smooth([[198, 420], [192, 520], [196, 620]], false), '8'),
        ],
        over: [
            hair(smooth([[204, 322], [212, 372], [238, 396], [224, 412], [198, 396], [188, 350], [194, 320]])),
            fabric(smooth(PULLED_BACK_CAP)),
            fabric(smooth(CAP_VISOR)),
            strand(CAP_VISOR_UNDERSIDE, '6'),
        ],
    }),
    baldStubble: ({ skull }) => ({
        behind: [],
        over: stubble(skull, 'fs-stubble-baldStubble', STUBBLE_ZONE, 0.35, 7),
    }),
    fadeLongerTop: ({ skull }) => ({
        behind: [],
        over: [
            ...stubble(skull, 'fs-stubble-fadeLongerTop', STUBBLE_ZONE, 0.4, 11),
            hair(smooth(FADE_TOP)),
            strand(smooth([[292, 186], [314, 214], [330, 240]], false), '8'),
            strand(smooth([[358, 180], [366, 212], [372, 240]], false), '8'),
            strand(smooth([[426, 176], [416, 210], [404, 240]], false), '8'),
            strand(smooth([[494, 178], [472, 210], [450, 240]], false), '8'),
        ],
    }),
    longFaceStrands: () => ({
        behind: [farSide(720)],
        over: [
            hair(smooth(CURTAIN_NEAR)),
            hair(smooth(CURTAIN_FAR)),
            strand(smooth([[420, 222], [372, 262], [336, 316]], false), '7'),
            strand(smooth([[312, 400], [308, 470], [318, 540]], false), '6'),
            strand(smooth([[470, 214], [528, 252], [566, 318], [578, 400]], false), '7'),
            strand(smooth([[250, 240], [214, 320], [198, 410]], false), '8'),
            strand(smooth([[196, 520], [190, 610], [200, 700]], false), '8'),
        ],
    }),
    recedingTemples: () => ({
        behind: [],
        over: [
            hair(smooth(RECEDING_TEMPLES)),
            strand(smooth([[320, 214], [390, 196], [460, 192], [520, 210]], false), '8'),
            strand(smooth([[350, 228], [386, 208], [418, 194]], false), '7'),
            strand(smooth([[462, 194], [494, 210], [518, 236]], false), '7'),
        ],
    }),
    texturedCrop: () => ({
        behind: [],
        over: [
            hair(smooth(TEXTURED_CROP)),
            strand('M382 300l7 -17', '6'),
            strand('M420 296l7 -17', '6'),
            strand('M458 296l7 -16', '6'),
            strand('M496 300l6 -15', '6'),
        ],
    }),
    militaryCut: ({ skull }) => ({
        behind: [],
        over: [
            ...stubble(skull, 'fs-stubble-militaryCut', STUBBLE_ZONE, 0.35, 13),
            hair(smooth(MILITARY_TOP)),
            ...MILITARY_TEXTURE.map(([x, y]) => strand(`M${x} ${y}l6 -3`, '6')),
        ],
    }),
    capForwardShort: () => ({
        behind: [],
        over: [...underCapHair(), fabric(smooth(PULLED_BACK_CAP)), fabric(smooth(CAP_VISOR)), strand(CAP_VISOR_UNDERSIDE, '6')],
    }),
    flatCap: () => ({
        behind: [],
        over: [
            ...underCapHair(),
            fabric(smooth(FLAT_CAP_PEAK)),
            fabric(smooth(FLAT_CAP)),
            strand(smooth([[292, 214], [390, 204], [490, 220], [580, 256]], false), '6'),
        ],
    }),
    beret: () => {
        const bob = chinLengthOverTheEar();
        return {
            behind: bob.behind,
            over: [
                ...bob.over,
                fabric(smooth(BERET)),
                strand(smooth([[250, 230], [340, 206], [440, 206], [520, 236]], false), '6'),
                tie([380, 166], 9),
            ],
        };
    },
    hijabPlain: () => ({
        behind: [],
        over: [
            fabricWithOpening(HIJAB, HIJAB_OPENING),
            strand(smooth([[295, 255], [335, 220], [380, 205]], false), '6'),
            strand(smooth([[560, 320], [525, 275], [492, 245]], false), '6'),
            strand(smooth([[270, 632], [380, 648], [490, 632]], false), '6'),
        ],
    }),
    spiky: () => ({
        behind: [],
        over: [
            hair(smooth(SHORT_SIDES, false)
                + 'L244 232L226 150L272 222L300 110L330 214L366 96L404 210L440 92L476 208L508 140L536 206L560 150L578 222'
                + continued([[578, 222], [562, 262], [562, 300], ...SHORT_FRONT, [298, 434]]) + 'Z'),
        ],
    }),
};
const BANGS2_FRINGE_NOTCH = '6.7-22.3.3-1.3 4.5 7.9 7.6 15.5';
const BANGS2_FRINGE_STRAIGHT = '19.1-.2';
const HAT_HIP_SLIT = 'a336 336 0 0 1 73.4-40.6c3.5-1.4 2-7.2-1.6-5.8q-25.7 10.4-49.8 24.7v-5.7';
const HAT_HIP_CLOSED = 'l22-27.4';
const CORNROW_SCALP = {
    cornrows: [...SHORT_SIDES, [240, 210], [290, 174], [364, 154], [436, 152], [480, 170], [470, 212], [431, 226], [375, 270], [334, 340], [306, 420]],
    cornrows2: [
        ...SHORT_SIDES, [240, 210], [290, 174], [364, 154], [436, 152], [502, 170], [540, 206], [545, 248], [527, 266], [471, 269], [386, 283],
        [332, 354], [308, 435],
    ],
};
const inkPathOf = (variant, name) => {
    const path = variant.elements.find((element) => element.attributes?.fill?.name === 'ink');
    if (typeof path?.attributes?.d !== 'string')
        throw new Error(`${name} changed: its ink drawing was not found.`);
    return path;
};
function repairOpenPeepsHeads(variants, skull) {
    const fringe = inkPathOf(variants.bangs2, 'bangs2');
    if (!fringe.attributes.d.includes(BANGS2_FRINGE_NOTCH))
        throw new Error('bangs2 changed: its fringe notch was not found.');
    fringe.attributes.d = fringe.attributes.d.replace(BANGS2_FRINGE_NOTCH, BANGS2_FRINGE_STRAIGHT);
    const hat = inkPathOf(variants.hatHip, 'hatHip');
    if (!hat.attributes.d.includes(HAT_HIP_SLIT))
        throw new Error('hatHip changed: the slit in its brim was not found.');
    hat.attributes.d = hat.attributes.d.replace(HAT_HIP_SLIT, HAT_HIP_CLOSED);
    for (const name of ['cornrows', 'cornrows2']) {
        variants[name].elements.splice(1, 0, ...insideSkull(skull, `fs-scalp-${name}`, [hairWash(smooth(CORNROW_SCALP[name]), 0.8)]));
    }
}
export function withFamilyStoriesHairstyles(definition) {
    const copy = JSON.parse(JSON.stringify(definition));
    const head = copy.components.head;
    const bald = head.variants.noHair1.elements;
    const skull = bald[0].attributes?.d;
    if (typeof skull !== 'string')
        throw new Error('noHair1 changed: its skin outline was not found.');
    repairOpenPeepsHeads(head.variants, skull);
    for (const name of FAMILY_STORIES_HAIRSTYLES) {
        if (head.variants[name])
            throw new Error(`Open Peeps already has a hairstyle called ${name}.`);
        const drawing = DRAWINGS[name]({ skull });
        head.variants[name] = { elements: [...drawing.behind, ...JSON.parse(JSON.stringify(bald)), ...drawing.over] };
    }
    return copy;
}
