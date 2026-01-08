import { type AccessToken, type TokenCredential } from "@azure/identity";
import {
  type AccountInfo,
  type PublicClientApplication,
  InteractionRequiredAuthError,
} from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { createContext, useContext } from "react";

type HostContext = {
  activeAccount: AccountInfo | null;
  isSignedIn: boolean;
  tokenCredential: TokenCredential;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

let isRedirecting = false;

class PublicClientApplicationTokenCredential implements TokenCredential {
  private readonly publicClientApplication: PublicClientApplication;

  constructor(publicClientApplication: PublicClientApplication) {
    this.publicClientApplication = publicClientApplication;
  }

  async getToken(scopes: string | string[]): Promise<AccessToken> {
    if (!isRedirecting) {
      const scopesAsArray = Array.isArray(scopes) ? scopes : [scopes];

      try {
        const response = await this.publicClientApplication.acquireTokenSilent({
          scopes: scopesAsArray,
        });

        return {
          expiresOnTimestamp: response.expiresOn!.getTime(),
          token: response.accessToken,
          tokenType: "Bearer",
        };
      } catch (e) {
        if (!(e instanceof InteractionRequiredAuthError)) {
          throw e;
        }

        if (!isRedirecting) {
          isRedirecting = true;

          try {
            await this.publicClientApplication.acquireTokenRedirect({
              scopes: scopesAsArray,
            });
          } catch (e) {
            isRedirecting = false;

            throw e;
          }
        }
      }
    }

    return new Promise<AccessToken>(() => {});
  }
}

const hostContext = createContext<HostContext>({
  activeAccount: undefined!,
  isSignedIn: false,
  tokenCredential: undefined!,
  signIn: undefined!,
  signOut: undefined!,
});

interface HostProviderProps {
  children: React.ReactNode;
  signInScopes: string[];
}

export function useHostContext(): HostContext {
  return useContext(hostContext);
}

export default function HostProvider({
  children,
  signInScopes,
}: HostProviderProps) {
  const { accounts, inProgress, instance } = useMsal();
  const publicClientApplication = instance as PublicClientApplication;
  const activeAccount = publicClientApplication.getActiveAccount();
  const tokenCredential = new PublicClientApplicationTokenCredential(
    publicClientApplication
  );

  const result: HostContext = {
    activeAccount: activeAccount,
    isSignedIn: inProgress === "none" && 0 < accounts.length,
    tokenCredential: tokenCredential,
    signIn: async () =>
      await publicClientApplication.loginRedirect({
        scopes: signInScopes,
      }),
    signOut: async () =>
      await publicClientApplication.logoutRedirect({
        logoutHint: activeAccount?.idTokenClaims?.login_hint,
      }),
  };

  return <hostContext.Provider value={result}>{children}</hostContext.Provider>;
}
