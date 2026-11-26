import * as service from "../services/enrollment.service.js";

export const enroll = async (req, res, next) => {
  try {
    const inscricao = await service.enroll(req.user.id, req.params.id);
    res.status(201).json(inscricao);
  } catch (e) {
    next(e);
  }
};

export const cancel = async (req, res, next) => {
  try {
    await service.cancel(req.user.id, req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};

export const listMine = async (req, res, next) => {
  try {
    res.json(await service.listMine(req.user.id));
  } catch (e) {
    next(e);
  }
};

export const listByWorkshop = async (req, res, next) => {
  try {
    res.json(await service.listByWorkshop(req.params.id));
  } catch (e) {
    next(e);
  }
};
