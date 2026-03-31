from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from schemas import QuestionRequest
from rag import rag_service

# I use APIRouter here to keep our main.py file neat and clean.
# It acts just like the main 'app' object, but let's me define routes in this separate file.
router = APIRouter()

# This is the endpoint where the frontend sends the text or file.
# I accept either a plain string (text) or an uploaded file.
@router.post("/ingest")
async def ingest_document(text: str = Form(None), file: UploadFile = File(None)):
    content = ""
    if file:
        content_bytes = await file.read()
        content = content_bytes.decode("utf-8")
    elif text:
        content = text
        
    if not content.strip():
        raise HTTPException(status_code=400, detail="No text or file content provided")

    # Pass our extracted text over to the RAG service so it can chunk it and save it to the database.
    chunk_count = rag_service.ingest_content(content)
    
    # I send back the chunk count just so the frontend knows something actually happened successfully!
    return {"status": "success", "message": f"Successfully processed document into {chunk_count} chunks."}

# This is the endpoint where the frontend actually asks a question about the uploaded document.
@router.post("/ask")
async def ask_question(request: QuestionRequest):
    try:
        answer = rag_service.ask_question(request.question)
        return {"answer": answer}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred during AI generation.")
