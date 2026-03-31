import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, CheckCircle, Loader2 } from "lucide-react";
import { apiService } from "../services/api";

export default function KnowledgeInput() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!text && !file) {
      setError("Please provide either text or a file.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess(false);

    const formData = new FormData();
    if (file) formData.append("file", file);
    if (text) formData.append("text", text);

    try {
      const data = await apiService.ingestData(text, file);
      console.log(data);
      setSuccess(true);
      setTimeout(() => navigate("/chat"), 1500);
    } catch (err: any) {
      setError(err.response?.data?.detail || "An error occurred during processing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100 mt-10">
      <h2 className="text-2xl font-semibold mb-6">Knowledge Input</h2>
      <p className="text-gray-600 mb-6">
        Provide context for the AI. You can either paste text directly or upload a .txt document.
      </p>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-100 text-red-600 rounded-lg">{error}</div>}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-100 text-green-700 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" /> Successfully processed! Redirecting to chat...
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Paste Text</label>
          <textarea
            className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[150px] transition-shadow"
            placeholder="Enter your knowledge base content here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={loading || !!file}
          />
        </div>

        <div className="flex items-center justify-between">
          <hr className="w-full border-gray-300" />
          <span className="px-4 text-gray-400 font-medium text-sm">OR</span>
          <hr className="w-full border-gray-300" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload .txt File</label>
          <div className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors ${file ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}>
            <div className="space-y-1 text-center">
              <Upload className={`mx-auto h-12 w-12 ${file ? 'text-blue-500' : 'text-gray-400'}`} />
              <div className="flex text-sm text-gray-600 justify-center mt-2">
                <label className="relative cursor-pointer bg-transparent rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500 mx-auto">
                  <span>Browse files</span>
                  <input
                    type="file"
                    className="sr-only"
                    accept=".txt"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    disabled={loading || !!text}
                  />
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">Only .txt files are supported</p>
            </div>
          </div>
          {file && (
            <div className="mt-3 flex items-center justify-between text-sm text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" /> {file.name}
              </div>
              <button className="text-red-500 hover:text-red-700 font-medium" onClick={() => setFile(null)}>Remove</button>
            </div>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || (!text && !file)}
          className="mt-4 w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Process & Save"}
        </button>
      </div>
    </div>
  );
}
