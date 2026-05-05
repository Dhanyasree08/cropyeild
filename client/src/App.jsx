import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  createPrediction,
  fetchMetrics,
  fetchOptions,
  fetchPredictions,
} from "./api";

const DEFAULT_OPTIONS = {
  soils: ["Loamy", "Clayey", "Sandy", "Black", "Red", "Alluvial"],
  crops: ["Rice", "Wheat", "Sugarcane", "Maize", "Cotton", "Millet", "Soybean"],
};

const initialForm = {
  rainfall: 850,
  temperature: 27,
  soil: "Loamy",
  crop: "Rice",
};

function App() {
  const [form, setForm] = useState(initialForm);
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [result, setResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [optionData, metricData, predictionData] = await Promise.all([
          fetchOptions(),
          fetchMetrics(),
          fetchPredictions(),
        ]);
        setOptions(optionData);
        setMetrics(metricData);
        setHistory(predictionData.predictions || []);
      } catch (err) {
        setError(err.message);
      }
    }

    loadDashboardData();
  }, []);

  const recentChartData = useMemo(() => {
    return history
      .slice(0, 10)
      .reverse()
      .map((item, index) => ({
        name: `${item.crop} ${index + 1}`,
        yield: item.predictedYield,
      }));
  }, [history]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "rainfall" || name === "temperature" ? Number(value) : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await createPrediction(form);
      setResult(response.prediction);
      const predictionData = await fetchPredictions();
      setHistory(predictionData.predictions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">Machine learning dashboard</p>
          <h1>Smart Crop Yield Prediction</h1>
        </div>
        <div className="status-pill">
          Best model: {metrics?.best_model || "Train model first"}
        </div>
      </section>

      {error && <div className="alert">{error}</div>}

      <section className="grid-layout">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel-heading">
            <h2>Prediction Inputs</h2>
            <span>tons/hectare</span>
          </div>

          <label>
            Rainfall (mm)
            <input
              min="0"
              name="rainfall"
              onChange={updateField}
              required
              type="number"
              value={form.rainfall}
            />
          </label>

          <label>
            Temperature (C)
            <input
              max="60"
              min="-10"
              name="temperature"
              onChange={updateField}
              required
              type="number"
              value={form.temperature}
            />
          </label>

          <label>
            Soil Type
            <select name="soil" onChange={updateField} value={form.soil}>
              {options.soils.map((soil) => (
                <option key={soil} value={soil}>
                  {soil}
                </option>
              ))}
            </select>
          </label>

          <label>
            Crop Type
            <select name="crop" onChange={updateField} value={form.crop}>
              {options.crops.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </label>

          <button disabled={loading} type="submit">
            {loading ? "Predicting..." : "Predict Yield"}
          </button>
        </form>

        <section className="panel result-panel">
          <div className="panel-heading">
            <h2>Prediction Result</h2>
            <span>{result?.modelUsed || metrics?.best_model || "No result yet"}</span>
          </div>

          <div className="yield-display">
            <strong>{result ? result.yield.toFixed(2) : "--"}</strong>
            <span>{result?.unit || "tons/hectare"}</span>
          </div>

          <div className="input-summary">
            <span>Rainfall: {form.rainfall} mm</span>
            <span>Temperature: {form.temperature} C</span>
            <span>Soil: {form.soil}</span>
            <span>Crop: {form.crop}</span>
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <h2>Model Comparison</h2>
            <span>MSE and R2</span>
          </div>
          <ResponsiveContainer height={280} width="100%">
            <BarChart data={metrics?.metrics || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="model" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="mse" fill="#d95f43" name="MSE" />
              <Bar dataKey="r2" fill="#2d8f72" name="R2 Score" />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <h2>Recent Predictions</h2>
            <span>{history.length} stored</span>
          </div>
          <ResponsiveContainer height={280} width="100%">
            <LineChart data={recentChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                dataKey="yield"
                name="Predicted Yield"
                stroke="#2764c7"
                strokeWidth={3}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </section>
      </section>
    </main>
  );
}

export default App;
