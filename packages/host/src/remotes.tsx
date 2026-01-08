import { createInstance, registerRemotes } from "@module-federation/runtime";
import React from "react";
import ReactDom from "react-dom";

interface Manifest {
  id: string;
  metaData: ManifestMetaData;
  name: string;
}
interface ManifestMetaData {
  buildInfo: ManifestMetaDataBuildInfo;
  name: string;
  remoteEntry: ManifestMetaDataRemoteEntry;
}
interface ManifestMetaDataBuildInfo {
  buildVersion: string;
  buildName: string;
}
interface ManifestMetaDataRemoteEntry {
  name: string;
  path: string;
  type: string;
}
interface RemoteConfig {
  baseUrl: string;
  name: string;
  version?: string;
}

const remotes: RemoteConfig[] = [
  {
    baseUrl: "http://localhost:61101",
    name: "remote",
    version: "1.0.0",
  },
];

export async function initializeFederation(): Promise<void> {
  createInstance({
    name: "host",
    remotes: [],
    shared: {
      "@azure/identity": {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "4.13.0",
          singleton: true,
          strictVersion: true,
        },
        version: "4.13.0",
      },
      "@azure/msal-browser": {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "4.27.0",
          singleton: true,
          strictVersion: true,
        },
        version: "4.27.0",
      },
      "@azure/msal-react": {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "3.0.23",
          singleton: true,
          strictVersion: true,
        },
        version: "3.0.23",
      },
      react: {
        lib: () => React,
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "19.2.3",
          singleton: true,
          strictVersion: true,
        },
        version: "19.2.3",
      },
      "react-dom": {
        lib: () => ReactDom,
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "19.2.3",
          singleton: true,
          strictVersion: true,
        },
        version: "19.2.3",
      },
    },
    shareStrategy: "version-first",
  });

  const manifestPromises = remotes.map(async (remote) => {
    const manifestUrl = `${remote.baseUrl}/mf-manifest.json`;
    const response = await fetch(manifestUrl);
    const manifest: Manifest = await response.json();
    const entryPath =
      manifest.metaData.remoteEntry.path ||
      `/${manifest.metaData.remoteEntry.name}`;
    const versionParam = remote.version ? `?version=${remote.version}` : "";

    return {
      alias: remote.name,
      entry: `${remote.baseUrl}${entryPath}${versionParam}`,
      name: remote.name,
      type: manifest.metaData.remoteEntry.type,
    };
  });
  const remoteConfigs = await Promise.all(manifestPromises);

  registerRemotes(remoteConfigs);
}
