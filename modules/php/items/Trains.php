<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\Games\NorthAmericanRailways\Game;

class Trains
{
    protected readonly Game $game;
    public static ?ItemManager $manager = null;
    protected readonly array $COMPANIES;

    public static function init(Game $game): void
    {
        if (self::$manager === null) {
            self::$manager = $game->bga->itemManagerFactory->createItemManager(
                Train::class,
                locations: [...ItemLocation::getDefaults(), new ItemLocation("railway")],
            );
        }
    }

    public function __construct(Game $game)
    {
        $this->game = $game;
        $this->COMPANIES = $this->game->COMPANIES;

        self::init($game);
    }

    public function initDb()
    {
        self::$manager->initDb();
    }

    public function setup()
    {
        $shares = [];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $shares[] = [
                "location" => "railway",
                "locationArg" => $companyId,
                "companyId" => $companyId,
            ];

            $shares[] = [
                "location" => "deck",
                "companyId" => $companyId,
            ];
        }

        self::$manager->createItems($shares);
    }

    public function getDatas(int $currentPlayerId): array
    {
        $publicTrains = self::$manager->getItemsByFieldName("location", ["hand", "railway"]);

        return [
            "publicTrains" => $publicTrains,
        ];
    }

    public function getDirector(int $companyId): ?int
    {
        $trains = self::$manager->getItemsByFieldNames([
            "location" => "hand",
            "companyId" => $companyId
        ], 1);

        $train = $trains->first();

        if (!$train) {
            return null;
        }

        return $train->locationArg;
    }
}

#[Item("train")]
class Train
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
