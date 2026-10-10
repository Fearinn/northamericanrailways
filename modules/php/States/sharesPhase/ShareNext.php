<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\StateType;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ChooseShare;

class ShareNext extends \Bga\GameFramework\States\GameState
{

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 5,
            type: StateType::GAME,
            updateGameProgression: true,
        );
    }

    public function onEnteringState(int $activePlayerId): string
    {
        $this->game->giveExtraTime($activePlayerId);
        $players = $this->game->loadPlayersBasicInfos();

        $this->bga->globals->set(gOffer, null);
        $this->bga->globals->set(gOfferor, null);
        $this->bga->globals->set(gOfferedCompanies, []);

        $allEnded = array_all($players, function ($player, $playerId) {
            return $this->game->hasFinishedPhase($playerId, "shares");
        });

        if ($allEnded) {
            return ShareEnd::class;
        }

        $this->game->activeNextPlayer();
        return ChooseShare::class;
    }
}
