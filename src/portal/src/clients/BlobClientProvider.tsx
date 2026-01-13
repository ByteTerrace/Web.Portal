import { createContext, useContext } from "react";
import { createBlobClient } from "./blobClientApi";

type BlobClientProviderProperties = {
  blobClient: ReturnType<typeof createBlobClient>;
  children: React.ReactNode;
};

const BlobClientContext = createContext<ReturnType<typeof createBlobClient>>(undefined!);

export function useBlobClient() {
  const context = useContext(BlobClientContext);

  if (!context) {
    throw new Error("useBlobClient must be used within a BlobClientProvider.");
  }

  return context;
}

export default function BlobClientProvider({
  blobClient,
  children,
}: BlobClientProviderProperties) {
  return (
    <BlobClientContext.Provider value={blobClient}>
      {children}
    </BlobClientContext.Provider>
  );
}
