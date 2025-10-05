// src/web/pages.routes.js
import { Router } from 'express';
const router = Router();

router.get('/',          (_req, res) => res.redirect('/signIn'));
router.get('/signIn',    (_req, res) => res.render('signIn',         { title: 'Sign In' }));
router.get('/signUp',    (_req, res) => res.render('signUp',         { title: 'Sign Up' }));
router.get('/profile',   (_req, res) => res.render('profile',        { title: 'Mi cuenta' }));
router.get('/dashboard', (_req, res) => res.render('dashboardUser',  { title: 'Dashboard Usuario' }));
router.get('/admin',     (_req, res) => res.render('dashboardAdmin', { title: 'Dashboard Admin' }));
router.get('/403',       (_req, res) => res.render('403',            { title: '403 – Acceso denegado' }));
router.get('/404',       (_req, res) => res.render('404',            { title: '404 – No encontrada' }));

// catch-all a 404 por si alguien entra a una ruta inexistente
router.get('*', (_req, res) => res.render('404', { title: '404 – No encontrada' }));

export default router;
