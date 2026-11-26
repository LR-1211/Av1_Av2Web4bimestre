import * as service from "../services/workshop.service.js";

export const list = async (_req, res, next) => {
  try {
    res.json(await service.list());
  } catch (e) {
    next(e);
  }
};

export const getById = async (req, res, next) => {
  try {
    res.json(await service.getById(req.params.id));
  } catch (e) {
    next(e);
  }
};

export const create = async (req, res, next) => {
  try {
    res.status(201).json(await service.create(req.body, req.user.id));
  } catch (e) {
    next(e);
  }
};

export const update = async (req, res, next) => {
  try {
    res.json(await service.update(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
};

export const remove = async (req, res, next) => {
  try {
    await service.remove(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};
