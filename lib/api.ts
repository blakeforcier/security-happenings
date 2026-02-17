import axios from "axios";

// Create an instance for internal API calls if needed
const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

export default api;
