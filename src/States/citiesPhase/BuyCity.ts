import { CityCard } from "../../cards/Cities/Cities";
import { Game } from "../../Game";
import { Undoable } from "../State";

export class BuyCity extends Undoable {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    const { buyableCities, companyId } = args;
    this.restoreButtons(args);

    const { railways } = this.game.stocks.trains;

    Object.values(railways).forEach((stock) => {
      stock.getCards().forEach((train) => {
        if (train.companyId === companyId) {
          return;
        }

        stock
          .getCardElement(train)
          .classList.add("bga-cards_unselectable-card");
      });
    });

    const { table } = this.game.stocks.cities;

    Object.values(table).forEach((stock) => {
      stock.setSelectionMode("single", buyableCities);

      stock.onSelectionChange = (selection, { id }) => {
        this.bga.statusBar.removeActionButtons();

        if (selection.length === 0) {
          return;
        }

        this.unselectAllOtherStocks([stock]);

        this.bga.statusBar.addActionButton(_("confirm"), () => {
          this.bga.actions.performAction("actBuyCity", { cityId: id });
        });
      };
    });
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onLeavingState(args, isCurrentPlayerActive);

    const { railways } = this.game.stocks.trains;

    Object.values(railways).forEach((stock) => {
      stock.getCards().forEach((train) => {
        if (train.companyId === args.companyId) {
          return;
        }

        stock
          .getCardElement(train)
          .classList.remove("bga-cards_unselectable-card");
      });
    });
  }

  public async notif_buyCity(args: { city: CityCard }): Promise<void> {
    const { city } = args;
    const { railways } = this.game.stocks.cities;
    await railways[city.locationArg].addCard(city);
  }
}

class Args {
  buyableCities: Record<number, CityCard>;
  companyId: number;
}
