<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ChooseShare;

class IncomePhase extends GameState
{
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 14,
            type: StateType::GAME,
        );
    }

    public function onEnteringState(): string
    {
        $playerId = $this->changeLeader();
        $this->gamestate->changeActivePlayer($playerId);
        return ChooseShare::class;
    }

    private function changeLeader(): int
    {
        $prevLeader = $this->bga->globals->get(gLeader);
        $playerId = $this->game->getPlayerAfter($prevLeader);

        $this->notify->all(
            "newLeader",
            clienttranslate('${player_name} leads the next round'),
            [
                "playerId" => $playerId,
            ]
        );

        $this->bga->globals->set(gLeader, $playerId);
        return $playerId;
    }
}
