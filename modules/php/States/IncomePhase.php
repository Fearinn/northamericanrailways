<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States;

use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Cities;
use Bga\Games\NorthAmericanRailways\items\Shares;
use Bga\Games\NorthAmericanRailways\items\Trains;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ChooseShare;
use Bga\Games\NorthAmericanRailways\States\EndScore;

class IncomePhase extends GameState
{
    protected readonly Cities $Cities;
    protected readonly Shares $Shares;
    protected readonly Trains $Trains;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 14,
            type: StateType::GAME,
            description: clienttranslate('Income phase...'),
        );

        $this->Cities = new Cities($this->game);
        $this->Shares = new Shares($this->game);
        $this->Trains = new Trains($this->game);
    }

    public function onEnteringState(): string
    {
        $isFinal = (bool) $this->bga->globals->get(gGameEnding);
        $this->distributeIncome($isFinal);

        if ($isFinal) {
            return EndScore::class;
        }

        $playerId = $this->changeLeader();
        $this->gamestate->changeActivePlayer($playerId);
        return ChooseShare::class;
    }

    protected function distributeIncome(bool $isFinal): void
    {
        $handCounts = $this->Shares->getHandCounts();

        foreach ($this->game->COMPANIES as $companyId => $company) {
            $colorLabel = $company["colorLabel"];
            $railwayValue = 0;

            foreach ($this->Cities->getRailwayCities($companyId) as $city) {
                $railwayValue += $city->getIncome();
            }

            $shareCounts = [];
            $totalShares = 0;

            foreach ($handCounts as $playerId => $pHandCounts) {
                $shareCount = $pHandCounts[$companyId];

                if ($shareCount > 0) {
                    $shareCounts[$playerId] = $shareCount;
                    $totalShares += $shareCount;
                }
            }

            if ($totalShares === 0) {
                $this->game->capital[$companyId]->inc($railwayValue);
                continue;
            }

            $shareValue = intdiv($railwayValue, $totalShares);
            $remainder = $railwayValue % $totalShares;

            $this->notify->all(
                "message",
                clienttranslate('The ${colorLabel} company has a railway value of $${income}'),
                [
                    "colorLabel" => $colorLabel,
                    "income" => $railwayValue,
                    "totalShares" => $totalShares,
                ]
            );

            $this->notify->all("simplePause", "", ["time" => 500]);

            foreach ($shareCounts as $playerId => $shareCount) {
                $income = $shareValue * $shareCount;

                if ($income === 0) {
                    continue;
                }

                $this->game->money->inc($playerId, $income);

                $this->notify->all(
                    "message",
                    clienttranslate('${player_name} receives $${income} income from ${shareCount} share(s) (${colorLabel} company)'),
                    [
                        "playerId" => $playerId,
                        "income" => $income,
                        "colorLabel" => $colorLabel,
                        "shareCount" => $shareCount,
                    ]
                );

                $this->notify->all("simplePause", "", ["time" => 500]);
            }

            if ($remainder > 0) {
                $director = $this->Trains->getDirector($companyId);

                $directorIncome = $isFinal ? intdiv($remainder + 1, 2) : 1;
                $this->game->money->inc($director, $directorIncome);
                $capital = $remainder - $directorIncome;

                if ($capital > 0) {
                    $this->game->capital[$companyId]->inc($capital);
                }

                if ($isFinal) {
                    $this->notify->all(
                        "message",
                        clienttranslate('${player_name} receives $${income} from the remainder of the ${colorLabel} company (final income)'),
                        [
                            "playerId" => $director,
                            "income" => $directorIncome,
                            "colorLabel" => $colorLabel,
                        ]
                    );
                } else {
                    $this->notify->all(
                        "message",
                        clienttranslate('${player_name} receives a $1 Director bonus from the ${colorLabel} company'),
                        [
                            "playerId" => $director,
                            "colorLabel" => $colorLabel,
                        ]
                    );
                }

                $this->notify->all("simplePause", "", ["time" => 500]);
            }
        }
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
        $this->Trains->changeLeader($playerId);
        return $playerId;
    }
}
