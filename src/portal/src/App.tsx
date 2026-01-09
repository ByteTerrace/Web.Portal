/*
    - https://mantine.dev/core/package/
    - https://remixicon.com/
*/

import {
  localStorageColorSchemeManager,
  AppShell,
  Burger,
  MantineProvider,
  NavLink,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { RiHome9Fill } from "@remixicon/react";
import { useEffect } from "react";
import { of, tap } from "rxjs";
import { HostContextValue } from "../../shared/interfaces";
import "@mantine/core/styles.css";
import logoUrl from "/assets/logo.png";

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
          <Burger hiddenFrom="sm" onClick={toggle} opened={opened} size="sm" />

          <img
            alt="Home"
            src={logoUrl}
            width={48}
          />
        </AppShell.Header>
        <AppShell.Navbar>
          <NavLink href="#" label="Home" leftSection={<RiHome9Fill />} />
        </AppShell.Navbar>
        <AppShell.Main>Main</AppShell.Main>
      </AppShell>
    </MantineProvider>
  );
}

export default App;
