import { TokenCredential } from "@azure/identity";
import { Client } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
import { configureStore } from "@reduxjs/toolkit";
import { BaseQueryFn, createApi } from "@reduxjs/toolkit/query/react";

interface GraphClientExtraOptions {
  scopes?: string[];
}

export const graphClientApi = createApi({
  baseQuery: (async (args, api, extraOptions) => {
    try {
      return {
        data: await args(
          Client.initWithMiddleware({
            authProvider: new TokenCredentialAuthenticationProvider(
              (api.extra as any).tokenCredential!,
              {
                scopes: extraOptions.scopes,
              }
            ),
          })
        ),
      };
    } catch (e) {
      return { error: e };
    }
  }) as BaseQueryFn<
    (client: Client) => Promise<unknown>,
    unknown,
    unknown,
    GraphClientExtraOptions
  >,
  endpoints: (builder) => ({
    getMe: builder.query<any, any>({
      extraOptions: {
        scopes: ["User.Read"],
      },
      query: () => async (client: Client) => await client.api("/me").get(),
    }),
  }),
  reducerPath: "api",
  tagTypes: [],
});

export const createAppStore = (tokenCredential: TokenCredential) =>
  configureStore({
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: {
            tokenCredential: tokenCredential,
          },
        },
      }).concat([graphClientApi.middleware] as const),
    reducer: {
      [graphClientApi.reducerPath]: graphClientApi.reducer,
    },
  });

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore["dispatch"];
export type RootState = ReturnType<AppStore["getState"]>;

export const { useGetMeQuery } = graphClientApi;
