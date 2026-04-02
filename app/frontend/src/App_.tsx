// import React, { useEffect, useState } from 'react';
// import Navbar from './components/Navbar';
// import AppRoutes from './routes/AppRoutes';
// import Loader from './components/Loader';
// import { useMsal } from "@azure/msal-react";
// import { loginRequest } from "./services/authConfig";

// const App: React.FC = () => {
//   const { instance, accounts } = useMsal();
//   const [isAuthenticated, setIsAuthenticated] = useState(false);

//   // Theme setup
//   const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

//   useEffect(() => {
//     // Apply theme
//     const root = document.documentElement;
//     if (dark) {
//       root.classList.add('dark');
//       localStorage.setItem('theme', 'dark');
//     } else {
//       root.classList.remove('dark');
//       localStorage.setItem('theme', 'light');
//     }
//   }, [dark]);

//   useEffect(() => {
//     const checkLogin = async () => {
//       // ✅ If already signed in
//       if (accounts && accounts.length > 0) {
//         setIsAuthenticated(true);
//         return;
//       }

//       try {
//         // Try silent login
//         await instance.ssoSilent({
//           ...loginRequest,
//           loginHint: accounts[0]?.username || undefined,
//         });
//         setIsAuthenticated(true);
//       } catch (error: any) {
//         console.warn("Silent login failed:", error);

//         // ✅ Redirect for any interaction-required errors
//         if (
//           error.errorCode === "interaction_required" ||
//           error.errorCode === "login_required" ||
//           error.errorCode === "no_tokens_found"
//         ) {
//           instance.loginRedirect(loginRequest);
//         }
//       }
//     };

//     if (!isAuthenticated) {
//       checkLogin();
//     }
//   }, [accounts, instance, isAuthenticated]);

//   const toggleTheme = () => setDark(prev => !prev);

//   if (!isAuthenticated) {
//     return <p style={{ textAlign: "center", marginTop: "20%" }}>🔑 Signing you in...</p>;
//   }

//   return (
//     <div>
//       {/* <Navbar darkTheme={dark} toggleTheme={toggleTheme} />
//       <Loader />
//       <AppRoutes isDarkMode={dark}/> */}
//     </div>
//   );
// };

// export default App;

