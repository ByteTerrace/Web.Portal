import { TokenCredential } from "@azure/identity";
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";

function App({ tokenCredential }: { tokenCredential: TokenCredential }) {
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
