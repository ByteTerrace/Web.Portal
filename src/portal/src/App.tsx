import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import { useEffect } from "react";
import { of, tap } from "rxjs";

function App({ serviceProvider }: { serviceProvider: any }) {
  console.log(serviceProvider.tryGet("PublicClientApplication"));
  console.log(serviceProvider.tryGet("TokenCredential"));
  
  useEffect(() => {
    of("emit")
      .pipe(tap(() => console.log('Portal: "Hello world!"')))
      .subscribe();
  }, []);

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
