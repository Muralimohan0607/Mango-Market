from fastapi import FastAPI

app = FastAPI(
    title="Mango Market AI Service",
    description="Analytics and future machine-learning service. Demo endpoints do not predict real prices.",
    version="0.1.0",
)

@app.get("/health")
def health():
    return {"status": "ok", "service": "mango-market-ai"}

@app.get("/v1/analytics/status")
def analytics_status():
    return {
        "status": "not_configured",
        "message": "Connect validated historical market data before enabling price forecasting."
    }
