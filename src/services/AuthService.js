import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';

function toDateOrThrow(value, fieldName = 'birthdate') {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    const err = new Error(`${fieldName} debe tener un formato válido (p.ej. 2003-07-15)`);
    err.status = 400;
    throw err;
  }
  return d;
}

class AuthService {
  /**
   * Registra usuario con rol "user" por defecto.
   * Campos esperados (lab): name, lastName, phoneNumber, birthdate, email, password, url_profile?, adress?
   * NO se aceptan roles desde el body.
   */
  async signUp({ email, password, name, lastName, phoneNumber, birthdate, url_profile, adress }) {
    // 1) Unicidad de email
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      const err = new Error('El email ya se encuentra en uso');
      err.status = 400;
      throw err;
    }

    // 2) Hash de password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
    const hashed = await bcrypt.hash(password, saltRounds);

    // 3) Rol por defecto: 'user'
    let roleUser = await roleRepository.findByName('user');
    if (!roleUser) {
      // por si no se seedearon, créalo de forma resiliente
      roleUser = await roleRepository.create({ name: 'user' });
    }

    // 4) Normalizar fecha
    const birth = toDateOrThrow(birthdate, 'birthdate');

    // 5) Crear usuario
    const user = await userRepository.create({
      email,
      password: hashed,
      name,
      lastName,
      phoneNumber,
      birthdate: birth,
      url_profile,
      adress,
      roles: [roleUser._id],
    });

    // 6) Respuesta “limpia”
    return {
      id: user._id,
      email: user.email,
      name: user.name,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      birthdate: user.birthdate,
      url_profile: user.url_profile ?? null,
      adress: user.adress ?? null,
      roles: ['user'],
      createdAt: user.createdAt,
    };
  }

  /**
   * Autentica y devuelve { token } con roles por nombre
   */
  async signIn({ email, password }) {
    // Debemos leer password y roles poblados para firmar el JWT
    // -> usa un método del repo que seleccione password y haga populate('roles')
    const user = await userRepository.findByEmailWithPasswordAndRoles(email);
    if (!user) {
      const err = new Error('Credenciales inválidas');
      err.status = 401;
      throw err;
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      const err = new Error('Credenciales inválidas');
      err.status = 401;
      throw err;
    }

    // roles por nombre (si vienen poblados) o deja array vacío
    const roleNames =
      Array.isArray(user.roles)
        ? user.roles.map(r => (typeof r === 'object' && r !== null ? r.name : r)).filter(Boolean)
        : [];

    const payload = { uid: user._id, roles: roleNames };
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    return { token };
  }
}

export default new AuthService();
