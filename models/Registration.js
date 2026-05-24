const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: String,
  eventId: String
});

module.exports = mongoose.model('Registration', registrationSchema);