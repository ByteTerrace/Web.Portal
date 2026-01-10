import { Client } from "@microsoft/microsoft-graph-client";
import { type User } from "@microsoft/microsoft-graph-types";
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
    getMe: builder.query<User, void>({
      extraOptions: {
        scopes: ["User.Read"],
      },
      providesTags: ["Me"],
      query: () => async (client: Client) => await client.api("/me").get(),
    }),
    getMyPhoto: builder.query<string, void, Blob>({
      extraOptions: {
        scopes: ["User.Read"],
      },
      providesTags: ["Me"],
      query: () => async (client: Client) => await client.api("/me/photo/$value").get(),
      transformResponse: (response) => URL.createObjectURL(response),
    }),
  }),
  keepUnusedDataFor: 300,
  reducerPath: "api",
  tagTypes: ["Me"],
});

export const { useGetMeQuery, useGetMyPhotoQuery } = graphClientApi;
