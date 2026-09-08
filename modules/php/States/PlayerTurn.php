<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;

class PlayerTurn extends GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 10,
            type: StateType::ACTIVE_PLAYER,
        );
    }


    public function getArgs(): array
    {
        return [
            "playableCardsIds" => [1, 2],
        ];
    }


    function zombie(int $playerId) {}
}
