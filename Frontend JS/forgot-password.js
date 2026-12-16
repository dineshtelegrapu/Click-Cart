// FORGOT PASSWORD PAGE

const forgotForm = document.getElementById("forgotForm");
const emailInput = document.getElementById("email");
const message = document.getElementById("message");
const submitBtn = forgotForm.querySelector("button[type='submit']");

forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();

    if (!window.API_BASE_URL) {
        console.error("API_BASE_URL is not defined. Check that config.js loads before this script.");
        message.textContent = "App configuration error. Please contact support.";
        return;
    }

    const API = window.API_BASE_URL.replace(/\/+$/, "");

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Sending...";

    try {
        const response = await fetch(`${API}/api/auth/forgot-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json().catch(() => ({}));

        message.textContent =
            data.message || `Something went wrong (error ${response.status}).`;

    } catch (error) {
        console.error("Forgot password error:", error);
        message.textContent =
            "Unable to connect to the server. If it was idle, wait a few seconds and try again.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});