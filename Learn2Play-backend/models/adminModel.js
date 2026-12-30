const mongoose = require('mongoose');
const stripPassword = require('../utils/stripPassword');


const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role:{
    type:String,
    required: true,
  }
}, { timestamps: true });

adminSchema.plugin(stripPassword);

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin;
