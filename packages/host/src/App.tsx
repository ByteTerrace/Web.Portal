import { TokenCredential } from "@azure/identity";
import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense } from "react";
import { useHostContext } from "./HostProvider";

const Remote = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        tokenCredential: TokenCredential;
      }>;
    }>("remote/remote-app"))!
);

function App() {
  const { isSignedIn, signIn, signOut, tokenCredential } = useHostContext();

  return (
    <>
      <Suspense fallback="loading...">
        <Remote tokenCredential={tokenCredential} />
      </Suspense>
    </>
  );
}

export default App;
