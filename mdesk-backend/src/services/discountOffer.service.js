const crud = require('./crud.service');
const discountOfferModel = require('../models/discountOffer.model');

module.exports = crud(discountOfferModel, 'Discount offer');
