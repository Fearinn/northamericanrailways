import { LineStock, Manager } from "../../../bga-cards";
import { BgaCards } from "../../libs";
import { Card, Cards } from "../Cards";

export class Cities extends Cards {
  private build(): void {
    const manager = new BgaCards.Manager<CityCard>({
      animationManager: this.game.managers.animations,
      type: "nar_city",
      cardHeight: 100,
      cardWidth: 145.6,
      isCardVisible: ({ cityId }) => {
        return cityId !== undefined;
      },
      setupDiv: (card, element) => {
        element.classList.add("nar_card");
      },
      setupFrontDiv: ({ cityId }, element) => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`cities/city_${cityId}.jpg`)})`;
      },
    });

    const stocks: CityStocks = {
      railways: {},
      table: {},
    };

    for (let column = 1; column <= 4; column++) {
      document
        .getElementById(`nar_cityTable`)
        .insertAdjacentHTML(
          "beforeend",
          `<div id="nar_cityTable-${column}"></div>`,
        );

      stocks.table[column] = new BgaCards.LineStock(
        manager,
        document.getElementById(`nar_cityTable-${column}`),
        {
          autoPlace: ({ location, locationArg }) => {
            return location === "table" && locationArg === column;
          },
          direction: "column",
        },
      );
    }

    const { players } = this.game.gamedatas;

    this.game.keysToNumbers(players).forEach((playerId) => {
      document
        .getElementById(`nar_railways`)
        .insertAdjacentHTML(
          "beforeend",
          `<div id="nar_railway-${playerId}"></div>`,
        );

      stocks.railways[playerId] = new BgaCards.LineStock(
        manager,
        document.getElementById(`nar_railway-${playerId}`),
        {
          center: false,
          autoPlace: ({ location, locationArg }) => {
            return location === "railway" && locationArg === playerId;
          },
        },
      );
    });

    this.game.managers.cities = manager;
    this.game.stocks.cities = stocks;
  }

  public setup(): void {
    this.build();

    const { gamedatas, managers } = this.game;
    const { publicCities } = gamedatas.cities;

    managers.cities.placeCards(publicCities);
  }
}

export interface CityCard extends Card {
  cityId: number;
  location: "table" | "railway";
}

export interface CityManager extends Manager<CityCard> {}

export interface CityStocks {
  railways: Record<number, LineStock<CityCard>>;
  table: Record<number, LineStock<CityCard>>;
}

export interface CityDatas {
  publicCities: CityCard[];
}
