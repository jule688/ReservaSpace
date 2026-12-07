const express = require('express');
const router = express.Router();
const db = require("./services/dbservice.js");
const venue = require('./models/venue.js');
const reservation = require('./models/reservation.js');

db.connect()
.then(function(response){
    console.log(response);
})
.catch(function(error){
    console.log(error.message);
});

router.use(express.urlencoded({
    extended: true
}));

router.post('/api/venues', function (req, res) {
    let data = req.body;
    let amenitiesArray = [];
    amenitiesArray = JSON.parse(data.amenities)
    db.addVenue(data.name, data.address, data.postalCode, data.capacity, data.hourlyRate, amenitiesArray)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})

router.post('/api/venues/search',function(req,res){
    let data = req.body;
    if(data.capacity < 1 || data.hourlyRate < 1){
        return "Invalid input.";
    }
    db.searchVenues(data.name, data.capacity, data.hourlyRate, data.amenities)
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.get('/api/venues',function(req,res) {
    db.getAllVenues()
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})

router.get('/api/venues/:id',function(req,res) {
    let id = req.params.id;
    db.getVenueById(id)
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.put('/api/venues/:id',function(req,res) {
    let id = req.params.id;
    let data = req.body;
    if (data.amenities){
        data.amenities = JSON.parse(data.amenities)
    }
    db.updateVenueById(id, data)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.delete('/api/venues/:id',function(req,res){
    let id = req.params.id;
    db.deleteVenueById(id)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.post('/api/reservations', async function (req, res) {
    let data = req.body;
    const reservedvenue = await venue.findById(data.venue);
    const start = new Date(data.start);
    const end = new Date(data.end);
    const conflict = await reservation.findOne({
        venue: data.venue,
        start: { $lt: end},
        end: {$gt: start}
    })
    if(!reservedvenue){
        return "Venue not found";
    }
    if(data.attendees > reservedvenue.capacity){
        return "Attendee count exceed venue capacity";
    } 
    if(start >= end){
        return "End time must be after start time.";
    } 
    if(conflict){
        return "Venue is not available.";
    }

    const duration = (end - start) / (1000 * 60 * 60);
    const cost = duration * reservedvenue.hourlyRate;
    db.addReservation(data.venue, start, end, data.standees, cost)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.get('/api/reservations/:id',function(req,res) {
    let id = req.params.id;
    db.getReservation(id)
    .then(function(response){
        res.status(200).json(response);
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.put('/api/reservations/:id',async function(req,res) {
    let id = req.params.id;
    let data = req.body;

    let reserved = await reservation.findById(id);
    if(!reserved){
        return "Reservation not found.";
    } 

    let reservedvenue = data.venue ? await venue.findById(data.venue) : await venue.findById(reserved.venue);
    let start = data.start ? new Date(data.start) : reserved.start;
    let end = data.end ? new Date(data.end) : reserved.end;
    let attendees = data.attendees ? data.attendees : reserved.attendees;
    let conflict = await reservation.findOne({
        venue: reservedvenue.id,
        start: { $lt: end},
        end: {$gt: start}
    })
    if(!reservedvenue){
        return "Venue not found";
    }
    if(attendees > reservedvenue.capacity){
        return "Attendee count exceed venue capacity";
    } 
    if(start >= end){
        return "End time must be after start time.";
    } 
    if(conflict){
        return "Venue is not available.";
    }

    const duration = (end - start) / (1000 * 60 * 60);
    const cost = duration * reservedvenue.hourlyRate;
    let updates = {
        venue: reservedvenue.id,
        start: start,
        end: end,
        attendees: attendees,
        cost: cost,
    }
    db.updateReservationById(id, updates)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
router.delete('/api/reservations/:id',function(req,res){
    let id = req.params.id;
    db.deleteReservationById(id)
    .then(function(response){
        res.status(200).json({"message":response});
    })
    .catch(function(error){
        res.status(500).json({"message":error.message});
    });
})
module.exports = router;