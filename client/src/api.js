const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export function fetchOptions() {
  return request("/options");
}

export function fetchMetrics() {
  return request("/model-metrics");
}

export function fetchPredictions() {
  return request("/predictions");
}

export function createPrediction(payload) {
  return request("/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
