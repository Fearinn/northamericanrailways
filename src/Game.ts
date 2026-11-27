import { Manager as AnimationManager } from "../bga-animations";
import { Manager as ZoomManager } from "../bga-zoom";
import { CardDatas, CardManagers, CardStocks } from "./cards/Cards";
import { Cities } from "./cards/Cities/Cities";
import { Shares } from "./cards/Shares/Shares";
import { Trains } from "./cards/Trains/Trains";
import { BgaAnimations, BgaHelp, BgaZoom } from "./libs";
import { BuyCity } from "./States/citiesPhase/BuyCity";
import { ChooseCompany } from "./States/citiesPhase/ChooseCompany";
import { BuyShareForced } from "./States/sharesPhase/BuyShareForced";
import { ChooseShare } from "./States/sharesPhase/ChooseShare";
import { CoverOffer } from "./States/sharesPhase/CoverOffer";
import { Offer } from "./States/sharesPhase/Offer";
import { State } from "./States/State";

export class Game {
  public readonly bga: Bga<NAR_Player, NAR_Gamedatas>;
  public gamedatas: NAR_Gamedatas;
  public managers: Managers;
  public stocks: Stocks;
  public counters: Counters;
  private incomeButton: HTMLButtonElement;

  constructor(bga: Bga<NAR_Player, NAR_Gamedatas>) {
    this.bga = bga;
    this.registerStates();
  }

