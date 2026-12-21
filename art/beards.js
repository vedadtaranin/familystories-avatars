export const INK = '#1a120c';
const f = (v) => String(Math.round(v * 10) / 10);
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
function resample(anchors, count) {
    const dense = [];
    for (let i = 0; i < anchors.length - 1; i += 1) {
        const p0 = anchors[Math.max(0, i - 1)], p1 = anchors[i], p2 = anchors[i + 1], p3 = anchors[Math.min(anchors.length - 1, i + 2)];
        for (let s = 0; s < 20; s += 1) {
            const t = s / 20, t2 = t * t, t3 = t2 * t;
            dense.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
        }
    }
    dense.push(anchors[anchors.length - 1]);
    const lengths = [0];
    for (let i = 1; i < dense.length; i += 1)
        lengths.push(lengths[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    const total = lengths[lengths.length - 1];
    const out = [];
    for (let k = 0; k < count; k += 1) {
        const target = (total * k) / (count - 1);
        let j = 1;
        while (j < lengths.length - 1 && lengths[j] < target)
            j += 1;
        const t = (target - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
        out.push([dense[j - 1][0] + (dense[j][0] - dense[j - 1][0]) * t, dense[j - 1][1] + (dense[j][1] - dense[j - 1][1]) * t]);
    }
    return out;
}
const fillPath = (d, fill, sw = 10) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const strokePath = (d, sw = 7, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const MOUSTACHE = (c) => fillPath(smooth([[424, 468], [436, 448], [470, 440], [504, 448], [516, 468], [492, 462], [470, 466], [448, 462]]), c);
const JAW_RIGHT = [
    [562.0, 370.5], [570.5, 393.8], [573.1, 420.1], [574.5, 447.0], [571.0, 473.0],
    [560.8, 496.2], [543.8, 516.5], [522.6, 531.4], [499.6, 542.0], [475.2, 549.5],
    [450.0, 554.0], [423.6, 552.5], [400.5, 543.0],
];
const JAW_LEFT_TOP = [320.0, 524.0];
const FACE_STUBBLE_AREA = [
    [300, 398], [340, 430], [380, 456], [424, 468],
    [445, 447], [470, 438], [497, 444], [524, 452],
    [548, 448], [572, 418], [580, 392],
    ...JAW_RIGHT, [420, 580], [385, 568], [345, 552], JAW_LEFT_TOP, [300, 470],
];
const stubbleAreaPath = smooth(FACE_STUBBLE_AREA);
const MOUTH_HOLE_CLIP = `M0 0H704V704H0Z${smooth([
    [436, 470.5],
    [444, 460], [447, 457], [450, 456], [453, 456], [456, 458], [459, 461],
    [462, 464], [465, 467], [468, 468], [471, 469], [474, 470], [477, 470],
    [480, 470], [483, 470], [486, 469], [489, 468], [492, 466], [495, 464],
    [498, 461], [501, 458], [504, 455], [507, 455],
    [515, 467.5],
    [507, 480], [504, 485], [501, 488], [498, 491], [495, 493], [492, 494],
    [489, 496], [486, 497], [483, 498], [480, 498], [477, 498], [474, 498],
    [471, 498], [468, 497], [465, 496], [462, 496], [459, 494], [456, 493],
    [453, 491], [450, 488], [447, 485], [444, 481],
])}`;
const INK_SAFE_SKULL_R10 = [
    [427.8, 532.6], [408.7, 531.8], [391.5, 526.6], [374.6, 520.5], [358.1, 513.7],
    [341.7, 506.4], [325.7, 498.1], [312.1, 485.0], [300.9, 470.2], [291.2, 454.8],
    [282.6, 439.0], [274.1, 423.2], [261.4, 409.3], [245.4, 401.4], [234.9, 387.6],
    [242.4, 371.5], [249.1, 354.9], [248.4, 336.2], [247.6, 317.2], [249.4, 298.5],
    [251.6, 280.1], [253.1, 261.3], [257.1, 243.6], [263.7, 226.9], [273.0, 211.4],
    [285.1, 197.0], [299.5, 184.9], [314.9, 175.4], [331.3, 168.1], [348.7, 163.2],
    [366.9, 160.4], [386.0, 159.9], [404.6, 161.9], [422.2, 166.3], [438.9, 172.6],
    [454.8, 181.0], [469.8, 191.7], [483.9, 204.5], [496.9, 218.3], [508.0, 233.1],
    [517.5, 248.6], [525.1, 264.8], [531.1, 281.7], [535.4, 299.3], [538.2, 317.5],
    [540.1, 336.1], [541.4, 355.0], [542.4, 373.9], [543.9, 392.7], [545.9, 411.3],
    [548.1, 429.7], [549.6, 448.5], [548.0, 467.2], [541.5, 483.9], [529.9, 498.5],
    [515.1, 509.5], [499.1, 517.6], [482.2, 523.7], [464.7, 528.1], [446.4, 530.9],
];
const SAFE_SKULL_CENTROID = INK_SAFE_SKULL_R10.reduce((acc, [x, y]) => [acc[0] + x / INK_SAFE_SKULL_R10.length, acc[1] + y / INK_SAFE_SKULL_R10.length], [0, 0]);
const ERODE_RELAX = 17;
const INK_SAFE_SKULL = INK_SAFE_SKULL_R10.map(([x, y]) => {
    const dx = x - SAFE_SKULL_CENTROID[0];
    const dy = y - SAFE_SKULL_CENTROID[1];
    const len = Math.hypot(dx, dy) || 1;
    return [x + (dx / len) * ERODE_RELAX, y + (dy / len) * ERODE_RELAX];
});
const inkSafeSkullPath = smooth(INK_SAFE_SKULL);
function textureColor(hex) {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (luminance > 0.72)
        return '#8f877e';
    const factor = 0.52;
    const toHex = (n) => Math.round(n * factor).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
const stubblePseudo = (i, j, seed) => {
    const a = Math.sin(i * 127.1 + j * 311.7 + seed) * 43758.5453;
    return a - Math.floor(a);
};
const STUBBLE_EDGE_CLEARANCE = 5;
function insidePolygon([x, y], polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
            inside = !inside;
    }
    return inside;
}
function distanceToPolygon([x, y], polygon) {
    let best = Infinity;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
        const [ax, ay] = polygon[j];
        const [bx, by] = polygon[i];
        const dx = bx - ax;
        const dy = by - ay;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
    }
    return best;
}
const drawThreeDayStubble = (c) => {
    let dots = '';
    const pts = [];
    for (let i = 0; i < 220; i += 1) {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const u = a - Math.floor(a);
        const b = Math.sin(i * 78.233) * 12345.678;
        const v = b - Math.floor(b);
        const x = 300 + u * 280, y = 430 + v * 150;
        const onJaw = y > 470 + (x - 300) * 0.05 - Math.max(0, 60 - Math.abs(x - 470)) * 0.6 && y < 560 - Math.abs(x - 450) * 0.35;
        const onLip = x > 430 && x < 512 && y > 440 && y < 458;
        const onFace = insidePolygon([x, y], INK_SAFE_SKULL) && distanceToPolygon([x, y], INK_SAFE_SKULL) >= STUBBLE_EDGE_CLEARANCE;
        if ((onJaw || onLip) && onFace && !(x > 436 && x < 506 && y > 462 && y < 492))
            pts.push([x, y]);
    }
    pts.forEach(([x, y]) => { dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${c === '#e8e1e1' ? '#9a8f86' : '#3a2a20'}"/>`; });
    return dots;
};
let fiveDayClipSeq = 0;
const drawFiveDayStubble = (c) => {
    fiveDayClipSeq += 1;
    const areaId = `stubble5area-${fiveDayClipSeq}`;
    const mouthClipId = `stubble5mouth-${fiveDayClipSeq}`;
    const inkSafeId = `stubble5ink-${fiveDayClipSeq}`;
    const dot = textureColor(c);
    const shadow = `<path d="${stubbleAreaPath}" fill="${c}" fill-opacity="0.56"/>`;
    let dots = '';
    const step = 10;
    for (let gx = 0; gx < 30; gx += 1) {
        for (let gy = 0; gy < 20; gy += 1) {
            const x0 = 288 + gx * step;
            const y0 = 386 + gy * step;
            const jx = (stubblePseudo(gx, gy, 3.1) - 0.5) * step * 0.85;
            const jy = (stubblePseudo(gx, gy, 9.7) - 0.5) * step * 0.85;
            const r = 1.8 + stubblePseudo(gx, gy, 21.4) * 0.6;
            dots += `<circle cx="${(x0 + jx).toFixed(1)}" cy="${(y0 + jy).toFixed(1)}" r="${r.toFixed(1)}" fill="${dot}"/>`;
        }
    }
    return `<defs><clipPath id="${areaId}"><path d="${stubbleAreaPath}"/></clipPath><clipPath id="${mouthClipId}"><path d="${MOUTH_HOLE_CLIP}" clip-rule="evenodd"/></clipPath><clipPath id="${inkSafeId}"><path d="${inkSafeSkullPath}"/></clipPath></defs><g clip-path="url(#${mouthClipId})"><g clip-path="url(#${inkSafeId})">${shadow}<g clip-path="url(#${areaId})">${dots}</g></g></g>`;
};
const drawShortFullBeard = (c) => fillPath(smooth([[300, 440], [316, 500], [352, 544], [410, 568], [470, 572], [530, 552], [568, 512], [582, 460], [576, 430], [558, 470], [528, 492], [500, 500], [470, 506], [440, 500], [412, 492], [380, 480], [346, 462], [318, 430]]), c) + MOUSTACHE(c);
const drawClassicFullBeard = (c) => fillPath(smooth([[298, 430], [312, 494], [340, 548], [382, 590], [432, 616], [470, 622], [508, 616], [556, 592], [584, 550], [598, 496], [592, 448], [568, 486], [536, 512], [500, 522], [470, 528], [440, 522], [402, 508], [364, 484], [332, 452]]), c)
    + MOUSTACHE(c)
    + strokePath('M370 500Q378 540 404 570', 8, c === '#e8e1e1' ? '#b9aea3' : '#2c2016')
    + strokePath('M566 500Q556 540 530 570', 8, c === '#e8e1e1' ? '#b9aea3' : '#2c2016');
const drawChevronMoustache = (c) => fillPath(smooth([[404, 462], [412, 440], [438, 426], [470, 420], [502, 426], [528, 440], [536, 462], [524, 480], [506, 466], [486, 460], [470, 462], [454, 460], [434, 466], [416, 480]]), c)
    + strokePath('M440 440L436 462M470 434L468 462M500 440L504 462', 5, c === '#e8e1e1' ? '#b9aea3' : '#2c2016');
const drawCircleBeard = (c) => MOUSTACHE(c)
    + fillPath('M420 466L432 464L430 496L417 500Z', c, 6)
    + fillPath('M520 466L508 464L510 496L523 500Z', c, 6)
    + fillPath(smooth([[417, 498], [420, 530], [438, 556], [470, 570], [502, 556], [520, 530], [523, 498], [500, 492], [470, 498], [440, 492]]), c);
const drawVanDyke = (c) => MOUSTACHE(c) + fillPath(`M452 500C462 494 478 494 488 500C490 530 482 560 470 592C458 560 450 530 452 500Z`, c);
const STRAP = resample([[272, 404], [292, 462], [326, 512], [372, 548], [424, 566], [470, 566], [514, 550], [548, 520], [568, 478], [574, 432], [568, 384]], 60);
const FACE_CENTRE = [455, 455];
function band(points, out, inn) {
    const n = points.length;
    const taper = (i) => Math.min(1, i / (n * 0.14), (n - 1 - i) / (n * 0.08));
    const dir = ([x, y]) => { const dx = x - FACE_CENTRE[0]; const dy = y - FACE_CENTRE[1]; const l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const outer = points.map((p, i) => { const [ux, uy] = dir(p); return [p[0] + ux * out * taper(i), p[1] + uy * out * taper(i)]; });
    const inner = points.map((p, i) => { const [ux, uy] = dir(p); return [p[0] - ux * inn * taper(i), p[1] - uy * inn * taper(i)]; });
    return smooth([...outer, ...inner.reverse()]);
}
const drawChinStrap = (c) => MOUSTACHE(c) + fillPath(band(STRAP, 16, 18), c, 8);
const drawLongShaggyBeard = (c) => fillPath(smooth([[298, 432], [312, 500], [336, 572], [380, 640], [440, 700], [500, 690], [548, 630], [580, 548], [588, 470], [578, 426], [556, 468], [520, 494], [470, 502], [420, 494], [380, 476], [344, 452]]), c) + fillPath(smooth([[416, 470], [430, 446], [470, 436], [510, 446], [526, 470], [500, 482], [470, 486], [440, 482]]), c) + strokePath(smooth([[400, 560], [420, 620], [440, 670]], false)) + strokePath(smooth([[480, 540], [490, 600], [486, 660]], false)) + strokePath(smooth([[540, 540], [540, 600]], false));
const drawRoundChinBeard = (c) => fillPath(smooth([[422, 494], [416, 522], [424, 552], [446, 574], [470, 580], [494, 574], [516, 552], [524, 522], [518, 494], [496, 502], [470, 506], [444, 502]]), c);
const drawTinyChinTuft = (c) => fillPath(`M460 496C466 492 474 492 480 496L474 522C472 528 468 528 466 522Z`, c, 8);
const drawHorseshoeMoustache = (c) => fillPath(`M424 470C430 446 456 438 470 438C484 438 510 446 516 470L520 540C521 552 504 554 502 540L498 474C490 462 450 462 442 474L438 540C436 554 419 552 420 540Z`, c);
const drawWalrusMoustache = (c) => fillPath(smooth([[416, 452], [432, 432], [470, 426], [508, 432], [526, 452], [528, 480], [516, 500], [504, 486], [492, 504], [478, 490], [466, 506], [454, 490], [442, 504], [428, 486], [416, 498], [410, 476]]), c) + strokePath('M452 450L450 480M470 446L470 482M488 450L490 480', 5);
const drawHenriquatre = (c) => fillPath(`M424 470C432 448 456 440 470 440C484 440 508 448 516 470C520 488 516 520 500 548C490 566 480 590 470 606C460 590 450 566 440 548C424 520 420 488 424 470ZM446 480C456 498 484 498 494 480C486 476 454 476 446 480Z`, c);
const drawAnchorBeard = (c) => MOUSTACHE(c) + fillPath(`M384 520C400 536 426 530 446 510C456 502 484 502 494 510C514 530 540 536 556 520C548 548 520 560 500 556C490 572 480 592 470 604C460 592 450 572 440 556C420 560 392 548 384 520Z`, c);
const drawSideburns = (c) => fillPath(smooth([[296, 384], [322, 384], [334, 440], [338, 500], [322, 512], [304, 470]]), c);
const PENCIL_MOUSTACHE = 'M432 460C446 450 462 452 468 456M472 456C478 452 494 450 508 460';
const drawPencilMoustache = (c) => strokePath(PENCIL_MOUSTACHE, 9) + strokePath(PENCIL_MOUSTACHE, 3.5, c);
const KAISER_WILHELM_DROP = 18;
const drawKaiserWilhelmBeard = (c) => `<g transform="translate(0 ${KAISER_WILHELM_DROP})">${fillPath(`M470 446C440 436 410 452 392 432C380 418 382 396 398 392C392 408 400 420 414 422C436 426 452 440 470 440C488 440 504 426 526 422C540 420 552 408 548 392C564 396 566 418 554 432C536 452 500 436 470 446Z`, c)}</g>`;
const drawVikingBeard = (c) => fillPath(smooth([[298, 432], [314, 500], [344, 556], [396, 600], [470, 614], [540, 596], [576, 540], [588, 466], [578, 428], [556, 468], [520, 494], [470, 502], [420, 494], [380, 476], [344, 452]]), c) + fillPath(smooth([[416, 470], [430, 446], [470, 436], [510, 446], [526, 470], [500, 482], [470, 486], [440, 482]]), c) + [0, 1, 2, 3].map((i) => fillPath(smooth([[470 - 20, 600 + i * 28], [470, 592 + i * 28], [470 + 20, 600 + i * 28], [470, 626 + i * 28]]), c, 8)).join('') + `<path d="M458 716h24v14h-24z" fill="#b85a2c" stroke="${INK}" stroke-width="7"/>`;
export const BEARD_PARTS = [
    { id: 'threeDayStubble', name: 'Dreitagebart', draw: drawThreeDayStubble },
    { id: 'fiveDayStubble', name: 'Fünftagebart', draw: drawFiveDayStubble },
    { id: 'shortFullBeard', name: 'Kurzer Vollbart', draw: drawShortFullBeard },
    { id: 'classicFullBeard', name: 'Klassischer Vollbart', draw: drawClassicFullBeard },
    { id: 'chevronMoustache', name: 'Schnauzer', draw: drawChevronMoustache },
    { id: 'circleBeard', name: 'Kreisbart', draw: drawCircleBeard },
    { id: 'vanDyke', name: 'Van-Dyke', draw: drawVanDyke },
    { id: 'chinStrap', name: 'Kinnriemenbart', draw: drawChinStrap },
    { id: 'longShaggyBeard', name: 'Langer Rauschebart', draw: drawLongShaggyBeard },
    { id: 'roundChinBeard', name: 'Runder Kinnbart', draw: drawRoundChinBeard },
    { id: 'tinyChinTuft', name: 'Kinnbärtchen', draw: drawTinyChinTuft },
    { id: 'horseshoeMoustache', name: 'Hufeisen-Schnauzer', draw: drawHorseshoeMoustache },
    { id: 'walrusMoustache', name: 'Walross-Schnauzer', draw: drawWalrusMoustache },
    { id: 'henriquatre', name: 'Henriquatre', draw: drawHenriquatre },
    { id: 'anchorBeard', name: 'Ankerbart', draw: drawAnchorBeard },
    { id: 'sideburns', name: 'Koteletten', draw: drawSideburns },
    { id: 'pencilMoustache', name: 'Bleistift-Schnurrbart', draw: drawPencilMoustache },
    { id: 'kaiserWilhelmBeard', name: 'Kaiser-Wilhelm-Bart', draw: drawKaiserWilhelmBeard },
    { id: 'vikingBeard', name: 'Wikingerbart', draw: drawVikingBeard },
];
export const BEARD_ORDER = [
    'threeDayStubble', 'fiveDayStubble', 'shortFullBeard', 'classicFullBeard',
    'full', 'full2', 'chevronMoustache', 'moustache9',
    'moustache6', 'moustache5', 'circleBeard', 'goatee2',
    'vanDyke', 'chinStrap', 'chin', 'full4',
    'full3', 'longShaggyBeard', 'roundChinBeard', 'tinyChinTuft',
    'goatee1', 'horseshoeMoustache', 'walrusMoustache', 'moustache7',
    'moustache2', 'henriquatre', 'anchorBeard', 'sideburns',
    'pencilMoustache', 'moustache1', 'moustache4', 'kaiserWilhelmBeard',
    'moustache3', 'vikingBeard', 'moustache8',
];
