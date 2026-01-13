/*
    - https://mantine.dev/core/package/
    - https://redux-toolkit.js.org/
    - https://remixicon.com/
    - https://r3f.docs.pmnd.rs/
    - https://threejs.org/
    - https://usehooks.com/
*/

import {
  localStorageColorSchemeManager,
  Anchor,
  AppShell,
  //Avatar,
  Box,
  Burger,
  Button,
  Container,
  Flex,
  Group,
  //Loader,
  MantineProvider,
  NavLink,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { RiHome9Fill } from "@remixicon/react";
import { useEffect, useMemo } from "react";
import { of, tap } from "rxjs";
import { HostContextValue } from "../../shared/interfaces";
import { createBlobClient } from "./clients/blobClientApi";
import BlobClientProvider from "./clients/BlobClientProvider";
import { createGraphClient } from "./clients/graphClientApi";
import GraphClientProvider from "./clients/GraphClientProvider";
import Sandbox from "./components/Sandbox";
import logoUrl from "/assets/logo.png";

import "@mantine/core/styles.css";

const colorSchemeManager = localStorageColorSchemeManager({
  key: "byteterrace.mantine.theme.colorScheme",
});

function App({ context }: { context: HostContextValue }) {
  const tokenCredential = context.serviceProvider.tryGet("tokenCredential")!;
  const blobClient = useMemo(
    () => createBlobClient(tokenCredential),
    [tokenCredential]
  );
  const graphClient = useMemo(
    () => createGraphClient(tokenCredential),
    [tokenCredential]
  );
  const [opened, { toggle }] = useDisclosure();

  useEffect(() => {
    const logMessage = (message: string) => console.log(`Portal: "${message}"`);

    of("Hello world!").pipe(tap(logMessage)).subscribe();
  }, []);

  return (
    <GraphClientProvider graphClient={graphClient}>
      <BlobClientProvider blobClient={blobClient}>
        <MantineProvider
          colorSchemeManager={colorSchemeManager}
          defaultColorScheme={"auto"}
        >
          <AppShell //
            header={{ height: 60 }}
            navbar={{
              breakpoint: "sm",
              collapsed: { mobile: !opened },
              width: 240,
            }}
            padding="md"
          >
            <AppShell.Header>
              <Container fluid h="100%">
                <Group h="100%" justify="space-between" wrap="nowrap">
                  <Flex align="center" justify="flex-start">
                    <Burger
                      hiddenFrom="sm"
                      onClick={toggle}
                      opened={opened}
                      size="sm"
                    />
                    <Anchor
                      href="#"
                      style={{ color: "var(--mantine-color-text)" }}
                      underline="never"
                    >
                      <Flex align="center" gap="sm" justify="center">
                        <img alt="Home" src={logoUrl} width={48} />
                        <Box visibleFrom="sm">ByteTerrace</Box>
                      </Flex>
                    </Anchor>
                  </Flex>
                  <Flex align="center" justify="flex-end">
                    <Group wrap="nowrap">
                      {context.isSignedIn ? (
                        <>
                          <Button onClick={context.signOut} variant="default">
                            Sign Out
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button onClick={context.signIn} variant="default">
                            Sign In
                          </Button>
                        </>
                      )}
                    </Group>
                  </Flex>
                </Group>
              </Container>
            </AppShell.Header>
            <AppShell.Navbar>
              <Box ml={12} mt={12}>
                <NavLink href="#" label="Home" leftSection={<RiHome9Fill />} />
              </Box>
            </AppShell.Navbar>
            <AppShell.Main>
              <Sandbox />
            </AppShell.Main>
          </AppShell>
        </MantineProvider>
      </BlobClientProvider>
    </GraphClientProvider>
  );
}

export default App;
