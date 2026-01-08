import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense, useContext } from "react";
import { HostContext } from "./HostProvider";
import { HostServiceProviders, ServiceProvider } from "./interfaces";

const Portal = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        serviceProvider: ServiceProvider<HostServiceProviders>;
      }>;
    }>("portal/portal-app"))!
);

function App() {
  const { isSignedIn, serviceProvider, signIn, signOut } =
    useContext(HostContext);

  return (
    <>
      <Suspense fallback="loading...">
        <Portal serviceProvider={serviceProvider} />
      </Suspense>
    </>
  );
}

export default App;
