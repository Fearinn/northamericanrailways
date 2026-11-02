import { CardStock } from "../../bga-cards";
import { Card } from "../cards/Cards";
import { ShareCard } from "../cards/Shares/Shares";
import { TrainCard } from "../cards/Trains/Trains";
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
    document.getElementById("nar_undoActions").innerHTML = "";
  }

  protected restoreButtons(args: Record<string, any>): void {
    this.bga.statusBar.removeActionButtons();
  }

  protected addOfferInput(args: Record<string, any>): void {
    const { maxOffer } = args;

    this.bga.statusBar.addActionButton(
      "−",
      () => {
        const inputElement = document.getElementById("nar_offerInput");
        const currentInput = Number(inputElement.textContent.split("$")[1]);

        if (currentInput === 1) {
          return;
        }

        inputElement.textContent = `$${currentInput - 1}`;
      },
      { id: "nar_offerInput-minus", color: "secondary" },
    );

    this.bga.statusBar.addActionButton(
      "+",
      () => {
        const inputElement = document.getElementById("nar_offerInput");
        const currentInput = Number(inputElement.textContent.split("$")[1]);

        if (currentInput === maxOffer) {
          return;
        }

        inputElement.textContent = `$${currentInput + 1}`;
      },
      { id: "nar_offerInput-plus", color: "secondary" },
    );

    document
      .getElementById("nar_offerInput-minus")
      .insertAdjacentHTML(
        "afterend",
        `<span id="nar_offerInput" class="nar_offerInput action-button">$1</span>`,
      );
  }

  public async notif_buyShare(args: {
    playerId: number;
    share: ShareCard;
  }): Promise<void> {
    const { managers, counters } = this.game;
    const { playerId, share } = args;

    await managers.shares.removeCard(share, {
      slideTo: document.getElementById(
        `nar_shareCounter-${playerId}-${share.companyId}`,
      ),
    });

    const counter = counters.shares[playerId][share.companyId];
    counter.incValue(1);
  }

  public notif_updateIncome(args: {
    companyId: number;
    income: number;
  }): void {
    this.game.counters.income[args.companyId].toValue(args.income);
  }

  public async notif_updateDirector(args: {
    playerId: number;
    train: TrainCard;
  }): Promise<void> {
    const { trains } = this.game.stocks;
    const { playerId, train } = args;

    await trains.direction[playerId].addCard(train, {
      fromElement: document.getElementById(
        `nar_companyTrain-${train.companyId}`,
      ),
    });
  }

  public async notif_changeLeader(args: {
    playerId: number;
    train: TrainCard;
  }): Promise<void> {
    const { trains } = this.game.stocks;
    const { playerId, train } = args;

    await trains.direction[playerId].addCard(train);
  }
}

export class Undoable extends State {
  constructor(game: Game) {
    super(game);
  }

  protected restoreButtons(args: Record<string, any>): void {
    super.restoreButtons(args);

    const undoActionsElement = document.getElementById("nar_undoActions");
    undoActionsElement.innerHTML = "";

    this.bga.statusBar.addActionButton(
      `<i class="fa6 fa6-backward-fast"></i>`,
      () => {
        this.bga.states.restoreServerGameState();
        this.bga.actions.performAction("actUndo");
      },
      {
        id: "nar_undoButton",
        tooltip: _("restart turn"),
        color: "alert",
        destination: undoActionsElement,
      },
    );
  }
}
