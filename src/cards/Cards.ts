import type { NAR_Gamedatas, NAR_Player } from "../Game";
import { Game } from "../Game";
import { CityDatas, CityManager, CityStocks } from "./Cities/Cities";
import { ShareDatas, ShareManager, ShareStocks } from "./Shares/Shares";
import { TrainDatas, TrainManager, TrainStocks } from "./Trains/Trains";

export class Cards {
  protected readonly game: Game;
  protected readonly bga: Bga<NAR_Player, NAR_Gamedatas>;
  protected readonly COMPANIES: NAR_Gamedatas["COMPANIES"];

  constructor(game: Game) {
    this.game = game;
    this.bga = this.game.bga;
    this.COMPANIES = this.game.gamedatas.COMPANIES;
  }
}

export interface Card {
  id: number;
  location: string;
  locationArg: number;
  order: number;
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

interface COMPANY {
  colorLabel: string;
}

export interface CardDatas {
  cities?: CityDatas;
  shares?: ShareDatas;
  trains?: TrainDatas;
  COMPANIES: Record<number, COMPANY>;
}
