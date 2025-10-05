// src/middlewares/authenticate.js
import jwt from 'jsonwebtoken';

export default function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Token no enviado' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // 🔑 soporta ambos: uid (nuestra versión nueva) o sub (tu versión anterior)
    req.userId = payload.uid || payload.sub;
    req.userRoles = Array.isArray(payload.roles) ? payload.roles : [];

    if (!req.userId) return res.status(401).json({ message: 'Token inválido' });

    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
}
