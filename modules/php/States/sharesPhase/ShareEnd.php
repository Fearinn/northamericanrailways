<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\StateType;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Cities;
use Bga\Games\NorthAmericanRailways\items\Shares;
use Bga\Games\NorthAmericanRailways\States\citiesPhase\ChooseCompany;

class ShareEnd extends \Bga\GameFramework\States\GameState
{

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 6,
            type: StateType::GAME,
        );
    }

    public function onEnteringState(): string
    {
        $players = $this->game->loadPlayersBasicInfos();

        if (
            Shares::$manager->countItemsInLocation("table") < count($players)
            || Cities::$manager->countItemsInLocation("table") <= 5
        ) {
            $this->bga->globals->set(gGameEnding, true);
        }

        foreach ($players as $playerId => $player) {
            $this->game->togglePhase($playerId, "shares", false);
        }

        $leader = $this->game->globals->get(gLeader);
        $this->gamestate->changeActivePlayer($leader);
        return ChooseCompany::class;
    }
}
