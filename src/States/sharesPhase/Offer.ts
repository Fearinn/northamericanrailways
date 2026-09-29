import { Game } from "../../Game";
import { State } from "../State";

export class Offer extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);
    this.addMoneyInput(args);

    this.bga.statusBar.addActionButton(_("confirm"), () => {
      const inputElement = document.getElementById("nar_moneyInput");
      const money = Number(inputElement.textContent.split("$")[1]);
      this.bga.actions.performAction("actOffer", { money });
    });
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onLeavingState(args, isCurrentPlayerActive);
  }
}

class Args {
  maxOffer: number;
}
