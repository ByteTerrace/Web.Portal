import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { useEffect } from "react";
import { of, tap } from "rxjs";
import { HostContextValue } from "../../shared/interfaces";

function App({ context }: { context: HostContextValue }) {
  console.log(context.serviceProvider.tryGet("PublicClientApplication"));
  console.log(context.serviceProvider.tryGet("TokenCredential"));

  useEffect(() => {
    of("emit")
      .pipe(tap(() => console.log('Portal: "Hello world!"')))
      .subscribe();
  }, []);

  return (
      <>
        <h1>ByteTerrace</h1>
        <p>
          <AuthenticatedTemplate>
            Hello {context.activeAccount?.name}!
            <br />
            <br />
            <button onClick={async () => await context.signOut()}>Sign Out</button>
          </AuthenticatedTemplate>
          <UnauthenticatedTemplate>
            Who are you?
            <br />
            <br />
            <button onClick={async () => await context.signIn()}>Sign In</button>
          </UnauthenticatedTemplate>
        </p>
      </>
  );
}

export default App;
