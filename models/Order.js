const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: false,
    },
    description: {
      type: String,
      default: '',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'UPI', 'Check', 'Online'],
      default: 'Cash',
    },
    items: [
      {
        id: String,
        imageUrl: String,
        name: {
          type: String,
          required: true,
        },
        category: String,
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        subtotal: {
          type: Number,
          required: true,
        },
        expiryDate: Date,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    dateTime: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled'],
      default: 'completed',
    },
  },
  {
    timestamps: true,
  }
);

// Create compound unique index for orderId per user
orderSchema.index({ userId: 1, orderId: 1 }, { unique: true });

module.exports = mongoose.model('Order', orderSchema);
