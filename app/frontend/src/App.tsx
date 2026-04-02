import { useState, useEffect } from "react";
import Header from "./newComponents/Header";
import Sidebar from "./newComponents/Sidebar";
// import Footer from "./newComponents/Footer";
import Loader from "./components/Loader";
import AppRoutes from "./routes/AppRoutes";
import Http from './services/HttpService';
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
//  import { useNavigate } from "react-router-dom";
import { logAction } from "./services/UserTracking";
import { useMsal } from "@azure/msal-react";

const App: React.FC = () => {
  // const [rememberedCreds, setRememberedCreds] = useState<{
  //   email: string;
  //   password: string;
  // } | undefined>(undefined);
  const { accounts } = useMsal();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<"login"|"signup">("login");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  // const navigate = useNavigate();

  // load persisted dark mode if needed (optional)
  useEffect(()=> {
    const dm = localStorage.getItem("ui_dark");
    if (dm === "1") setIsDarkMode(true);
    // const remember = localStorage.getItem("remember_me");
    // const creds = localStorage.getItem("user_cred");

    // if (remember === "1" && creds) {
    //   setRememberedCreds(JSON.parse(creds));
    // }
  },[]);

useEffect(() => {
  const fetchUserFromBackend = async () => {
    // Case 1: MSAL user logged in
    if (accounts && accounts.length > 0) {
      try {
        // optional: normal login logic
        
        // fetch user from backend using email
        const response = await Http.post<any>(
          "/v1/users/getByEmail",
          { email: accounts[0].username }
        );
        if(response && response.data){
          //its means user have already account
          localStorage.setItem("app_user", JSON.stringify(response.data));
          logAction("Login User", "-", "-", response.data.userId || 0, response.data.organizationId || 0);
        }
        else{
          alert("No account found for the logged in user. Please sign up.");
          setAuthView("signup");
            return;
        }

        console.log("User response:", response);

        setIsAuthenticated(true);
        // navigate("/");
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    }
    else{
      // Case 2: Normal login stored user
      const stored = localStorage.getItem("app_user") || localStorage.getItem("app_user");
    
    if (stored) {
      setIsAuthenticated(true);
      // navigate("/");
    }
    }
  };

  fetchUserFromBackend();
}, [accounts]);
// }, []);

useEffect(() => {
    const updateActivity = () => {
        localStorage.setItem("last_active", Date.now().toString());
    };

    window.addEventListener("mousemove", updateActivity);
    window.addEventListener("keydown", updateActivity);
    window.addEventListener("scroll", updateActivity);
    window.addEventListener("click", updateActivity);

    updateActivity(); // initialize at first load

    return () => {
        window.removeEventListener("mousemove", updateActivity);
        window.removeEventListener("keydown", updateActivity);
        window.removeEventListener("scroll", updateActivity);
        window.removeEventListener("click", updateActivity);
    };
}, []);
useEffect(() => {
    const interval = setInterval(() => {
        const lastActive = parseInt(localStorage.getItem("last_active") || "0");
        const now = Date.now();
        const THIRTY_MIN = 30 * 60 * 1000;
        console.log(now - lastActive > THIRTY_MIN)
        if (now - lastActive > THIRTY_MIN) {
            const stored = localStorage.getItem("app_user") || localStorage.getItem("app_user");
            const user = stored ? JSON.parse(stored) : {};
            logAction("Logout User", "-", "-", user.userId || 0, user.organizationId || 0);
            localStorage.removeItem("app_user");
            localStorage.removeItem("app_user");
            window.location.href = "/"; // force logout
        }
    }, 60 * 1000);

    return () => clearInterval(interval);
}, []);
useEffect(() => {
    const lastActive = parseInt(localStorage.getItem("last_active") || "0");
    const now = Date.now();
    const THIRTY_MIN = 30 * 60 * 1000;

    if (now - lastActive > THIRTY_MIN) {
        const stored = localStorage.getItem("app_user") || localStorage.getItem("app_user");
        const user = stored ? JSON.parse(stored) : {};
        logAction("Logout User", "-", "-", user.userId || 0, user.organizationId || 0);
        localStorage.removeItem("app_user");
        localStorage.removeItem("app_user");
        window.location.href = "/login";
    }
}, []);




  const toggleDarkMode = () => {
    setIsDarkMode(p=>!p);
    localStorage.setItem("ui_dark", !isDarkMode ? "1":"0");
  };

  const toggleSidebar = () => {
    if (window.innerWidth < 768) setIsSidebarOpen(p=>!p);
    else setIsSidebarCollapsed(p=>!p);
  };

  // normal login handler
  // const handleNormalLogin = async (email: string, password: string, remember: boolean) => {
  //   try {
      
  //     const res:any = await Http.post<any>("/v1/users/login", { email, password });
  //     console.log("Login response:", res);
  //     if (res.status && res.status != 200) {
  //       throw new Error(res.message|| "Invalid credentials");
  //     }
  //     const user = res.data
  //     if (remember) {
  //       localStorage.setItem("user_cred", JSON.stringify({email, password}));
  //       localStorage.setItem("remember_me", "1");
  //     } else {
  //       localStorage.removeItem("user_cred");
  //       localStorage.removeItem("remember_me");
  //     }
  //     localStorage.setItem("app_user", JSON.stringify(user));
  //     logAction("Login User", "-", "-", user.userId || 0, user.organizationId || 0);
              
  //     setIsAuthenticated(true);  
  //     // Redirect to home page
  //     navigate("/");
  //   } catch (error:any) {
  //     throw new Error( error.response? error.response.data : "Something Went Wrong Contact to Adminisrator");
  //   }
    
    
  // };

  if (!isAuthenticated) {
    return authView === "signup" ? (
      <SignupPage switchToLogin={()=>setAuthView("login")} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}/>
    ) : (
      // <LoginPage onNormalLogin={handleNormalLogin} switchToSignup={()=>setAuthView("signup")} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode}/>
      <LoginPage
        // onNormalLogin={handleNormalLogin}
        // switchToSignup={() => setAuthView("signup")}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        // rememberedCreds={rememberedCreds}
      />

    );
  }

  // main application shell
  const appBaseClasses = isDarkMode ? "bg-gray-900 text-gray-50" : "bg-gray-50 text-gray-900";
  const mainContentMargin = isSidebarCollapsed ? "md:ml-20":"md:ml-64";

  return (
    <div className={`min-h-screen font-sans ${appBaseClasses}`}>
      <div className={isDarkMode ? "dark":""}>
        <Header toggleMobileSidebar={toggleSidebar} isMobileSidebarOpen={isSidebarOpen} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} toggleSidebarCollapsed={toggleSidebar} isSidebarCollapsed={isSidebarCollapsed}/>
        <Sidebar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} isDarkMode={isDarkMode} isSidebarCollapsed={isSidebarCollapsed}/>
        <Loader />
        <div className={`pt-16 transition-all duration-300 min-h-screen ${mainContentMargin} px-6`}>
          <div className="flex flex-col flex-grow">
            <AppRoutes isDarkMode={isDarkMode}/>
          </div>
        </div>
        {/* <Footer isDarkMode={isDarkMode}/> */}
      </div>
    </div>
  );
};

export default App;
