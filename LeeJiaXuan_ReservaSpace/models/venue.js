const mongoose = require('mongoose');

const venueSchema = mongoose.Schema({
    name: {type: String, unique: true},
    address: String,
    postalCode: String,
    capacity: Number,
    hourlyRate: Number,
    amenities: [String],
});

module.exports = mongoose.model('venues',venueSchema);