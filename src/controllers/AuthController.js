// src/controllers/AuthController.js
import authService from '../services/AuthService.js';

const PASSWORD_RULES = [
  { test: (v) => /.{8,}/.test(v),        msg: 'La contraseña debe tener al menos 8 caracteres' },
  { test: (v) => /[A-Z]/.test(v),         msg: 'La contraseña debe incluir al menos 1 mayúscula' },
  { test: (v) => /\d/.test(v),            msg: 'La contraseña debe incluir al menos 1 dígito' },
  { test: (v) => /[#\$%&*@]/.test(v),     msg: 'La contraseña debe incluir al menos 1 símbolo (# $ % & * @)' }
];

function badRequest(res, message) {
  return res.status(400).json({ message });
}

class AuthController {
  // POST /api/auth/signUp
  async signUp(req, res, next) {
    try {
      const {
        name,
        lastName,
        phoneNumber,
        birthdate,   // puede venir como "YYYY-MM-DD"
        email,
        password,
        url_profile,
        adress
      } = req.body || {};

      // Campos requeridos del lab
      if (!name || !lastName || !phoneNumber || !birthdate || !email || !password) {
        return badRequest(res, 'Faltan campos requeridos: name, lastName, phoneNumber, birthdate, email, password');
      }

      // Validar formato de fecha
      const birth = new Date(birthdate);
      if (Number.isNaN(birth.getTime())) {
        return badRequest(res, 'birthdate debe tener un formato válido (p.ej. 2003-07-15)');
      }

      // Reglas de password (antes del hash)
      const firstFail = PASSWORD_RULES.find(r => !r.test(password));
      if (firstFail) return badRequest(res, firstFail.msg);

      // Importante: NO aceptamos roles desde el body.
      // El servicio debe asignar por defecto el rol "user".
      const payload = {
        name,
        lastName,
        phoneNumber,
        birthdate: birth,
        email,
        password,
        url_profile: url_profile || undefined,
        adress: adress || undefined
      };

      // authService.signUp debe:
      // - verificar email único
      // - validar/hashear password
      // - buscar Role 'user' y asignarlo por defecto
      // - devolver un objeto sin password (o con password oculto)
      const created = await authService.signUp(payload);

      return res.status(201).json({
        message: 'Usuario creado correctamente',
        user: {
          _id: created._id,
          name: created.name,
          lastName: created.lastName,
          email: created.email,
          phoneNumber: created.phoneNumber,
          birthdate: created.birthdate,
          url_profile: created.url_profile ?? null,
          adress: created.adress ?? null,
          roles: created.roles?.map(r => (r.name ?? r)) ?? ['user'],
          createdAt: created.createdAt
        }
      });
    } catch (err) {
      // Maneja errores típicos de duplicado de email
      if (err?.code === 11000 && err?.keyPattern?.email) {
        return badRequest(res, 'El email ya está registrado');
      }
      next(err);
    }
  }

  // POST /api/auth/signIn
  async signIn(req, res, next) {
    try {
      const { email, password } = req.body || {};

      if (!email || !password) {
        return badRequest(res, 'El email y password son requeridos');
      }

      // authService.signIn debe:
      // - buscar usuario por email (incluyendo password)
      // - comparar bcrypt
      // - firmar y devolver { token }
      const { token } = await authService.signIn({ email, password });

      return res.status(200).json({ token });
    } catch (err) {
      // Mensaje de credenciales inválidas uniforme
      if (err?.name === 'AuthError' || err?.status === 401) {
        return res.status(401).json({ message: err.message || 'Credenciales inválidas' });
      }
      next(err);
    }
  }
}

export default new AuthController();
