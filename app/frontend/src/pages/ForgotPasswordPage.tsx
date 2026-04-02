import React, { useState } from "react";
import logo from "../assets/img/logo.jpg";

type Props = {
  switchToLogin: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
};

const ForgotPasswordPage: React.FC<Props> = ({
  switchToLogin,
  isDarkMode,
  toggleDarkMode,
}) => {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 1️⃣ SEND OTP
  const sendOtp = async () => {
    setMessage(null);
    if (!email) return setMessage("Enter email first");

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/v1.0/users/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) throw new Error("Failed to send OTP");

      setOtpSent(true);
      setMessage("OTP sent to your email.");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2️⃣ VERIFY OTP + RESET PASSWORD
  const resetPassword = async () => {
    setMessage(null);

    if (!otp) return setMessage("Enter OTP");
    if (!newPwd || newPwd.length < 6) return setMessage("Password too short");
    if (newPwd !== confirmPwd) return setMessage("Passwords do not match");

    try {
      setLoading(true);

      // Verify OTP
      const verify = await fetch("http://localhost:5000/api/v1.0/users/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      if (!verify.ok) throw new Error("Invalid OTP");

      // Reset password
      const reset = await fetch("http://localhost:5000/api/v1.0/users/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: newPwd }),
      });

      if (!reset.ok) throw new Error("Could not reset password");

      setMessage("Password reset successfully. You can login now.");
      setTimeout(() => switchToLogin(), 1500);
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center px-4 ${
        isDarkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      <div className={`w-full max-w-md shadow-xl rounded-2xl p-8 ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
        
        <div className="flex justify-between items-center mb-6">
          <img src={logo} alt="logo" className="h-12 w-12 rounded-full" />

          <button onClick={toggleDarkMode} className="text-2xl">
            {isDarkMode ? "🌞" : "🌙"}
          </button>
        </div>

        <h2 className="text-3xl font-bold text-center mb-4">Reset Password</h2>

        {message && (
          <p className="p-2 bg-yellow-200 text-yellow-900 rounded text-center mb-4 text-sm">
            {message}
          </p>
        )}

        {!otpSent ? (
          <>
            <label className="block mb-1">Email</label>
            <input
              className="w-full p-3 border rounded mb-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              onClick={sendOtp}
              disabled={loading}
              className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </>
        ) : (
          <>
            <label className="block mb-1 mt-2">OTP</label>
            <input
              className="w-full p-3 border rounded mb-3"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <label className="block mb-1">New Password</label>
            <input
              type="password"
              className="w-full p-3 border rounded mb-3"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
            />

            <label className="block mb-1">Confirm Password</label>
            <input
              type="password"
              className="w-full p-3 border rounded mb-4"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
            />

            <button
              onClick={resetPassword}
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </>
        )}

        <p className="text-center mt-4 text-sm">
          Remember password?{" "}
          <button onClick={switchToLogin} className="text-blue-600 font-medium">
            Log In
          </button>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
