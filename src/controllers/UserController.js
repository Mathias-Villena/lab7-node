// src/controllers/UserController.js
import userService from '../services/UserService.js';

// Normaliza el shape de salida (sin password y con roles por nombre)
function toPublicUser(u) {
  if (!u) return null;
  return {
    _id: u._id,
    name: u.name,
    lastName: u.lastName,
    email: u.email,
    phoneNumber: u.phoneNumber,
    birthdate: u.birthdate,
    url_profile: u.url_profile ?? null,
    adress: u.adress ?? null,
    roles: Array.isArray(u.roles) ? u.roles.map(r => (r?.name ?? r)) : [],
    createdAt: u.createdAt,
    updatedAt: u.updatedAt
  };
}

class UserController {
  // GET /api/users  (solo Admin)
  async getAll(req, res, next) {
    try {
      const users = await userService.getAll();      // <-- asegúrate que popula roles y NO seleccione password
      const out = users.map(toPublicUser);
      return res.status(200).json(out);
    } catch (err) {
      return next(err);
    }
  }

  // GET /api/users/me  (autenticado)
  async getMe(req, res, next) {
    try {
      if (!req.userId) {
        return res.status(401).json({ message: 'No autenticado' });
      }
      const me = await userService.getById(req.userId);  // <-- popula roles y NO incluya password
      if (!me) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }
      return res.status(200).json(toPublicUser(me));
    } catch (err) {
      return next(err);
    }
  }
}

export default new UserController();
