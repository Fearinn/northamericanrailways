import { LineStock, Manager } from "../../../bga-cards";
import { BgaCards } from "../../libs";
import { Card, Cards } from "../Cards";

export class Cities extends Cards {
  private build(): void {
    const manager = new BgaCards.Manager<CityCard>({
      animationManager: this.game.managers.animations,
      type: "gch_city",
      cardHeight: 247,
      cardWidth: 159,
      cardBorderRadius: "12px",
      selectableCardStyle: {
        outlineSize: 0,
        outlineColor: "darkorchid",
      },
      isCardVisible: ({ cityId }) => {
        return !!cityId;
      },
      setupDiv: ({}, element) => {
        element.classList.add("gch_card");
      },
      setupFrontDiv: ({ cityId }, element) => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`cities/city_${cityId}.jpg`)})`;
      },
    });
  }
}

export interface CityCard extends Card {
  cityId: number;
}

export interface CityManager extends Manager<CityCard> {}

export interface CityStocks {
  table: {
    1: LineStock<CityCard>;
    2: LineStock<CityCard>;
    3: LineStock<CityCard>;
    4: LineStock<CityCard>;
  };
}
