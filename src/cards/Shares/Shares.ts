import { LineStock, Manager } from "../../../bga-cards";
import { Game, NAR_Gamedatas } from "../../Game";
import { BgaCards } from "../../libs";
import { Card, Cards } from "../Cards";

export class Shares extends Cards {
  constructor(game: Game) {
    super(game);
  }

  private build(): void {
    const manager = new BgaCards.Manager<ShareCard>({
      animationManager: this.game.managers.animations,
      type: "nar_share",
      cardHeight: 100,
      cardWidth: 145.6,
      selectableCardStyle: {
        outlineSize: 0,
      },
      selectedCardStyle: {
        outlineSize: 3,
        outlineColor: "darkorchid",
      },
      isCardVisible: ({ companyId }) => {
        return companyId !== undefined;
      },
      setupDiv: (card, element) => {
        element.classList.add("nar_card");
      },
      setupFrontDiv: ({ companyId }, element) => {
        element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`shares/share_${companyId}.jpg`)})`;

        const { colorLabel } = this.COMPANIES[companyId];

        this.bga.gameui.addTooltip(
          element.id,
          this.bga.gameui.format_string("${colorLabel} company's share", {
            colorLabel: _(colorLabel),
          }),
          "",
        );
      },
    });

    const stocks: ShareStocks = { table: {} };

    for (let column = 1; column <= 4; column++) {
      document
        .getElementById(`nar_shareTable`)
        .insertAdjacentHTML(
          "beforeend",
          `<div id="nar_shareTable-${column}"></div>`,
        );

      stocks.table[column] = new BgaCards.LineStock(
        manager,
        document.getElementById(`nar_shareTable-${column}`),
        {
          direction: "column",
          autoPlace: ({ location, locationArg }) => {
            return location === "table" && locationArg === column;
          },
          sort: BgaCards.sort("order"),
        },
      );
    }

    this.game.managers.shares = manager;
    this.game.stocks.shares = stocks;
  }

  public setup(): void {
    this.build();
    const { gamedatas, managers } = this.game;
    const { publicShares } = gamedatas.shares;
    managers.shares.placeCards(publicShares);
  }
}

export interface ShareCard extends Card {
  companyId: number;
  location: "table" | "hand";
}

export interface ShareManager extends Manager<ShareCard> {}

export interface ShareStocks {
  table: Record<number, LineStock<ShareCard>>;
}

export interface ShareDatas {
  publicShares: Record<number | string, ShareCard>;
  handCounts: Record<number, Record<number, number>>;
}
