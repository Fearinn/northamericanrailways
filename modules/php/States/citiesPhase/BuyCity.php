<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Cities;

class BuyCity extends GameState
{
    protected readonly Cities $Cities;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 11,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('${actplayer} may buy a City'),
            descriptionMyTurn: clienttranslate('${you} may buy a City'),
        );

        $this->Cities = new Cities($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $hasFinishedPhase = $this->game->hasFinishedPhase($activePlayerId, "cities");

        return [
            "hasFinishedPhase" => $hasFinishedPhase,
        ];
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        $this->game->undoSavepoint();
    }

    function zombie(int $playerId, array $args) {}
}
