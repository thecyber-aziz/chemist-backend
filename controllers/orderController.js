const Order = require('../models/Order');

const orderController = {
  // Get all orders for the authenticated user
  getAllOrders: async (req, res) => {
    try {
      const { search, paymentMethod, sortBy } = req.query;
      const userId = req.user.uid; // Get userId from authenticated user

      let query = { userId };

      if (search) {
        query.$or = [
          { orderId: { $regex: search, $options: 'i' } },
          { customerName: { $regex: search, $options: 'i' } },
          { phoneNumber: { $regex: search, $options: 'i' } },
        ];
      }

      if (paymentMethod) {
        query.paymentMethod = paymentMethod;
      }

      let orders = await Order.find(query);

      // Sort orders
      if (sortBy === 'latest') {
        orders.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
      } else if (sortBy === 'oldest') {
        orders.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
      } else if (sortBy === 'highest') {
        orders.sort((a, b) => b.totalAmount - a.totalAmount);
      } else if (sortBy === 'lowest') {
        orders.sort((a, b) => a.totalAmount - b.totalAmount);
      }

      res.json(orders);
    } catch (error) {
      console.error('Get Orders Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Get single order by ID
  getOrderById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.uid; // Get userId from authenticated user

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Verify that the order belongs to the authenticated user
      if (order.userId.toString() !== userId) {
        return res.status(403).json({ error: 'You do not have access to this order' });
      }

      res.json(order);
    } catch (error) {
      console.error('Get Order By ID Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Create new order
  createOrder: async (req, res) => {
    try {
      const userId = req.user.uid; // Get userId from authenticated user
      const {
        orderId,
        customerName,
        phoneNumber,
        description,
        paymentMethod,
        items,
        totalAmount,
        dateTime,
        status,
      } = req.body;

      // Validate required fields
      if (!orderId || !customerName || !items || !totalAmount) {
        return res.status(400).json({
          error: 'orderId, customerName, items, and totalAmount are required',
        });
      }

      // Check if order already exists for this user
      const existingOrder = await Order.findOne({ userId, orderId });
      if (existingOrder) {
        return res.status(400).json({
          error: 'Order with this ID already exists',
        });
      }

      const newOrder = new Order({
        userId,
        orderId,
        customerName,
        phoneNumber: phoneNumber || '',
        description: description || '',
        paymentMethod: paymentMethod || 'Cash',
        items,
        totalAmount,
        dateTime: dateTime || new Date().toLocaleString('en-IN'),
        status: status || 'completed',
      });

      await newOrder.save();
      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        order: newOrder,
      });
    } catch (error) {
      console.error('Create Order Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Update order
  updateOrder: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.uid; // Get userId from authenticated user
      const updateData = req.body;

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Verify that the order belongs to the authenticated user
      if (order.userId.toString() !== userId) {
        return res.status(403).json({ error: 'You do not have access to this order' });
      }

      const updatedOrder = await Order.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      res.json({
        success: true,
        message: 'Order updated successfully',
        order: updatedOrder,
      });
    } catch (error) {
      console.error('Update Order Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Delete order
  deleteOrder: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.uid; // Get userId from authenticated user

      const order = await Order.findById(id);

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      // Verify that the order belongs to the authenticated user
      if (order.userId.toString() !== userId) {
        return res.status(403).json({ error: 'You do not have access to this order' });
      }

      await Order.findByIdAndDelete(id);

      res.json({
        success: true,
        message: 'Order deleted successfully',
        order,
      });
    } catch (error) {
      console.error('Delete Order Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },

  // Get orders summary/stats for authenticated user
  getOrderStats: async (req, res) => {
    try {
      const userId = req.user.uid; // Get userId from authenticated user

      const totalOrders = await Order.countDocuments({ userId });
      const completedOrders = await Order.countDocuments({
        userId,
        status: 'completed',
      });
      const totalRevenue = await Order.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$totalAmount' },
          },
        },
      ]);

      const avgOrderValue =
        totalOrders > 0
          ? (totalRevenue[0]?.totalAmount || 0) / totalOrders
          : 0;

      res.json({
        totalOrders,
        completedOrders,
        totalRevenue: totalRevenue[0]?.totalAmount || 0,
        avgOrderValue: parseFloat(avgOrderValue.toFixed(2)),
      });
    } catch (error) {
      console.error('Get Order Stats Error:', error.message);
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = orderController;
