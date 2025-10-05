import User from '../models/User.js';

class UserRepository {
  // Crear usuario
  async create(userData) {
    const user = new User(userData);
    return user.save();
  }

  /**
   * Para signUp / verificaciones rápidas
   * - No necesitamos password aquí
   * - Podemos devolver lean() para rendimiento
   */
  async findByEmail(email) {
    return User.findOne({ email }).lean().exec();
  }

  /**
   * Para signIn:
   * - Necesitamos password (select +password)
   * - Necesitamos roles poblados para nombres en el JWT
   * - DEVOLVEMOS un documento de Mongoose (sin lean) para que tenga .password
   */
  async findByEmailWithPasswordAndRoles(email) {
    return User.findOne({ email })
      .select('+password')
      .populate('roles')
      .exec();
  }

  // Obtener por id (con roles)
  async findById(id) {
    return User.findById(id).populate('roles').exec();
  }

  // Cambiar password (e.g., reset)
  async updatePassword(id, hashedPassword) {
    return User.findByIdAndUpdate(
      id,
      { password: hashedPassword },
      { new: true, runValidators: false }
    ).exec();
  }

  // Listar todos (con roles)
  async getAll() {
    return User.find().populate('roles').exec();
  }
}

export default new UserRepository();
