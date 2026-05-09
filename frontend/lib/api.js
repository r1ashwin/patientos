import axios from "axios";

const BASE = "http://127.0.0.1:8000";

export const api = {
  signup: (data) => axios.post(`${BASE}/signup`, data),
  login: (data) => axios.post(`${BASE}/login`, data),
  chat: (data) => axios.post(`${BASE}/chat`, data),
  history: (username) => axios.get(`${BASE}/chat/history/${username}`),

  ocr: (file) => {
    const form = new FormData();
    form.append("file", file);
    return axios.post(`${BASE}/api/ocr`, form);
  },
};
