import type { NAR_Gamedatas, NAR_Player } from "../Game";
import { Game } from "../Game";
import { CityDatas, CityManager, CityStocks } from "./Cities/Cities";
import { ShareDatas, ShareManager, ShareStocks } from "./Shares/Shares";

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
  shares?: ShareManager;
}

export interface CardStocks {
  cities?: CityStocks;
  shares?: ShareStocks;
}

export interface CardDatas {
  cities?: CityDatas;
  shares?: ShareDatas;
}
