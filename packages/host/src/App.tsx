import { loadRemote } from "@module-federation/runtime";
import { lazy, Suspense, useEffect } from "react";
import { of, tap } from "rxjs";
import { useHostContext } from "./HostProvider";
import { TokenCredential } from "@azure/identity";

const Remote = lazy(
  async () =>
    (await loadRemote<{
      default: React.ComponentType<{
        tokenCredential: TokenCredential;
      }>;
    }>("remote/remote-app"))!
);

export default () => {
  const { isSignedIn, signIn, signOut, tokenCredential } = useHostContext();

  useEffect(() => {
    of("emit")
      .pipe(tap(() => console.log('Host: "Hello world!"')))
      .subscribe();
  }, []);

  return (
    <>
      <Suspense fallback="loading...">
        <Remote tokenCredential={tokenCredential} />
      </Suspense>
    </>
  );
};
