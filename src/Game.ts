export class Game {
  public bga: Bga<NAR_Player, NAR_Gamedatas>;
  private gamedatas: NAR_Gamedatas;

  constructor(
    bga: Bga<NAR_Player, NAR_Gamedatas>,
  ) {
    this.bga = bga;
  }

  setup(gamedatas: NAR_Gamedatas) {
    this.gamedatas = gamedatas;
    this.setupNotifications();
  }

  setupNotifications() {
    this.bga.notifications.setupPromiseNotifications();
  }
}

export interface NAR_Player extends Player {}

export interface NAR_Gamedatas extends Gamedatas<NAR_Player> {}
