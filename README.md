# ContextChat Smart AI Support Assistant

A full-stack, context-aware AI support assistant built as part of the ContextChat technical assessment. Users can upload a document or paste text, and an AI (powered by Google Gemini) will answer questions **strictly** based on that source text using Retrieval-Augmented Generation (RAG).

##  Project Structure

The project is split cleanly into a React frontend and a FastAPI Python backend:

```text
ContextChat/
├── backend/           # FastAPI server and LangChain RAG pipeline
│   ├── main.py        # Application entry point
│   ├── routes.py      # /ingest and /ask API endpoints
│   ├── rag.py         # Handles vector database and LLM interaction
│   ├── schemas.py     # Pydantic data models
│   └── requirements.txt 
└── frontend/          # React, Vite, and Tailwind UI
    ├── src/
    │   ├── App.tsx        # React Router setup
    │   ├── pages/         # Knowledge Input and Chat pages
    │   ├── components/    # Reusable UI elements (ChatMessage)
    │   └── services/      # Axios API handler 
```

##  Tech Stack

**Frontend:**
* **React (Vite) & TypeScript:** Fast, scalable, and strongly-typed UI development.
* **Tailwind CSS:** For utility-first, clean, and responsive styling.
* **Axios:** Managing HTTP API requests to the Python backend.
* **Lucide React:** Modern SVG icon library.
* **React Router:** Handling navigation between the upload view and the chat interaction view.

**Backend:**
* **Python with FastAPI:** High-performance, highly scalable API framework.
* **Uvicorn:** Lightning-fast ASGI server for running FastAPI.
* **LangChain:** Framework orchestrating the complex Retrieval-Augmented Generation (RAG) chunking and prompt engineering.
* **Google Generative AI (Gemini 2.5 Flash):** The lightning-fast LLM responsible for answering users.
* **Google Generative AI Embeddings:** For turning ingested text into mathematical semantic vectors.
* **ChromaDB:** A lightweight local vector database to store and instantly retrieve the chunked embeddings.

##  Setup Instructions

### 1. Backend Setup
Open your terminal and navigate to the `backend/` directory:
```bash
cd backend
```

Install the required Python packages (I recommend using a virtual environment like `venv` or `uv`):
```bash
pip install -r requirements.txt
```

Create a new file named `.env` inside the `backend/` folder and insert your Google API key:
```env
GOOGLE_API_KEY=your_actual_api_key_here
```

Start the FastAPI server:
```bash
uvicorn main:app --reload
```
The backend API will now be running actively on `http://localhost:8000`.

### 2. Frontend Setup
Open a second, separate terminal window and navigate to the `frontend/` directory:
```bash
cd frontend
```

Install the required Node.js dependencies:
```bash
npm install
```

Start up the Vite development server:
```bash
npm run dev
```

Finally, open the provided local URL (usually `http://localhost:5173`) in your web browser to interact with the application.

##  Assumptions Made

1. **Volatile Documents:** The architecture assumes that a user only wants to chat with the *most recently* uploaded piece of content. Every time new text or a new `.txt` file is ingested, the local ChromaDB vector store is wiped clean and rebuilt to prevent cross-contamination of contexts.
2. **Local Vector Storage:** Vectors are stored directly on the local filesystem (`./chroma_db`) instead of relying on a managed cloud database like Pinecone or Qdrant. This ensures the reviewer can immediately run and test the project without managing external database accounts.
3. **UI Chat Memory Only:** The visual conversational history is maintained inside the React frontend's state. The backend `/ask` endpoint operates statelessly; it takes the user's explicit question, embeds it, and answers it individually, rather than requiring the backend to manage user session history in a database.
4. **Strict Zero-Hallucination Policy:** If the context retrieved from the database fundamentally lacks the answer to the user's question, the Prompt Engineering is forcefully configured to return exactly *"I don't have enough information to answer that"*, entirely prioritizing safety over attempting to be helpful with pre-trained knowledge.
