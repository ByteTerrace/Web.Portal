import { Client } from "@microsoft/microsoft-graph-client";
import { TokenCredentialAuthenticationProvider } from "@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials";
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
      providesTags: ["Me"],
      query: () => async (client: Client) => await client.api("/me").get(),
    }),
  }),
  keepUnusedDataFor: 300,
  reducerPath: "api",
  tagTypes: ["Me"],
});

export const { useGetMeQuery } = graphClientApi;
