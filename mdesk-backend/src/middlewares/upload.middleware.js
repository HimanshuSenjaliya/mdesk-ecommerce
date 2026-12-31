const multer = require('multer');
const AppError = require('../utils/AppError');

// Vercel Functions have a 4.5 MB request body limit, so keep multipart uploads below it.
const MAX_MB = 4;
const uploader = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 } });

/** Accepts one file in the form field "image" (max 4 MB) and turns multer errors into clear API errors. */
module.exports = (req, res, next) =>
    uploader.single('image')(req, res, err => {
        if (!err) return next();
        if (err.code === 'LIMIT_FILE_SIZE') return next(new AppError(`Image must be ${MAX_MB} MB or smaller`, 413));
        next(new AppError(err.message));
    });
