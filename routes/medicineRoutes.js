const express = require('express');
const medicineController = require('../controllers/medicineController');

const router = express.Router();

// All routes are public (no authentication required)
router.get('/', medicineController.getAllMedicines);
router.get('/:id', medicineController.getMedicineById);
router.post('/', medicineController.addMedicine);
router.put('/:id', medicineController.updateMedicine);
router.delete('/:id', medicineController.deleteMedicine);

module.exports = router;
