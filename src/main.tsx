import {
  type AuthenticationResult,
  type Configuration,
  type EventMessage,
  BrowserCacheLocation,
  EventType,
  LogLevel,
  ProtocolMode,
  PublicClientApplication,
} from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

import AppProvider from "./AppProvider.tsx";

const configuration: Configuration = {
  auth: {
    authority:
      "https://login.microsoftonline.com/e09734be-ca09-41ec-b70d-98f5536fb774",
    clientCapabilities: [],
    clientId: "109a5e05-cb41-4fd2-922d-1af71de02edc",
    protocolMode: ProtocolMode.AAD,
    redirectUri: "/",
  },
  cache: {
    cacheLocation: BrowserCacheLocation.SessionStorage,
    cacheRetentionDays: 3,
  },
  system: {
    allowPlatformBroker: false,
    allowPlatformBrokerWithDOM: false,
    allowRedirectInIframe: false,
    loggerOptions: {
      correlationId: undefined,
      logLevel: LogLevel.Trace,
      piiLoggingEnabled: false,
    },
    preventCorsPreflight: false,
  },
  telemetry: {
    application: {
      appName: "ByteTerrace Portal",
      appVersion: "0.0.1",
    },
  },
};
const publicClientApplication = new PublicClientApplication(configuration);
const accounts = publicClientApplication.getAllAccounts();

if (accounts && 0 < accounts.length) {
  publicClientApplication.setActiveAccount(accounts[0]);
}

publicClientApplication.addEventCallback((event: EventMessage) => {
  if (EventType.LOGIN_SUCCESS === event.eventType && event.payload) {
    const authenticationResult = event.payload as AuthenticationResult;

    publicClientApplication.setActiveAccount(authenticationResult.account);
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MsalProvider instance={publicClientApplication}>
      <AppProvider>
        <App />
      </AppProvider>
    </MsalProvider>
  </StrictMode>
);
