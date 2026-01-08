import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";

function App({ serviceProvider }: { serviceProvider: any }) {
  console.log(serviceProvider.tryGet("TokenCredential"));

  return (
    <>
      <h1>ByteTerrace</h1>
      <p>
        <AuthenticatedTemplate></AuthenticatedTemplate>
        <UnauthenticatedTemplate></UnauthenticatedTemplate>
      </p>
    </>
  );
}

export default App;
