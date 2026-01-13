import { TokenCredential } from "@azure/identity";
import { BlobClient, BlobServiceClient } from "@azure/storage-blob";

import {
  ApiClient,
  RequestController,
  RequestDefinition,
} from "../../../shared/clientApi";

interface BlobRequestArgs {
  blobPath: string;
  containerName: string;
  endpoint: URL;
}
interface BlobRequestDefinition<TResult> {
  onDispose?: (result: TResult) => void;
  sendRequest: (request: BlobClient) => Promise<TResult>;
  tokenCredential?: TokenCredential;
}

type BlobRequestMap = Record<string, BlobRequestDefinition<any>>;
type TypedBlobClient<T extends BlobRequestMap> = {
  [K in keyof T]: T[K] extends BlobRequestDefinition<infer TResult>
    ? (args: BlobRequestArgs) => RequestController<BlobRequestArgs, TResult>
    : never;
};

class BlobClientApi {
  private static buildRequest<TResult>(
    definition: BlobRequestDefinition<TResult>
  ): RequestDefinition<BlobRequestArgs, TResult> {
    return {
      enableAutoRefresh: false,
      keySelector: (args) =>
        `${args.endpoint.toString()}|${args.containerName}|${args.blobPath}`,
      requestFunction: async (args) => {
        const serviceClient = new BlobServiceClient(
          args.endpoint.origin,
          definition.tokenCredential
        );
        const containerClient = serviceClient.getContainerClient(
          args.containerName
        );
        const blobClient = containerClient.getBlobClient(args.blobPath);
        const response = await definition.sendRequest(blobClient);

        return {
          response,
          onDispose: definition.onDispose
            ? () => definition.onDispose!(response)
            : undefined,
        };
      },
      staleRequestTimeout: undefined,
    };
  }

  static create<T extends BlobRequestMap>(
    requestMap: T,
    tokenCredential: TokenCredential
  ): TypedBlobClient<T> {
    const apiClient = new ApiClient();
    const client = {} as TypedBlobClient<T>;

    for (const [name, definition] of Object.entries(requestMap)) {
      const requestDefinition = BlobClientApi.buildRequest({
        tokenCredential,
        ...definition,
      });

      (client as any)[name] = (args: BlobRequestArgs) =>
        apiClient.getOrAdd(requestDefinition, args);
    }

    return client;
  }
}

export const createBlobClient = (tokenCredential: TokenCredential) =>
  BlobClientApi.create(
    {
      downloadBlob: {
        sendRequest: (blobClient) => blobClient.download(),
      },
      getProperties: {
        sendRequest: (blobClient) => blobClient.getProperties(),
      },
    },
    tokenCredential
  );
