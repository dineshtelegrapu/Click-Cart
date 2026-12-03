// SIGNUP PAGE

const signupForm = document.getElementById("signupForm");

if (signupForm) {
    const signupName = document.getElementById("signupName");
    const signupEmail = document.getElementById("signupEmail");
    const signupPassword = document.getElementById("signupPassword");
    const confirmPassword = document.getElementById("confirmPassword");
    const showPassword = document.getElementById("signupShowPassword");
    const submitBtn = signupForm.querySelector("button[type='submit']");

    // Show / Hide Password
    if (showPassword) {
        showPassword.addEventListener("change", () => {
            const type = showPassword.checked ? "text" : "password";
            signupPassword.type = type;
            confirmPassword.type = type;
        });
    }

    // Signup
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = signupName.value.trim();
        const email = signupEmail.value.trim();
        const password = signupPassword.value;
        const confirm = confirmPassword.value;

        // Check empty fields
        if (!name || !email || !password || !confirm) {
            alert("Please fill in all fields.");
            return;
        }

        // Check password length
        if (password.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        // Check passwords
        if (password !== confirm) {
            alert("Passwords do not match!");
            return;
        }

        // Make sure config.js loaded
        if (!window.API_BASE_URL) {
            console.error("API_BASE_URL is not defined. Check that config.js loads before signup.js.");
            alert("App configuration error. Please contact support.");
            return;
        }

        // Remove any trailing slash to avoid //api/... (404)
        const API = window.API_BASE_URL.replace(/\/+$/, "");

        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "Creating account...";

        try {
            const response = await fetch(`${API}/api/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            // Server may return non-JSON (e.g. an HTML 404 page), so parse safely
            let data = {};
            try {
                data = await response.json();
            } catch {
                data = {};
            }

            if (!response.ok) {
                console.error("Signup failed:", response.status, response.url);
                alert(data.message || `Signup failed (error ${response.status}).`);
                return;
            }

            alert("Account created successfully!");

            // Go to login page (same folder as signup.html)
            window.location.href = "login.html";

        } catch (error) {
            console.error("Signup error:", error);
            alert("Unable to connect to the server. If it was idle, wait a few seconds and try again.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}