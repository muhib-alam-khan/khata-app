
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Store,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    ShieldCheck,
    TrendingUp,
    Users,
    AlertCircle,
    Loader2,
} from "lucide-react";
import "./AuthPage.css";

// Live Backend URL
const API_BASE_URL = (
    import.meta.env.VITE_API_URL ||
    "https://khata-app-backend-jhvnd8s0h-muhib-alam-khan1.vercel.app"
).replace(/\/+$/, "");

export default function AuthPage() {
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        shopName: "",
        phone: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));

        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const endpoint = isLogin ? "/login" : "/register";

            const payload = isLogin
                ? {
                    phone: formData.phone.trim(),
                    password: formData.password,
                }
                : {
                    shopName: formData.shopName.trim(),
                    phone: formData.phone.trim(),
                    password: formData.password,
                };

            const res = await axios.post(
                `${API_BASE_URL}/api/auth${endpoint}`,
                payload
            );

            // Save authentication token
            localStorage.setItem("khata_token", res.data.token);

            // Save user information
            localStorage.setItem(
                "khata_user",
                JSON.stringify(res.data.user)
            );

            // Redirect to dashboard
            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = (mode) => {
        setIsLogin(mode);
        setError("");

        setFormData({
            shopName: "",
            phone: "",
            password: "",
        });
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-container">

                {/* Left Branding Panel */}
                <div className="auth-brand-panel">
                    <div className="brand-overlay"></div>

                    <div className="brand-content">
                        <div className="brand-logo">
                            <div className="logo-icon">
                                <Store size={28} />
                            </div>
                            <span>Udhar Khata</span>
                        </div>

                        <div className="brand-hero">
                            <h1>
                                Manage Your Shop Ledger Effortlessly.
                            </h1>

                            <p>
                                Keep track of customer credits, payments,
                                and balances in one secure, fast, and
                                easy-to-use digital register.
                            </p>
                        </div>

                        <div className="brand-features">

                            <div className="feature-item">
                                <div className="feature-icon">
                                    <TrendingUp size={20} />
                                </div>

                                <div>
                                    <h3>Auto Balance Tracking</h3>
                                    <p>
                                        Real-time calculation on every
                                        credit or payment.
                                    </p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <div className="feature-icon">
                                    <Users size={20} />
                                </div>

                                <div>
                                    <h3>Customer Management</h3>
                                    <p>
                                        Organized history and ledger
                                        for every customer.
                                    </p>
                                </div>
                            </div>

                            <div className="feature-item">
                                <div className="feature-icon">
                                    <ShieldCheck size={20} />
                                </div>

                                <div>
                                    <h3>Secure & Private</h3>
                                    <p>
                                        Protected with encrypted passwords
                                        & JWT tokens.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="auth-form-panel">
                    <div className="form-card">

                        <div className="form-header">
                            <h2>
                                {isLogin
                                    ? "Welcome Back"
                                    : "Create Account"}
                            </h2>

                            <p>
                                {isLogin
                                    ? "Enter your credentials to access your shop ledger."
                                    : "Register your shop to start managing digital khata."}
                            </p>
                        </div>

                        {/* Mode Switcher Tabs */}
                        <div className="auth-tabs">

                            <button
                                type="button"
                                className={`auth-tab ${isLogin ? "active" : ""}`}
                                onClick={() => toggleMode(true)}
                            >
                                Sign In
                            </button>

                            <button
                                type="button"
                                className={`auth-tab ${!isLogin ? "active" : ""}`}
                                onClick={() => toggleMode(false)}
                            >
                                Register Shop
                            </button>

                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="auth-error">
                                <AlertCircle size={18} />
                                <span>{error}</span>
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="auth-form"
                        >

                            {/* Shop Name */}
                            {!isLogin && (
                                <div className="input-group">
                                    <label htmlFor="shopName">
                                        Shop Name
                                    </label>

                                    <div className="input-wrapper">
                                        <Store
                                            className="input-icon"
                                            size={18}
                                        />

                                        <input
                                            id="shopName"
                                            type="text"
                                            name="shopName"
                                            placeholder="e.g. KPK General Store"
                                            value={formData.shopName}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Phone Number */}
                            <div className="input-group">
                                <label htmlFor="phone">
                                    Phone Number
                                </label>

                                <div className="input-wrapper">
                                    <Phone
                                        className="input-icon"
                                        size={18}
                                    />

                                    <input
                                        id="phone"
                                        type="tel"
                                        name="phone"
                                        placeholder="e.g. 03001234567"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        autoComplete="tel"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="input-group">
                                <label htmlFor="password">
                                    Password
                                </label>

                                <div className="input-wrapper">
                                    <Lock
                                        className="input-icon"
                                        size={18}
                                    />

                                    <input
                                        id="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        minLength={6}
                                        autoComplete={
                                            isLogin
                                                ? "current-password"
                                                : "new-password"
                                        }
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="auth-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            className="spinner"
                                            size={18}
                                        />

                                        <span>
                                            {isLogin
                                                ? "Signing in..."
                                                : "Creating account..."}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span>
                                            {isLogin
                                                ? "Sign In"
                                                : "Create Account"}
                                        </span>

                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* Footer */}
                        <p className="auth-footer-text">
                            {isLogin
                                ? "New to Udhar Khata?"
                                : "Already have an account?"}

                            {" "}

                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => toggleMode(!isLogin)}
                            >
                                {isLogin
                                    ? "Register here"
                                    : "Sign in"}
                            </button>
                        </p>

                    </div>
                </div>

            </div>
        </div>
    );
}
