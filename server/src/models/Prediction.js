const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    rainfall: {
      type: Number,
      required: true,
      min: 0,
    },
    temperature: {
      type: Number,
      required: true,
    },
    soil: {
      type: String,
      required: true,
      trim: true,
    },
    crop: {
      type: String,
      required: true,
      trim: true,
    },
    predictedYield: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      default: "tons/hectare",
    },
    modelUsed: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Prediction", predictionSchema);
