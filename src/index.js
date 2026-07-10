const express = require("express");
const { PORT } = require("./config/serverConfig");
const router = require("./routes");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.listen(PORT, () => {
  console.log("Server is running at ", PORT);
});
