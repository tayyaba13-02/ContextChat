import { useState, useRef, useEffect } from "react";
import { Send, ArrowLeft, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";
import { ChatMessage, LoadingBubble } from "../components/ChatMessage";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "ai", content: "Hello! I have read your document. What would you like to know about it?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    
    // First, immediately show the user's message on the screen so the app feels snappy.
    // I create a temporary message object using the current timestamp as a unique ID.
    const newUserMsg: Message = { id: Date.now().toString(), role: "user", content: userMessage };
    setMessages(prev => [...prev, newUserMsg]);
    setLoading(true);

    try {
      const data = await apiService.askQuestion(userMessage);
      const aiResponse = data.answer;
      
      // I take that answer and push it into our message list.
      // This will instantly re-render the screen to show the AI's response text.
      const newAiMsg: Message = { id: (Date.now()+1).toString(), role: "ai", content: aiResponse };
      setMessages(prev => [...prev, newAiMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.response?.data?.detail || "Sorry, I encountered an error communicating with the server.";
      setMessages(prev => [...prev, { id: Date.now().toString(), role: "ai", content: `Error: ${errorMsg}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[80vh] flex flex-col bg-white rounded-xl shadow border border-gray-100 overflow-hidden">
      {/* 
        This is our top navigation bar area. 
        It has a back button just in case they want to upload a totally different file, 
        and a cool little pulsating green light so they know the AI is "ready and authorized" 
        to answer based on their file.
      */}
      <div className="bg-white border-b border-gray-100 p-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate("/")}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
            title="Go back to document upload"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="font-semibold text-lg text-gray-800">ContextChat Document Chat</h2>
            <p className="text-xs text-green-600 flex items-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span> Context Authorized
            </p>
          </div>
        </div>
      </div>

      {/* 
        Here is the main scrolling area where the actual conversation happens. 
        I simply loop through every message in our state and render a ChatMessage component for it.
        If I am currently waiting for the API to respond, I also render a bouncing LoadingBubble.
      */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50/50">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} role={msg.role} content={msg.content} />
        ))}
        {loading && <LoadingBubble />}
        <div ref={messagesEndRef} />
      </div>

      {/* 
        This bottom section is the sticky input bar fixed to the bottom of the window.
        I'm using a standard form here so that hitting "Enter" on the keyboard automatically triggers the submit event.
      */}
      <div className="bg-white p-4 border-t border-gray-100">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question strictly based on the provided content..."
            disabled={loading}
            className="w-full pl-6 pr-14 py-4 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all shadow-sm disabled:opacity-50 text-gray-900"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full transition-colors shadow-sm disabled:opacity-50 disabled:hover:bg-indigo-600 flex items-center justify-center transform hover:scale-105 active:scale-95"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-1" />}
          </button>
        </form>
        <p className="text-center text-xs text-gray-400 mt-3 font-medium">
          Context-Aware Answers Only • Powered by LangChain & Gemini
        </p>
      </div>
    </div>
  );
}
