<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\Games\NorthAmericanRailways\Game;

class Items
{
    protected readonly Game $game;

    public function __construct(Game $game)
    {
        $this->game = $game;
    }

    public function getDatas(int $currentPlayerId): array
    {
        $Cities = new Cities($this->game);

        return [
            "cities" => $Cities->getDatas($currentPlayerId),
        ];
    }
}
