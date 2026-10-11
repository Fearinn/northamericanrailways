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

    public function setup(int $leader): void
    {
        $Cities = new Cities($this->game);
        $Cities->initDb();
        $Cities->setup();

        $Shares = new Shares($this->game);
        $Shares->initDb();
        $Shares->setup();

        $Trains = new Trains($this->game);
        $Trains->initDb();
        $Trains->setup($leader);
    }

    public function getDatas(int $currentPlayerId): array
    {
        $Cities = new Cities($this->game);
        $Shares = new Shares($this->game);
        $Trains = new Trains($this->game);

        return [
            "cities" => $Cities->getDatas($currentPlayerId),
            "shares" => $Shares->getDatas($currentPlayerId),
            "trains" => $Trains->getDatas($currentPlayerId),
        ];
    }
}
