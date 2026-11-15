import { ShareCard } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { State } from "../State";

export class CoverOffer extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    const { chosenShare } = args;
    const { table } = this.game.stocks.shares;

    Object.values(table).forEach((stock) => {
      stock.getCards().forEach((share) => {
        if (share.id !== chosenShare.id) {
          stock
            .getCardElement(share)
            .classList.add("bga-cards_unselectable-card");
        }
      });
    });

    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onLeavingState(args, isCurrentPlayerActive);
    const { table } = this.game.stocks.shares;

    Object.values(table).forEach((stock) => {
      stock.getCards().forEach((share) => {
        stock
          .getCardElement(share)
          .classList.remove("bga-cards_unselectable-card");
      });
    });
  }

  protected restoreButtons(args: Args): void {
    super.restoreButtons(args);
    const { canCoverOffer } = args;

    if (canCoverOffer) {
      this.bga.statusBar.addActionButton(_("cover"), () => {
        this.bga.actions.performAction("actCoverOffer");
      });
    }

    this.bga.statusBar.addActionButton(
      _("skip"),
      () => {
        this.bga.actions.performAction("actSkip");
      },
      { color: "secondary" },
    );
  }
}

class Args {
  chosenShare: ShareCard;
  canCoverOffer: boolean;
}
