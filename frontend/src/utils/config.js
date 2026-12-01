const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3050/api").replace(/\/+$/, "");
export const API_ORIGIN = BASE_URL.replace(/\/api$/, "");

export default BASE_URL;
