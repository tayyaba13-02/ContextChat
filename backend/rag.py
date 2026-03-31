import os
import shutil
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import PromptTemplate

load_dotenv()

class RagService:
    def __init__(self):
        self.vector_store = None
        # I need to set up the LLM and the embedding model here.
        # Im using Gemini 2.5 flash because it's super fast, and setting temperature to 0
        # ensures we get factual answers instead of creative/hallucinated ones.
        # The embedding model is responsible for turning our text into meaning-rich vectors.
        self.llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
        self.embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
        self.db_path = "./chroma_db"

    def ingest_content(self, content: str) -> int:
        # Before I process new stuff, I have to clear out the old vector database.
        # Think of this like wiping the whiteboard clean before a new meeting so we don't
        # get confused by notes from the previous session.
        if os.path.exists(self.db_path):
            try:
                shutil.rmtree(self.db_path)
            except Exception:
                pass 

        # I can't just feed a giant wall of text to the AI model. 
        # I need to break it down into smaller, bite-sized pieces (chunks).
        # I also add a little overlap between chunks so I don't accidentally cut a sentence or idea in half.
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        chunks = text_splitter.create_documents([content])

        # Now I grab those chunks and convert them into vectors (numbers representing meaning)
        # and store them locally on the disk using ChromaDB so I can search through them later.
        self.vector_store = Chroma.from_documents(
            documents=chunks,
            embedding=self.embeddings,
            persist_directory=self.db_path
        )
        return len(chunks)

    def ask_question(self, question: str) -> str:
        # First things first: make sure we actually have a database loaded into memory.
        # If someone restarts the server, self.vector_store might be None, so we try to load it from disk.
        if self.vector_store is None:
            if os.path.exists(self.db_path):
                self.vector_store = Chroma(persist_directory=self.db_path, embedding_function=self.embeddings)
            else:
                raise ValueError("No document has been ingested yet.")

        # Time to find the most relevant pieces of information for the user's question!
        # I search my vector database for the top 3 chunks that are most similar to what the user asked.
        retriever = self.vector_store.as_retriever(search_kwargs={"k": 3})
        docs = retriever.invoke(question)
        context = "\n\n".join([doc.page_content for doc in docs])
        
        # This is where the magic happens. I build a strict prompt telling the AI exactly what to do.
        # I explicitly command it to ONLY use our provided context and give it a fallback phrase
        # if the answer just isn't there. This prevents the bot from making up its own answers.
        prompt_template = PromptTemplate(
            input_variables=["context", "question"],
            template=(
                "You are a helpful AI Support Assistant.\n"
                "You must answer the user's question explicitly and ONLY using the context provided below.\n"
                "If the answer is not present in the provided context, you must strictly return ONLY this exact phrase: "
                "\"I don't have enough information to answer that.\"\n\n"
                "Context:\n{context}\n\n"
                "Question:\n{question}\n\n"
                "Answer:"
            )
        )
        
        final_prompt = prompt_template.format(context=context, question=question)
        response = self.llm.invoke(final_prompt)
        return response.content

# I just create a single instance of this service and reuse it everywhere.
# That way, I aren't constantly spinning up new database connections.
rag_service = RagService()
