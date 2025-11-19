import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

// 1. Instância principal de HTTP
const http = axios.create({
  baseURL: process.env.MIDDLEWARE_URL,
  timeout: 15000,
});

// 2. Retry com backoff exponencial
const fetchWithRetry = async (fn, maxTries = 5, baseDelay = 1000) => {
  let attempts = 0;

  while (attempts < maxTries) {
    try {
      return await fn();     // Executa a requisição
    } catch (error) {

      attempts++;

      if (attempts >= maxTries) {
        throw error;         // Lança erro só na última tentativa
      }

      const delay = baseDelay * 2 ** attempts;
      console.warn(`Attempt ${attempts} failed. Retrying in ${delay}ms...`);
      await new Promise(res => setTimeout(res, delay));
    }
  }
};

// 3. GET e POST clean que usam retry corretamente
export const get = (path) => {
  return fetchWithRetry(() => http.get(path));
};

export const post = (path, data) => {
  return fetchWithRetry(() => http.post(path, data));
};
