import { ShareCard } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { State } from "../State";

export class ChooseShare extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    const { choosableShares } = args;
    this.restoreButtons(args);

    const { table } = this.game.stocks.shares;

    Object.values(table).forEach((stock) => {
      stock.setSelectionMode("single", choosableShares);

      stock.onCardClick = ({ id }) => {
        this.unselectAllOtherStocks([stock]);
        this.bga.actions.performAction("actChooseShare", { shareId: id });
      };
    });
  }

  protected restoreButtons(args: Args): void {
    super.restoreButtons(args);

    this.bga.statusBar.addActionButton(
      _("skip"),
      () => {
        this.bga.actions.performAction("actSkip");
      },
      {
        color: "alert",
        confirm: _("You will not be able to buy any Share this round"),
      },
    );
  }
}

class Args {
  choosableShares: Record<number, ShareCard>;
}
