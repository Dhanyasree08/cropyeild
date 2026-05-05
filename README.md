# Smart Crop Yield Prediction System using Machine Learning

A complete full-stack project for predicting crop yield from rainfall, temperature, soil type, and crop type.

## Tech Stack

- Frontend: React.js with Vite
- Backend: Node.js and Express
- Machine Learning: Python, pandas, scikit-learn, joblib
- Database: MongoDB with Mongoose
- API style: REST

## Folder Structure

```text
smart-crop-yield-prediction/
  client/        React frontend
  server/        Express REST API
  ml-model/      Python dataset, training, and prediction scripts
```

## API Flow

```text
React form -> Express /api/predict -> Python predict.py -> Express -> MongoDB -> React result
```

## Setup

### 1. Train the ML model

```bash
cd ml-model
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python train_model.py
```

This creates:

- `trained_model.joblib`
- `model_metrics.json`

### 2. Start MongoDB

Use a local MongoDB server or MongoDB Atlas. For local MongoDB, the default connection string is:

```text
mongodb://127.0.0.1:27017/smart_crop_yield
```

### 3. Start the backend

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 4. Start the frontend

```bash
cd client
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Routes

### Health Check

```http
GET /api/health
```

### Predict Crop Yield

```http
POST /api/predict
Content-Type: application/json

{
  "rainfall": 850,
  "temperature": 27,
  "soil": "Loamy",
  "crop": "Rice"
}
```

Response:

```json
{
  "prediction": {
    "yield": 3.82,
    "unit": "tons/hectare",
    "modelUsed": "Random Forest"
  },
  "input": {
    "rainfall": 850,
    "temperature": 27,
    "soil": "Loamy",
    "crop": "Rice"
  }
}
```

### Recent Predictions

```http
GET /api/predictions
```

### Model Metrics

```http
GET /api/model-metrics
```

## Notes

- The included dataset is sample dummy data for academic demonstration.
- Replace `ml-model/data/crop_yield_dataset.csv` with a larger real dataset for production use.
- Run `python train_model.py` again after changing the dataset.
