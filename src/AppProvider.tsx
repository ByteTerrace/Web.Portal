import { ResourceManagementClient } from "@azure/arm-resources";
import { SubscriptionClient } from "@azure/arm-resources-subscriptions";
import { type AccessToken, type TokenCredential } from "@azure/identity";
import {
  type AccountInfo,
  type PublicClientApplication,
  InteractionRequiredAuthError,
  InteractionType,
} from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { BlobServiceClient } from "@azure/storage-blob";
import { Client } from "@microsoft/microsoft-graph-client";
import {
  type AuthCodeMSALBrowserAuthenticationProviderOptions,
  AuthCodeMSALBrowserAuthenticationProvider,
} from "@microsoft/microsoft-graph-client/authProviders/authCodeMsalBrowser";
import { createContext, useContext } from "react";

type AppContext = {
  activeAccount: AccountInfo | null;
  isReady: boolean;
  getBlobServiceClient: (containerUrl: string) => BlobServiceClient;
  getGraphClient: () => Client;
  getResourceManagementClient: (
    subscriptionId: string
  ) => ResourceManagementClient;
  getSubscriptionClient: () => SubscriptionClient;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

class IncrementalConsentProvider extends AuthCodeMSALBrowserAuthenticationProvider {
  private readonly o: AuthCodeMSALBrowserAuthenticationProviderOptions;
  private readonly p: PublicClientApplication;

  constructor(
    options: AuthCodeMSALBrowserAuthenticationProviderOptions,
    pca: PublicClientApplication
  ) {
    super(pca, options);

    this.o = options;
    this.p = pca;
  }

  override async getAccessToken(): Promise<string> {
    try {
      return await super.getAccessToken();
    } catch (e) {
      if (e instanceof InteractionRequiredAuthError) {
        await this.p.acquireTokenRedirect({
          scopes: this.o.scopes,
        });
      }

      throw e;
    }
  }
}
class PublicClientApplicationTokenCredential implements TokenCredential {
  private readonly publicClientApplication: PublicClientApplication;

  constructor(publicClientApplication: PublicClientApplication) {
    this.publicClientApplication = publicClientApplication;
  }

  async getToken(scopes: string | string[]): Promise<AccessToken> {
    const response = await this.publicClientApplication.acquireTokenSilent({
      scopes: Array.isArray(scopes) ? scopes : [scopes],
    });

    return {
      expiresOnTimestamp: response.expiresOn!.getTime(),
      token: response.accessToken,
      tokenType: "Bearer",
    };
  }
}

const appContext = createContext<AppContext>({
  activeAccount: undefined!,
  getBlobServiceClient: (_: string) => undefined!,
  getGraphClient: () => undefined!,
  getResourceManagementClient: (_: string) => undefined!,
  getSubscriptionClient: () => undefined!,
  isReady: false,
  signIn: undefined!,
  signOut: undefined!,
});

interface AppProviderProps {
  children: React.ReactNode;
}

export function useAppContext(): AppContext {
  return useContext(appContext);
}

export default function AppProvider({ children }: AppProviderProps) {
  const { accounts, inProgress, instance } = useMsal();
  const publicClientApplication = instance as PublicClientApplication;
  const activeAccount = publicClientApplication.getActiveAccount();
  const graphAuthenticationProvider = new IncrementalConsentProvider(
    {
      account: activeAccount!,
      interactionType: InteractionType.Silent,
      scopes: ["https://graph.microsoft.com/.default"],
    },
    publicClientApplication
  );
  const tokenCredential = new PublicClientApplicationTokenCredential(
    publicClientApplication
  );

  const result: AppContext = {
    activeAccount: activeAccount,
    isReady: inProgress === "none" && 0 < accounts.length,
    getBlobServiceClient: (url: string) =>
      new BlobServiceClient(url, tokenCredential),
    getGraphClient: () =>
      Client.initWithMiddleware({
        authProvider: graphAuthenticationProvider,
      }),
    getResourceManagementClient: (subscriptionId: string) =>
      new ResourceManagementClient(tokenCredential, subscriptionId),
    getSubscriptionClient: () => new SubscriptionClient(tokenCredential),
    signIn: async () =>
      await publicClientApplication.loginRedirect({
        scopes: ["https://api.byteterrace.com/user_impersonation"],
      }),
    signOut: async () =>
      await publicClientApplication.logoutRedirect({
        logoutHint: activeAccount?.idTokenClaims?.login_hint,
      }),
  };

  return <appContext.Provider value={result}>{children}</appContext.Provider>;
}
