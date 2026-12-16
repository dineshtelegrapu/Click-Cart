// RESET PASSWORD PAGE

const resetForm = document.getElementById("resetForm");
const newPasswordInput = document.getElementById("newPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");
const message = document.getElementById("message");
const submitBtn = resetForm.querySelector("button[type='submit']");

// Read the token from the link, e.g. reset-password.html?token=abc123
const token = new URLSearchParams(window.location.search).get("token");

if (!token) {
    message.textContent = "This reset link is invalid. Please request a new one.";
    submitBtn.disabled = true;
}

resetForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    if (!window.API_BASE_URL) {
        console.error("API_BASE_URL is not defined. Check that config.js loads before this script.");
        message.textContent = "App configuration error. Please contact support.";
        return;
    }

    const API = window.API_BASE_URL.replace(/\/+$/, "");

    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Resetting...";

    try {
        const response = await fetch(`${API}/api/auth/reset-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ token, newPassword })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            message.textContent =
                data.message || `Reset failed (error ${response.status}).`;
            return;
        }

        message.textContent = data.message || "Password reset. Redirecting to login...";

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        console.error("Reset password error:", error);
        message.textContent =
            "Unable to connect to the server. If it was idle, wait a few seconds and try again.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});