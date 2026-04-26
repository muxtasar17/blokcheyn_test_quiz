import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000
});

export const getQuiz = async (limit) => {
  const { data } = await api.get(`/quiz?limit=${limit}`);
  return data;
};

export const getQuestions = async () => {
  const { data } = await api.get("/questions");
  return data;
};

export const createQuestion = async (payload) => {
  const { data } = await api.post("/questions", payload);
  return data;
};

export const deleteQuestion = async (id) => {
  const { data } = await api.delete(`/questions/${id}`);
  return data;
};

export const saveResult = async (payload) => {
  const { data } = await api.post("/result", payload);
  return data;
};

export const getResults = async (userId) => {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";
  const { data } = await api.get(`/results${query}`);
  return data;
};

export const importDocx = async (file, answerKey) => {
  const formData = new FormData();
  formData.append("file", file);
  if (answerKey) {
    formData.append("answerKey", answerKey);
  }
  const { data } = await api.post("/import-docx", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
  return data;
};
