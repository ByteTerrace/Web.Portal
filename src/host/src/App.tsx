import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense, useContext } from "react";
import { HostContext } from "./HostProvider";
import { HostContextValue } from "../../shared/interfaces";

const Portal = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        context: HostContextValue;
      }>;
    }>("portal/portal-app"))!
);

function App() {
  const context = useContext(HostContext);

  return (
    <>
      <Suspense fallback="loading...">
        <Portal context={context} />
      </Suspense>
    </>
  );
}

export default App;
