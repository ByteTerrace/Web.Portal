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
  const { isSignedIn, signIn, signOut } = useHostContext();

  return (
    <>
      <Suspense fallback="loading...">
        <Remote tokenCredential={undefined!} />
      </Suspense>
    </>
  );
}

export default App;
