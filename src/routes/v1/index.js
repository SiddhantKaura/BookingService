const express = require("express");
const BookingController = require("../../controllers/booking-controller");
const v1Router = express.Router();

v1Router.post("/booking", BookingController.createBooking);

module.exports = v1Router;
