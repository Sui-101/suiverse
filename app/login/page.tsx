"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { clientRequest } from "@/lib/clientApi";
import { useAuth, UserInfo } from "@/hooks/useAuth";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Check,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";

export default function AuthPage() {
  const router = useRouter();
  const { setAuth } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    agreeToTerms: false,
    rememberMe: false,
  });
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");
  const [serverMessage, setServerMessage] = useState("");

  // Password strength checker
  useEffect(() => {
    let strength = 0;
    if (formData.password.length >= 8) strength++;
    if (/[A-Z]/.test(formData.password)) strength++;
    if (/[0-9]/.test(formData.password)) strength++;
    if (/[^A-Za-z0-9]/.test(formData.password)) strength++;
    setPasswordStrength(strength);
  }, [formData.password]);

  // Simple validation (keep your existing logic)
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.email) newErrors.email = "Please enter your email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Please enter a valid email address";

    if (!formData.password) newErrors.password = "Please enter your password";
    else if (formData.password.length < 8)
      newErrors.password = "Password must be at least 8 characters";

    if (!isLogin) {
      if (!formData.name) newErrors.name = "Please enter your name";
      if (formData.name && formData.name.length < 2)
        newErrors.name = "Name must be at least 2 characters";
      if (!formData.confirmPassword)
        newErrors.confirmPassword = "Please confirm your password";
      if (
        formData.confirmPassword &&
        formData.password !== formData.confirmPassword
      )
        newErrors.confirmPassword = "Passwords do not match";
      if (!formData.agreeToTerms)
        newErrors.agreeToTerms = "You must agree to the terms";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    if (touched[name]) {
      setErrors((errs) => {
        const copy = { ...errs };
        delete copy[name];
        return copy;
      });
    }
  };
  const handleBlur = (name: string) =>
    setTouched((t) => ({ ...t, [name]: true }));

  const persistTokens = (access: string, refresh: string, user: UserInfo) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("authToken", access);
      localStorage.setItem("refreshToken", refresh);
    }
    Cookies.set("authToken", access, { sameSite: "lax" });
    Cookies.set("refreshToken", refresh, { sameSite: "lax" });
    setAuth({ accessToken: access, refreshToken: refresh, user: user })
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setErrors({});
    try {
      if (isLogin) {
        const res = await clientRequest<{
          access_token: string;
          refresh_token: string;
          user: any;
        }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });
        persistTokens(res.access_token, res.refresh_token, res.user);
        setServerMessage("Login successful!");
        router.push("/profile");
      } else if (verificationSent) {
        await clientRequest("/api/auth/verify", {
          method: "POST",
          body: JSON.stringify({
            email: formData.email,
            code: verifyCode,
          }),
        });
        const res = await clientRequest<{
          access_token: string;
          refresh_token: string;
          user: any;
        }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });
        persistTokens(res.access_token, res.refresh_token, res.user);
        setServerMessage("Account verified and logged in!");
        router.push("/profile");
      } else {
        await clientRequest("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            username: formData.name,
            display_name: formData.name,
          }),
        });
        setServerMessage("Verification email sent. Please check your inbox.");
        setVerificationSent(true);
      }
    } catch (err: any) {
      setErrors({ form: err.message || "Something went wrong." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = () => {
    // redirect to OAuth
    window.location.href = "/api/auth/twitter";
  };

  const toggleMode = () => {
    setIsLogin((v) => !v);
    setErrors({});
    setTouched({});
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      agreeToTerms: false,
      rememberMe: false,
    });
    setVerificationSent(false);
    setVerifyCode("");
    setServerMessage("");
  };

  const strengthColor = () => {
    if (passwordStrength <= 1) return "bg-red-500";
    if (passwordStrength === 2) return "bg-yellow-500";
    if (passwordStrength === 3) return "bg-blue-500";
    return "bg-green-500";
  };
  const strengthText = () => {
    if (passwordStrength <= 1) return "Weak";
    if (passwordStrength === 2) return "Fair";
    if (passwordStrength === 3) return "Good";
    return "Strong";
  };

  return (
    // Blank space above and below: use vertical padding only
    <div className="flex items-center justify-center py-16">
    <div
      className="
        w-[70%]
        sm:w-[80%]
        md:w-[400px]
        bg-gray-800/80
        backdrop-blur-md
        rounded-xl
        shadow-lg
        overflow-hidden
      "
    >
        {/* Header */}
        <div className="p-6 flex flex-col items-center">
          <Image
            src="/logo.png"
            alt="Logo"
            width={96}
            height={96}
            className="rounded-full"
          />
          <h1 className="mt-4 text-2xl font-bold text-white">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="mt-2 text-center text-gray-300 text-sm max-w-xs">
            {isLogin
              ? "Sign in to continue to your dashboard."
              : "Join us today and share your ideas!"}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="px-6">
          <div className="flex mb-6 rounded-full bg-gray-700 p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-full transition ${
                isLogin
                  ? "bg-gray-600 text-white shadow-inner"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-full transition ${
                !isLogin
                  ? "bg-gray-600 text-white shadow-inner"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-gray-300 text-sm mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur("name")}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="John Doe"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-400">{errors.name}</p>
                )}
              </div>
            )}

            <div>
              <label className="block text-gray-300 text-sm mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur("email")}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="you@example.com"
                />
                {formData.email &&
                  !errors.email &&
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                    <Check className="absolute right-3 top-2.5 w-5 h-5 text-green-400" />
                  )}
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-300 text-sm mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onBlur={() => handleBlur("password")}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password}</p>
              )}
              {!isLogin && formData.password && (
                <p className="mt-1 text-xs text-gray-400">
                  Strength:{" "}
                  <span className={`font-medium ${strengthColor()}`}>
                    {strengthText()}
                  </span>
                </p>
              )}
            </div>

            {!isLogin && (
              <div>
                <label className="block text-gray-300 text-sm mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    onBlur={() => handleBlur("confirmPassword")}
                    className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-200"
                    aria-label="Toggle visibility"
                  >
                    {showConfirmPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {!isLogin && verificationSent && (
              <div>
                <label className="block text-gray-300 text-sm mb-1">
                  Verification Code
                </label>
                <input
                  type="text"
                  name="verifyCode"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="123456"
                />
              </div>
            )}

            {!isLogin && (
              <label className="flex items-center space-x-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="h-4 w-4 rounded bg-gray-700 text-blue-500 focus:ring-blue-400"
                />
                <span>
                  I agree to the{" "}
                  <a href="#" className="text-blue-400 hover:underline">
                    Terms of Service
                  </a>{" "}
                  &{" "}
                  <a href="#" className="text-blue-400 hover:underline">
                    Privacy Policy
                  </a>
                </span>
              </label>
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    className="h-4 w-4 rounded bg-gray-700 text-blue-500 focus:ring-blue-400"
                  />
                  <span>Remember me</span>
                </label>
                <a href="#" className="text-sm text-blue-400 hover:underline">
                  Forgot password?
                </a>
              </div>
            )}

            {errors.form && (
              <p className="mt-1 text-sm text-red-400">{errors.form}</p>
            )}
            {serverMessage && (
              <p className="mt-1 text-sm text-green-400">{serverMessage}</p>
            )}
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-2 rounded-lg font-medium transition disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>
                    {isLogin
                      ? "Sign In"
                      : verificationSent
                        ? "Verify"
                        : "Create Account"}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 flex items-center text-gray-500 text-xs">
            <hr className="flex-1 border-gray-700" />
            <span className="mx-2">or continue with</span>
            <hr className="flex-1 border-gray-700" />
          </div>

          {/* OAuth */}
          <button
            onClick={handleOAuthLogin}
            disabled={isLoading}
            className="mt-4 w-full flex items-center justify-center space-x-2 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-200 transition disabled:opacity-50"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span>Continue with X (Twitter)</span>
          </button>

          {/* Toggle */}
          <p className="mt-6 text-center text-sm text-gray-400">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={toggleMode} className="text-blue-400 hover:underline">
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
          <br/>
        </div>
      </div>
    </div>
  );
}
