import { type ArrayValue } from '$lib';
import { crop_image, loadImage, overlay_image, tint_image, toImageData } from './image';
import { BASE_PATH } from './path';

const PATTERN_IMAGE_WIDTH: number = 64;
const PATTERN_IMAGE_HEIGHT: number = 64;

export type BannerType = 'debug_full' | 'banner' | 'shield';

class PackedDecoder {
    private packed: bigint;
    constructor(packed: bigint) {
        this.packed = packed;
    }

    public decode(max: number): number {
        if (max < 0) {
            throw new Error('Max must be non-negative');
        }
        const value = this.packed % BigInt(max + 1);
        this.packed = this.packed / BigInt(max + 1);
        return Number(value);
    }

    public decodePattern(): ArrayValue<typeof Banner.PATTERNS> {
        const index = this.decode(Banner.PATTERNS.length - 1);
        return Banner.PATTERNS[index];
    }

    public decodeColor(): ArrayValue<typeof Banner.COLORS> {
        const index = this.decode(Banner.COLORS.length - 1);
        return Banner.COLORS[index];
    }
}

class PackedEncoder {
    private values: [number, number][] = [];

    public toFinal(): bigint {
        let packed = BigInt(0);
        for (let i = this.values.length - 1; i >= 0; i--) {
            const [value, max] = this.values[i];
            if (value < 0 || value > max) {
                throw new Error(`Value ${value} out of range 0..${max}`);
            }
            packed = packed * BigInt(max + 1) + BigInt(value);
        }
        return packed;
    }

    public encode(value: number, max: number) {
        if (value < 0 || value > max) {
            throw new Error(`Value ${value} out of range 0..${max}`);
        }
        this.values.push([value, max]);
    }

    public encodePattern(pattern: ArrayValue<typeof Banner.PATTERNS>) {
        const index = Banner.PATTERNS.indexOf(pattern);
        if (index === -1) {
            throw new Error(`Invalid pattern: ${pattern}`);
        }
        this.encode(index, Banner.PATTERNS.length - 1);
    }

    public encodeColor(color: ArrayValue<typeof Banner.COLORS>) {
        const index = Banner.COLORS.indexOf(color);
        if (index === -1) {
            throw new Error(`Invalid color: ${color}`);
        }
        this.encode(index, Banner.COLORS.length - 1);
    }
}

function get_final_banner_texture(img: ImageData, type: BannerType): ImageData {
    switch (type) {
        case 'debug_full': {
            return img;
        }
        case 'banner': {
            return crop_image(img, 1, 1, 20, 40);
        }
        case 'shield': {
            // const BANNER_SHIELD_WIDTH: number = 12;
            // const BANNER_SHIELD_HEIGHT: number = 22;
            throw new Error('Shield banner not yet implemented');
        }
    }
}

export interface BannerLayer {
    pattern: ArrayValue<typeof Banner.PATTERNS>;
    color: ArrayValue<typeof Banner.COLORS>;
}

export class Banner {
    public static readonly MAX_LAYERS = 6;

    public static readonly COLORS = [
        'white',
        'light_gray',
        'gray',
        'black',
        'brown',
        'red',
        'orange',
        'yellow',
        'lime',
        'green',
        'cyan',
        'light_blue',
        'blue',
        'purple',
        'magenta',
        'pink'
    ] as const;
    private static readonly COLORS_DEFS: { [key in ArrayValue<typeof Banner.COLORS>]: number } = {
        white: 0xffffff,
        light_gray: 0x999999,
        gray: 0x4c4c4c,
        black: 0x191919,
        brown: 0x664c33,
        red: 0x993333,
        orange: 0xd87f33,
        yellow: 0xe5e533,
        lime: 0x7fcc19,
        green: 0x667f33,
        cyan: 0x4c7f99,
        light_blue: 0x6699d8,
        blue: 0x334cb2,
        purple: 0x7f3fb2,
        magenta: 0xb24cd8,
        pink: 0xf27fa5
    } as const;
    private static readonly PATTERN_BASE = 'base' as const;
    public static readonly PATTERNS = [
        'border',
        'bricks',
        'circle',
        'creeper',
        'cross',
        'curly_border',
        'diagonal_left',
        'diagonal_right',
        'diagonal_up_left',
        'diagonal_up_right',
        'flow',
        'flower',
        'globe',
        'gradient',
        'gradient_up',
        'guster',
        'half_horizontal',
        'half_horizontal_bottom',
        'half_vertical',
        'half_vertical_right',
        'mojang',
        'piglin',
        'rhombus',
        'skull',
        'small_stripes',
        'square_bottom_left',
        'square_bottom_right',
        'square_top_left',
        'square_top_right',
        'straight_cross',
        'stripe_bottom',
        'stripe_center',
        'stripe_downleft',
        'stripe_downright',
        'stripe_left',
        'stripe_middle',
        'stripe_right',
        'stripe_top',
        'triangle_bottom',
        'triangle_top',
        'triangles_bottom',
        'triangles_top'
    ] as const;

