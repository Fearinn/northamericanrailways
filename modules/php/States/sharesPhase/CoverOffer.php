<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Share;
use Bga\Games\NorthAmericanRailways\items\Shares;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ShareNext;

class CoverOffer extends GameState
{
    protected readonly Shares $Shares;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 4,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('${actplayer} may cover the $${offer} offer for the Share'),
            descriptionMyTurn: clienttranslate('${you} may cover the $${offer} offer for the Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $chosenShare = $this->Shares->getChosen();
        $offer = $this->bga->globals->get(gOffer);
        $offeror = $this->bga->globals->get(gOfferor);

        return [
            "chosenShare" => $chosenShare,
            "offer" => $offer,
            "offeror" => $offeror,
            "canCoverOffer" => $offer <= $this->game->money->get($activePlayerId),
        ];
    }

    #[PossibleAction]
    public function actCoverOffer(
        int $activePlayerId,
        array $args,
    ): string {
        $canCoverOffer = (bool) $args["canCoverOffer"];

        if (!$canCoverOffer) {
            throw new VisibleSystemException(ErrorMessage . "2");
        }

        $offer = (int) $args["offer"];
        $offeror = (int) $args["offeror"];

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} covers the offer of ${player_name2}'),
            [
                "playerId" => $activePlayerId,
                "playerId2" => $offeror,
            ]
        );

        $this->bga->playerStats->inc(sOffersCovered, 1, $activePlayerId);

        /** @var Share $share */
        $share = $args["chosenShare"];
        $this->Shares->buy($activePlayerId, $share, $offer);

        $capital = (int) ceil($offer / 2);
        $this->game->capital[$share->companyId]->inc($capital);
        $this->game->money->inc($offeror, $offer - $capital);

        $this->bga->globals->set(gOffer, null);
        $this->bga->globals->set(gOfferor, null);

        $this->gamestate->changeActivePlayer($offeror);
        return ChooseShare::class;
    }

    #[PossibleAction]
    public function actSkip(int $activePlayerId, array $args): string
    {
        /** @var Share $share */
        $share = $args["chosenShare"];
        $offer = (int) $args["offer"];
        $offeror = (int) $args["offeror"];

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} allows ${player_name2} to buy the Share'),
            [
                "playerId" => $activePlayerId,
                "playerId2" => $offeror,
            ]
        );

        $this->bga->playerStats->inc(sOffersAccepted, 1, $offeror);
        $this->game->togglePhase($offeror, "shares", true);

        $this->Shares->buy($offeror, $share, $offer);
        $capital = (int) ceil($offer / 2);
        $this->game->capital[$share->companyId]->inc($capital);

        return ShareNext::class;
    }

    function zombie(int $playerId, array $args): string
    {
        return bga_rand(0, 1) ?
            $this->actCoverOffer($playerId, $args) : $this->actSkip($playerId, $args);
    }
}
