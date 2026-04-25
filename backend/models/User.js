const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  usn: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  yearSem: { type: String, required: true },
  profilePhoto: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
