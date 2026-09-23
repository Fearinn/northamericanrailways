<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\Games\NorthAmericanRailways\Game;

class Shares
{
    protected readonly Game $game;
    protected readonly ItemManager $manager;
    protected readonly array $COMPANIES;

    public function __construct(Game $game)
    {
        $this->game = $game;
        $this->COMPANIES = $this->game->COMPANIES;

        $this->manager = $this->game->bga->itemManagerFactory->createItemManager(
            Share::class,
            locations: [...ItemLocation::getDefaults(), new ItemLocation("box")],
        );
    }

    public function initDb()
    {
        $this->manager->initDb();
    }

    public function setup()
    {
        $shares = [];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $shares[] = [
                "location" => "deck",
                "companyId" => $companyId,
                "item_nbr" => 6,
            ];
        }

        $this->manager->createItems($shares);
        $this->manager->shuffle("deck");
        $this->manager->pickItems(2, "deck", "box");

        for ($column = 1; $column <= 4; $column++) {
            $this->manager->pickItems(7, "deck", ["table", $column]);
        }
    }

    public function getHandCounts(): array
    {
        $players = $this->game->loadPlayersBasicInfos();
        $handCounts = [];

        foreach ($players as $playerId => $player) {
            $handCounts[$playerId] = [];

            foreach ($this->COMPANIES as $companyId => $COMPANY) {
                $items = $this->manager->getItemsByFieldNames([
                    "companyId" => $companyId,
                    "location" => "hand",
                    "locationArg" => $playerId
                ]);

                $handCounts[$playerId][$companyId] = count($items);
            }
        }

        return $handCounts;
    }

    public function getDatas(int $currentPlayerId): array
    {
        $publicShares = $this->manager->getItemsByFieldName("location", ["table", "hand"]);
        $handCounts = $this->getHandCounts();

        return [
            "publicShares" => $publicShares,
            "handCounts" => $handCounts,
        ];
    }
}

#[Item("share")]
class Share
{
    #[ItemField(kind: ItemFieldKind::ID)]
    public int $id;

    #[ItemField(kind: ItemFieldKind::LOCATION, locationIndex: 0)]
    public string $location;

    #[ItemField(kind: ItemFieldKind::LOCATION, locationIndex: 1)]
    public int|null $locationArg;

    #[ItemField(kind: ItemFieldKind::ORDER)]
    public int $order;

    #[ItemField]
    public int $companyId;
}
