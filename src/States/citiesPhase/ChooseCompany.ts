import { Game } from "../../Game";
import { State } from "../State";

export class ChooseCompany extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    const { choosableCompanies } = args;
    const { trains } = this.game.stocks;

    for (let companyId = 1; companyId <= 5; companyId++) {
      const stock = trains.railways[companyId];

      stock.setSelectionMode(
        "single",
        choosableCompanies.includes(companyId) ? null : [],
      );

      stock.onCardClick = () => {
        this.unselectAllOtherStocks([stock]);
        this.bga.actions.performAction("actChooseCompany", { companyId });
      };
    }
  }
}

class Args {
  choosableCompanies: number[];
}
