import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "https://api.braintest.ir/v1",
  headers: { "Content-Type": "application/json" },
  maxRedirects: 0,
});

export default axiosInstance;
