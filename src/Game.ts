import { Manager as AnimationManager } from "../bga-animations";
import { Manager as ZoomManager } from "../bga-zoom";
import { CardManagers, CardStocks } from "./cards/Cards";
import { BgaAnimations, BgaZoom } from "./libs";

export class Game {
  public bga: Bga<NAR_Player, NAR_Gamedatas>;
  public gamedatas: NAR_Gamedatas;
  public managers: Managers;
  public stocks: CardStocks;

  constructor(bga: Bga<NAR_Player, NAR_Gamedatas>) {
    this.bga = bga;
  }

  setup(gamedatas: NAR_Gamedatas) {
    this.gamedatas = gamedatas;

    const isSmallScreen = window.innerWidth <= 400;

    this.managers = {
      animations: new BgaAnimations.Manager({
        animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
      }),
      zoom: new BgaZoom.Manager({
        element: this.bga.gameArea.getElement(),
        localStorageZoomKey: `bga-zoom_NAR_${isSmallScreen ? "sm" : "md"}`,
        defaultZoom: isSmallScreen ? 0.5 : 1,
      }),
    };

    this.setupNotifications();
  }

  setupNotifications() {
    this.bga.notifications.setupPromiseNotifications({
      handlers: this.bga.states.getStateClasses(),
    });
  }
}

export interface NAR_Player extends Player {}

export interface NAR_Gamedatas extends Gamedatas<NAR_Player> {}

interface Managers extends CardManagers {
  animations: AnimationManager;
  zoom: ZoomManager;
}
