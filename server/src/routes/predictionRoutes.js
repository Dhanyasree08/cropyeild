const express = require("express");
const Prediction = require("../models/Prediction");
const { getModelMetrics, runPrediction } = require("../services/pythonPredictor");

const router = express.Router();

const SOIL_TYPES = ["Loamy", "Clayey", "Sandy", "Black", "Red", "Alluvial"];
const CROP_TYPES = ["Rice", "Wheat", "Sugarcane", "Maize", "Cotton", "Millet", "Soybean"];

function validatePredictionInput(body) {
  const rainfall = Number(body.rainfall);
  const temperature = Number(body.temperature);
  const soil = String(body.soil || "").trim();
  const crop = String(body.crop || "").trim();

  if (!Number.isFinite(rainfall) || rainfall < 0) {
    return "Rainfall must be a valid non-negative number.";
  }
  if (!Number.isFinite(temperature) || temperature < -10 || temperature > 60) {
    return "Temperature must be a valid number between -10 and 60.";
  }
  if (!SOIL_TYPES.includes(soil)) {
    return `Soil must be one of: ${SOIL_TYPES.join(", ")}.`;
  }
  if (!CROP_TYPES.includes(crop)) {
    return `Crop must be one of: ${CROP_TYPES.join(", ")}.`;
  }

  return null;
}

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "smart-crop-yield-api",
  });
});

router.get("/options", (req, res) => {
  res.json({
    soils: SOIL_TYPES,
    crops: CROP_TYPES,
  });
});

router.post("/predict", async (req, res, next) => {
  try {
    const validationError = validatePredictionInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const input = {
      rainfall: Number(req.body.rainfall),
      temperature: Number(req.body.temperature),
      soil: String(req.body.soil).trim(),
      crop: String(req.body.crop).trim(),
    };

    const prediction = await runPrediction(input);

    await Prediction.create({
      ...input,
      predictedYield: prediction.yield,
      unit: prediction.unit,
      modelUsed: prediction.modelUsed,
    });

    res.json({
      input,
      prediction,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/predictions", async (req, res, next) => {
  try {
    const predictions = await Prediction.find()
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();

    res.json({ predictions });
  } catch (error) {
    next(error);
  }
});

router.get("/model-metrics", async (req, res, next) => {
  try {
    const metrics = await getModelMetrics();
    res.json(metrics);
  } catch (error) {
    error.statusCode = 500;
    error.message =
      "Model metrics are unavailable. Run `python train_model.py` in ml-model first.";
    next(error);
  }
});

module.exports = router;
