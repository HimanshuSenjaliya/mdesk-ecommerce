const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const EXTENSION = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Works out the real image type from the file's first bytes (the browser's claimed type can be faked). */
function detectImageType(buf) {
    if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
    if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
    if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
    return null;
}

module.exports = {
    /**
     * Saves one product image in the uploads folder and returns its URL path (e.g. /uploads/products/<id>.jpg).
     * That path is what gets stored on the product. Nothing is written to disk unless the file really is an image.
     */
    async uploadProductImage(file) {
        const type = detectImageType(file.buffer);
        if (!type) throw new AppError('Only JPG, PNG or WebP images are allowed');

        // Random server-made name: no overwriting, no guessing, no user-controlled paths.
        const fileName = `${crypto.randomUUID()}.${EXTENSION[type]}`;
        if (process.env.VERCEL) {
            try {
                const { put } = await import('@vercel/blob');
                const blob = await put(`products/${fileName}`, file.buffer, { access: 'public', contentType: type, addRandomSuffix: false });
                return { url: blob.url };
            } catch (err) {
                console.error('Vercel Blob upload failed:', err.message);
                throw new AppError('Could not save the image to product storage', 500);
            }
        }
        const folder = path.join(env.uploadDir, 'products');
        try {
            await fs.mkdir(folder, { recursive: true });
            await fs.writeFile(path.join(folder, fileName), file.buffer);
        } catch (err) {
            console.error('Saving image failed:', err.message);
            throw new AppError('Could not save the image on the server', 500);
        }
        return { url: `/uploads/products/${fileName}` };
    }
};
