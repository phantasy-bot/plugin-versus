import { BasePlugin, PluginManifest, PluginTool } from "@phantasy/core";

export class UversusPlugin extends BasePlugin {
  readonly name = "versus";
  readonly version = "1.0.0";

  getManifest(): PluginManifest {
    return {
      name: this.name,
      version: this.version,
      description: "versus plugin for Phantasy",
      author: "Phantasy",
      license: "BUSL-1.1",
      repository: "https://github.com/phantasy-bot/plugin-versus",
    };
  }

  getTools(): PluginTool[] {
    return [];
  }

  async initialize(): Promise<void> {
    console.log("[UversusPlugin] Initialized");
  }
}

export default UversusPlugin;
