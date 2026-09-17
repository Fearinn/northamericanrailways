import type { NAR_Gamedatas, NAR_Player } from "../Game";
import { Game } from "../Game";
import { Cities, CityDatas, CityManager, CityStocks } from "./Cities/Cities";

export class Cards {
  protected readonly game: Game;
  protected readonly bga: Bga<NAR_Player, NAR_Gamedatas>;

  constructor(game: Game) {
    this.game = game;
    this.bga = this.game.bga;
  }
}

export interface Card {
  id: number;
  location: string;
  locationArg: number;
}

export interface CardManagers {
  cities?: CityManager;
}

export interface CardStocks {
  cities?: CityStocks;
}

export interface CardDatas {
  cities?: CityDatas;
}
