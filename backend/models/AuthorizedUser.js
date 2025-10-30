const mongoose = require('mongoose');

const authorizedUserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
  },
});

module.exports = mongoose.model('AuthorizedUser', authorizedUserSchema);
