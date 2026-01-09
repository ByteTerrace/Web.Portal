/*
    - https://mantine.dev/core/package/
    - https://remixicon.com/
*/

import {
  localStorageColorSchemeManager,
  ActionIcon,
  AppShell,
  Box,
  Burger,
  Button,
  Container,
  Flex,
  Group,
  MantineProvider,
  NavLink,
  Anchor,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { RiHome9Fill, RiSettings4Line } from "@remixicon/react";
import { useEffect } from "react";
import { of, tap } from "rxjs";
import { HostContextValue } from "../../shared/interfaces";
import logoUrl from "/assets/logo.png";

import "@mantine/core/styles.css";

const colorSchemeManager = localStorageColorSchemeManager({
  key: "byteterrace.mantine.theme.colorScheme",
});

function App({ context }: { context: HostContextValue }) {
  const serviceProvider = context.serviceProvider;
  const [opened, { toggle }] = useDisclosure();

  useEffect(() => {
    of("emit")
      .pipe(tap(() => console.log('Portal: "Hello world!"')))
      .subscribe();

    console.log(serviceProvider);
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
                      <ActionIcon variant="default" aria-label="Settings">
                        <RiSettings4Line />
                      </ActionIcon>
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
        <AppShell.Main></AppShell.Main>
      </AppShell>
    </MantineProvider>
  );
}

export default App;
