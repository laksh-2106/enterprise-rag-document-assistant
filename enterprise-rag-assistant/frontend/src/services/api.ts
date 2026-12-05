
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
  timeout: 120000,
});

export async function uploadDocument(file: File) {
  const formData = new FormData();

  // FastAPI UploadFile field name
  formData.append("file", file);

  const response = await api.post("/api/upload", formData);

  return response.data;
}

export async function checkBackendHealth() {
  const response = await api.get("/api/health");
  return response.data;

}

export interface ChatSource {
  filename: string;
  page: number | null;
  distance: number;
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
  retrieved_chunks: number;
}

export async function askQuestion(
  message: string,
  topK: number = 5
): Promise<ChatResponse> {
  const response = await api.post<ChatResponse>("/api/chat", {
    message,
    top_k: topK,
  });

  return response.data;
}


export default api;
