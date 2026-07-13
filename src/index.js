const express = require("express");
const { PORT } = require("./config/serverConfig");
const router = require("./routes");
const app = express();
const messageQueue = require("../src/utils/messageQueue");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.listen(PORT, () => {
  messageQueue.createChannel();
  console.log("Server is running at ", PORT);
});
