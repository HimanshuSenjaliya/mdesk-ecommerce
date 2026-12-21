const settingModel = require('../models/setting.model');

const KEY = 'automatic_invoicing';

module.exports = {
  async isAutomaticInvoicing(c) { return (await settingModel.get(KEY, c)) === 'true'; },
  async setAutomaticInvoicing(value) { await settingModel.set(KEY, value ? 'true' : 'false'); return { ok: true }; }
};
