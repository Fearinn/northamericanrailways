<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Shares;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ShareNext;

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
            description: clienttranslate('${actplayer} may make an offer for the Share'),
            descriptionMyTurn: clienttranslate('${you} may make an offer for the Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $maxOffer = $this->game->money->get($activePlayerId);
        $chosenShare = $this->Shares->getChosen();

        return [
            "_private" => [
                "active" => [
                    "maxOffer" => $maxOffer,
                    "chosenShare" => $chosenShare,
                ],
            ],
        ];
    }

    #[PossibleAction]
    public function actOffer(
        int $activePlayerId,
        array $args,
        int $money,
    ): string {
        if (
            $money > $this->game->money->get($activePlayerId)
            || $money <= 0
        ) {
            throw new VisibleSystemException(ErrorMessage . "1");
        }

        $share = $args["_private"]["active"]["chosenShare"];
        $director = $this->Shares->getDirector($share->companyId);

        if ($director) {
            return $this::class;
        }

        $this->game->money->inc($activePlayerId, -$money);
        $this->game->capital[$share->companyId]->inc($money);

        Shares::$manager->moveItem($share, ["hand", $activePlayerId]);

        $this->game->bga->notify->all(
            "buyShare",
            clienttranslate('${player_name} buys a ${colorLabel} Share'),
            [
                "playerId" => $activePlayerId,
                "share" => $share,
                "colorLabel" => $share->getColorLabel(),
            ]
        );

        return ShareNext::class;
    }

    function zombie(int $playerId, array $args): string
    {
        return $this->actOffer($playerId, $args, 1);
    }
}
