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
            id: 10,
            type: StateType::GAME,
            updateGameProgression: true,
        );
    }

    function onEnteringState(int $activePlayerId): string
    {
        $this->game->activeNextPlayer();
        return ChooseShare::class;
    }
}
