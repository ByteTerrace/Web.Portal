import { TokenCredential } from "@azure/identity";
import { Client, GraphRequest } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
import { type User } from "@microsoft/microsoft-graph-types";
import { ApiClient } from "./clientApi";

interface GraphArgs<TResult> {
  enableAutoRefresh?: boolean;
  endpoint: string;
  onDispose?: (result: TResult) => void;
  scopes: string[];
  sendRequest: (request: GraphRequest) => Promise<TResult>;
  staleRequestTimeout?: number;
  tokenCredential: TokenCredential;
}

const graphClient = new ApiClient();
const buildGraphClientRequest = <TResult,>(args: GraphArgs<TResult>) =>
  graphClient.getOrAdd<GraphArgs<TResult>, TResult>(
    {
      enableAutoRefresh: args.enableAutoRefresh,
      keySelector: (args) => `${args.endpoint}|${args.scopes.join(",")}`,
      requestFunction: async (args) => {
        const client = Client.initWithMiddleware({
          authProvider: new TokenCredentialAuthenticationProvider(
            args.tokenCredential,
            {
              scopes: args.scopes,
            }
          ),
        });
        const response = await args.sendRequest(client.api(args.endpoint));

        return {
          response: response,
          onDispose: args.onDispose ? () => args.onDispose!(response) : undefined,
        };
      },
      staleRequestTimeout: args.staleRequestTimeout,
    },
    args
  );

export const getMeRequest = (tokenCredential: TokenCredential) =>
  buildGraphClientRequest<User>({
    enableAutoRefresh: true,
    endpoint: "/me",
    scopes: ["User.Read"],
    sendRequest: (request) => request.get(),
    staleRequestTimeout: 1000 * 60 * 15,
    tokenCredential: tokenCredential,
  });
export const getMyPhotoRequest = (tokenCredential: TokenCredential) =>
  buildGraphClientRequest<string>({
    enableAutoRefresh: true,
    endpoint: "/me/photo/$value",
    onDispose: URL.revokeObjectURL,
    scopes: ["User.Read"],
    sendRequest: (request) => request.get().then(URL.createObjectURL),
    staleRequestTimeout: 1000 * 60 * 15,
    tokenCredential: tokenCredential,
  });
