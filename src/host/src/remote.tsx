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

export interface RemoteConfig {
  baseUrl: string;
  name: string;
  requestId?: string;
}

export async function initializeModuleFederation(
  remotes: RemoteConfig[]
): Promise<void> {
  createInstance({
    name: "host",
    remotes: [],
    shared: {
      "@azure/identity": {
        scope: "default",
        shareConfig: {
          eager: true,
          requiredVersion: "4.13.0",
          singleton: true,
          strictVersion: true,
        },
        version: "4.13.0",
      },
      "@azure/msal-browser": {
        scope: "default",
        shareConfig: {
          eager: true,
          requiredVersion: "4.27.0",
          singleton: true,
          strictVersion: true,
        },
        version: "4.27.0",
      },
      "@azure/msal-react": {
        scope: "default",
        shareConfig: {
          eager: true,
          requiredVersion: "3.0.23",
          singleton: true,
          strictVersion: true,
        },
        version: "3.0.23",
      },
      "@reduxjs/toolkit": {
        scope: "default",
        shareConfig: {
          eager: true,
          requiredVersion: "2.11.2",
          singleton: true,
          strictVersion: true,
        },
        version: "2.11.2",
      },
      "@uidotdev/usehooks": {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "2.4.1",
          singleton: true,
          strictVersion: true,
        },
        version: "2.4.1",
      },
      react: {
        lib: () => React,
        scope: "default",
        shareConfig: {
          eager: true,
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
          eager: true,
          requiredVersion: "19.2.3",
          singleton: true,
          strictVersion: true,
        },
        version: "19.2.3",
      },
      "react-redux": {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "9.2.0",
          singleton: true,
          strictVersion: true,
        },
        version: "9.2.0",
      },
      rxjs: {
        scope: "default",
        shareConfig: {
          eager: false,
          requiredVersion: "7.8.2",
          singleton: true,
          strictVersion: true,
        },
        version: "7.8.2",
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
    const requestIdParam = remote.requestId
      ? `?request-id=${remote.requestId}`
      : "";

    return {
      alias: remote.name,
      entry: `${remote.baseUrl}${entryPath}${requestIdParam}`,
      name: remote.name,
      type: manifest.metaData.remoteEntry.type,
    };
  });
  const remoteConfigs = await Promise.all(manifestPromises);

  registerRemotes(remoteConfigs);
}
