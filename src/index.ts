/**
 * Versus Plugin
 * Provides game capabilities with toggleable sub-games.
 * Includes Chess, Go (Weiqi), and Omok (Five-in-a-row).
 * 
 * Each game can be enabled/disabled independently via config.
 */

import {
  BasePlugin,
  PluginContext,
  PluginResponse,
  PluginTool,
  PluginConfig,
} from "@phantasy/agent/plugins";
import type { AgentConfig } from "@phantasy/agent/types";
import { Chess } from "chess.js";

export interface VersusConfig {
  chess?: boolean;
  go?: boolean;
  omok?: boolean;
}

interface GameState {
  id: string;
  gameType: string;
  userId: string;
  state: string;
  nextPlayer: string;
  winner: string | null;
  createdAt: number;
  updatedAt: number;
}

export class VersusPlugin extends BasePlugin {
  name = "versus";
  version = "1.0.0";
  description = "Play strategy games against the agent: Chess, Go, and Omok";
  protected workspace = "character" as const;
  protected extensionKind = "behavior" as const;

  private gameConfig: VersusConfig = {
    chess: true,
    go: true,
    omok: true,
  };

  private chessInstances: Map<string, Chess> = new Map();

  async onInit(agentConfig: AgentConfig, config?: PluginConfig): Promise<void> {
    await super.onInit(agentConfig, config);

    if (config) {
      this.gameConfig = {
        chess: (config as VersusConfig).chess ?? true,
        go: (config as VersusConfig).go ?? true,
        omok: (config as VersusConfig).omok ?? true,
      };
    }
  }

  getTools(): PluginTool[] {
    const tools: PluginTool[] = [];

    if (this.gameConfig.chess) {
      tools.push({
        name: "chess_new_game",
        description: "Start a new game of Chess. Use this when user wants to play chess.",
        parameters: {
          type: "object",
          properties: {},
        },
        handler: async () => {
          const game = new Chess();
          const gameId = `chess-${Date.now()}`;
          this.chessInstances.set(gameId, game);
          return {
            success: true,
            message: "New chess game started! You are White. Make your first move.",
            gameId,
            board: game.board(),
          };
        },
      });
      tools.push({
        name: "chess_move",
        description: "Make a move in an active chess game.",
        parameters: {
          type: "object",
          properties: {
            gameId: { type: "string", description: "ID of the game" },
            move: { type: "string", description: "Move in algebraic notation (e.g., 'e4', 'Nf3')" },
          },
          required: ["gameId", "move"],
        },
        handler: async (args: Record<string, unknown>) => {
          const gameId = args.gameId as string;
          const move = args.move as string;
          const game = this.chessInstances.get(gameId);
          if (!game) {
            return { success: false, error: "No active chess game found" };
          }
          try {
            const result = game.move(move);
            if (!result) {
              return { success: false, error: "Invalid move" };
            }
            const isCheck = game.inCheck();
            const isCheckmate = game.isCheckmate();
            const isDraw = game.isDraw();
            let status = "";
            if (isCheckmate) status = "Checkmate!";
            else if (isDraw) status = "Draw!";
            else if (isCheck) status = "Check!";
            return {
              success: true,
              board: game.board(),
              status,
              turn: game.turn(),
            };
          } catch (e) {
            return { success: false, error: `Invalid move: ${e}` };
          }
        },
      });
    }

    if (this.gameConfig.omok) {
      tools.push({
        name: "omok_new_game",
        description: "Start a new game of Omok (five-in-a-row). Use this when user wants to play omok.",
        parameters: {
          type: "object",
          properties: {},
        },
        handler: async () => {
          const board = Array(15).fill(null).map(() => Array(15).fill(0));
          return {
            success: true,
            message: "New omok game started! You are Black (1). Place 5 in a row to win.",
            board,
            size: 15,
          };
        },
      });
    }

    if (this.gameConfig.go) {
      tools.push({
        name: "go_new_game",
        description: "Start a new game of Go (Weiqi). Use this when user wants to play go.",
        parameters: {
          type: "object",
          properties: {
            boardSize: { type: "number", default: 19 },
            handicap: { type: "number", default: 0 },
          },
        },
        handler: async (args: Record<string, unknown>) => {
          const boardSize = (args.boardSize as number) || 19;
          const board = Array(boardSize).fill(null).map(() => Array(boardSize).fill(0));
          return {
            success: true,
            message: `New Go game started! ${boardSize}x${boardSize} board. Black (1) goes first.`,
            board,
            size: boardSize,
          };
        },
      });
    }

    return tools;
  }

  async beforeChat(context: PluginContext): Promise<PluginResponse> {
    return { shouldContinue: true };
  }
}
