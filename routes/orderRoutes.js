const express = require('express');
const orderController = require('../controllers/orderController');

const router = express.Router();

// All routes are public (no authentication required for this MVP)
router.get('/', orderController.getAllOrders);
router.get('/stats', orderController.getOrderStats);
router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrderById);
router.put('/:id', orderController.updateOrder);
router.delete('/:id', orderController.deleteOrder);

module.exports = router;
