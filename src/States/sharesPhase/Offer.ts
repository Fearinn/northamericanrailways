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

    document
      .getElementById(`nar_share-${chosenShare.id}`)
      .classList.add("nar_share-chosen");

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
    const { chosenShare } = args;

    document
      .getElementById(`nar_share-${chosenShare.id}`)
      ?.classList.remove("nar_share-chosen");
  }
}

class Args {
  maxOffer: number;
  chosenShare: ShareCard;
}
