import { TokenCredential } from "@azure/identity";
import { useEffect } from "react";
import { useBlobClient } from "../clients/BlobClientProvider";
import { useGraphClient } from "../clients/GraphClientProvider";

export default function Sandbox({
  tokenCredential,
}: {
  tokenCredential: TokenCredential;
}) {
  const blobClient = useBlobClient({
    blobPath: "message.txt",
    containerName: "temp",
    endpoint: "https://bytrcstp001.blob.core.windows.net",
    tokenCredential: tokenCredential,
  });
  const graphClient = useGraphClient();

  useEffect(() => {
    blobClient.getProperties().subscribe(console.log);
  }, [blobClient]);

  useEffect(() => {
    graphClient.getMe().subscribe(console.log);
  }, [graphClient]);

  return <></>;
}
