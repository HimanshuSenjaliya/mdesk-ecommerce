const asyncHandler = require('../utils/asyncHandler');

/** HTTP handlers for any service built with crud.service.js. */
module.exports = service => ({
  list: asyncHandler(async (req, res) => res.json(await service.list())),
  get: asyncHandler(async (req, res) => res.json(await service.get(req.params.id))),
  create: asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body))),
  update: asyncHandler(async (req, res) => res.json(await service.update(req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => res.json(await service.remove(req.params.id)))
});
