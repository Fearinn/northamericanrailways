export class Game {
  public bga: Bga<NorthAmericanRailwaysPlayer, NorthAmericanRailwaysGamedatas>;
  private gamedatas: NorthAmericanRailwaysGamedatas;

  constructor(
    bga: Bga<NorthAmericanRailwaysPlayer, NorthAmericanRailwaysGamedatas>,
  ) {
    this.bga = bga;
  }

  setup(gamedatas: NorthAmericanRailwaysGamedatas) {
    this.gamedatas = gamedatas;
    this.setupNotifications();
  }

  setupNotifications() {
    this.bga.notifications.setupPromiseNotifications();
  }
}

interface NorthAmericanRailwaysPlayer extends Player {}

interface NorthAmericanRailwaysGamedatas extends Gamedatas<NorthAmericanRailwaysPlayer> {}
