const path = require("path");
require("dotenv").config();

const rootDir = path.resolve(__dirname, "..", "..");

module.exports = {
  port: Number(process.env.PORT || 5000),
  mongoUri:
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_crop_yield",
  pythonCommand: process.env.PYTHON_COMMAND || "python",
  mlModelDir: path.resolve(
    __dirname,
    "..",
    process.env.ML_MODEL_DIR || path.join("..", "ml-model")
  ),
  rootDir,
};
