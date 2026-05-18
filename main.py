import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import vertexai
from google.cloud import firestore

# Lazy import to prevent startup crashes (ADK pattern)
from agent import OrchestratorAgent

# Initialize FastAPI App
app = FastAPI(title="CricOracle Backend Orchestrator")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration from environment variables
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT", "your-project-id")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")
FIRESTORE_COLLECTION = "cricoracle_analysis"

# Initialize Google Cloud clients
try:
    vertexai.init(project=PROJECT_ID, location=LOCATION)
    db = firestore.Client(project=PROJECT_ID)
except Exception as e:
    print(f"Warning: Cloud clients not fully initialized. Ensure you are running in GCP or have ADC set. Error: {e}")
    db = None

@app.get("/")
def health_check():
    return {"status": "CricOracle Backend Orchestrator is running"}

@app.post("/analyze")
async def analyze_cricket_state(
    image: UploadFile = File(...),
    query: str = Form(...)
):
    try:
        # Read the uploaded image
        image_bytes = await image.read()
        
        # Instantiate the orchestrator (ADK pattern)
        orchestrator = OrchestratorAgent()
        
        # Execute the multi-agent pipeline
        final_payload = orchestrator.process_payload(
            image_bytes=image_bytes,
            mime_type=image.content_type,
            query=query
        )
        
        # Write to Firestore for real-time frontend syncing
        if db:
            doc_ref = db.collection(FIRESTORE_COLLECTION).document()
            doc_ref.set(final_payload)
            final_payload["firestore_id"] = doc_ref.id

        return final_payload

    except Exception as e:
        print(f"Error during analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # Use PORT environment variable provided by Cloud Run
    port = int(os.environ.get("PORT", 8080))
    print(f"Starting CricOracle Orchestrator on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
