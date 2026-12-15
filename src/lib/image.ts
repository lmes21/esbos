type Source = {
    image: CanvasImageSource;
    width: number;
    height: number;
    release: () => void;
};

async function load(file: File): Promise<Source> {
    if (typeof createImageBitmap === "function") {
        // 1) Con orientación EXIF; 2) sin opciones (Safari antiguo rechaza "from-image")
        try {
            const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
            return { image: bmp, width: bmp.width, height: bmp.height, release: () => bmp.close() };
        } catch {
            /* probar la siguiente vía */
        }
        try {
            const bmp = await createImageBitmap(file);
            return { image: bmp, width: bmp.width, height: bmp.height, release: () => bmp.close() };
        } catch {
            /* probar la siguiente vía */
        }
    }

    // 3) Elemento <img>: lo entienden todos los navegadores y respeta la orientación
    const url = URL.createObjectURL(file);
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        return {
            image: img,
            width: img.naturalWidth,
            height: img.naturalHeight,
            release: () => URL.revokeObjectURL(url),
        };
    } catch (err) {
        URL.revokeObjectURL(url);
        throw err;
    }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function resizeToWebp(file: File, maxSize: number): Promise<Blob> {
    const src = await load(file);
    const scale = Math.min(1, maxSize / Math.max(src.width, src.height));
    const width = Math.round(src.width * scale);
    const height = Math.round(src.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        src.release();
        throw new Error("canvas");
    }
    ctx.drawImage(src.image, 0, 0, width, height);
    src.release();

    // Chrome, Edge y Firefox codifican WebP de verdad
    const webp = await toBlob(canvas, "image/webp", 0.85);
    if (webp && webp.type === "image/webp") return webp;

    // Safari no sabe: devuelve un PNG pesado. Usamos JPEG sobre fondo blanco
    const flat = document.createElement("canvas");
    flat.width = width;
    flat.height = height;
    const flatCtx = flat.getContext("2d");
    if (!flatCtx) throw new Error("canvas");
    flatCtx.fillStyle = "#ffffff";
    flatCtx.fillRect(0, 0, width, height);
    flatCtx.drawImage(canvas, 0, 0);

    const jpeg = await toBlob(flat, "image/jpeg", 0.85);
    if (!jpeg) throw new Error("encode");
    return jpeg;
}