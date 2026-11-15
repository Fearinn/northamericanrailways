import { ShareCard } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { Undoable } from "../State";

export class Offer extends Undoable {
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
    this.addOfferInput(args);

    this.bga.statusBar.addActionButton(_("confirm"), () => {
      const inputElement = document.getElementById("nar_offerInput");
      const offer = Number(inputElement.textContent.split("$")[1]);
      this.bga.actions.performAction("actOffer", { offer });
    });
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
}

class Args {
  maxOffer: number;
  chosenShare: ShareCard;
}
