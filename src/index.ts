import { BasePlugin, type PluginTool } from "@phantasy/agent/plugins";

export class VersusPlugin extends BasePlugin {
  name = "versus";
  version = "2.0.0";
  description = "Competitive versus-game plugin for Phantasy companions.";

  protected displayName = "Versus";
  protected category = "games";
  protected tags = ["versus","games","play","companion"];
  protected permissions = [];
  protected workspace = "character" as const;
  protected extensionKind = "behavior" as const;
  protected adminSurface =   {
    "tabId": "versus",
    "label": "Versus",
    "section": "character",
    "workspace": "character",
    "kind": "generic",
    "keywords": [
      "versus",
      "games",
      "play",
      "companion"
    ]
  } as const;
  protected configSchema =   {
    "type": "object",
    "properties": {
      "enabled": {
        "type": "boolean",
        "default": true
      }
    }
  };

  getTools(): PluginTool[] {
    return [];
  }
}

export default VersusPlugin;
