// Central API base URL — reads from Vite env variable, falls back to localhost for dev
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default API_BASE_URL;
