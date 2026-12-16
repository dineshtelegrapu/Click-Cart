const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// SIGNUP
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Send response
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Create JWT
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        // Send response
        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


// GET PROFILE
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


// UPDATE ACCOUNT SETTINGS
const updateSettings = async (req, res) => {
    try {
        const {
            name,
            email,
            currentPassword,
            newPassword
        } = req.body;

        // Check required fields
        if (!name || !email) {
            return res.status(400).json({
                message: "Name and email are required"
            });
        }

        // Find logged-in user
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check whether email is already registered
        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: user._id }
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email is already registered"
            });
        }

        // Change password if requested
        if (newPassword) {

            if (!currentPassword) {
                return res.status(400).json({
                    message: "Enter your current password"
                });
            }

            const isPasswordCorrect = await bcrypt.compare(
                currentPassword,
                user.password
            );

            if (!isPasswordCorrect) {
                return res.status(400).json({
                    message: "Current password is incorrect"
                });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({
                    message: "New password must contain at least 6 characters"
                });
            }

            // Hash new password
            user.password = await bcrypt.hash(newPassword, 10);
        }

        // Update personal information
        user.name = name.trim();
        user.email = normalizedEmail;

        await user.save();

        // Send updated user information
        res.status(200).json({
            message: "Settings updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    const genericMessage =
        "If an account exists for that email, a reset link has been sent.";

    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please provide your email"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Same message whether or not the account exists
        if (!user) {
            return res.status(200).json({ message: genericMessage });
        }

        // Create a random token and store only its hash
        const rawToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
        await user.save();

        const resetUrl =
            `${process.env.FRONTEND_URL}/Frontend%20HTML/reset-password.html?token=${rawToken}`;

        try {
            await sendEmail({
                to: user.email,
                subject: "Reset your Clik-Cart password",
                html: `
                    <p>Hi ${user.name},</p>
                    <p>Click the link below to reset your password. It expires in 30 minutes.</p>
                    <p><a href="${resetUrl}">Reset password</a></p>
                    <p>If you didn't request this, you can ignore this email.</p>
                `
            });
        } catch (emailError) {
            console.error("Reset email failed:", emailError);
        }

        res.status(200).json({ message: genericMessage });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};


// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || typeof token !== "string" || !newPassword) {
            return res.status(400).json({
                message: "Token and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: "New password must contain at least 6 characters"
            });
        }

        // Hash the token from the link so it matches the stored hash
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Reset link is invalid or has expired"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({
            message: "Password has been reset. You can now log in."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    signup,
    login,
    getProfile,
    updateSettings,
    forgotPassword,
    resetPassword
};