<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\States\ScoringPhase;

class CityEnd extends GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 13,
            type: StateType::GAME,
        );
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();
        
        $this->bga->globals->set(
            gBlockedCompanies,
            array_fill_keys(array_keys($players), [])
        );

        foreach ($players as $playerId => $player) {
            $this->game->togglePhase($playerId, "cities", false);
        }

        return ScoringPhase::class;
    }
}
