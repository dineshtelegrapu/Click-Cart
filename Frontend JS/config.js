// Shared backend API configuration
// Load this file BEFORE every other script that calls the API.

window.API_BASE_URL = (
    (location.hostname === "localhost" || location.hostname === "127.0.0.1")
        ? "http://localhost:5000"
        : "https://click-cart-otq6.onrender.com"
).replace(/\/+$/, ""); // remove any trailing slash to avoid //api/... (404)