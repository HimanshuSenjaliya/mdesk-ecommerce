const AppError = require('../utils/AppError');

/** Basic list/get/create/update/remove on top of any BaseModel. Feature services extend it. */
module.exports = (model, label) => ({
  list: () => model.findAll(),
  async get(id) {
    const row = await model.findById(id);
    if (!row) throw new AppError(`${label} not found`, 404);
    return row;
  },
  async create(data) { return { id: await model.create(data) }; },
  async update(id, data) { await model.update(id, data); return { ok: true }; },
  async remove(id) { await model.remove(id); return { ok: true }; }
});
