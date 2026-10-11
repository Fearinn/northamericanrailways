<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\States\IncomePhase;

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

    public function onEnteringState(int $activePlayerId): string
    {
        $this->game->giveExtraTime($activePlayerId);

        if (!$this->bga->globals->get(gCityPurchased)) {
            $this->bga->globals->set(gGameEnding, true);
        }

        $players = $this->game->loadPlayersBasicInfos();

        $this->bga->globals->set(
            gBlockedCompanies,
            array_fill_keys(array_keys($players), [])
        );

        foreach ($players as $playerId => $player) {
            $this->game->togglePhase($playerId, "cities", false);
        }

        $this->bga->globals->set(gCityPurchased, false);
        return IncomePhase::class;
    }
}
