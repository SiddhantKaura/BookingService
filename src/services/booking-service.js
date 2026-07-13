const { FLIGHT_SERVICE_PATH, ROUTING_KEY } = require("../config/serverConfig");
const { BookingRepository } = require("../repository/index");
const { StatusCodes } = require("http-status-codes");
const axios = require("axios");
const { ServiceError } = require("../utils/errors");
const messageQueue = require("../utils/messageQueue");

class BookingService {
  constructor() {
    this.bookingRepository = new BookingRepository();
  }

  async createBooking(data) {
    try {
      const flightId = data.flightId;
      let getFlightRequestURL = `${FLIGHT_SERVICE_PATH}/api/v1/flight/${flightId}`;
      const response = await axios.get(getFlightRequestURL);
      const flight = response.data.data;
      let price = flight.price;
      if (data.noOfSeats > flight.totalSeats) {
        throw new ServiceError(
          "Something went wrong",
          "Insufficient seats",
          StatusCodes.BAD_REQUEST,
        );
      }

      const totalCost = price * data.noOfSeats;
      const bookingPayload = { ...data, totalCost };
      // Book and then update flight
      const booking = await this.bookingRepository.create(bookingPayload);
      const flightUpdateResponse = await axios.patch(
        `${FLIGHT_SERVICE_PATH}/api/v1/flight/${flightId}`,
        { ...flight, totalSeats: flight.totalSeats - data.noOfSeats },
      );
      const updatedBooking = {
        ...booking,
        status: "Booked",
      };
      await this.bookingRepository.update(booking.id, updatedBooking);
      // Push the event in the Notification Queue
      await messageQueue.publishMessage(ROUTING_KEY, {
        eventName: "EMAIL_NOTIFICATION",
        recipientEmail: "skanonymous001@gmail.com",
        subject: "Booking Confirmation",
        content: "Congratulations your booking is confirmed !",
      });
      await messageQueue.publishMessage(ROUTING_KEY, {
        eventName: "SCHEDULE_EMAIL",
        recipientEmail: "skanonymous001@gmail.com",
        subject: "You have a flight soon",
        content:
          "You have a flight. Please ensure, you reach airport atleast 2 hrs before the departure.",
        notificationTime: flight.departureTime,
      });
      return updatedBooking;
    } catch (error) {
      console.log("Error is ", error);
      if (error.name == "RepositoryError" || error.name == "ValidationError") {
        throw error;
      }
      throw new ServiceError();
    }
  }
}

module.exports = BookingService;
