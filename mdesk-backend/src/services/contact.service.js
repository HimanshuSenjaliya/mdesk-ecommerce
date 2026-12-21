const crud = require('./crud.service');
const contactModel = require('../models/contact.model');

module.exports = crud(contactModel, 'Contact');
