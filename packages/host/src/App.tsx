import { TokenCredential } from "@azure/identity";
import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense, useContext } from "react";
import { HostContext } from "./HostProvider";

const Remote = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        tokenCredential: TokenCredential;
      }>;
    }>("remote/remote-app"))!
);

function App() {
  const { isSignedIn, signIn, signOut } = useContext(HostContext);

  return (
    <>
      <Suspense fallback="loading...">
        <Remote tokenCredential={undefined!} />
      </Suspense>
    </>
  );
}

export default App;
