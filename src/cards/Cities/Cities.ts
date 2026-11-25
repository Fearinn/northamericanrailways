import { LineStock, Manager } from "../../../bga-cards";
import { Game } from "../../Game";
import { BgaCards } from "../../libs";
import { Card, Cards } from "../Cards";

export class Cities extends Cards {
  protected readonly CITIES: CityDatas["CITIES"];

  constructor(game: Game) {
    super(game);

    const { cities } = this.game.gamedatas;
    this.CITIES = cities.CITIES;
  }

  private build(): void {
    const manager = new BgaCards.Manager<CityCard>({
      animationManager: this.game.managers.animations,
      type: "nar_city",
      cardHeight: 100,
      cardWidth: 145.6,
      selectableCardStyle: {
        outlineSize: 0,
      },
      isCardVisible: ({ uid }) => {
        return uid !== undefined;
      },
      setupDiv: (card, element) => {
        element.classList.add("nar_card");
      },
      setupFrontDiv: ({ uid }, element) => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`cities/city_${uid}.jpg`)})`;

        const { label, cost, income, route } = this.CITIES[uid];
        const tooltip = `
          <div class="nar_cityTooltip">
            <div class="nar_cityTooltipTitle">${_(label)}</div>
            <div class="nar_cityTooltipRow"><span>${_("Buy cost")}</span><span>$${cost}</span></div>
            <div class="nar_cityTooltipRow"><span>${_("Income")}</span><span>$${income}</span></div>
            <div class="nar_cityTooltipRow"><span>${_("Route bonus")}</span><span>${route}</span></div>
          </div>
        `;

        this.bga.gameui.addTooltipHtml(element.id, tooltip);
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
          center: false,
          direction: "column",
          sort: BgaCards.sort("order"),
        },
      );
    }

    for (let companyId = 1; companyId <= 5; companyId++) {
      stocks.railways[companyId] = new BgaCards.LineStock(
        manager,
        document.getElementById(`nar_railway-${companyId}`),
        {
          autoPlace: ({ location, locationArg }) => {
            return location === "railway" && locationArg === companyId;
          },
          center: false,
          sort: BgaCards.sort("order"),
        },
      );
    }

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
  uid: number;
  location: "table" | "railway";
}

export interface CityManager extends Manager<CityCard> {}

export interface CityStocks {
  railways: Record<number, LineStock<CityCard>>;
  table: Record<number, LineStock<CityCard>>;
}

interface CITY {
  label: string;
  cost: number;
  income: number;
  route: number;
}

export interface CityDatas {
  publicCities: Record<number | string, CityCard>;
  income: Record<number, number>;
  CITIES: Record<number, CITY>;
}
