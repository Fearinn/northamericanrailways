import { ShareCard } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { State } from "../State";

export class BuyShareForced extends State {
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
      
      stock.onSelectionChange = (selection, { id }) => {
        this.restoreButtons(args);

        if (selection.length === 0) {
          return;
        }

        this.unselectAllOtherStocks([stock]);

        this.bga.statusBar.addActionButton(_("confirm"), () => {
          this.bga.actions.performAction("actBuyShareForced", {
            shareId: id,
          });
        });
      };
    });
  }
}

class Args {
  choosableShares: Record<number, ShareCard>;
}
