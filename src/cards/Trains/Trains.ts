import { CardStock, LineStock, Manager } from "../../../bga-cards";
import { Game } from "../../Game";
import { BgaCards } from "../../libs";
import { Card, Cards } from "../Cards";

export class Trains extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<TrainCard>({
      animationManager: this.game.managers.animations,
      type: "nar_train",
      cardHeight: 25,
      cardWidth: 36.4,
      isCardVisible: ({ companyId }) => {
        return companyId !== undefined;
      },
      setupDiv: (card, element) => {
        element.classList.add("nar_card");
      },
      setupFrontDiv: ({ companyId }, element) => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`trains/train_${companyId}.png`)})`;

        if (companyId === 0) {
          this.bga.gameui.addTooltip(element.id, _("First player marker"), "");
          return;
        }

        const { colorLabel } = this.COMPANIES[companyId];

        this.bga.gameui.addTooltip(
          element.id,
          this.bga.gameui.format_string("${colorLabel} company's marker", {
            colorLabel: _(colorLabel),
          }),
          "",
        );
      },
    });

    const stocks: TrainStocks = {
      direction: {},
      railways: {},
    };

    const { players } = this.game.gamedatas;

    this.game.keysToNumbers(players).forEach((playerId) => {
      stocks.direction[playerId] = new BgaCards.LineStock(
        manager,
        document.getElementById(`nar_directionTrains-${playerId}`),
        {
          center: false,
          gap: "4px",
          sort: BgaCards.sort("companyId"),
          autoPlace: ({ location, locationArg }) => {
            return location === "hand" && locationArg === playerId;
          },
        },
      );
    });

    for (let companyId = 1; companyId <= 5; companyId++) {
      stocks.railways[companyId] = new BgaCards.CardStock(
        manager,
        document.getElementById(`nar_companyTrain-${companyId}`),
        {
          selectableCardStyle: {
            outlineSize: 0,
          },
          selectedCardStyle: {
            outlineSize: 0,
          },
          autoPlace: ({ location, locationArg }) => {
            return location === "railway" && locationArg === companyId;
          },
        },
      );
    }

    this.game.managers.trains = manager;
    this.game.stocks.trains = stocks;
  }

  public setup(): void {
    this.build();
    const { managers, gamedatas } = this.game;
    const { publicTrains } = gamedatas.trains;
    managers.trains.placeCards(publicTrains);
  }
}

export interface TrainCard extends Card {
  companyId: number;
  location: "railway" | "hand";
}

export interface TrainManager extends Manager<TrainCard> {}

export interface TrainStocks {
  direction: Record<number, LineStock<TrainCard>>;
  railways: Record<number, CardStock<TrainCard>>;
}

export interface TrainDatas {
  publicTrains: Record<number | string, TrainCard>;
}
