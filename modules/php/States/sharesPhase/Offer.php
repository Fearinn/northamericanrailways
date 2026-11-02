<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Share;
use Bga\Games\NorthAmericanRailways\items\Shares;

class Offer extends GameState
{
    protected readonly Shares $Shares;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 3,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('Shares phase: ${actplayer} may make an offer for the ${colorLabel} Share'),
            descriptionMyTurn: clienttranslate('Shares phase: ${you} may make an offer for the ${colorLabel} Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $maxOffer = $this->game->money->get($activePlayerId);
        $chosenShare = $this->Shares->getChosen();

        return [
            "chosenShare" => $chosenShare,
            "colorLabel" => $chosenShare->getColorLabel(),
            "i18n" => ["colorLabel"],
            "_private" => [
                "active" => [
                    "maxOffer" => $maxOffer,
                ],
            ],
        ];
    }

    #[PossibleAction]
    public function actOffer(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1)] int $offer,
    ): string {
        if ($offer > $this->game->money->get($activePlayerId)) {
            throw new VisibleSystemException(ErrorMessage . "1");
        }

        /** @var Share $share */
        $share = $args["chosenShare"];
        $director = $this->Shares->getDirector($share->companyId);

        $offeredCompanies = $this->bga->globals->get(gOfferedCompanies);
        $offeredCompanies[] = $share->companyId;

        $this->bga->globals->set(
            gOfferedCompanies,
            array_unique($offeredCompanies)
        );

        if ($director) {
            $this->bga->globals->set(gOffer, $offer);
            $this->bga->globals->set(gOfferor, $activePlayerId);

            $this->bga->notify->all(
                "message",
                clienttranslate('${player_name} offers $${offer} for a ${colorLabel} Share'),
                [
                    "playerId" => $activePlayerId,
                    "offer" => $offer,
                    "colorLabel" => $share->getColorLabel(),
                ]
            );

            $this->gamestate->changeActivePlayer($director);
            return CoverOffer::class;
        }

        $this->Shares->buy($activePlayerId, $share, $offer);
        $this->game->capital[$share->companyId]->inc($offer);
        $this->game->togglePhase($activePlayerId, "shares", true);

        return ShareNext::class;
    }

    #[PossibleAction]
    public function actUndo(): string
    {
        $this->game->undoRestorePoint();
        return ChooseShare::class;
    }

    function zombie(int $playerId, array $args): string
    {
        $maxOffer = (int) $args["_private"]["active"]["maxOffer"];
        $maxRandomOffer = (int) ceil($maxOffer / 2);

        $offer = bga_rand(1, $maxRandomOffer);
        return $this->actOffer($playerId, $args, $offer);
    }
}
