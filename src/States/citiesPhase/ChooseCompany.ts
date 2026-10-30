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

    this.restoreButtons(args);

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

  protected restoreButtons(args: Args): void {
    super.restoreButtons(args);

    this.bga.statusBar.addActionButton(
      _("skip"),
      () => {
        this.bga.actions.performAction("actSkip");
      },
      {
        color: "alert",
        confirm: _("You will not be able to buy any City this round"),
      },
    );
  }
}

class Args {
  choosableCompanies: number[];
}
