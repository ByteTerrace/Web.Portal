import {
  InteractionRequiredAuthError,
  InteractionType,
  type AccountInfo,
  type PublicClientApplication,
} from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import {
  Client,
  type AuthenticationProvider,
} from "@microsoft/microsoft-graph-client";
import {
  AuthCodeMSALBrowserAuthenticationProvider,
  type AuthCodeMSALBrowserAuthenticationProviderOptions,
} from "@microsoft/microsoft-graph-client/authProviders/authCodeMsalBrowser";
import { createContext, useContext } from "react";

type AppContext = {
  activeAccount: AccountInfo | null;
  graph: {
    authenticationProvider: AuthenticationProvider;
    client: Client;
  };
  isReady: boolean;
  signIn: unknown;
  signOut: unknown;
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

const appContext = createContext<AppContext>({
  activeAccount: undefined!,
  graph: {
    authenticationProvider: undefined!,
    client: undefined!,
  },
  isReady: false,
  signIn: undefined,
  signOut: undefined,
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
  const graphAuthenticationProvider = new IncrementalConsentProvider(
    {
      account: publicClientApplication.getActiveAccount()!,
      interactionType: InteractionType.Silent,
      scopes: ["https://graph.microsoft.com/.default"],
    },
    publicClientApplication
  );
  const graphClient = Client.initWithMiddleware({
    authProvider: graphAuthenticationProvider,
  });
  const result: AppContext = {
    activeAccount: publicClientApplication.getActiveAccount(),
    graph: {
      authenticationProvider: graphAuthenticationProvider,
      client: graphClient,
    },
    isReady: inProgress === "none" && 0 < accounts.length,
    signIn: undefined,
    signOut: undefined,
  };

  return <appContext.Provider value={result}>{children}</appContext.Provider>;
}
