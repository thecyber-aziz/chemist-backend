const Medicine = require('../models/Medicine');

const adminController = {
  getDashboardStats: async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

      const totalMedicines = await Medicine.countDocuments();

      const expiredCount = await Medicine.countDocuments({
        expiryDate: { $lt: today },
      });

      const expiringCount = await Medicine.countDocuments({
        expiryDate: { $gte: today, $lt: thirtyDaysLater },
      });

      const lowStockCount = await Medicine.countDocuments({
        stockQuantity: { $lt: 10 },
      });

      res.json({
        totalMedicines,
        expiredCount,
        expiringCount,
        lowStockCount,
      });
    } catch (error) {
      console.error('Dashboard Stats Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = adminController;
