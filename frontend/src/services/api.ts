import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const apiService = {
  ingestData: async (text: string, file: File | null) => {
    const formData = new FormData();
    if (file) formData.append("file", file);
    if (text) formData.append("text", text);

    const response = await axios.post(`${API_BASE_URL}/ingest`, formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
  },

  askQuestion: async (question: string) => {
    const response = await axios.post(`${API_BASE_URL}/ask`, { question });
    return response.data;
  }
};
