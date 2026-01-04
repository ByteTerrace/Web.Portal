import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { useAppContext } from "./AppProvider";
import "./App.css";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";

function App() {
  const {
    activeAccount,
    getBlobServiceClient,
    getGraphClient,
    getResourceManagementClient,
    getSubscriptionClient,
    isReady,
    signIn,
    signOut,
  } = useAppContext();

  useEffect(() => {
    if (isReady) {
      getBlobServiceClient("https://bytrcstp001.blob.core.windows.net/")
        .getContainerClient("$web")
        .getBlobClient("index.html")
        .download()
        .then(console.log)
        .catch(console.error);
      getGraphClient().api("/me").get().then(console.log).catch(console.error);
      getSubscriptionClient()
        .subscriptions.list()
        .next()
        .then((result) => {
          console.log(result);

          getResourceManagementClient(result.value.subscriptionId)
            .resourceGroups.list()
            .next()
            .then(console.log)
            .catch(console.error);
        })
        .catch(console.error);
    }
  }, [
    getGraphClient,
    getResourceManagementClient,
    getSubscriptionClient,
    isReady,
  ]);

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
            <br />
            <br />
            <button onClick={async () => await signOut()}>Sign Out</button>
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            Who are you?
            <br />
            <br />
            <button onClick={async () => await signIn()}>Sign In</button>
          </UnauthenticatedTemplate>
        </p>
        <div className="card">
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
