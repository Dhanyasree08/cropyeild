const { spawn } = require("child_process");
const fs = require("fs/promises");
const path = require("path");
const { mlModelDir, pythonCommand } = require("../config");

const predictScriptPath = path.join(mlModelDir, "predict.py");
const metricsPath = path.join(mlModelDir, "model_metrics.json");

function runPrediction(input) {
  return new Promise((resolve, reject) => {
    const child = spawn(pythonCommand, [predictScriptPath, JSON.stringify(input)], {
      cwd: mlModelDir,
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      reject(new Error(`Failed to start Python process: ${error.message}`));
    });

    child.on("close", (code) => {
      try {
        const parsed = JSON.parse(stdout.trim());
        if (code !== 0 || !parsed.success) {
          reject(
            new Error(parsed.error || stderr || `Python exited with code ${code}`)
          );
          return;
        }

        resolve(parsed.prediction);
      } catch (error) {
        reject(
          new Error(
            `Invalid Python response. stdout="${stdout.trim()}" stderr="${stderr.trim()}"`
          )
        );
      }
    });
  });
}

async function getModelMetrics() {
  const contents = await fs.readFile(metricsPath, "utf-8");
  return JSON.parse(contents);
}

module.exports = {
  getModelMetrics,
  runPrediction,
};
