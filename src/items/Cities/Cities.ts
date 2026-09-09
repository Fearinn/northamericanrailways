import { LineStock, Manager } from "../../../bga-cards";
import { Item, Items } from "../Items";

export class Cities extends Items {
  setup(): void {}
}

export interface CityItem extends Item {
  cityId: number;
}

export interface CityManager extends Manager<CityItem> {}

export interface CityStocks {
  table: {
    1: LineStock<CityItem>;
    2: LineStock<CityItem>;
    3: LineStock<CityItem>;
    4: LineStock<CityItem>;
  };
}
