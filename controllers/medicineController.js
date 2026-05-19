const Medicine = require('../models/Medicine');

const medicineController = {
  // Get all medicines with search and filter
  getAllMedicines: async (req, res) => {
    try {
      const { search, category } = req.query;
      let query = {};

      if (search) {
        query = {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { genericName: { $regex: search, $options: 'i' } },
          ],
        };
      }

      if (category) {
        query.category = category;
      }

      const medicines = await Medicine.find(query).sort({ expiryDate: 1 });
      res.json(medicines);
    } catch (error) {
      console.error('Get Medicines Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Get single medicine by ID
  getMedicineById: async (req, res) => {
    try {
      const medicine = await Medicine.findById(req.params.id);

      if (!medicine) {
        return res.status(404).json({ error: 'Medicine not found' });
      }

      res.json(medicine);
    } catch (error) {
      console.error('Get Medicine By ID Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Add new medicine (admin only)
  addMedicine: async (req, res) => {
    try {
      const {
        name,
        genericName,
        manufacturer,
        category,
        description,
        price,
        stockQuantity,
        expiryDate,
        dateArrivedInShop,
        batchNumber,
        requiresPrescription,
        imageUrl,
      } = req.body;

      if (!name || !price || !expiryDate) {
        return res
          .status(400)
          .json({ error: 'name, price, and expiryDate are required' });
      }

      const newMedicine = new Medicine({
        name,
        genericName,
        manufacturer,
        category,
        description,
        price,
        stockQuantity,
        expiryDate,
        dateArrivedInShop,
        batchNumber,
        requiresPrescription,
        imageUrl,
      });

      await newMedicine.save();
      res.status(201).json({
        success: true,
        message: 'Medicine added successfully',
        medicine: newMedicine,
      });
    } catch (error) {
      console.error('Add Medicine Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Update medicine (admin only)
  updateMedicine: async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const medicine = await Medicine.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!medicine) {
        return res.status(404).json({ error: 'Medicine not found' });
      }

      res.json({
        success: true,
        message: 'Medicine updated successfully',
        medicine,
      });
    } catch (error) {
      console.error('Update Medicine Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Delete medicine (admin only)
  deleteMedicine: async (req, res) => {
    try {
      const { id } = req.params;

      const medicine = await Medicine.findByIdAndDelete(id);

      if (!medicine) {
        return res.status(404).json({ error: 'Medicine not found' });
      }

      res.json({
        success: true,
        message: 'Medicine deleted successfully',
      });
    } catch (error) {
      console.error('Delete Medicine Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = medicineController;
