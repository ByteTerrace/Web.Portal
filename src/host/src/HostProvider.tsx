import { AccessToken, TokenCredential } from "@azure/identity";
import {
  type PublicClientApplication,
  InteractionRequiredAuthError,
} from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { createContext } from "react";
import {
  HostContextValue,
  HostProviderProperties,
} from "../../shared/interfaces";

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

export const HostContext = createContext<HostContextValue>(undefined!);

export default function HostProvider({
  children,
  serviceProvider,
  signInScopes,
}: HostProviderProperties) {
  const { accounts, inProgress, instance } = useMsal();
  const publicClientApplication = instance as PublicClientApplication;
  const activeAccount = publicClientApplication.getActiveAccount();

  serviceProvider.tryAdd("PublicClientApplication", () => publicClientApplication);
  serviceProvider.tryAdd("TokenCredential", () => new PublicClientApplicationTokenCredential(publicClientApplication));

  const result: HostContextValue = {
    activeAccount: activeAccount,
    isSignedIn: "none" === inProgress && 0 < accounts.length,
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
