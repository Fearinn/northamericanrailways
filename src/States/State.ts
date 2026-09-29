import { CardStock } from "../../bga-cards";
import { Card } from "../cards/Cards";
import { ShareCard } from "../cards/Shares/Shares";
import { Game } from "../Game";

export class State {
  protected readonly game: Game;
  protected readonly bga: Bga;

  constructor(game: Game) {
    this.game = game;
    this.bga = this.game.bga;
  }

  private getAllStocks(): CardStock<Card>[] {
    const stocks: CardStock<Card>[] = [];

    const extractStocks = (value: unknown): void => {
      if (!value || typeof value !== "object") {
        return;
      }

      if ("setSelectionMode" in value && "unselectAll" in value) {
        stocks.push(value as CardStock<Card>);
        return;
      }

      Object.values(value).forEach(extractStocks);
    };

    extractStocks(this.game.stocks);
    return stocks;
  }

  protected unselectAllOtherStocks(
    exceptionStocks: CardStock<Card>[] = [],
  ): void {
    this.getAllStocks().forEach((stock) => {
      if (!exceptionStocks.includes(stock)) {
        stock.unselectAll(true);
      }
    });
  }

  protected disableAllSelections(
    exceptionStocks: CardStock<Card>[] = [],
  ): void {
    this.getAllStocks().forEach((stock) => {
      if (!exceptionStocks.includes(stock)) {
        stock.setSelectionMode("none");
      }
    });
  }

  protected onEnteringState(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {}

  protected onPlayerActivationChange(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {}

  protected onLeavingState(
    args: Record<string, any>,
    isCurrentPlayerActive: boolean,
  ): void {
    this.disableAllSelections();
  }

  protected restoreButtons(args: Record<string, any>): void {}

  protected addMoneyInput(args: Record<string, any>): void {
    const { maxOffer } = args;

    this.bga.statusBar.addActionButton(
      "−",
      () => {
        const inputElement = document.getElementById("nar_moneyInput");
        const currentInput = Number(inputElement.textContent.split("$")[1]);

        if (currentInput === 1) {
          return;
        }

        inputElement.textContent = `$${currentInput - 1}`;
      },
      { id: "nar_moneyInput-minus", color: "secondary" },
    );

    this.bga.statusBar.addActionButton(
      "+",
      () => {
        const inputElement = document.getElementById("nar_moneyInput");
        const currentInput = Number(inputElement.textContent.split("$")[1]);

        if (currentInput === maxOffer) {
          return;
        }

        inputElement.textContent = `$${currentInput + 1}`;
      },
      { id: "nar_moneyInput-plus", color: "secondary" },
    );

    document
      .getElementById("nar_moneyInput-minus")
      .insertAdjacentHTML(
        "afterend",
        `<span id="nar_moneyInput" class="nar_moneyInput action-button">$1</span>`,
      );
  }

  public async notif_buyShare(args: {
    playerId: number;
    share: ShareCard;
  }): Promise<void> {
    const { playerId, share } = args;
    const { companyId } = share;
    const { shares } = this.game.managers;

    await shares.removeCard(share, {
      slideTo: document.getElementById(
        `nar_shareCounter-${playerId}-${companyId}`,
      ),
    });
  }
}
