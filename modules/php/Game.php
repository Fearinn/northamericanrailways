<?php

/**
 *------
 * BGA framework: Gregory Isabelli & Emmanuel Colin & BoardGameArena
 * NorthAmericanRailways implementation : © Matheus Gomes mrfixer.dev@gmail.com
 *
 * This code has been produced on the BGA studio platform for use on http://boardgamearena.com.
 * See http://en.boardgamearena.com/#!doc/Studio for more information.
 * -----
 *
 * Game.php
 *
 * This is the main file for your game logic.
 *
 * In this PHP file, you are going to defines the rules of the game.
 */

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways;

use Bga\GameFramework\Components\Counters\CounterVisibility;
use Bga\GameFramework\Components\Counters\PlayerCounter;
use Bga\Games\NorthAmericanRailways\items\Items;
use Bga\Games\NorthAmericanRailways\items\Shares;
use Bga\Games\NorthAmericanRailways\States\sharesPhase\ChooseShare;

define("ErrorMessage", "Unexpected error. Please open a bug report: code ");
define("gLeader", "gLeader");
define("gOffer", "gOffer");
define("gOfferor", "gOfferor");
define("gOfferedCompanies", "gOfferedCompanies");
define("gChosenCompany", "gChosenCompany");
define("gBlockedCompanies", "gBlockedCompanies");
define("gGameEnding", "gGameEnding");
define("gCityPurchased", "gCityPurchased");
define("gIncomeTable", "gIncomeTable");
define("sMoneySpent", "sMoneySpent");
define("sSharesBought", "sSharesBought");
define("sOffersAccepted", "sOffersAccepted");
define("sOffersCovered", "sOffersCovered");
define("sCitiesBought", "sCitiesBought");

class Game extends \Bga\GameFramework\Table
{
    public readonly array $CITIES;
    public readonly array $COMPANIES;
    public readonly PlayerCounter $money;

    /** @var array<int, \Bga\GameFramework\Components\Counters\TableCounter> */
    public array $capital;

    public function __construct()
    {
        require "_material/material.inc.php";
        parent::__construct();

        $this->money = $this->counterFactory->createPlayerCounter(
            "money",
            min: 0,
            visibility: CounterVisibility::SELF,
            strict: true
        );
        $this->capital = [];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $this->capital[$companyId] = $this->counterFactory->createTableCounter("capital_{$companyId}");
        }

        $this->notify->addDecorator(function (string $message, array $args): array {
            if (isset($args["playerId"])) {
                $playerId = (int) $args["playerId"];
                $args["player_name"] = $this->getPlayerNameById($playerId);
                $args["player_id"] = $playerId;

                if (!isset($args["preserve"])) {
                    $args["preserve"] = [];
                }

                $args["preserve"][] = "playerId";
            }

            if (isset($args["playerId2"])) {
                $playerId = (int) $args["playerId2"];
                $args["player_name2"] = $this->getPlayerNameById($playerId);
                $args["player_id2"] = $playerId;
            }

            return $args;
        });

        $this->bga->notify->alwaysMergePrivate();
    }

    public function getGameProgression(): int
    {
        Shares::init($this);
        $shareCount = Shares::$manager->countItemsInLocation("table");

        return (int) ceil(99 * (1 - $shareCount / 28));
    }

    public function upgradeTableDb($from_version) {}

    protected function getAllDatas(int $currentPlayerId): array
    {
        $gamedatas = [
            "players" => $this->getPlayersData(),
            "COMPANIES" => $this->COMPANIES,
            "capital" => [],
            "latestIncomeTable" => $this->bga->globals->get(gIncomeTable, []) ?: null,
        ];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $this->capital[$companyId]->fillResult($gamedatas["capital"], "{$companyId}");
        }

        $this->money->fillResult($gamedatas, currentPlayerId: $currentPlayerId);

        $gamedatas = array_merge(
            $gamedatas,
            new Items($this)->getDatas($currentPlayerId)
        );

        return $gamedatas;
    }

    protected function setupNewGame($players, $options = [])
    {
        $gameinfos = $this->getGameinfos();
        $defaultColors = $gameinfos["player_colors"];

        $query_values = [];

        foreach ($players as $playerId => $player) {
            $query_values[] = vsprintf("(%s, '%s', '%s')", [
                $playerId,
                array_shift($defaultColors),
                addslashes($player["player_name"]),
            ]);
        }

        static::DbQuery(
            sprintf(
                "INSERT INTO `player` (`player_id`, `player_color`, `player_name`) VALUES %s",
                implode(",", $query_values)
            )
        );

        $this->reattributeColorsBasedOnPreferences($players, $gameinfos["player_colors"]);
        $this->reloadPlayersBasicInfos();

        $initialMoney = 20 - (count($players) - 3) * 3;
        $this->money->initDb(array_keys($players), $initialMoney);

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $this->capital[$companyId]->initDb();
        }

        $leader = $this->activeNextPlayer();

        $this->bga->globals->set(gOfferedCompanies, []);
        $this->bga->globals->set(gGameEnding, false);
        $this->bga->globals->set(gCityPurchased, false);
        $this->bga->globals->set(gIncomeTable, []);
        $this->bga->globals->set(gLeader, $leader);

        $Items = new Items($this);
        $Items->setup($leader);

        $this->bga->globals->set(
            gBlockedCompanies,
            array_fill_keys(array_keys($players), [])
        );

        $this->bga->playerStats->init([
            sMoneySpent,
            sSharesBought,
            sOffersAccepted,
            sOffersCovered,
            sCitiesBought
        ], 0);

        return ChooseShare::class;
    }

    private function getPlayersData(): array
    {
        $sql = "SELECT `player_id` `id`, `player_score` `score`, `sharesPhase` FROM `player`";
        return $this->getCollectionFromDb($sql);
    }

    /**
     * @param 'shares'|'cities' $phase
     */
    public function togglePhase(int $playerId, string $phase, bool $finished): void
    {
        $finished = $finished ? 1 : 0;
        $sql = "UPDATE `player` SET `{$phase}Phase`={$finished} WHERE `player_id`={$playerId}";
        $this->DbQuery($sql);
    }

    /**
     * @param 'shares'|'cities' $phase
     */
    public function hasFinishedPhase(int $playerId, string $phase): bool
    {
        $sql = "SELECT `{$phase}Phase` FROM `player` WHERE `player_id`={$playerId}";
        return !!$this->getUniqueValueFromDB($sql);
    }

    public function debug_goToState(int $state = 3)
    {
        $this->gamestate->jumpToState($state);
    }

    public function debug_playOneMove()
    {
        $this->bga->debug->playUntil(fn(int $count) => $count == 1);
    }
}
