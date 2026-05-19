const express = require('express');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard/stats', adminController.getDashboardStats);

module.exports = router;
