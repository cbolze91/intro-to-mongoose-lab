const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: {type: String, required: true, trim: true},
    age: { type: Number, required: true, min: 0 },
});

module.exports = mongoose.model('Customer', customerSchema);