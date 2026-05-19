const Cart = require('../models/Cart');

const normalizeItems = (items) =>
  Array.isArray(items)
    ? items
        .filter((item) => item && item.productId)
        .map((item) => ({
          productId: String(item.productId),
          quantity: Math.max(1, Number(item.quantity) || 1),
        }))
    : [];

const cartController = {
  getCart: async (req, res) => {
    try {
      const cart = await Cart.findOneAndUpdate(
        { cartKey: 'default' },
        { $setOnInsert: { cartKey: 'default', items: [] } },
        { new: true, upsert: true }
      );

      res.json(cart);
    } catch (error) {
      console.error('Get Cart Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  saveCart: async (req, res) => {
    try {
      const items = normalizeItems(req.body.items);

      const cart = await Cart.findOneAndUpdate(
        { cartKey: 'default' },
        { $set: { items } },
        { new: true, upsert: true, runValidators: true }
      );

      res.json({ success: true, cart });
    } catch (error) {
      console.error('Save Cart Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  clearCart: async (req, res) => {
    try {
      const cart = await Cart.findOneAndUpdate(
        { cartKey: 'default' },
        { $set: { items: [] } },
        { new: true, upsert: true }
      );

      res.json({ success: true, cart });
    } catch (error) {
      console.error('Clear Cart Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = cartController;