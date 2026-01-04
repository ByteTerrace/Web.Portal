import {
  type AuthenticationResult,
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
import AppProvider from "./AppProvider.tsx";
import "./index.css";

const urlSearchParams = new URLSearchParams(location.search);
const msalConfiguration = {
  clientId:
    urlSearchParams.get("msalClientId") ??
    "e6a7ab9f-19af-4eb0-b23f-a5bde0f90eb7",
  signInScopes: urlSearchParams.has("msalSignInScopes")
    ? urlSearchParams.getAll("msalSignInScopes")
    : ["https://api.byteterrace.com/user_impersonation"],
  tenantId:
    urlSearchParams.get("msalTenantId") ??
    "e09734be-ca09-41ec-b70d-98f5536fb774",
};
const publicClientApplication = new PublicClientApplication({
  auth: {
    authority: `https://login.microsoftonline.com/${msalConfiguration.tenantId}`,
    clientCapabilities: [],
    clientId: msalConfiguration.clientId,
    protocolMode: ProtocolMode.AAD,
    redirectUri: location.origin,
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
});
const accounts = publicClientApplication.getAllAccounts();

if (accounts && 0 < accounts.length) {
  publicClientApplication.setActiveAccount(accounts[0]);
}

publicClientApplication.addEventCallback((event: EventMessage) => {
  if (EventType.LOGIN_SUCCESS === event.eventType && event.payload) {
    const payload = event.payload as AuthenticationResult;

    publicClientApplication.setActiveAccount(payload.account);
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MsalProvider instance={publicClientApplication}>
      <AppProvider signInScopes={msalConfiguration.signInScopes}>
        <App />
      </AppProvider>
    </MsalProvider>
  </StrictMode>
);
