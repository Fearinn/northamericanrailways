import { ShareCard, Shares } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { State } from "../State";

export class ChooseShare extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    if (!isCurrentPlayerActive) {
      return;
    }

    const { choosableShares } = args;
    const { table } = this.game.stocks.shares;
    table.setSelectionMode("single", choosableShares);

    table.onCardClick = ({ id }) => {
      this.bga.actions.performAction("actChooseShare", { itemId: id });
    };
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    const { table } = this.game.stocks.shares;
    table.setSelectionMode("none");
  }

  protected restoreButtons(args: Args): void {}
}

class Args {
  choosableShares: Record<number, ShareCard>;
}
