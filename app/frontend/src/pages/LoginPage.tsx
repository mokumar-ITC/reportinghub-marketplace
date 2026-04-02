import React from "react";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../services/authConfig";
import logo from "../assets/img/logo.jpg";
import dashboard from "../assets/img/dashboard.png";
import { useNavigate } from "react-router-dom";
// import Http from '../services/HttpService';

type Props = {
  // onNormalLogin: (email: string, password: string, remember: boolean) => Promise<void>;
  // switchToSignup: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  // rememberedCreds?: {
  //   email: string;
  //   password: string;
  // };
};

const LoginPage: React.FC<Props> = ({ isDarkMode, toggleDarkMode }) => {
  const { instance } = useMsal();
  const navigate = useNavigate();
  // const [email, setEmail] = useState(rememberedCreds?.email || "");
  // const [password, setPassword] = useState(rememberedCreds?.password || "");
  // const [rememberMe, setRememberMe] = useState(false);
  // const [showPassword, setShowPassword] = useState(false);
  // const [errors, setErrors] = useState<{email?:string; password?:string}>({});
  // const [formError, setFormError] = useState<string | null>(null);
  // const [loading, setLoading] = useState(false);
  
  // Forgot password / OTP state
  // const [showForgot, setShowForgot] = useState(false);
  // const [otpSent, setOtpSent] = useState(false);
  // const [otp, setOtp] = useState("");
  // const [newPassword, setNewPassword] = useState("");
  // const [confirmPassword, setConfirmPassword] = useState("");
  // const [forgotMsg, setForgotMsg] = useState<string | null>(null);
  // const [forgotLoading, setForgotLoading] = useState(false);
  
  // useEffect(() => {
  //   if (rememberedCreds) {
  //     setEmail(rememberedCreds.email);
  //     // setPassword(rememberedCreds.password);
  //     // setRememberMe(true);
  //   }
  // }, [rememberedCreds]);

  // const validate = () => {
  //   const e: typeof errors = {};
  //   if (!email) e.email = "Email is required.";
  //   else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email.";

  //   if (!password) e.password = "Password is required.";
  //   else if (password.length < 6) e.password = "Password must be ≥ 6 chars.";

  //   setErrors(e);
  //   return Object.keys(e).length === 0;
  // };

  // const handleSubmit = async (ev: React.FormEvent) => {
  //   ev.preventDefault();
  //   setFormError(null);
  //   if (!validate()) return;

  //   try {
  //     setLoading(true);
  //     await onNormalLogin(email, password, rememberMe);
  //   } catch (err: any) {
  //     setFormError(err?.message ?? "Login failed");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleMsalLogin = () => {
    instance.loginRedirect(loginRequest);
    navigate("/");
    // alert("Microsoft login is disabled because this site is being accessed using an IP address. Please use the official domain name to continue with Microsoft login.");
  }

  // const sendOtp = async () => {
  //   setForgotMsg(null);
  //   if (!email) { setForgotMsg("Enter email above first."); return; }
  //   try {
  //     setForgotLoading(true);
  //     const res:any = await Http.post("/v1/users/forgot-password", {
  //                     email,
  //                     mode: true
  //                   });
  //     if (res.status && res.status !== 200) {
  //       throw new Error(res.message || "OTP failed");
  //     }
  //     setOtpSent(true); 
  //     setForgotMsg("OTP sent to your email.");
      
  //   } catch (err: any) {
  //     setForgotMsg(err?.message || "Error sending OTP");
  //   } finally { setForgotLoading(false); }
  // };

  // const verifyAndReset = async () => {
  //   setForgotMsg(null);
  //   if (!otp) { setForgotMsg("Enter OTP"); return; }
  //   if (!newPassword || newPassword.length < 6) { setForgotMsg("New password must be ≥6 chars"); return; }
  //   if (newPassword !== confirmPassword) { setForgotMsg("Passwords do not match"); return; }

  //   try {
  //     setForgotLoading(true);
  //     const verify:any = await Http.post("/v1/users/verify-otp", {
  //       email,
  //       otp
  //     });
  //     if (verify.status && verify.status !== 200) { throw new Error(verify.message || "Invalid or expired OTP");}

  //     const reset:any = await Http.post("/v1/users/reset-password", {
  //       email,
  //       newPassword
  //     });
  //     if (reset.status && reset.status !== 200) { throw new Error(reset.message || "Failed to reset password"); }

  //     setForgotMsg("Password reset. You can now login.");
  //     setShowForgot(false); setOtpSent(false); setOtp(""); setNewPassword(""); setConfirmPassword("");
  //   } catch (err: any) {
  //     setForgotMsg(err?.message || "Reset failed");
  //   } finally { setForgotLoading(false); }
  // };

  return (
    <div className={`flex min-h-screen ${isDarkMode ? "bg-gray-900 text-gray-100" : "bg-gray-100 text-gray-900"}`}>
      {/* LEFT */}
      <div className="w-full md:w-1/2 flex flex-col justify-center px-8 sm:px-16 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="logo"
              className="h-12 w-12 object-contain rounded-full shadow-sm"
            />

            <span className="font-semibold text-lg">Reporting POC</span>
          </div>
          <button onClick={toggleDarkMode} className="p-2 rounded-full border hover:scale-105 transition">
            {isDarkMode ? "🌞" : "🌙"}
          </button>
        </div>

        <div className={`max-w-md mx-auto p-8 rounded-2xl shadow-lg ${isDarkMode ? "bg-gray-800" : "bg-white"} transition-transform transform hover:-translate-y-1`}>
          <h2 className="text-2xl font-bold mb-1 text-center">Welcome Back</h2>
          <p className="text-sm text-center text-gray-500 mb-6">Enter your email and password to access your account.</p>

          {/* {formError && <div className="mb-4 text-sm text-red-600 bg-red-50 p-2 rounded">{formError}</div>} */}

          {/* <form onSubmit={handleSubmit}>
            <label className="block text-sm mb-1">Email</label>
            <input value={email} onChange={e=>{setEmail(e.target.value); setErrors(p=>({...p,email:undefined}))}}
              className={`w-full p-3 rounded border mb-3 focus:ring-2 ${errors.email ? "border-red-500" : "border-gray-300"}`} type="email"/>

            {errors.email && <div className="text-xs text-red-500 mb-2">{errors.email}</div>}

            <label className="block text-sm mb-1">Password</label>
            <div className={`flex items-center border rounded mb-3 ${errors.password ? "border-red-500" : "border-gray-300"}`}>
              <input value={password} onChange={e=>{setPassword(e.target.value); setErrors(p=>({...p,password:undefined}))}}
                className="flex-1 p-3 bg-transparent outline-none" type={showPassword ? "text" : "password"} />
              <button type="button" onClick={()=>setShowPassword(s=>!s)} className="px-3 text-sm text-gray-600">{showPassword? "Hide":"Show"}</button>
            </div>
            {errors.password && <div className="text-xs text-red-500 mb-2">{errors.password}</div>}

            <div className="flex items-center justify-between text-sm mb-4">
              <label className="inline-flex items-center gap-2">
                <input checked={rememberMe} onChange={e=>setRememberMe(e.target.checked)} type="checkbox" />
                Remember me
              </label>
              <button type="button" onClick={()=>{ setShowForgot(s=>!s); setForgotMsg(null); }} className="text-blue-600 hover:underline">Forgot Password?</button>
            </div>

            <button disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg mb-4 hover:bg-blue-700 transition">
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form> */}

          {/* <div className="flex items-center my-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <div className="px-3 text-gray-500 text-sm">Or login with</div>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div> */}

          <button onClick={handleMsalLogin} className="
          w-full py-4 rounded-xl
              flex items-center justify-center gap-4
              bg-gradient-to-r from-indigo-600 to-blue-600
              text-white font-semibold text-lg
              shadow-lg hover:shadow-2xl
              hover:scale-[1.02]
              active:scale-[0.99]
              transition-all duration-200
           ">
            <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" alt="ms" className="h-5"/>
            Login with Microsoft
          </button>

          {/* <p className="mt-4 text-sm text-center">Don't have an account? <button onClick={switchToSignup} className="text-blue-600 hover:underline">Register now</button></p> */}

          {/* Forgot / OTP */}
          {/* {showForgot && (
            <div className="mt-6 border-t pt-4">
              {!otpSent ? (
                <>
                  <p className="text-sm mb-2">Send an OTP to <b>{email|| "your email"}</b></p>
                  <button onClick={sendOtp} disabled={forgotLoading} className="px-4 py-2 bg-purple-600 text-white rounded">{forgotLoading? "Sending..." : "Send OTP"}</button>
                </>
              ) : (
                <>
                  <label className="block text-sm mt-2">OTP</label>
                  <input value={otp} onChange={e=>setOtp(e.target.value)} className="w-full p-2 border rounded mb-2" />
                  <label className="block text-sm">New Password</label>
                  <input value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="w-full p-2 border rounded mb-2" />
                  <label className="block text-sm">Confirm Password</label>
                  <input value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="w-full p-2 border rounded mb-3" />
                  <button onClick={verifyAndReset} disabled={forgotLoading} className="px-4 py-2 bg-green-600 text-white rounded">{forgotLoading? "Resetting..." : "Reset Password"}</button>
                </>
              )}
              {forgotMsg && <div className="mt-2 text-sm text-yellow-300">{forgotMsg}</div>}
            </div>
          )} */}
        </div>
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
    </div>
  );
};

export default LoginPage;
