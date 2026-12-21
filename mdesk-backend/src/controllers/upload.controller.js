const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const uploadService = require('../services/upload.service');

module.exports = {
    productImage: asyncHandler(async (req, res) => {
        if (!req.file) throw new AppError('Choose an image to upload');
        res.status(201).json(await uploadService.uploadProductImage(req.file));
    })
};