import * as service from "../services/auth.service.js";

export const register = async (req, res, next) => {
  try {
    res.status(201).json(await service.register(req.body));
  } catch (e) {
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    res.json(await service.login(req.body));
  } catch (e) {
    next(e);
  }
};

export const me = async (req, res, next) => {
  try {
    res.json(await service.me(req.user.id));
  } catch (e) {
    next(e);
  }
};
