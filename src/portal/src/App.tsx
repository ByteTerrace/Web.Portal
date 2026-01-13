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
  Avatar,
  Box,
  Burger,
  Button,
  Container,
  Flex,
  Group,
  Loader,
  MantineProvider,
  NavLink,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { RiHome9Fill } from "@remixicon/react";
import { useEffect, useRef } from "react";
import { of, tap } from "rxjs";
import { HostContextValue } from "../../shared/interfaces";
import { blobClientApi } from "./apis/blobClientApi";
import { graphClientApi, useGetMyPhotoQuery } from "./apis/graphClientApi";
import Sandbox from "./components/Sandbox";
import logoUrl from "/assets/logo.png";

import "@mantine/core/styles.css";

const colorSchemeManager = localStorageColorSchemeManager({
  key: "byteterrace.mantine.theme.colorScheme",
});

function App({ context }: { context: HostContextValue }) {
  const activeAccount = context.activeAccount;
  const isSignedIn = context.isSignedIn;
  const isStoreConfigured = useRef(false);
  const [opened, { toggle }] = useDisclosure();

  if (!isStoreConfigured.current) {
    context.store.setReducer(
      blobClientApi.reducerPath,
      blobClientApi.reducer
    );
    context.store.addMiddleware(blobClientApi.middleware);
    context.store.setReducer(
      graphClientApi.reducerPath,
      graphClientApi.reducer
    );
    context.store.addMiddleware(graphClientApi.middleware);

    isStoreConfigured.current = true;
  }

  const { data: myPhotoData, isFetching: myPhotoIsFetching } =
    useGetMyPhotoQuery(undefined, { skip: !isSignedIn });

  useEffect(() => {
    const logMessage = (message: string) => console.log(`Portal: "${message}"`);

    of("Hello world!")
      .pipe(tap(logMessage))
      .subscribe();
  }, []);

  return (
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
                      <Box pos="relative">
                        {myPhotoIsFetching && (
                          <Loader
                            pos="absolute"
                            style={{
                              left: "50%",
                              top: "50%",
                              transform: "translate(-50%, -50%)",
                              zIndex: 1,
                            }}
                          />
                        )}
                        <Avatar
                          alt={activeAccount?.name}
                          size="md"
                          src={myPhotoData}
                        />
                      </Box>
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
  );
}

export default App;
