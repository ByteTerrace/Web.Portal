import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense, useContext } from "react";
import { HostContext } from "./HostProvider";
import { HostServiceProviders, ServiceProvider } from "./Finterfaces";

const Remote = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        serviceProvider: ServiceProvider<HostServiceProviders>;
      }>;
    }>("remote/remote-app"))!
);

function App() {
  const { isSignedIn, serviceProvider, signIn, signOut } =
    useContext(HostContext);

  return (
    <>
      <Suspense fallback="loading...">
        <Remote serviceProvider={serviceProvider} />
      </Suspense>
    </>
  );
}

export default App;
