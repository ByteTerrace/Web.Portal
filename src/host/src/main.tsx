import {
  AuthenticationResult,
  BrowserCacheLocation,
  EventMessage,
  EventType,
  LogLevel,
  ProtocolMode,
  PublicClientApplication,
} from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import React from "react";
import ReactDOM from "react-dom/client";
import { HostServiceProviders } from "../../shared/interfaces";
import App from "./App";
import HostProvider from "./HostProvider";
import { initializeModuleFederation, RemoteConfig } from "./remote";
import { DefaultServiceProvider } from "./serviceProvider";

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
const remotes: RemoteConfig[] = [
  {
    baseUrl: "http://localhost:61101",
    name: "portal",
    requestId: undefined,
  },
];
const accounts = publicClientApplication.getAllAccounts();
const serviceProvider = new DefaultServiceProvider<HostServiceProviders>();

if (accounts && 0 < accounts.length) {
  publicClientApplication.setActiveAccount(accounts[0]);
}

publicClientApplication.addEventCallback((event: EventMessage) => {
  if (EventType.LOGIN_SUCCESS === event.eventType && event.payload) {
    const payload = event.payload as AuthenticationResult;

    publicClientApplication.setActiveAccount(payload.account);
  }
});

initializeModuleFederation(remotes)
  .then(() => {
    ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
      <React.StrictMode>
        <MsalProvider instance={publicClientApplication}>
          <HostProvider
            serviceProvider={serviceProvider}
            signInScopes={msalConfiguration.signInScopes}
          >
            <App />
          </HostProvider>
        </MsalProvider>
      </React.StrictMode>
    );
  })
  .catch((error) => {
    console.error("Failed to initialize federation:", error);
    document.getElementById("root")!.innerHTML = `
			<div style="padding: 2rem; color: red;">
				<h1>Application Load Failed</h1>
				<p>Could not initialize Module Federation. Please check the console for details.</p>
			</div>
		`;
  });
