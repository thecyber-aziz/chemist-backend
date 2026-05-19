const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    genericName: String,
    manufacturer: String,
    category: String, // Antibiotic, Painkiller, Vitamin, etc.
    description: String,
    price: {
      type: Number,
      required: true,
    },
    stockQuantity: {
      type: Number,
      default: 0,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    dateArrivedInShop: Date,
    batchNumber: String,
    requiresPrescription: {
      type: Boolean,
      default: false,
    },
    imageUrl: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Medicine', medicineSchema);
