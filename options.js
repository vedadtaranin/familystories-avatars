export const AVATAR_HAIR_TABS = {
    women: [
        'shoulderLength', 'longCenterPart', 'sidePartBob', 'chinBob', 'longPonytail', 'grayMedium',
        'longFaceStrands', 'medium1', 'medium3', 'mediumStraight', 'long', 'longWaves', 'longFringe', 'halfUp',
        'longBangs', 'longBraid', 'ponytail', 'bangs2', 'bangs', 'mediumBangs', 'grayBun', 'chignon', 'curlyPerm',
        'softWaves', 'shortVolume', 'curlyShoulder', 'pixie', 'tuckedChinLength', 'medium2', 'mediumBangs2',
        'mediumBangs3', 'longCurly', 'afro', 'longAfro', 'cornrows', 'cornrows2', 'afroPuffs', 'dreads1',
        'dreads2', 'bun2', 'bun', 'buns', 'ballerinaBun', 'hijabPlain', 'hijab', 'hatBeanie', 'beret',
        'capForward', 'hatHip', 'fingerWaveBob', 'beehive', 'pigtails',
    ],
    men: [
        'everydayShort', 'sidePart', 'caesarCut', 'grayShort', 'short2', 'short1', 'sideSweep', 'texturedCrop',
        'fadeLongerTop', 'short3', 'short5', 'short4', 'buzzCut', 'slickedBack', 'vintageSideWave',
        'deepReceding', 'recedingTemples', 'thinningFront', 'thinCrown', 'horseshoe', 'wavyBack', 'baldStubble',
        'noHair3', 'noHair1', 'noHair2', 'shortCurls', 'afroFade', 'shortWaves', 'afro', 'cornrowsBack', 'pomp',
        'militaryCut', 'shaved3', 'flatTop', 'flatTopLong', 'twists', 'twists2', 'dreads1', 'dreads2', 'longAfro',
        'capForwardShort', 'flatCap', 'hatBeanie', 'hatHip', 'turban', 'napePonytail', 'manBun', 'surferHair',
        'mullet', 'spiky', 'mohawk', 'mohawk2',
    ],
};
export const AVATAR_HAIR_TAB_IDS = ['women', 'men'];
export const AVATAR_HAIRSTYLES = [...new Set([...AVATAR_HAIR_TABS.women, ...AVATAR_HAIR_TABS.men, 'bantuKnots', 'bear', 'shaved1', 'shaved2'])];
export const AVATAR_BEARDS = [
    'none', 'threeDayStubble', 'fiveDayStubble', 'shortFullBeard', 'classicFullBeard', 'full', 'full2',
    'chevronMoustache', 'moustache9', 'moustache6', 'moustache5', 'circleBeard', 'goatee2', 'vanDyke',
    'chinStrap', 'chin', 'full4', 'full3', 'longShaggyBeard', 'roundChinBeard', 'tinyChinTuft', 'goatee1',
    'horseshoeMoustache', 'walrusMoustache', 'moustache7', 'moustache2', 'henriquatre', 'anchorBeard',
    'sideburns', 'pencilMoustache', 'moustache1', 'moustache4', 'kaiserWilhelmBeard', 'moustache3',
    'vikingBeard', 'moustache8',
];
export const AVATAR_GLASSES = [
    'none', 'glasses', 'classicSquare', 'narrowRectangle', 'softSquare', 'glasses2', 'ovalMetal', 'rimless',
    'halfRim', 'largeMetal', 'glasses5', 'glasses3', 'hornRimmed', 'halfMoonReading', 'withChain', 'hexagonal',
    'delicateOvalGold', 'tinyRound', 'smallRoundThickRim', 'browline', 'panto', 'aviator', 'coloredFrame',
    'bigRound', 'butterfly', 'catEye', 'glasses4', 'sunglasses', 'wayfarerSun', 'squareGradientSun',
    'sunglasses2', 'aviatorGradient', 'clubmasterSun', 'oversizedRound', 'roundSun', 'sportGlasses', 'monocle',
];
export const AVATAR_FRIENDLY_FACES = [
    'smile', 'calm', 'cute', 'cheeky', 'eyesClosed', 'lovingGrin1', 'smileLOL', 'smileBig', 'awe',
];
export const AVATAR_SILLY_FACES = [
    'lovingGrin2', 'smileTeethGap', 'eatingHappy', 'explaining', 'hectic', 'cyclops', 'monster',
];
export const AVATAR_HAIR_COLORS = ['e8e1e1', 'b9b3aa', 'd6b370', 'b58143', 'a55728', '724133', '2c1b18'];
export const AVATAR_SKIN_COLORS = ['f6dfcd', 'ffdbb4', 'edb98a', 'd08b5b', 'ae5d29', '8a5a3b', '694d3d'];
export const AVATAR_CLOTHING_COLORS = ['b85a2c', '6b5c4f', '8a9a7b', 'c9a27e', '7c8fb0', 'a86a7a', '2d241c'];
export const AVATAR_BACKGROUND_COLORS = ['f1decb', 'fffdf8', 'f6d8c7', 'ddeedc', 'e3e8f0', 'ede3f2', 'f9edcb'];
export function avatarHairTabFor(hairstyle) {
    return AVATAR_HAIR_TABS.women.includes(hairstyle) ? 'women' : 'men';
}
export const DEFAULT_AVATAR_RECIPE = {
    hairstyle: 'grayBun',
    hairColor: 'e8e1e1',
    beard: 'none',
    beardColor: 'e8e1e1',
    glasses: 'glasses2',
    face: 'smile',
    skinColor: 'edb98a',
    clothingColor: 'b85a2c',
    backgroundColor: 'f1decb',
};
const FACES = [...AVATAR_FRIENDLY_FACES, ...AVATAR_SILLY_FACES];
function pick(values, value, fallback) {
    return typeof value === 'string' && values.includes(value) ? value : fallback;
}
export function normalizeAvatarRecipe(value) {
    const source = value && typeof value === 'object' ? value : {};
    const fallback = DEFAULT_AVATAR_RECIPE;
    const hairColor = pick(AVATAR_HAIR_COLORS, source.hairColor, fallback.hairColor);
    return {
        hairstyle: pick(AVATAR_HAIRSTYLES, source.hairstyle, fallback.hairstyle),
        hairColor,
        beard: pick(AVATAR_BEARDS, source.beard, fallback.beard),
        beardColor: pick(AVATAR_HAIR_COLORS, source.beardColor, hairColor),
        glasses: pick(AVATAR_GLASSES, source.glasses, fallback.glasses),
        face: (FACES.includes(source.face) ? source.face : fallback.face),
        skinColor: pick(AVATAR_SKIN_COLORS, source.skinColor, fallback.skinColor),
        clothingColor: pick(AVATAR_CLOTHING_COLORS, source.clothingColor, fallback.clothingColor),
        backgroundColor: pick(AVATAR_BACKGROUND_COLORS, source.backgroundColor, fallback.backgroundColor),
    };
}
export function avatarRecipeToDiceBearOptions(recipe) {
    const options = {
        seed: 'familystories',
        headVariant: recipe.hairstyle,
        headContrastColor: recipe.hairColor,
        beardColor: recipe.beardColor,
        expressionVariant: recipe.face,
        skinColor: recipe.skinColor,
        clothingColor: recipe.clothingColor,
        maskProbability: 0,
        facialHairProbability: recipe.beard === 'none' ? 0 : 100,
        accessoriesProbability: recipe.glasses === 'none' ? 0 : 100,
    };
    if (recipe.beard !== 'none')
        options.facialHairVariant = recipe.beard;
    if (recipe.glasses !== 'none')
        options.accessoriesVariant = recipe.glasses;
    return options;
}
