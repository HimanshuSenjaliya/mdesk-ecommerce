const BaseModel = require('./base.model');

module.exports = new BaseModel('discount_offers', ['name', 'discount_percentage', 'start_date', 'end_date', 'available_on']);
