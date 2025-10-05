// src/services/UserService.js
import userRepository from '../repositories/UserRepository.js';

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

class UserService {
  // Lista todos los usuarios (para dashboard admin)
  async getAll() {
    const users = await userRepository.getAll(); // ya popula roles
    return users.map(toPublicUser);
  }

  // Obtiene al usuario autenticado por id (para /api/users/me)
  async getById(id) {
    const user = await userRepository.findById(id); // ya popula roles
    if (!user) {
      const err = new Error('Usuario no encontrado');
      err.status = 404;
      throw err;
    }
    return toPublicUser(user);
  }
}

export default new UserService();
