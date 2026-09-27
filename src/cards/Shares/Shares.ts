import { GridStock, LineStock, Manager } from "../../../bga-cards";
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

    const stocks: ShareStocks = {
      table: new BgaCards.GridStock(
        manager,
        document.getElementById(`nar_shareTable`),
        {
          minX: 1,
          maxX: 4,
          minY: 0,
          maxY: 6,
          selectableCardStyle: {
            outlineSize: 0,
          },
          selectedCardStyle: {
            outlineSize: 3,
          },
          autoPlace: ({ location }) => {
            return location === "table";
          },
          mapCardToCoordinates: ({ locationArg: column, order }) => {
            return { x: column, y: order };
          },
          gap: "8px",
        },
      ),
    };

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
  table: GridStock<ShareCard>;
}

export interface ShareDatas {
  publicShares: Record<number | string, ShareCard>;
  handCounts: Record<number, Record<number, number>>;
}
