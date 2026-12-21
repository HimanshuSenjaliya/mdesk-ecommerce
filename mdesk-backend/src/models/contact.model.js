const BaseModel = require('./base.model');

module.exports = new BaseModel('contacts', ['name', 'type', 'email', 'mobile', 'city', 'state', 'pincode']);
