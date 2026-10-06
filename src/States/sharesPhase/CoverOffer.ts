import { ShareCard } from "../../cards/Shares/Shares";
import { Game } from "../../Game";
import { State } from "../State";

export class CoverOffer extends State {
  constructor(game: Game) {
    super(game);
  }

  protected onEnteringState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onEnteringState(args, isCurrentPlayerActive);

    if (!isCurrentPlayerActive) {
      return;
    }

    this.restoreButtons(args);
    const { chosenShare, canCoverOffer } = args;

    document
      .getElementById(`nar_share-${chosenShare.id}`)
      .classList.add("nar_share-chosen");

    if (canCoverOffer) {
      this.bga.statusBar.addActionButton(_("cover"), () => {
        this.bga.actions.performAction("actCoverOffer");
      });
    }

    this.bga.statusBar.addActionButton(
      _("skip"),
      () => {
        this.bga.actions.performAction("actSkip");
      },
      { color: "secondary" },
    );
  }

  protected onLeavingState(args: Args, isCurrentPlayerActive: boolean): void {
    super.onLeavingState(args, isCurrentPlayerActive);
    const { chosenShare } = args;

    document
      .getElementById(`nar_share-${chosenShare.id}`)
      ?.classList.remove("nar_share-chosen");
  }
}

class Args {
  chosenShare: ShareCard;
  canCoverOffer: boolean;
}
