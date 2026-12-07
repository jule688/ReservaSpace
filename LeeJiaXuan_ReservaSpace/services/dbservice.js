const mongoose = require('mongoose');
const venue = require("../models/venue.js");
const reservation = require("../models/reservation.js");

let db = {
    async connect() {
        try {
            await mongoose.connect('mongodb://127.0.0.1:27017/reservaSpaceDB');
            return "Connected to Mongo DB";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error connecting to Mongo DB");
        }
    },
    async addVenue(name, address, postalCode, capacity, hourlyRate, amenities) {
        try {
            await venue.create({
                name: name,
                address: address,
                postalCode: postalCode,
                capacity: capacity,
                hourlyRate: hourlyRate,
                amenities: amenities || [],

            });
            // return "Event name: "+name+" has been added";
            return `Venue name: ${name} has been added`;
        }
        catch(e) {
            console.log(e.message);
            throw new Error(`Venue name: ${name} was not added.`);
        }
    },
    async searchVenues(name, capacity, hourlyRate, amenities) {
        try {
            let query = {};

            if (name){
                query.name = {
                    $regex: name,
                    $options: 'i'
                };
            }
            if (capacity){
                query.capacity = {
                    $gte: Number(capacity)
                }
            }
            if (hourlyRate){
                query.hourlyRate = {
                    $lte: Number(hourlyRate)
                }
            }
            if (amenities){
                let amenitiesArray = [];
                amenitiesArray = JSON.parse(amenities)
                query.amenities = {
                    $all: amenitiesArray
                }
            }
            let results = await venue.find(query);
            return results;
        }
        catch(e) {
            console.log(e.message);
            throw new Error(`Unable to retrieve venues`);
        }
    },
    async getAllVenues() {
        try {
            let results = await venue.find();
            return results;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving venues");
        }
    },
    async getVenueById(id) {
        try {
            let result = await venue.findById(id);
            return result;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving venue");
        }
    },
    async updateVenueById(id, updates) {
        try {
            let result = await venue.findByIdAndUpdate(id, updates);
            if (!result) return "Unable to find record to update.";
            else return "Record is updated!";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error updating venue");
        }
    },
    async deleteVenueById(id) {
        try {
            let result = await venue.findByIdAndDelete(id);
            if (!result) return "Unable to find a record to delete.";
            else return "Record is deleted!";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error deleting venue");
        }
    },
    async addReservation(venue, start, end, attendees, cost) {
        try {
            await reservation.create({
                venue: venue,
                start: start,
                end: end,
                attendees: attendees,
                cost: cost,
            });
            return `Reservation has been made`;
        }
        catch(e) {
            console.log(e.message);
            throw new Error(`Reservation cannot be made`);
        }
    },
    async getReservation(venueid) {
        try {
            let result = await reservation.find({venue: venueid})
            .populate("venue");
            return result;
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error retrieving reservation");
        }
    },
    async updateReservationById(id, updates) {
        try {
            let result = await reservation.findByIdAndUpdate(id, updates);
            if (!result) return "Unable to find record to update.";
            else return "Record is updated!";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error updating venue");
        }
    },
    async deleteReservationById(id) {
        try {
            let result = await reservation.findByIdAndDelete(id);
            if (!result) return "Unable to find a record to delete.";
            else return "Record is deleted!";
        }
        catch(e) {
            console.log(e.message);
            throw new Error("Error deleting venue");
        }
    },
    // async deleteEvent(conditions) {
    //     try {
    //         let result = await event.findOneAndDelete(conditions);
    //         if (!result) return "Unable to find a record to delete.";
    //         else return "Record is deleted!";
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error deleting event");
    //     }
    // },
    // async addOrganizer(name, username, password, company) {
    //     try {
    //         await organizer.create({
    //             name: name,
    //             username: username,
    //             password: password,
    //             company: company
    //         })
    //         return `${username} has been added to the system`;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error(`Unable to add ${username} to the system.`);
    //     }
    // },
    // async getAllOrganizers() {
    //     try {
    //         let results = await organizer.find().select("name company");
    //         return results;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error retrieving organizers");
    //     }
    // },
    // async getOrganizerById(id) {
    //     try {
    //         let result = await organizer.findById(id).select("name company");
    //         return result;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error retrieving organizer's information.");
    //     }
    // },
    // async searchOrganizers(username) {
    //     try {
    //         let results = await organizer.find({ username: new RegExp(username,'i') }).select("name company");
    //         return results;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error(`Unable to retrieve records for ${username}`);
    //     }
    // },
    // async getOrganizersByCompany(company) {
    //     try {
    //         let results = await organizer.find({ company: company }).select("name company");
    //         return results;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error(`Unable to retrieve records for ${company}`);
    //     }
    // },
    // async getOrganizer(username,password) {
    //     try {
    //         let result = await organizer.findOne({username: username, password: password});
    //         return result;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error retrieving login credentials");
    //     }
    // },
    // async updateToken(id,token) {
    //     try {
    //         await organizer.findByIdAndUpdate(id,{token:token});
    //         return;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error at the server. Please try again later.");
    //     }
    // },
    // async checkToken(token) {
    //     try {
    //         let result = await organizer.findOne({token:token});
    //         return result;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error at the server. Please try again later.");
    //     }
    // },
    // async removeToken(id) {
    //     try {
    //         await organizer.findByIdAndUpdate(id, {$unset: {token: 1}});
    //         return;
    //     }
    //     catch(e) {
    //         console.log(e.message);
    //         throw new Error("Error at the server. Please try again later.");
    //     }
    // }
}

module.exports = db;
