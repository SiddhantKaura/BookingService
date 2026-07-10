const { BookingService } = require("../services/index");

const bookingService = new BookingService();

const createBooking = async (req, res) => {
  try {
    const data = req.body;
    const flight = await bookingService.createBooking(data);
    res.status(200).json({ success: true, flight });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false });
  }
};

module.exports = { createBooking };
