import type { NAR_Gamedatas, NAR_Player } from "../Game";
import { Game } from "../Game";
import { CityDatas, CityManager, CityStocks } from "./Cities/Cities";
import { ShareDatas, ShareManager, ShareStocks } from "./Shares/Shares";
import { TrainDatas, TrainManager, TrainStocks } from "./Trains/Trains";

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
  trains?: TrainManager;
}

export interface CardStocks {
  cities?: CityStocks;
  shares?: ShareStocks;
  trains?: TrainStocks;
}

export interface CardDatas {
  cities?: CityDatas;
  shares?: ShareDatas;
  trains?: TrainDatas;
}
