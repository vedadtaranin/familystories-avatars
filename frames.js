export const AVATAR_FRAME_IDS = [
    'classic',
    'laurel',
    'blossoms',
    'pearls',
    'lace',
    'hearts',
    'stars',
    'confetti',
    'pastel',
    'daisies',
    'autumn',
];
export const DEFAULT_AVATAR_FRAME = 'classic';
const CLASSIC_INSET = 0.06;
const ORNAMENT_INSET = 0.13;
export const AVATAR_MIN_DISK_SHARE = 1 - 2 * ORNAMENT_INSET;
const AVATAR_FRAME_SQUARE_CORNER_SHARE = 0.22;
export function avatarFrameGeometry(size, frame = DEFAULT_AVATAR_FRAME, shape = 'circle') {
    const classic = frame === DEFAULT_AVATAR_FRAME;
    const inset = size * (classic ? CLASSIC_INSET : ORNAMENT_INSET);
    const diskSize = size - 2 * inset;
    const outerRadius = shape === 'circle' ? size / 2 : size * AVATAR_FRAME_SQUARE_CORNER_SHARE;
    const innerRadius = shape === 'square' && !classic
        ? diskSize * AVATAR_FRAME_SQUARE_CORNER_SHARE
        : outerRadius - inset;
    return { inset, diskSize, outerRadius, innerRadius };
}
const ROSE = '#E3A99A';
const SAGE = '#9EBF9A';
const SAGE_DEEP = '#7FA37A';
const SKY = '#A9C2D8';
const CREAM = '#FFFDF8';
const PEARL = '#FBF3E8';
const TERRACOTTA = '#B85A2C';
const GOLD = '#E6B17E';
const STAR_GOLD = '#E3A33B';
const STAR_GOLD_EDGE = '#C4832A';
const TAU = Math.PI * 2;
function n(value) {
    return value.toFixed(2);
}
function hash(index, seed) {
    const value = Math.sin(index * 12.9898 + seed) * 43758.5453;
    return value - Math.floor(value);
}
function circleTrack(size) {
    const center = size / 2;
    return {
        shape: 'circle',
        point: (radius, theta) => [center + radius * Math.cos(theta), center + radius * Math.sin(theta)],
        normal: (theta) => (theta * 180) / Math.PI,
        length: (radius) => TAU * radius,
        ring: (radius, attributes) => `<circle cx="${n(center)}" cy="${n(center)}" r="${n(radius)}" ${attributes}/>`,
        arc: (radius, from, to, attributes) => {
            const [startX, startY] = [center + radius * Math.cos(from), center + radius * Math.sin(from)];
            const [endX, endY] = [center + radius * Math.cos(to), center + radius * Math.sin(to)];
            return `<path d="M${n(startX)} ${n(startY)} A${n(radius)} ${n(radius)} 0 0 ${to > from ? 1 : 0} ${n(endX)} ${n(endY)}" ${attributes}/>`;
        },
    };
}
function squareTrack(size) {
    const center = size / 2;
    const photoHalf = size * (0.5 - ORNAMENT_INSET);
    const photoCorner = 2 * photoHalf * AVATAR_FRAME_SQUARE_CORNER_SHARE;
    const cornerAt = (half) => Math.max(0, Math.min(half, photoCorner + (half - photoHalf)));
    const perimeter = (half) => {
        const corner = cornerAt(half);
        return 8 * (half - corner) + TAU * corner;
    };
    const walk = (half, theta) => {
        const corner = cornerAt(half);
        const straight = half - corner;
        const quarterArc = (Math.PI * corner) / 2;
        const turn = ((theta % TAU) + TAU) % TAU;
        let distance = (turn / TAU) * perimeter(half);
        const onSide = (side, out, along) => {
            const facing = (side * Math.PI) / 2;
            return {
                x: out * Math.cos(facing) - along * Math.sin(facing),
                y: out * Math.sin(facing) + along * Math.cos(facing),
            };
        };
        for (let side = 0; side < 4; side += 1) {
            if (distance <= straight) {
                return { ...onSide(side, half, distance), normal: side * 90 };
            }
            distance -= straight;
            if (distance <= quarterArc) {
                const angle = corner > 0 ? distance / corner : 0;
                const at = onSide(side, straight + corner * Math.cos(angle), straight + corner * Math.sin(angle));
                return { ...at, normal: side * 90 + (angle * 180) / Math.PI };
            }
            distance -= quarterArc;
            if (distance <= straight || side === 3) {
                return { ...onSide(side + 1, half, -straight + Math.min(distance, straight)), normal: (side + 1) * 90 };
            }
            distance -= straight;
        }
        return { x: half, y: 0, normal: 0 };
    };
    return {
        shape: 'square',
        point: (radius, theta) => {
            const at = walk(radius, theta);
            return [center + at.x, center + at.y];
        },
        normal: (theta) => {
            return walk(photoHalf, theta).normal;
        },
        length: (radius) => perimeter(radius),
        ring: (radius, attributes) => {
            const corner = cornerAt(radius);
            return `<rect x="${n(center - radius)}" y="${n(center - radius)}" width="${n(2 * radius)}" height="${n(2 * radius)}" rx="${n(corner)}" ${attributes}/>`;
        },
        arc: (radius, from, to, attributes) => {
            const steps = 48;
            let path = '';
            for (let step = 0; step <= steps; step += 1) {
                const at = walk(radius, from + ((to - from) * step) / steps);
                path += `${step ? 'L' : 'M'}${n(center + at.x)} ${n(center + at.y)}`;
            }
            return `<path d="${path}" ${attributes}/>`;
        },
    };
}
function frameTrack(size, shape) {
    return shape === 'square' ? squareTrack(size) : circleTrack(size);
}
function classic(size, colors, track) {
    if (track.shape === 'square') {
        const { outerRadius } = avatarFrameGeometry(size, 'classic', 'square');
        return {
            under: `<rect x="0" y="0" width="${n(size)}" height="${n(size)}" rx="${n(outerRadius)}" fill="${colors.ring}"/>`,
            over: '',
        };
    }
    return {
        under: track.ring(size / 2, `fill="${colors.ring}"`),
        over: '',
    };
}
function laurel(size, colors, track) {
    const radius = size * 0.43;
    const leafLength = size * 0.042;
    const leafWidth = size * 0.017;
    const spread = size * 0.022;
    let markup = '';
    for (const side of [1, -1]) {
        markup += track.arc(radius, Math.PI / 2 + side * 0.12, Math.PI / 2 + side * 2.72, `fill="none" stroke="${colors.ringDark}" stroke-width="${n(Math.max(0.8, size * 0.01))}" stroke-linecap="round"`);
        for (let index = 0; index < 8; index += 1) {
            const theta = Math.PI / 2 + side * (0.2 + index * 0.33);
            const travel = track.normal(theta) + side * 90;
            for (const layer of [1, -1]) {
                const [x, y] = track.point(radius + layer * spread, theta);
                const angle = travel - layer * side * 32;
                const radians = (angle * Math.PI) / 180;
                const cx = x + Math.cos(radians) * leafLength * 0.55;
                const cy = y + Math.sin(radians) * leafLength * 0.55;
                markup += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(leafLength)}" ry="${n(leafWidth)}" transform="rotate(${n(angle)} ${n(cx)} ${n(cy)})" fill="${layer > 0 ? colors.ring : colors.ringDark}"/>`;
            }
        }
    }
    return { under: markup, over: '' };
}
function blossoms(size, colors, track) {
    const radius = size * 0.435;
    const count = size < 60 ? 6 : 8;
    let markup = track.ring(radius, `fill="none" stroke="${colors.ringDark}" stroke-width="${n(Math.max(0.8, size * 0.01))}"`);
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU + 0.2;
        const [x, y] = track.point(radius, theta);
        const petal = size * 0.025;
        const petalColor = index % 2 ? ROSE : '#FFF6EA';
        const [leafX, leafY] = track.point(radius, theta + 0.24);
        markup += `<ellipse cx="${n(leafX)}" cy="${n(leafY)}" rx="${n(size * 0.028)}" ry="${n(size * 0.012)}" transform="rotate(${n(track.normal(theta + 0.24) + 90)} ${n(leafX)} ${n(leafY)})" fill="#A9B98F"/>`;
        for (let leaf = 0; leaf < 5; leaf += 1) {
            const angle = (leaf / 5) * TAU;
            markup += `<circle cx="${n(x + Math.cos(angle) * petal * 1.05)}" cy="${n(y + Math.sin(angle) * petal * 1.05)}" r="${n(petal)}" fill="${petalColor}" stroke="#C98F7A" stroke-width="${n(Math.max(0.5, size * 0.004))}"/>`;
        }
        markup += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(petal * 0.75)}" fill="${colors.ring}"/>`;
    }
    return { under: markup, over: '' };
}
function pearls(size, colors, track) {
    const pearl = size * 0.04;
    const radius = size * 0.5 - pearl - size * 0.006;
    const count = Math.round(track.length(radius) / (2.25 * pearl));
    let markup = '';
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU;
        const [x, y] = track.point(radius, theta);
        markup += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(pearl)}" fill="${PEARL}" stroke="${colors.ring}" stroke-width="${n(Math.max(0.8, size * 0.008))}"/>`;
        markup += `<circle cx="${n(x - pearl * 0.3)}" cy="${n(y - pearl * 0.3)}" r="${n(pearl * 0.28)}" fill="#FFFFFF"/>`;
    }
    return { under: markup, over: '' };
}
function lace(size, colors, track) {
    const inner = size * 0.4;
    const outer = size * 0.5;
    const count = Math.max(12, Math.round(size / 6.5 * (track.length(inner) / (TAU * inner))));
    const [startX, startY] = track.point(inner, 0);
    let path = `M${n(startX)} ${n(startY)}`;
    let holes = '';
    for (let index = 0; index < count; index += 1) {
        const end = ((index + 1) / count) * TAU;
        const middle = ((index + 0.5) / count) * TAU;
        const [controlX, controlY] = track.point(outer * 1.08, middle);
        const [endX, endY] = track.point(inner, end);
        path += ` Q${n(controlX)} ${n(controlY)} ${n(endX)} ${n(endY)}`;
        const holeRadius = inner + (outer - inner) * 0.42;
        const [holeX, holeY] = track.point(holeRadius, middle);
        holes += `<circle cx="${n(holeX)}" cy="${n(holeY)}" r="${n(Math.max(0.8, size * 0.011))}" fill="#F6E4D2" stroke="${colors.ring}" stroke-width="${n(Math.max(0.5, size * 0.005))}"/>`;
    }
    return {
        under: `<path d="${path}Z" fill="${CREAM}" stroke="${colors.ring}" stroke-width="${n(Math.max(0.8, size * 0.009))}" stroke-linejoin="round"/>${holes}${track.ring(inner - size * 0.012, `fill="none" stroke="${colors.ring}" stroke-width="${n(Math.max(0.8, size * 0.008))}" stroke-dasharray="${n(size * 0.018)} ${n(size * 0.014)}"`)}`,
        over: '',
    };
}
function hearts(size, colors, track) {
    const radius = size * 0.435;
    const heart = size * 0.09;
    let markup = track.ring(radius, `fill="none" stroke="${colors.ring}" stroke-width="${n(Math.max(0.6, size * 0.006))}" opacity="0.5" stroke-dasharray="${n(size * 0.008)} ${n(size * 0.018)}" stroke-linecap="round"`);
    for (let index = 0; index < 12; index += 1) {
        const theta = (index / 12) * TAU - Math.PI / 2;
        const [x, y] = track.point(radius, theta);
        markup += `<path d="M0 .3C0-.1-.5-.1-.5.25C-.5.55 0 .75 0 1C0 .75.5.55.5.25C.5-.1 0-.1 0 .3Z" fill="${index % 2 ? ROSE : colors.ring}" transform="translate(${n(x)} ${n(y)}) scale(${n(heart)}) translate(0 -0.52)"/>`;
    }
    return { under: markup, over: '' };
}
function starPath(radius) {
    let path = '';
    for (let point = 0; point < 10; point += 1) {
        const reach = point % 2 ? radius * 0.5 : radius;
        const angle = (point / 10) * TAU - Math.PI / 2;
        path += `${point ? 'L' : 'M'}${n(reach * Math.cos(angle))} ${n(reach * Math.sin(angle))}`;
    }
    return `${path}Z`;
}
function stars(size, colors, track) {
    const small = size < 64;
    const count = small ? 8 : 12;
    const bigRadius = size * (small ? 0.066 : 0.056);
    const littleRadius = size * (small ? 0.05 : 0.04);
    const dot = Math.max(0.9, size * 0.009);
    const outline = Math.max(0.5, size * 0.006);
    const radius = Math.min(size * 0.435, size * 0.5 - bigRadius - outline / 2 - size * 0.002);
    let markup = track.ring(radius, `fill="none" stroke="${colors.ring}" stroke-width="${n(dot)}" stroke-linecap="round" stroke-dasharray="0.01 ${n(size * 0.028)}"`);
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU - Math.PI / 2;
        const isBig = index % 2 === 0;
        const [x, y] = track.point(radius, theta);
        const turn = track.normal(theta) + 90;
        markup += `<path d="${starPath(isBig ? bigRadius : littleRadius)}" fill="${isBig ? STAR_GOLD : TERRACOTTA}" stroke="${isBig ? STAR_GOLD_EDGE : TERRACOTTA}" stroke-width="${n(outline)}" stroke-linejoin="round" transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})"/>`;
    }
    return { under: markup, over: '' };
}
function confetti(size, colors, track) {
    const small = size < 64;
    const count = small ? 14 : 28;
    const shades = [colors.ring, ROSE, SAGE, SKY, STAR_GOLD];
    const dotRadius = size * (small ? 0.034 : 0.027);
    const streamerHalf = size * (small ? 0.046 : 0.038);
    const streamerWidth = Math.max(1.1, size * (small ? 0.03 : 0.025));
    const triangle = size * 0.032;
    let markup = '';
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU - Math.PI / 2;
        const radius = size * (index % 2 ? 0.455 : 0.427);
        const [x, y] = track.point(radius, theta);
        const along = track.normal(theta) + 90;
        const color = shades[index % shades.length];
        const shape = small ? (index % 2 ? 'streamer' : 'dot') : ['dot', 'streamer', 'triangle', 'streamer'][index % 4];
        const place = `translate(${n(x)} ${n(y)})`;
        if (shape === 'dot') {
            markup += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(dotRadius)}" fill="${color}"/>`;
        }
        else if (shape === 'triangle') {
            const points = `0,${n(-triangle)} ${n(-triangle * 0.866)},${n(triangle * 0.5)} ${n(triangle * 0.866)},${n(triangle * 0.5)}`;
            markup += `<polygon points="${points}" fill="${color}" stroke="${color}" stroke-width="${n(Math.max(0.5, size * 0.006))}" stroke-linejoin="round" transform="${place} rotate(${n(along + (index % 8 < 4 ? 12 : -12))})"/>`;
        }
        else {
            markup += `<line x1="${n(-streamerHalf)}" y1="0" x2="${n(streamerHalf)}" y2="0" stroke="${color}" stroke-width="${n(streamerWidth)}" stroke-linecap="round" transform="${place} rotate(${n(along + 38)})"/>`;
        }
    }
    return { under: markup, over: '' };
}
function pastel(size, colors, track) {
    const width = Math.max(0.8, size * 0.027);
    const gap = Math.max(0.6, size * 0.016);
    let edge = size * 0.487;
    let markup = '';
    for (const color of [colors.ring, ROSE, SAGE]) {
        markup += track.ring(edge - width / 2, `fill="none" stroke="${color}" stroke-width="${n(width)}"`);
        edge -= width + gap;
    }
    return { under: markup, over: '' };
}
function daisies(size, colors, track) {
    const radius = size * 0.44;
    const small = size < 60;
    const count = small ? 9 : 12;
    const petals = small ? 5 : 6;
    const petalLength = small ? size * 0.058 : size * 0.066;
    const petalWidth = small ? size * 0.026 : size * 0.03;
    const heart = Math.max(0.8, small ? size * 0.03 : size * 0.024);
    const outline = Math.max(0.6, size * 0.01);
    let markup = track.ring(radius, `fill="none" stroke="${SAGE_DEEP}" stroke-width="${n(Math.max(0.8, size * 0.012))}"`);
    if (!small) {
        for (let index = 0; index < count; index += 1) {
            const theta = ((index + 0.5) / count) * TAU;
            const [x, y] = track.point(radius, theta);
            markup += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(track.normal(theta) + 90)})"><ellipse cx="0" cy="0" rx="${n(size * 0.013)}" ry="${n(size * 0.006)}" fill="${SAGE_DEEP}"/></g>`;
        }
    }
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU;
        const [x, y] = track.point(radius, theta);
        let flower = `<g transform="translate(${n(x)} ${n(y)})">`;
        for (let petal = 0; petal < petals; petal += 1) {
            flower += `<g transform="rotate(${n((petal / petals) * 360)})"><ellipse cx="${n(petalLength / 2)}" cy="0" rx="${n(petalLength / 2)}" ry="${n(petalWidth / 2)}" fill="${CREAM}" stroke="${colors.ringDark}" stroke-width="${n(outline)}"/></g>`;
        }
        flower += `<circle cx="0" cy="0" r="${n(heart)}" fill="#E8B84A" stroke="${colors.ringDark}" stroke-width="${n(outline * 0.6)}"/></g>`;
        markup += flower;
    }
    return { under: markup, over: '' };
}
const OVAL_LEAF = 'M0,0 C0.42,-0.18 0.5,-0.55 0,-1 C-0.5,-0.55 -0.42,-0.18 0,0 Z';
const MAPLE_LEAF = 'M0,0 C0.08,-0.1 0.05,-0.22 0.2,-0.28 C0.12,-0.38 0.14,-0.48 0.32,-0.52 C0.2,-0.6 0.22,-0.7 0.38,-0.78 C0.22,-0.78 0.14,-0.85 0,-1 C-0.14,-0.85 -0.22,-0.78 -0.38,-0.78 C-0.22,-0.7 -0.2,-0.6 -0.32,-0.52 C-0.14,-0.48 -0.12,-0.38 -0.2,-0.28 C-0.05,-0.22 -0.08,-0.1 0,0 Z';
function autumn(size, colors, track) {
    const small = size < 70;
    const count = small ? 16 : 30;
    const palette = [TERRACOTTA, GOLD, colors.ring, '#A85E43', '#9C9A5A'];
    let markup = '';
    for (let index = 0; index < count; index += 1) {
        const theta = (index / count) * TAU;
        const radius = size * 0.385 + (hash(index, 1.7) - 0.5) * size * 0.016;
        const [x, y] = track.point(radius, theta);
        const angle = track.normal(theta) + 90 + (hash(index, 5.3) - 0.5) * 36;
        const length = size * (0.088 + 0.026 * hash(index, 9.1));
        const widthRatio = 0.82 + 0.3 * hash(index, 13.7);
        const isMaple = hash(index, 3.3) < (small ? 0.3 : 0.42);
        markup += `<path d="${isMaple ? MAPLE_LEAF : OVAL_LEAF}" fill="${palette[(index * 7) % 5]}" transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(length * widthRatio)} ${n(length)})"/>`;
    }
    return { under: markup, over: '' };
}
const BUILDERS = {
    classic,
    laurel,
    blossoms,
    pearls,
    lace,
    hearts,
    stars,
    confetti,
    pastel,
    daisies,
    autumn,
};
export function isAvatarFrameId(value) {
    return typeof value === 'string' && AVATAR_FRAME_IDS.includes(value);
}
export function decorativeAvatarFrame(value) {
    return isAvatarFrameId(value) && value !== DEFAULT_AVATAR_FRAME ? value : null;
}
export function buildAvatarFrameMarkup(frame, size, colors, shape = 'circle') {
    return BUILDERS[frame](size, colors, frameTrack(size, shape));
}
export function avatarFrameSvgDocument(size, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(size)}" height="${n(size)}" viewBox="0 0 ${n(size)} ${n(size)}">${body}</svg>`;
}
