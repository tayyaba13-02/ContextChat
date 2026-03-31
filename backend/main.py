from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes import router

# I need this to grab the Gemini API key from the .env file secretly,
# instead of hardcoding it right into the source code where anyone can see it!
load_dotenv()

app = FastAPI(title="ContextChat AI Support Assistant API")

# CORS limits exactly who can talk to our API. 
# I'm allowing any frontend ("*") to connect right now to keep things easy while building,
# but I'd lock this down to just our real frontend domain before publishing this to the public.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instead of writing all our endpoints here in main.py, I organize them into another file (routes.py).
# Think of this like giving everything its own neat drawer.
app.include_router(router)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "ContextChat RAG API is running"}
