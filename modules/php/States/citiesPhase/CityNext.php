<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;

class CityNext extends GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 12,
            type: StateType::GAME,
            updateGameProgression: true,
        );
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();

        $allEnded = array_all($players, function ($player, $playerId) {
            return $this->game->hasFinishedPhase($playerId, "cities");
        });

        if ($allEnded) {
            return CityEnd::class;
        }

        $this->game->activeNextPlayer();
        return ChooseCompany::class;
    }
}
