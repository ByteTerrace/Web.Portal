import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { useEffect } from "react";
import { BrowserRouter } from "react-router-dom";
import { useAppContext } from "./AppProvider";
import "./App.css";

function App() {
  const {
    activeAccount,
    getBlobServiceClient,
    getFileShareServiceClient,
    getGenericClient,
    getGraphClient,
    getQueueServiceClient,
    getResourceManagementClient,
    getSubscriptionClient,
    getTableServiceClient,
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
      getFileShareServiceClient("https://bytrcstp001.file.core.windows.net/")
        .getShareClient("temp")
        .rootDirectoryClient
        .listFilesAndDirectories()
        .next()
        .then(console.log)
        .catch(console.error);
      getGenericClient()
        .fetch("https://api.byteterrace.com/feature-check", { method: "GET" }, [
          "https://api.byteterrace.com/user_impersonation",
        ])
        .then(console.log)
        .catch(console.error);
      getGenericClient()
        .fetch("https://api.byteterrace.com/health-check", { method: "GET" }, [
          "https://api.byteterrace.com/user_impersonation",
        ])
        .then(console.log)
        .catch(console.error);
      getGraphClient().api("/me").get().then(console.log).catch(console.error);
      getQueueServiceClient("https://bytrcstp001.queue.core.windows.net/")
        .getQueueClient("temp")
        .peekMessages()
        .then(console.log)
        .catch(console.error);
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
      getTableServiceClient("https://bytrcstp001.table.core.windows.net/")
        .listTables()
        .next()
        .then(console.log)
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
        <h1>ByteTerrace</h1>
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
      </>
    </BrowserRouter>
  );
}

export default App;
