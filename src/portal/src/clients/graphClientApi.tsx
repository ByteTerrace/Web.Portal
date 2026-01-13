import { TokenCredential } from "@azure/identity";
import { Client, GraphRequest } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
import { type User } from "@microsoft/microsoft-graph-types";
import {
  ApiClient,
  RequestController,
  RequestDefinition,
} from "../../../shared/clientApi";

interface GraphRequestArgs<TResult> {
  enableAutoRefresh?: boolean;
  endpoint: string;
  onDispose?: (result: TResult) => void;
  scopes: string[];
  sendRequest: (request: GraphRequest) => Promise<TResult>;
  staleRequestTimeout?: number;
}
interface GraphRequestDefinition<TResult> extends GraphRequestArgs<TResult> {
  tokenCredential: TokenCredential;
}

type GraphDefinitionMap = Record<string, GraphRequestArgs<any>>;
type TypedGraphClient<T extends GraphDefinitionMap> = {
  [K in keyof T]: T[K] extends GraphRequestArgs<infer TResult>
    ? (
        timeout?: number
      ) => RequestController<GraphRequestDefinition<TResult>, TResult>
    : never;
};

class GraphClientApi {
  private static buildRequest<TResult>(
    definition: GraphRequestArgs<TResult>,
    tokenCredential: TokenCredential
  ): RequestDefinition<GraphRequestDefinition<TResult>, TResult> {
    return {
      enableAutoRefresh: definition.enableAutoRefresh,
      keySelector: (args) => `${args.endpoint}|${args.scopes.join(",")}`,
      requestFunction: async (args) => {
        const client = Client.initWithMiddleware({
          authProvider: new TokenCredentialAuthenticationProvider(
            tokenCredential,
            { scopes: args.scopes }
          ),
        });
        const response = await args.sendRequest(client.api(args.endpoint));

        return {
          response,
          onDispose: args.onDispose
            ? () => args.onDispose!(response)
            : undefined,
        };
      },
      staleRequestTimeout: definition.staleRequestTimeout,
    };
  }

  static create<T extends GraphDefinitionMap>(
    tokenCredential: TokenCredential,
    definitions: T
  ): TypedGraphClient<T> {
    const apiClient = new ApiClient();
    const client = {} as TypedGraphClient<T>;

    for (const [name, graphDefinition] of Object.entries(definitions)) {
      const requestDefinition = GraphClientApi.buildRequest(
        graphDefinition,
        tokenCredential
      );

      (client as any)[name] = (timeout?: number) =>
        apiClient.getOrAdd(
          requestDefinition,
          { ...graphDefinition, tokenCredential },
          timeout
        );
    }

    return client;
  }
}

export const createGraphClient = (tokenCredential: TokenCredential) =>
  GraphClientApi.create(tokenCredential, {
    getMe: {
      enableAutoRefresh: true,
      endpoint: "/me",
      scopes: ["User.Read"],
      sendRequest: (request) => request.get() as Promise<User>,
      staleRequestTimeout: 1000 * 60 * 15,
    },
    getMyPhoto: {
      enableAutoRefresh: true,
      endpoint: "/me/photo/$value",
      onDispose: URL.revokeObjectURL,
      scopes: ["User.Read"],
      sendRequest: (request) =>
        request.get().then(URL.createObjectURL) as Promise<string>,
      staleRequestTimeout: 1000 * 60 * 15,
    },
  });
