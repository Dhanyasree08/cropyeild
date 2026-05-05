# Smart Crop Yield Prediction System using Machine Learning

A complete full-stack project that predicts crop yield from rainfall, temperature, soil type, and crop type using machine learning.

## Features

- React frontend with a clean prediction form
- Express REST API backend
- Python scikit-learn ML pipeline
- MongoDB storage for inputs and predictions
- Model comparison using Linear Regression, Decision Tree, and Random Forest
- Prediction history graph
- Model accuracy comparison chart
- Error handling and input validation

## Tech Stack

- Frontend: React.js, Vite, Recharts
- Backend: Node.js, Express.js
- Machine Learning: Python, pandas, scikit-learn, joblib
- Database: MongoDB, Mongoose
- API Communication: REST API

## Project Structure

```text
Crop-Yield-Prediction/
  client/                  React frontend
    src/
    .env.example
    package.json

  server/                  Node.js Express backend
    src/
    .env.example
    package.json

  ml-model/                Python ML model files
    data/
      crop_yield_dataset.csv
    train_model.py
    predict.py
    requirements.txt

  requirements.txt         Python dependencies, root copy
  README.md
```

## System Requirements

Install these before running the project:

- Node.js 18 or newer
- npm
- Python 3.10 or newer
- MongoDB Community Server, or a MongoDB Atlas connection string
- Git, optional but recommended

Check versions:

```bash
node -v
npm -v
python --version
```

On some systems, use `python3` instead of `python`.

## How The Project Works

```text
React form
  -> Express POST /api/predict
  -> Python ml-model/predict.py
  -> saved scikit-learn model
  -> Express receives prediction
  -> MongoDB stores input and result
  -> React displays predicted yield
```

## Step 1: Clone The Project

```bash
git clone https://github.com/akshay-agile/Crop-Yield-Prediction.git
cd Crop-Yield-Prediction
```

If you already have the project folder, open a terminal in the project root.

## Step 2: Install Python Dependencies

From the project root:

```bash
pip install -r requirements.txt
```

Or from the ML folder:

```bash
cd ml-model
pip install -r requirements.txt
```

Recommended virtual environment:

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Step 3: Train The ML Model

From the project root:

```bash
cd ml-model
python train_model.py
```

This trains:

- Linear Regression
- Decision Tree
- Random Forest

It then compares models using:

- Mean Squared Error, MSE
- R2 Score

The script saves:

```text
ml-model/trained_model.joblib
ml-model/model_metrics.json
```

Expected output looks like:

```json
{
  "best_model": "Linear Regression",
  "metrics": [
    {
      "model": "Linear Regression",
      "mse": 0.0191,
      "r2": 0.9948
    }
  ]
}
```

## Step 4: Start MongoDB

Use either local MongoDB or MongoDB Atlas.

### Option A: Local MongoDB

Start MongoDB on your system.

Default local connection string:

```text
mongodb://127.0.0.1:27017/smart_crop_yield
```

Windows users can check MongoDB service:

```powershell
Get-Service MongoDB
```

macOS/Linux users can usually start MongoDB with one of these, depending on installation:

```bash
brew services start mongodb-community
sudo systemctl start mongod
```

### Option B: MongoDB Atlas

Create a MongoDB Atlas cluster and copy your connection string.

Example:

```text
mongodb+srv://username:password@cluster.mongodb.net/smart_crop_yield
```

## Step 5: Configure The Backend

Open a new terminal from the project root:

```bash
cd server
npm install
```

Create the backend environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_crop_yield
PYTHON_COMMAND=python
ML_MODEL_DIR=../ml-model
```

Notes:

- If `python` does not work on your system, set `PYTHON_COMMAND=python3`.
- If port `5000` is busy, change `PORT=5001`.
- If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

## Step 6: Start The Backend

From the `server` folder:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```bash
curl http://localhost:5000/api/health
```

Windows PowerShell alternative:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "smart-crop-yield-api"
}
```

## Step 7: Configure The Frontend

Open another terminal from the project root:

```bash
cd client
npm install
```

Create the frontend environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Edit `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

If your backend uses port `5001`, use:

```env
VITE_API_BASE_URL=http://localhost:5001/api
```

## Step 8: Start The Frontend

From the `client` folder:

```bash
npm run dev
```

Open the URL shown in the terminal. It is usually:

```text
http://127.0.0.1:5173
```

If port `5173` is busy, Vite may use another port such as:

```text
http://127.0.0.1:5174
```

That is fine. The backend allows common local Vite origins.

## Step 9: Use The Application

Enter:

- Rainfall
- Temperature
- Soil type
- Crop type

Click:

```text
Predict Yield
```

The app displays:

- Predicted yield
- Unit, tons/hectare
- ML model used
- Model comparison chart
- Recent prediction history

## API Routes

### Health Check

```http
GET /api/health
```

### Dropdown Options

```http
GET /api/options
```

### Predict Crop Yield

```http
POST /api/predict
Content-Type: application/json
```

Request body:

```json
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
  "input": {
    "rainfall": 850,
    "temperature": 27,
    "soil": "Loamy",
    "crop": "Rice"
  },
  "prediction": {
    "yield": 4.07,
    "unit": "tons/hectare",
    "modelUsed": "Linear Regression"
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

## Sample Dataset

The sample dataset is located at:

```text
ml-model/data/crop_yield_dataset.csv
```

Columns:

```text
rainfall, temperature, soil, crop, yield
```

The included data is dummy academic data. For better real-world accuracy, replace it with a larger real agricultural dataset and run:

```bash
cd ml-model
python train_model.py
```

## Troubleshooting

### Port Already In Use

If backend port `5000` is busy, change `server/.env`:

```env
PORT=5001
```

Then update `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5001/api
```

Restart both backend and frontend.

### CORS Error

Make sure the frontend API URL in `client/.env` matches the backend port:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart the frontend after changing `.env`.

### Python Model Not Found

If prediction fails with a missing model error, run:

```bash
cd ml-model
python train_model.py
```

### MongoDB Connection Error

Check that MongoDB is running and `MONGO_URI` in `server/.env` is correct.

For local MongoDB:

```env
MONGO_URI=mongodb://127.0.0.1:27017/smart_crop_yield
```

### Python Command Error

If your system uses `python3`, update `server/.env`:

```env
PYTHON_COMMAND=python3
```

## Production Notes

- Do not commit real `.env` files.
- Use MongoDB Atlas or a managed MongoDB service for deployment.
- Use a larger real dataset before relying on predictions.
- Retrain the model after changing the dataset.
- Keep `trained_model.joblib` and `model_metrics.json` updated after training.
