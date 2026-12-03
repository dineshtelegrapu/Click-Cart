// LOGIN PAGE

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    const emailInput = document.getElementById("email");
    const password = document.getElementById("password");
    const showPassword = document.getElementById("showPassword");
    const submitBtn = loginForm.querySelector("button[type='submit']");

    // Show / Hide Password
    if (showPassword) {
        showPassword.addEventListener("change", () => {
            password.type = showPassword.checked ? "text" : "password";
        });
    }

    // Login
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = emailInput.value.trim();
        const pass = password.value;

        // Check empty fields
        if (email === "" || pass === "") {
            alert("Please fill in all fields.");
            return;
        }

        // Make sure config.js loaded
        if (!window.API_BASE_URL) {
            console.error("API_BASE_URL is not defined. Check that config.js loads before login.js.");
            alert("App configuration error. Please contact support.");
            return;
        }

        // Remove any trailing slash to avoid //api/... (404)
        const API = window.API_BASE_URL.replace(/\/+$/, "");

        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "Logging in...";

        try {
            const response = await fetch(`${API}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: pass
                })
            });

            // Server may return non-JSON (e.g. an HTML 404 page), so parse safely
            let data = {};
            try {
                data = await response.json();
            } catch {
                data = {};
            }

            // Check login response
            if (!response.ok) {
                console.error("Login failed:", response.status, response.url);
                alert(data.message || `Login failed (error ${response.status}).`);
                return;
            }

            // Save login details
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userEmail", data.user.email);

            alert("Login Successful!");

            // Go to home page (same folder as login.html)
            window.location.href = "index.html";

        } catch (error) {
            console.error("Login error:", error);
            alert("Unable to connect to the server. If it was idle, wait a few seconds and try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}