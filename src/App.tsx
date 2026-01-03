import { InteractionType } from "@azure/msal-browser";
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
  useMsalAuthentication,
} from "@azure/msal-react";
import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { useAppContext } from "./AppProvider";
import "./App.css";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";

function App() {
  const {} = useMsalAuthentication(InteractionType.Redirect, {
    scopes: ["https://api.byteterrace.com/user_impersonation"],
  });
  const { activeAccount, graph, isReady } = useAppContext();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isReady) {
      graph.client.api("/me").get().then(console.log).catch(console.error);
    }
  }, [graph, isReady]);

  return (
    <BrowserRouter>
      <>
        <div>
          <a href="https://vite.dev" target="_blank" rel="noopener noreferrer">
            <img src={viteLogo} className="logo" alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank" rel="noopener noreferrer">
            <img src={reactLogo} className="logo react" alt="React logo" />
          </a>
        </div>
        <h1>Vite + React</h1>
        <p>
          <AuthenticatedTemplate>
            Hello {activeAccount?.name}!
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>Who are you?</UnauthenticatedTemplate>
        </p>
        <div className="card">
          <button onClick={() => setCount((count) => count + 1)}>
            count is {count}
          </button>
          <p>
            Edit <code>src/App.tsx</code> and save to test HMR
          </p>
        </div>
        <p className="read-the-docs">
          Click on the Vite and React logos to learn more
        </p>
      </>
    </BrowserRouter>
  );
}

export default App;
