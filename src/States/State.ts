import { Game } from "../Game";

export class State {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = this.game.bga;
  }

  protected onEnteringState(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {}

  protected onPlayerActivationChange(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {}

  protected onLeavingState(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {}

  protected restoreButtons(args: Record<string, any>): void {}
}
