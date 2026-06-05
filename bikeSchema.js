const mongoose = require('mongoose');

const bikeDetailSchema = new mongoose.Schema({
  bikename: String,
  licence: String,
  numberplate: String,
  detail: String,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'data' }
});

module.exports = mongoose.model('BikeDetail', bikeDetailSchema);