<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States;

use Bga\GameFramework\StateType;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Cities;
use Bga\Games\NorthAmericanRailways\items\Shares;

const ST_END_GAME = 99;

class EndScore extends \Bga\GameFramework\States\GameState
{

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 98,
            type: StateType::GAME,
        );
    }

    public function onEnteringState()
    {
        $Cities = new Cities($this->game);
        $Shares = new Shares($this->game);
        $handCounts = $Shares->getHandCounts();

        foreach ($this->game->COMPANIES as $companyId => $company) {
            $routeSymbols = 0;

            foreach ($Cities->getRailwayCities($companyId) as $city) {
                $routeSymbols += $city->getRoute();
            }

            foreach ($handCounts as $playerId => $playerHandCounts) {
                $shareCount = $playerHandCounts[$companyId];
                $income = $routeSymbols * $shareCount;

                if ($income === 0) {
                    continue;
                }

                $this->game->money->inc($playerId, $income);
                $this->notify->all(
                    "message",
                    clienttranslate('${player_name} receives $${income} of Route Bonus from ${shareCount} share(s) (${colorLabel} company)'),
                    [
                        "playerId" => $playerId,
                        "income" => $income,
                        "shareCount" => $shareCount,
                        "colorLabel" => $company["colorLabel"],
                    ]
                );
            }
        }

        $players = $this->game->loadPlayersBasicInfos();

        foreach ($players as $playerId => $player) {
            $money = $this->game->money->get($playerId);
            $this->game->playerScore->set($playerId, $money);
        }

        $playerId = (int) $this->bga->globals->get(gLeader);
        $turnOrder = [];

        for ($i = 0; $i < count($players); $i++) {
            $turnOrder[] = $playerId;
            $playerId = $this->game->getPlayerAfter($playerId);
        }

        foreach ($turnOrder as $position => $playerId) {
            $scoreAux = count($turnOrder) - $position;
            $this->game->playerScoreAux->set($playerId, $scoreAux);
        }

        return ST_END_GAME;
    }
}
