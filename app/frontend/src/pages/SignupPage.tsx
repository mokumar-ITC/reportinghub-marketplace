import React, { useState, useEffect } from "react";
import Http from '../services/HttpService';
import logo from "../assets/img/logo.jpg";
import dashboard from "../assets/img/dashboard.png";

type Props = {
  switchToLogin: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
};

const SignupPage: React.FC<Props> = ({ switchToLogin, isDarkMode, toggleDarkMode }) => {
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [emailVerifyError, setEmailVerifyError] = useState<string | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [showOtpPopup, setShowOtpPopup] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [organizationId, setOrganizationId] = useState<number | "">("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [showOrgPopup, setShowOrgPopup] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgDomain, setNewOrgDomain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [subscriptionPlan, setSubscriptionPlan] = useState("");
  const [orgStep, setOrgStep] = useState(1);
  const [subscriptionOptions, setSubscriptionOptions] = useState<any[]>([]);
  const isValidEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };
  const loadSubscriptionPlans = async () => {
    try {
      const res:any = await Http.get("/v1/subscription-plans");
      if (res.status && res.status != 200) throw new Error("Failed to load subscription plans");
      const data = res.data;
      
      setSubscriptionOptions(data); // expected: [{id, name, price}, ...]
    } catch (err: any) {
      console.error("Error loading subscription plans:", err.message);
    }
  };

  const openOrgPopup = () => {
    setShowOrgPopup(true);
    setOrgStep(1);
    loadSubscriptionPlans();   // 🔥 Load plans
  };


  // ----------------------------
  // Load organization dropdown
  // ----------------------------
  const loadOrganizations = async () => {
    try {
      const res:any = await Http.get<any>("/v1/organizations");
      if (res.status && res.status != 200) {
        throw new Error(res.message || "Failed to fetch organizations");
      }
      const data = res.data;
      setOrganizations(data);
    } catch {
      console.error("Failed to load organizations");
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  // ----------------------------
  // Add New Organization
  // ----------------------------
  const handleAddOrganization = async () => {
    if (!newOrgName.trim()) return;

    try {
      
      setLoading(true);
      const res:any = await  Http.post<any>("/v1/organizations", {name: newOrgName, domain: newOrgDomain});
      if (res.status && res.status != 201) {
        throw new Error(res.message || "Invalid credentials");
      }
      //now add the organization subscription plan
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + 30);
      
      const subRes: any = await Http.post<any>(
        "/v1/OrganizationSubscription",
        {
          organizationId: res.data.organizationId,
          planId: subscriptionPlan,
          startDate: startDate,
          endDate: endDate
        }
      );
      if (subRes.status && subRes.status != 200) {
        throw new Error(subRes.message || "Failed to save subscription");
      }
      // Reset UI
      setNewOrgName("");
      setNewOrgDomain("");
      setSubscriptionPlan("");
      setOrgStep(1);
      setShowOrgPopup(false);

      // Reload organization list
      await loadOrganizations();

      // Auto-select newly created org
      setOrganizationId(res.data.OrganizationId);
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  // ----------------------------
  // Signup Handler
  // ----------------------------
  const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault();
  setError(null);
  setSuccess(null);

  if (!fullName || !email || !password || !confirm || !organizationId) {
    return setError("All fields are required.");
  }


  // ✅ EMAIL FORMAT CHECK
  if (!isValidEmail(email)) {
    return setError("Please enter a valid email address.");
  }
  if (!emailVerified) {
    return setError("Please verify your email before signing up.");
}

  if (password !== confirm) {
    return setError("Passwords do not match.");
  }

  try {
    setLoading(true);
    const res: any = await Http.post("/v1/users", {
      organizationId,
      fullName,
      email,
      password,
      role:5
    });

    if (res.status && res.status !== 201) {
      throw new Error(res.message || "Signup failed");
    }

    setSuccess("Account created successfully. Redirecting...");
    setTimeout(() => switchToLogin(), 1500);
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};


  // ======================================================================

  return (
    <div className={`flex min-h-screen ${isDarkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"}`}>
      <div className="w-full md:w-1/2 flex flex-col justify-center px-8 sm:px-16 py-12">
        
        <div className="flex justify-between items-center mb-6">
          <img src={logo} alt="logo" className="h-12 w-12 rounded-full" />

          <button onClick={toggleDarkMode} className="text-2xl">
            {isDarkMode ? "🌞" : "🌙"}
          </button>
        </div>

        <h2 className="text-3xl font-bold text-center mb-4">Create an Account</h2>

        {error && (
          <p className="bg-red-200 text-red-800 p-2 rounded text-center mb-4 text-sm">{error}</p>
        )}

        {success && (
          <p className="bg-green-200 text-green-800 p-2 rounded text-center mb-4 text-sm">{success}</p>
        )}

        <form onSubmit={handleSignup}>
          {/* Full Name */}
          <label className="block mb-1">Full Name</label>
          <input className="w-full p-3 border rounded mb-3"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          {/* Organization Dropdown */}
          <label className="block mb-1">Organization</label>
          <select
            className="w-full p-3 border rounded mb-3"
            value={organizationId}
            onChange={(e) => {
              if (e.target.value === "new") {
                openOrgPopup();
              } else {
                setOrganizationId(Number(e.target.value));
              }
            }}
          >
            <option value="">-- Select Organization --</option>

            {organizations.map((org: any) => (
              <option key={org.organizationId} value={org.organizationId}>
                {org.name}
              </option>
            ))}

            {/* <option value="new">➕ Not in List? Add New</option> */}
          </select>

          {/* Email */}
          <label className="block mb-1">Email</label>

          <div className="flex items-center gap-2">
            <input
              type="email"
              className="w-full p-3 border rounded"
              value={email}
              disabled={emailVerified}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailVerified(false);
                setEmailVerifyError(null);
              }}
            />

            {emailVerified ? (
              <span className="text-blue-600 text-xl">✔️</span>
            ) : (
              <button
                type="button"
                disabled={!isValidEmail(email) || verifyingEmail}
                className={`px-3 py-2 rounded text-white ${
                  verifyingEmail
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
                onClick={async () => {
                  setEmailVerifyError(null);
                  setVerifyingEmail(true);

                  try {
                    await Http.post("/v1/users/forgot-password", {
                      email,
                      mode: false
                    });

                    setShowOtpPopup(true);
                  } catch (err: any) {
                    const message =
                      err?.response?.data?.message ||
                      err?.response?.data ||
                      "Failed to send OTP. Please try again.";

                    setEmailVerifyError(message);
                  } finally {
                    setVerifyingEmail(false);
                  }
                }}
              >
                {verifyingEmail ? "Sending..." : "Verify"}
              </button>
            )}


          </div>
          {emailVerifyError && (
            <p className="text-red-500 text-sm mt-1">
              {emailVerifyError}
            </p>
          )}


          {/* {emailError && (
            <p className="text-red-500 text-sm mb-3">{emailError}</p>
          )} */}


          {/* Password */}
          <label className="block mb-1">Password</label>
          <div className="flex border rounded mb-3 items-center px-3">
            <input
              type={showPassword ? "text" : "password"}
              className="flex-1 p-3 bg-transparent outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {/* Confirm Password */}
          <label className="block mb-1">Confirm Password</label>
          <input
            type="password"
            className="w-full p-3 border rounded mb-4"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            {loading ? "Creating..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <button onClick={switchToLogin} className="text-blue-600 font-medium">
            Log In
          </button>
        </p>
      </div>
      {/* RIGHT */}
      <div className="hidden md:flex w-1/2 items-center justify-center relative overflow-hidden bg-gradient-to-tr from-indigo-600 to-blue-500">
        <div className="absolute -right-28 -top-28 w-80 h-80 bg-purple-500 rounded-full opacity-30 blur-3xl"></div>
        <div className="relative z-10 text-center px-8">
          <h2 className="text-3xl font-bold text-white mb-3">Effortlessly manage your team and operations.</h2>
          <p className="text-blue-100 mb-6">Log in to access your reporting dashboard and manage analytics.</p>
          <img src={dashboard} alt="illustration" className="w-[80%] mx-auto rounded-lg shadow-2xl transform transition-transform duration-700 hover:-translate-y-2"/>
        </div>
      </div>      
      {showOrgPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className={`p-6 rounded-xl w-96 ${isDarkMode ? "bg-gray-800 text-white" : "bg-white"}`}>
            
            {/* STEP 1 - ORG DETAILS */}
            {orgStep === 1 && (
              <>
                <h3 className="text-lg font-semibold mb-3">Create Organization</h3>

                <input
                  className="w-full p-3 border rounded mb-3"
                  placeholder="Organization Name"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                />

                <input
                  className="w-full p-3 border rounded mb-3"
                  placeholder="Organization Domain (example.com)"
                  value={newOrgDomain}
                  onChange={(e) => setNewOrgDomain(e.target.value)}
                />

                <div className="flex justify-end gap-3">
                  <button
                    className="px-4 py-2 bg-gray-400 text-white rounded"
                    onClick={() => setShowOrgPopup(false)}
                  >
                    Cancel
                  </button>

                  <button
                    disabled={!newOrgName || !newOrgDomain}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={() => setOrgStep(2)}
                  >
                    Next →
                  </button>
                </div>
              </>
            )}

            {/* STEP 2 - SUBSCRIPTION SELECT */}
            {orgStep === 2 && (
              <>
                <h3 className="text-lg font-semibold mb-3">Select Subscription</h3>

                <div className="space-y-3">
                  {subscriptionOptions.map((sub) => (
                    <label
                      key={sub.planId}
                      className="flex items-center gap-3 border rounded p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <input
                        type="radio"
                        name="plan"
                        value={sub.planId}
                        checked={subscriptionPlan === sub.planId}
                        onChange={() => setSubscriptionPlan(sub.planId)}
                      />
                      <span>{sub.planName}</span>
                      <span>{sub.description}</span>
                      <span className="ml-auto font-semibold">${sub.priceMonthly}/month</span>
                    </label>
                  ))}
                </div>

                <div className="flex justify-between mt-4">
                  <button
                    className="px-4 py-2 bg-gray-400 text-white rounded"
                    onClick={() => setOrgStep(1)}
                  >
                    ← Back
                  </button>

                  <button
                    disabled={!subscriptionPlan || loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                    onClick={handleAddOrganization}
                  >
                    {loading ? "Saving..." : "Finish"}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}
      {showOtpPopup && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-80 relative z-[10000]">
            <h3 className="text-lg font-semibold mb-3">Verify Email</h3>

            <input
              className="w-full p-3 border rounded mb-2"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            {otpError && (
              <p className="text-red-500 text-sm mb-2">{otpError}</p>
            )}

            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 bg-gray-400 text-white rounded"
                onClick={() => setShowOtpPopup(false)}
              >
                Cancel
              </button>

              <button
                className="px-4 py-2 bg-blue-600 text-white rounded"
                onClick={async () => {
                  try {
                    await Http.post("/v1/users/verify-otp", { email, otp });
                    setEmailVerified(true);
                    setShowOtpPopup(false);
                  } catch {
                    setOtpError("Invalid or expired OTP");
                  }
                }}
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};

export default SignupPage;
