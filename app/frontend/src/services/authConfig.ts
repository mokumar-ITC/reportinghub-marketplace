import { PublicClientApplication, type Configuration, type PopupRequest } from "@azure/msal-browser";

export const msalConfig: Configuration = {
  auth: {
    clientId: "dc27fe6d-6926-4286-8b65-e613bcd60e9e",
    authority: "https://login.microsoftonline.com/1a243c58-e262-4bf3-8a97-08e2b733f880",
    redirectUri: `${import.meta.env.VITE_UI_URL}`,
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};

export const msalInstance = new PublicClientApplication(msalConfig);

// 👇 ONLY define scopes here
export const loginRequest: PopupRequest = {
  // scopes: ["User.Read"]
  scopes: ["api://dc27fe6d-6926-4286-8b65-e613bcd60e9e/Report.Read"]

};
