import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

import { Provider } from "react-redux";
import { store } from "./store/store";

import { MsalProvider } from "@azure/msal-react";
import { msalInstance } from "./services/authConfig";

import { AuthProvider } from "@/context/AuthContext";

async function init() {
  // 🔑 MSAL must be initialized first
  await msalInstance.initialize();

  // ✅ Handle redirect login
  await msalInstance.handleRedirectPromise();

  const root = ReactDOM.createRoot(
    document.getElementById("root") as HTMLElement
  );

  root.render(
    <Provider store={store}>
      <React.StrictMode>
        <MsalProvider instance={msalInstance}>
          <AuthProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </AuthProvider>
        </MsalProvider>
      </React.StrictMode>
    </Provider>
  );
}

init();
