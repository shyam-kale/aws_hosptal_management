from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config.database import engine, Base
from routes import patients, appointments, beds

# Create tables — won't crash if DB is unreachable
try:
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created")
except Exception as e:
    print(f"⚠️  DB not connected: {e}")

app = FastAPI(title="Hospital Patient System", version="1.0.0")

# CORS must be added before anything else
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(patients.router)
app.include_router(appointments.router)
app.include_router(beds.router)

@app.get("/health")
def health():
    return {"status": "ok"}
