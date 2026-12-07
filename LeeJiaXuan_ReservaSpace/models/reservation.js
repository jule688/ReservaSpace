const mongoose = require('mongoose');

const reservationSchema = mongoose.Schema({
    venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"venues"
    },
    start: Date,
    end: Date,
    attendees: Number,
    cost: Number,
});

module.exports = mongoose.model('reservations',reservationSchema);