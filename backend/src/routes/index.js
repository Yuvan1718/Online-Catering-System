// backend/src/routes/index.js
const express = require('express');
const router = express.Router();

const authCtrl       = require('../controllers/authController');
const categoriesCtrl = require('../controllers/categoriesController');
const menuCtrl       = require('../controllers/menuController');
const packagesCtrl   = require('../controllers/packagesController');
const enquiriesCtrl  = require('../controllers/enquiriesController');
const settingsCtrl   = require('../controllers/settingsController');
const { authenticate } = require('../middleware/auth');

// ── AUTH ────────────────────────────────────────────────────
router.post('/auth/login',            authCtrl.login);
router.get ('/auth/me',   authenticate, authCtrl.me);
router.put ('/auth/password', authenticate, authCtrl.changePassword);
router.post('/customer/register', authCtrl.customerRegister);
router.post('/customer/login', authCtrl.customerLogin);

// ── CATEGORIES ──────────────────────────────────────────────
router.get   ('/categories',      categoriesCtrl.getAll);
router.post  ('/categories',      authenticate, categoriesCtrl.create);
router.put   ('/categories/:id',  authenticate, categoriesCtrl.update);
router.delete('/categories/:id',  authenticate, categoriesCtrl.remove);

// ── MENU ITEMS ──────────────────────────────────────────────
router.get   ('/menu',          menuCtrl.getAll);
router.get   ('/menu/:id',      menuCtrl.getOne);
router.post  ('/menu',          authenticate, menuCtrl.create);
router.put   ('/menu/:id',      authenticate, menuCtrl.update);
router.delete('/menu/:id',      authenticate, menuCtrl.remove);
router.patch ('/menu/:id/toggle', authenticate, menuCtrl.toggle);

// ── PACKAGES ────────────────────────────────────────────────
router.get   ('/packages',              packagesCtrl.getAll);
router.get   ('/packages/:id',          packagesCtrl.getOne);
router.post  ('/packages',              authenticate, packagesCtrl.create);
router.put   ('/packages/:id',          authenticate, packagesCtrl.update);
router.delete('/packages/:id',          authenticate, packagesCtrl.remove);
router.patch ('/packages/:id/toggle',   authenticate, packagesCtrl.toggle);

// ── ENQUIRIES ───────────────────────────────────────────────
router.get   ('/enquiries/stats',       authenticate, enquiriesCtrl.getStats);
router.get   ('/enquiries',             authenticate, enquiriesCtrl.getAll);
router.get   ('/enquiries/:id',         authenticate, enquiriesCtrl.getOne);
router.post  ('/enquiries',             enquiriesCtrl.create);          // Public
router.patch ('/enquiries/:id/status',  authenticate, enquiriesCtrl.updateStatus);
router.delete('/enquiries/:id',         authenticate, enquiriesCtrl.remove);

// ── SETTINGS ────────────────────────────────────────────────
router.get('/settings',       settingsCtrl.getAll);
router.put('/settings',       authenticate, settingsCtrl.updateAll);
// ── PAYMENT ───────────────────────────────────────────────
const paymentCtrl = require('../controllers/paymentController');
router.post('/payment/create-session', paymentCtrl.createCheckoutSession);


module.exports = router;
