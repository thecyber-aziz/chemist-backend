const express = require('express');
const cartController = require('../controllers/cartController');

const router = express.Router();

router.get('/', cartController.getCart);
router.put('/', cartController.saveCart);
router.delete('/', cartController.clearCart);

module.exports = router;