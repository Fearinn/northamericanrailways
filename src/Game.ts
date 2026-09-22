import { Manager as AnimationManager } from "../bga-animations";
import { Manager as ZoomManager } from "../bga-zoom";
import { CardDatas, CardManagers, CardStocks } from "./cards/Cards";
import { Cities } from "./cards/Cities/Cities";
import { Shares } from "./cards/Shares/Shares";
import { Trains } from "./cards/Trains/Trains";
import { BgaAnimations, BgaZoom } from "./libs";

export class Game {
  public readonly bga: Bga<NAR_Player, NAR_Gamedatas>;
  public gamedatas: NAR_Gamedatas;
  public managers: Managers;
  public stocks: Stocks;
  public counters: Counters;

  constructor(bga: Bga<NAR_Player, NAR_Gamedatas>) {
    this.bga = bga;
  }

  public setup(gamedatas: NAR_Gamedatas) {
    this.gamedatas = gamedatas;
    this.insertBaseHTML();

    this.managers = {
      animations: new BgaAnimations.Manager({
        animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
      }),
      zoom: new BgaZoom.Manager({
        element: document.getElementById("nar_gameArea"),
        localStorageZoomKey: `bga-zoom_NAR_${window.innerWidth <= 400 ? "sm" : "md"}`,
        defaultZoom: window.innerWidth <= 400 ? 0.5 : 1,
      }),
    };

    this.stocks = {};
    this.counters = {};

    const _Cities = new Cities(this);
    _Cities.setup();

    const _Shares = new Shares(this);
    _Shares.setup();

    const _Trains = new Trains(this);
    _Trains.setup();

    const playerId = this.bga.players.getCurrentPlayerId();
    const { money } = this.bga.players.getCurrentPlayer();

    this.counters.money = new ebg.counter();

    this.counters.money.create(`nar_moneyCount`, {
      value: money,
      playerCounter: "money",
      playerId,
    });

    this.registerStates();
    this.setupNotifications();
  }

  public setupNotifications() {
    this.bga.notifications.setupPromiseNotifications({
      handlers: this.bga.states.getStateClasses(),
    });
  }

  private insertBaseHTML() {
    this.keysToNumbers(this.gamedatas.players).forEach((playerId) => {
      this.bga.playerPanels
        .getElement(playerId)
        .insertAdjacentHTML(
          "beforeend",
          `<div id="nar_playerPanel-${playerId}" class="nar_playerPanel"></div>`,
        );
    });

    const playerId = this.bga.players.getCurrentPlayerId();

    document.getElementById(`nar_playerPanel-${playerId}`).insertAdjacentHTML(
      "beforeend",
      `<div id="nar_money" class="nar_money">
        <span id="nar_moneyCounter" class="nar_moneyCounter">
          $<span id="nar_moneyCount" class="nar_moneyCount"></span>
        </span>
      </div>`,
    );

    this.bga.gameArea.getElement().insertAdjacentHTML(
      "beforeend",
      `<div id="nar_gameArea" class="nar_gameArea">
        <div id="nar_playArea" class="nar_playArea">
          <div id="nar_railways" class="nar_railways"></div>
        </div>
        <div id="nar_sharedArea" class="nar_sharedArea">
          <div id="nar_shareTable" class="nar_shareTable"></div>
          <div id="nar_cityTable" class="nar_cityTable"></div>
        </div>
      </div>`,
    );
  }

  private registerStates(): void {
    const states = {};

    for (const stateName in states) {
      this.bga.states.register(stateName, states[stateName]);
    }
  }

  public keysToNumbers(object: Record<string, any>): number[] {
    return Object.keys(object).map((key) => {
      return Number(key);
    });
  }
}

export interface NAR_Player extends Player {
  money?: number;
}

export interface NAR_Gamedatas extends Gamedatas<NAR_Player>, CardDatas {
  capital: Record<number, number>;
}

interface Managers extends CardManagers {
  animations: AnimationManager;
  zoom: ZoomManager;
}

interface Stocks extends CardStocks {}

interface Counters {
  money?: Counter;
}
