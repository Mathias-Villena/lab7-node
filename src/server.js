// src/server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import seedRoles from './utils/seedRoles.js';

import expressLayouts from 'express-ejs-layouts';
import path from 'path';
import { fileURLToPath } from 'url';
import webPages from './web/pages.routes.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// middlewares base
app.use(cors());
app.use(express.json());

// EJS + layouts + estáticos
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'partials/layout');
app.use(express.static(path.join(__dirname, 'public')));
// API
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
// páginas web
app.use('/', webPages);



// health
app.get('/health', (_req, res) => res.status(200).json({ ok: true }));
// 404 en JSON para rutas de API no encontradas
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI, { autoIndex: true })
  .then(async () => {
    console.log('Mongo connected');
    await seedRoles();
    // opcional: seed de admin
    // await (await import('./utils/seedUsers.js')).default();
    app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
  })
  .catch(err => {
    console.error('Error al conectar con Mongo:', err);
    process.exit(1);
  });
