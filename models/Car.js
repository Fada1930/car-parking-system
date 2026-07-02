const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  no: {
    type: Number,
    required: true,
    unique: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  time: {
    type: String,
    required: true,
    trim: true
  },
  brand: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    default: '-',
    trim: true
  },
  color: {
    type: String,
    required: true,
    trim: true
  },
  registration: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  date: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Car', carSchema);
