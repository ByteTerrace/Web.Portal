import { useEffect } from "react";
import { useBlobClient } from "../clients/BlobClientProvider";
import { useGraphClient } from "../clients/GraphClientProvider";

export default function Sandbox() {
  const blobClient = useBlobClient();
  const graphClient = useGraphClient();

  useEffect(() => {
    blobClient
      .getProperties({
        blobPath: "message.txt",
        containerName: "temp",
        endpoint: new URL("https://bytrcstp001.blob.core.windows.net"),
      })
      .subscribe(console.log);
  }, [blobClient]);

  useEffect(() => {
    graphClient.getMe().subscribe(console.log);
  }, [graphClient]);

  return <></>;
}
