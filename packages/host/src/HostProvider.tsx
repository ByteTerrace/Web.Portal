import { type PublicClientApplication } from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { createContext, useContext } from "react";
import { HostContextValue, HostProviderProps } from "./Interfaces";
import { PublicClientApplicationTokenCredential } from "./main";

const HostContext = createContext<HostContextValue>(undefined!);

export function useHostContext(): HostContextValue {
  return useContext(HostContext);
}

export default function HostProvider({
  children,
  serviceProvider,
  signInScopes,
}: HostProviderProps) {
  const { accounts, inProgress, instance } = useMsal();
  const publicClientApplication = instance as PublicClientApplication;
  const activeAccount = publicClientApplication.getActiveAccount();

  serviceProvider.tryAdd("PublicClientApplication", () => publicClientApplication);
  serviceProvider.tryAdd("TokenCredential", () => new PublicClientApplicationTokenCredential(publicClientApplication));

  const result: HostContextValue = {
    activeAccount: activeAccount,
    isSignedIn: inProgress === "none" && 0 < accounts.length,
    serviceProvider: serviceProvider,
    signIn: async () =>
      await publicClientApplication.loginRedirect({
        scopes: signInScopes,
      }),
    signOut: async () =>
      await publicClientApplication.logoutRedirect({
        logoutHint: activeAccount?.idTokenClaims?.login_hint,
      }),
  };

  return <HostContext.Provider value={result}>{children}</HostContext.Provider>;
}