    public static getColor(color: ArrayValue<typeof Banner.COLORS>): number {
        return Banner.COLORS_DEFS[color];
    }

    public static getPattern(
        pattern: ArrayValue<typeof Banner.PATTERNS> | typeof Banner.PATTERN_BASE,
        color: ArrayValue<typeof Banner.COLORS>,
        type: BannerType
    ): ImageData {
        if (Banner.PATTERN_IMAGES === null) {
            throw new Error('Patterns not loaded, call Banner.load_pattern_images() first.');
        }
        return tint_image(
            get_final_banner_texture(Banner.PATTERN_IMAGES[pattern], type),
            Banner.getColor(color)
        );
    }

    private static PATTERN_IMAGES: Record<
        (typeof Banner.PATTERNS)[number] | typeof Banner.PATTERN_BASE,
        ImageData
    > | null = null;
    public static async load_pattern_images() {
        if (Banner.PATTERN_IMAGES !== null) {
            return;
        }
        Banner.PATTERN_IMAGES = {} as Record<
            (typeof Banner.PATTERNS)[number] | typeof Banner.PATTERN_BASE,
            ImageData
        >;
        for (const pattern of [...Banner.PATTERNS, Banner.PATTERN_BASE]) {
            const img = await loadImage(`${BASE_PATH}/banner/${pattern}.png`);
            if (
                img.naturalWidth != PATTERN_IMAGE_WIDTH ||
                img.naturalHeight != PATTERN_IMAGE_HEIGHT
            ) {
                throw new Error(
                    `Invalid image size, expected: ${PATTERN_IMAGE_WIDTH}x${PATTERN_IMAGE_HEIGHT}, but got: ${img.naturalWidth}x${img.naturalHeight}`
                );
            }

            const imgData = toImageData(img);
            if (imgData === null) {
                throw new Error(`Failed to convert image to ImageData`);
            }
            Banner.PATTERN_IMAGES[pattern] = imgData;
        }
    }

    public baseColor: ArrayValue<typeof Banner.COLORS>;
    public layers: BannerLayer[];

    public constructor(
        baseColor: ArrayValue<typeof Banner.COLORS> = 'white',
        layers: BannerLayer[] = []
    ) {
        this.baseColor = baseColor;
        this.layers = layers;
    }

    public generate_image(type: BannerType): ImageData {
        if (Banner.PATTERN_IMAGES === null) {
            throw new Error('Patterns not loaded, call Banner.load_pattern_images() first.');
        }

        let img = tint_image(
            Banner.PATTERN_IMAGES[Banner.PATTERN_BASE],
            Banner.COLORS_DEFS[this.baseColor]
        );

        for (const layer of this.layers) {
            const layerImg = tint_image(
                Banner.PATTERN_IMAGES[layer.pattern],
                Banner.COLORS_DEFS[layer.color]
            );
            img = overlay_image(img, layerImg);
        }

        return get_final_banner_texture(img, type);
    }

    private static readonly MAX_ID_CACHE: { [key: number]: bigint } = {};
    public static max_id(maxLayers: number): bigint {
        if (maxLayers > 32) {
            throw new Error('Banner.max_id maxLayers is too big to be computed.');
        }
        if (maxLayers in Banner.MAX_ID_CACHE) {
            return Banner.MAX_ID_CACHE[maxLayers];
        }
        let counter = 0n;
        for (let layer = 0; layer <= maxLayers; layer++) {
            counter +=
                (BigInt(Banner.COLORS.length) * BigInt(Banner.PATTERNS.length)) ** BigInt(layer);
        }
        Banner.MAX_ID_CACHE[maxLayers] = BigInt(Banner.COLORS.length) * counter - 1n;
        return Banner.MAX_ID_CACHE[maxLayers];
    }

    public static from_id(id: bigint): Banner {
        let numLayers = 0;

        let transformedId = id;

        while (transformedId > Banner.max_id(numLayers)) {
            transformedId = id - Banner.max_id(numLayers) - 1n;
            numLayers++;
        }

        const decoder = new PackedDecoder(transformedId);

        const banner = new Banner(decoder.decodeColor());

        for (let i = 0; i < numLayers; i++) {
            banner.layers.push({
                pattern: decoder.decodePattern(),
                color: decoder.decodeColor()
            });
        }
        banner.layers.reverse();

        if (banner.to_id() !== id) {
            console.error(
                `ID mismatch: generated ID ${banner.to_id()} does not match input ID ${id}`
            );
        }

        return banner;
    }

    public to_id(): bigint {
        const encoder = new PackedEncoder();

        encoder.encodeColor(this.baseColor);

        for (let i = this.layers.length - 1; i >= 0; i--) {
            encoder.encodePattern(this.layers[i].pattern);
            encoder.encodeColor(this.layers[i].color);
        }
        let id = encoder.toFinal();

        if (this.layers.length > 0) {
            id += Banner.max_id(this.layers.length - 1) + 1n;
        }

        return id;
    }

    public static readonly ID_FORMATTER = new Intl.NumberFormat('en-US', {
        notation: 'standard',
        compactDisplay: 'long'
    });
}
