"""Train and compare crop yield prediction models.

The script handles missing values, encodes categorical features, scales numeric
features, compares three regressors, and saves the best complete pipeline.
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeRegressor


BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "crop_yield_dataset.csv"
MODEL_PATH = BASE_DIR / "trained_model.joblib"
METRICS_PATH = BASE_DIR / "model_metrics.json"

NUMERIC_FEATURES = ["rainfall", "temperature"]
CATEGORICAL_FEATURES = ["soil", "crop"]
TARGET = "yield"


def build_preprocessor() -> ColumnTransformer:
    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("numeric", numeric_pipeline, NUMERIC_FEATURES),
            ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
        ]
    )


def load_dataset() -> pd.DataFrame:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")

    data = pd.read_csv(DATA_PATH)
    required_columns = set(NUMERIC_FEATURES + CATEGORICAL_FEATURES + [TARGET])
    missing_columns = required_columns.difference(data.columns)
    if missing_columns:
        raise ValueError(f"Dataset is missing columns: {sorted(missing_columns)}")

    return data


def train() -> dict:
    data = load_dataset()
    X = data[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = data[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
    )

    candidates = {
        "Linear Regression": LinearRegression(),
        "Decision Tree": DecisionTreeRegressor(random_state=42, max_depth=6),
        "Random Forest": RandomForestRegressor(
            n_estimators=250,
            random_state=42,
            max_depth=8,
            min_samples_leaf=2,
        ),
    }

    results = []
    best_pipeline = None
    best_result = None

    for model_name, regressor in candidates.items():
        pipeline = Pipeline(
            steps=[
                ("preprocessor", build_preprocessor()),
                ("model", regressor),
            ]
        )
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)

        result = {
            "model": model_name,
            "mse": round(float(mean_squared_error(y_test, predictions)), 4),
            "r2": round(float(r2_score(y_test, predictions)), 4),
        }
        results.append(result)

        if best_result is None or result["r2"] > best_result["r2"]:
            best_result = result
            best_pipeline = pipeline

    payload = {
        "best_model": best_result["model"],
        "metrics": results,
        "dataset_rows": int(len(data)),
        "target_unit": "tons/hectare",
        "features": NUMERIC_FEATURES + CATEGORICAL_FEATURES,
    }

    joblib.dump(
        {
            "pipeline": best_pipeline,
            "model_name": best_result["model"],
            "target_unit": "tons/hectare",
        },
        MODEL_PATH,
    )
    METRICS_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    return payload


if __name__ == "__main__":
    summary = train()
    print(json.dumps(summary, indent=2))
