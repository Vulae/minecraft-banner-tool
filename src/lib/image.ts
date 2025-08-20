export function loadImage(src: string | HTMLImageElement): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        let img: HTMLImageElement;
        if (typeof src == 'string') {
            img = new Image();
            img.src = src;
        } else {
            img = src;
        }

        if (img.complete && img.naturalWidth !== 0) {
            resolve(img);
        }

        const onLoad = () => {
            img.removeEventListener('load', onLoad);
            img.removeEventListener('error', onError);
            resolve(img);
        };

        const onError = (err: ErrorEvent) => {
            img.removeEventListener('load', onLoad);
            img.removeEventListener('error', onError);
            reject(err);
        };

        img.addEventListener('load', onLoad);
        img.addEventListener('error', onError);
    });
}

export function toImageData(image: HTMLImageElement): ImageData | null {
    if (!image.complete || image.naturalWidth === 0) {
        return null;
    }
    const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, image.naturalWidth, image.naturalHeight);
}

export function tint_image(original: ImageData, tint: number): ImageData {
    const tinted = new ImageData(original.width, original.height);
    const tintarr = [(tint & 0xff0000) >> 16, (tint & 0x00ff00) >> 8, tint & 0x0000ff];
    for (let i = 0; i < original.data.length; i += 4) {
        for (let j = 0; j < 3; j++) {
            tinted.data[i + j] = original.data[i + j] * (tintarr[j] / 255);
        }
        tinted.data[i + 3] = original.data[i + 3];
    }
    return tinted;
}

export function overlay_image(original: ImageData, overlay: ImageData): ImageData {
    if (original.width != overlay.width || original.height != overlay.height) {
        throw new Error(
            `Expected image sizes to be the same. ${original.width}x${original.height} != ${overlay.width}x${overlay.height}`
        );
    }
    const output = new ImageData(original.width, original.height);
    for (let i = 0; i < original.data.length; i += 4) {
        const r1 = original.data[i];
        const g1 = original.data[i + 1];
        const b1 = original.data[i + 2];
        const a1 = original.data[i + 3] / 255;
        const r2 = overlay.data[i];
        const g2 = overlay.data[i + 1];
        const b2 = overlay.data[i + 2];
        const a2 = overlay.data[i + 3] / 255;
        const finalAlpha = a2 + a1 * (1 - a2);
        if (finalAlpha === 0) {
            output.data[i] = 0;
            output.data[i + 1] = 0;
            output.data[i + 2] = 0;
            output.data[i + 3] = 0;
        } else {
            output.data[i] = (r2 * a2 + r1 * a1 * (1 - a2)) / finalAlpha;
            output.data[i + 1] = (g2 * a2 + g1 * a1 * (1 - a2)) / finalAlpha;
            output.data[i + 2] = (b2 * a2 + b1 * a1 * (1 - a2)) / finalAlpha;
            output.data[i + 3] = finalAlpha * 255;
        }
    }
    return output;
}

export function crop_image(
    image: ImageData,
    x: number,
    y: number,
    width: number,
    height: number
): ImageData {
    if (x < 0 || y < 0 || x + width > image.width || y + height > image.height) {
        throw new Error('Crop dimensions are out of bounds');
    }
    const cropped = new ImageData(width, height);
    for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
            const srcIndex = ((y + i) * image.width + (x + j)) * 4;
            const destIndex = (i * width + j) * 4;
            cropped.data[destIndex] = image.data[srcIndex];
            cropped.data[destIndex + 1] = image.data[srcIndex + 1];
            cropped.data[destIndex + 2] = image.data[srcIndex + 2];
            cropped.data[destIndex + 3] = image.data[srcIndex + 3];
        }
    }
    return cropped;
}
