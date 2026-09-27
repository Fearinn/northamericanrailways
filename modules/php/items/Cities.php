<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\Games\NorthAmericanRailways\Game;

class Cities
{
    protected readonly Game $game;
    public static ?ItemManager $manager = null;
    protected readonly array $CITIES;
    protected readonly array $COMPANIES;

    public static function init(Game $game): void
    {
        if (self::$manager === null) {
            self::$manager = $game->bga->itemManagerFactory->createItemManager(
                City::class,
                locations: [...ItemLocation::getDefaults(), new ItemLocation("railway")],
            );
        }
    }

    public function __construct(Game $game)
    {
        $this->game = $game;
        $this->CITIES = $this->game->CITIES;
        $this->COMPANIES = $this->game->COMPANIES;

        self::init($game);
    }

    public function initDb()
    {
        self::$manager->initDb();
    }

    public function setup()
    {
        $cities = [];

        foreach ($this->CITIES as $cityId => $CITY) {
            if ($cityId === 0) {
                foreach ($this->COMPANIES as $companyId => $COMPANY) {
                    $cities[] = [
                        "location" => "railway",
                        "locationArg" => $companyId,
                        "cityId" => $cityId
                    ];
                }
                continue;
            }

            $cities[] = [
                "location" => "deck",
                "cityId" => $cityId,
            ];
        }

        self::$manager->createItems($cities);
        self::$manager->shuffle("deck");

        for ($column = 1; $column <= 4; $column++) {
            self::$manager->pickItems(9, "deck", ["table", $column]);
        }
    }

    public function getDatas(int $currentPlayerId): array
    {
        $publicCities = self::$manager->getItemsByFieldName("location", ["table", "railway"]);

        return [
            "publicCities" => $publicCities,
            "CITIES" => $this->CITIES,
        ];
    }
}

#[Item("city")]
class City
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
    public int $cityId;
}
