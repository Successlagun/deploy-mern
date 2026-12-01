import axios from "axios";

const backendOrigin = import.meta.env.DEV
  ? ""
  : "https://deploy-mern-ocjz.vercel.app";

const api = axios.create({
  baseURL: backendOrigin ? `${backendOrigin}/api` : "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;