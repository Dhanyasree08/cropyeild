const cors = require("cors");
const express = require("express");
const predictionRoutes = require("./routes/predictionRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

const app = express();

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((origin) => origin.trim())
  : defaultAllowedOrigins;

app.use(
  cors({
    origin(origin, callback) {
      // Browser requests include an origin. Tools like Postman/curl usually do not.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked origin: ${origin}`));
    },
  })
);
app.use(express.json());

app.use("/api", predictionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
