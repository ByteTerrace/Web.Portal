import { ResourceManagementClient } from "@azure/arm-resources";
import { SubscriptionClient } from "@azure/arm-resources-subscriptions";
import { TableServiceClient } from "@azure/data-tables";
import { type AccessToken, type TokenCredential } from "@azure/identity";
import {
  type AccountInfo,
  type PublicClientApplication,
  InteractionRequiredAuthError,
  InteractionType,
} from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { BlobServiceClient } from "@azure/storage-blob";
import { ShareServiceClient } from "@azure/storage-file-share";
import { QueueServiceClient } from "@azure/storage-queue";
import { Client } from "@microsoft/microsoft-graph-client";
import {
  type AuthCodeMSALBrowserAuthenticationProviderOptions,
  AuthCodeMSALBrowserAuthenticationProvider,
} from "@microsoft/microsoft-graph-client/authProviders/authCodeMsalBrowser";
import { createContext, useContext } from "react";

type AppContext = {
  activeAccount: AccountInfo | null;
  isReady: boolean;
  getBlobServiceClient: (url: string) => BlobServiceClient;
  getFileShareServiceClient: (url: string) => ShareServiceClient;
  getGenericClient: () => GenericClient;
  getGraphClient: () => Client;
  getQueueServiceClient: (url: string) => QueueServiceClient;
  getResourceManagementClient: (
    subscriptionId: string
  ) => ResourceManagementClient;
  getSubscriptionClient: () => SubscriptionClient;
  getTableServiceClient: (url: string) => TableServiceClient;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

let isRedirecting = false;

class GenericClient {
  private readonly tokenCredential: TokenCredential;

  constructor(tokenCredential: TokenCredential) {
    this.tokenCredential = tokenCredential;
  }

  async fetch(
    input: string | URL | Request,
    request: RequestInit,
    scopes: string[]
  ): Promise<Response> {
    const headers = new Headers(request.headers);

    if (!headers.has("Authorization")) {
      headers.set(
        "Authorization",
        `Bearer ${(await this.tokenCredential.getToken(scopes))!.token}`
      );
    }

    return await fetch(input, {
      ...request,
      headers: headers,
    });
  }
}
class IncrementalConsentAuthenticationProvider extends AuthCodeMSALBrowserAuthenticationProvider {
  private readonly o: AuthCodeMSALBrowserAuthenticationProviderOptions;
  private readonly p: PublicClientApplication;

  constructor(
    o: AuthCodeMSALBrowserAuthenticationProviderOptions,
    p: PublicClientApplication
  ) {
    super(p, o);

    this.o = o;
    this.p = p;
  }

  override async getAccessToken(): Promise<string> {
    if (!isRedirecting) {
      try {
        return await super.getAccessToken();
      } catch (e) {
        if (!(e instanceof InteractionRequiredAuthError)) {
          throw e;
        }

        if (!isRedirecting) {
          isRedirecting = true;

          try {
            await this.p.acquireTokenRedirect({
              scopes: this.o.scopes as string[],
            });
          } catch (e) {
            isRedirecting = false;

            throw e;
          }
        }
      }
    }

    return new Promise<string>(() => {});
  }
}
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

const appContext = createContext<AppContext>({
  activeAccount: undefined!,
  isReady: false,
  getBlobServiceClient: (_: string) => undefined!,
  getFileShareServiceClient: (_: string) => undefined!,
  getGenericClient: () => undefined!,
  getGraphClient: () => undefined!,
  getQueueServiceClient: (_: string) => undefined!,
  getResourceManagementClient: (_: string) => undefined!,
  getSubscriptionClient: () => undefined!,
  getTableServiceClient: (_: string) => undefined!,
  signIn: undefined!,
  signOut: undefined!,
});

interface AppProviderProps {
  children: React.ReactNode;
  signInScopes: string[];
}

export function useAppContext(): AppContext {
  return useContext(appContext);
}

export default function AppProvider({
  children,
  signInScopes,
}: AppProviderProps) {
  const { accounts, inProgress, instance } = useMsal();
  const publicClientApplication = instance as PublicClientApplication;
  const activeAccount = publicClientApplication.getActiveAccount();
  const graphAuthenticationProvider =
    new IncrementalConsentAuthenticationProvider(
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
    getFileShareServiceClient: (url: string) =>
      new ShareServiceClient(url, tokenCredential, {
        fileRequestIntent: "backup",
      }),
    getGenericClient: () => new GenericClient(tokenCredential),
    getGraphClient: () =>
      Client.initWithMiddleware({
        authProvider: graphAuthenticationProvider,
      }),
    getQueueServiceClient: (url: string) =>
      new QueueServiceClient(url, tokenCredential),
    getResourceManagementClient: (subscriptionId: string) =>
      new ResourceManagementClient(tokenCredential, subscriptionId),
    getSubscriptionClient: () => new SubscriptionClient(tokenCredential),
    getTableServiceClient: (url: string) =>
      new TableServiceClient(url, tokenCredential),
    signIn: async () =>
      await publicClientApplication.loginRedirect({
        scopes: signInScopes,
      }),
    signOut: async () =>
      await publicClientApplication.logoutRedirect({
        logoutHint: activeAccount?.idTokenClaims?.login_hint,
      }),
  };

  return <appContext.Provider value={result}>{children}</appContext.Provider>;
}