  public setup(gamedatas: NAR_Gamedatas) {
    this.gamedatas = gamedatas;
    this.stocks = {};
    this.counters = {};
    this.insertBaseHTML();

    const gameplayArea = this.bga.gameArea.getElement();

    this.managers = {
      animations: new BgaAnimations.Manager({
        animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
      }),
      zoom: new BgaZoom.Manager({
        element: document.getElementById("nar_gameArea"),
        localStorageZoomKey: `bga-zoom_NAR_${
          gameplayArea.clientWidth <= 400
            ? "sm"
            : gameplayArea.clientWidth >= 1440
              ? "lg"
              : "md"
        }`,
        defaultZoom:
          gameplayArea.clientWidth <= 400 ? 0.5 : gameplayArea.clientWidth >= 1440 ? 1.5 : 1,
        zoomLevels: [0.25, 0.3, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.5, 1.75],
      }),
    };

    const _Cities = new Cities(this);
    _Cities.setup();

    const _Shares = new Shares(this);
    _Shares.setup();

    const _Trains = new Trains(this);
    _Trains.setup();

    new BgaHelp.HelpManager(this.bga.gameui, {
      buttons: [
        new BgaHelpPopinButton({
          title: _("Latest income"),
          buttonExtraClasses: "nar_incomeButton",
          buttonBackground: "white",
          buttonColor: "black",
          onPopinCreated: (content) => {
            const incomeTable = this.gamedatas.latestIncomeTable;

            if (incomeTable) {
              content.innerHTML = this.renderIncomeTable(incomeTable.table);
            } else {
              content.textContent = _("No income table yet");
            }
          },
        }),
      ],
    });

    this.incomeButton =
      document.querySelector<HTMLButtonElement>(".nar_incomeButton");

    if (!this.incomeButton) {
      throw new Error("Income table help button was not created");
    }

    this.incomeButton.hidden = !this.gamedatas.latestIncomeTable;
    this.setupNotifications();
  }

  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications({
      handlers: [this, new State(this), ...this.bga.states.getStateClasses()],
    });
  }

  public notif_tableWindow(args: IncomeTableDialog): void {
    if (args.id !== "incomePhase") {
      return;
    }

    this.gamedatas.latestIncomeTable = args;
    this.incomeButton.hidden = false;
  }

  private renderIncomeTable(table: IncomeTableDialog["table"]): string {
    const rows = table
      .map((row, rowIndex) => {
        const cells = row
          .map((cell) => {
            const isHeader =
              rowIndex === 0 ||
              (typeof cell === "object" && cell.type === "header");
            const tag = isHeader ? "th" : "td";
            let content: string;

            if (typeof cell === "object") {
              const args = { ...cell.args };

              if (Array.isArray(args.i18n)) {
                args.i18n = [...args.i18n];
              }

              content = this.bga.gameui.format_string_recursive(cell.str, args);
            } else {
              content = this.escapeHTML(_(String(cell)));
            }

            return `<${tag}>${content}</${tag}>`;
          })
          .join("");

        return `<tr>${cells}</tr>`;
      })
      .join("");

    return `<table class="tableWindow">${rows}</table>`;
  }

  private escapeHTML(value: string): string {
    return value.replace(/[&<>"']/g, (character) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[character];
    });
  }

  private insertBaseHTML() {
    const { players, COMPANIES, shares, capital, cities } = this.gamedatas;

    document.getElementById("gotonexttable_wrap").insertAdjacentHTML(
      "afterend",
      /* html */
      `<div id="nar_undoActions" class="nar_undoActions"></div>`,
    );

    this.keysToNumbers(players).forEach((playerId) => {
      this.bga.playerPanels.getElement(playerId).insertAdjacentHTML(
        "beforeend",
        /* html */
        `<div id="nar_playerPanel-${playerId}" class="nar_playerPanel">
          <div id="nar_shareCounters-${playerId}" class="nar_shareCounters"></div>
          <div id="nar_directionTrains-${playerId}" class="nar_directionTrains"></div>
        </div>`,
      );

      const countersElement = document.getElementById(
        `nar_shareCounters-${playerId}`,
      );

      const counters: Record<number, Counter> = {};
      const handCounts = shares.handCounts[playerId];

      for (let companyId = 1; companyId <= 5; companyId++) {
        countersElement.insertAdjacentHTML(
          "beforeend",
          /* html */
          `<div id="nar_shareCounter-${playerId}-${companyId}" class="nar_shareCounter">
              <i data-company="${companyId}"></i>
              <span id="nar_shareCount-${playerId}-${companyId}"></span>
          </div>`,
        );

        const { colorLabel } = COMPANIES[companyId];

        this.bga.gameui.addTooltip(
          `nar_shareCounter-${playerId}-${companyId}`,
          this.bga.gameui.format_string("Shares of ${colorLabel} company", {
            colorLabel: _(colorLabel),
          }),
          "",
        );

        counters[companyId] = new ebg.counter();
        counters[companyId].create(`nar_shareCount-${playerId}-${companyId}`, {
          value: handCounts[companyId],
        });
      }

      this.counters.shares = {
        ...this.counters.shares,
        [playerId]: counters,
      };
    });

    const isSpectator = this.bga.players.isCurrentPlayerSpectator();

    if (!isSpectator) {
      const playerId = this.bga.players.getCurrentPlayerId();
      const { money } = this.bga.players.getCurrentPlayer();

      document.getElementById(`nar_playerPanel-${playerId}`).insertAdjacentHTML(
        "afterbegin",
        /* html */
        `<div id="nar_money" class="nar_money">
        <span id="nar_moneyCounter" class="nar_moneyCounter">
          $<span id="nar_moneyCount" class="nar_moneyCount"></span>
        </span>
      </div>`,
      );

      this.bga.gameui.addTooltip("nar_money", _("money"), "");
      this.counters.money = new ebg.counter();

      this.counters.money.create(`nar_moneyCount`, {
        value: money,
        playerCounter: "money",
        playerId,
      });
    }

    this.bga.gameArea.getElement().insertAdjacentHTML(
      "beforeend",
      /* html */
      `<div id="nar_gameArea" class="nar_gameArea">
        <div id="nar_playArea" class="nar_playArea">
          <div id="nar_companies" class="nar_companies"></div>
        </div>
        <div id="nar_sharedArea" class="nar_sharedArea">
          <div id="nar_shareTable" class="nar_shareTable"></div>
          <div id="nar_cityTable" class="nar_cityTable"></div>
        </div>
      </div>`,
    );

    this.counters.capital = {};
    this.counters.income = {};

    for (let companyId = 1; companyId <= 5; companyId++) {
      document.getElementById("nar_companies").insertAdjacentHTML(
        "beforeend",
        /* html */
        `<div id="nar_company-${companyId}" class="nar_company">
          <div id="nar_companyResources-${companyId}" class="nar_companyResources">
            <div id="nar_companyTrain-${companyId}" class="nar_companyTrain"></div>
            <div id="nar_capital-${companyId}" class="nar_money">
              <span id="nar_capitalCounter-${companyId}" class="nar_moneyCounter">
                $<span id="nar_capitalCount-${companyId}" class="nar_moneyCount"></span>
              </span>
            </div>
          </div>
          <div id="nar_railwayArea-${companyId}" class="nar_railwayArea">
            <div id="nar_income-${companyId}" class="nar_income">
              <span class="nar_incomeCounter">
                $<span id="nar_incomeCount-${companyId}" class="nar_incomeCount"></span>
              </span>
            </div>
            <div id="nar_railway-${companyId}" class="nar_railway"></div>
          </div>
        </div>`,
      );

      const { colorLabel } = COMPANIES[companyId];

      this.bga.gameui.addTooltip(
        `nar_capital-${companyId}`,
        this.bga.gameui.format_string("${colorLabel} company's capital", {
          colorLabel: _(colorLabel),
        }),
        "",
      );

      this.bga.gameui.addTooltip(
        `nar_income-${companyId}`,
        this.bga.gameui.format_string("${colorLabel} company's income", {
          colorLabel: _(colorLabel),
        }),
        "",
      );

      const counter = new ebg.counter();

      counter.create(`nar_capitalCount-${companyId}`, {
        tableCounter: `capital_${companyId}`,
        value: capital[companyId],
      });

      this.counters.capital[companyId] = counter;

      const incomeCounter = new ebg.counter();
      incomeCounter.create(`nar_incomeCount-${companyId}`, {
        value: cities.income[companyId],
      });
      this.counters.income[companyId] = incomeCounter;
    }
  }

  private registerStates(): void {
    const states = {
      BuyCity: new BuyCity(this),
      ChooseCompany: new ChooseCompany(this),
      ChooseShare: new ChooseShare(this),
      BuyShareForced: new BuyShareForced(this),
      Offer: new Offer(this),
      CoverOffer: new CoverOffer(this),
    };

    for (const stateName in states) {
      this.bga.states.register(stateName, states[stateName]);
    }
  }

  public keysToNumbers(object: Record<string, any>): number[] {
    return Object.keys(object).map((key) => {
      return Number(key);
    });
  }

  public bgaFormatText(
    log: string,
    args: Record<string, any>,
  ): { log: string; args: Record<string, any> } {
    try {
      Object.keys(args).forEach((key) => {
        if (["offer", "cost", "income"].includes(key)) {
          args[key] = `<span style="font-weight: bold;">${args[key]}</span>`;
        }

        if (key === "colorLabel") {
          args.colorLabel = `<span class="nar_colorLog" style="color: ${args.colorLabel};">${_(args.colorLabel)}</span>`;
        }
      });
    } catch (error) {
      console.error(error);
    }

    return { log, args };
  }
}

export interface NAR_Player extends Player {
  money?: number;
}

export interface NAR_Gamedatas extends Gamedatas<NAR_Player>, CardDatas {
  capital: Record<number, number>;
  latestIncomeTable: IncomeTableDialog | null;
}

interface IncomeTableDialog {
  id: string;
  title: string;
  table: Array<Array<string | IncomeTableCell>>;
  closing?: string;
}

interface IncomeTableCell {
  str: string;
  args?: Record<string, string | string[]>;
  type?: string;
}

interface Managers extends CardManagers {
  animations: AnimationManager;
  zoom: ZoomManager;
}

interface Stocks extends CardStocks {}

interface Counters {
  money?: Counter;
  shares?: Record<number, Record<number, Counter>>;
  capital?: Record<number, Counter>;
  income?: Record<number, Counter>;
}
