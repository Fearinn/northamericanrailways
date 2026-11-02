<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\GameFramework\Helpers\Collection;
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
            City::$CITIES = $game->CITIES;
            City::$COMPANIES = $game->COMPANIES;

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

        foreach ($this->CITIES as $uid => $CITY) {
            if ($uid === 0) {
                foreach ($this->COMPANIES as $companyId => $COMPANY) {
                    $cities[] = [
                        "location" => "railway",
                        "locationArg" => $companyId,
                        "uid" => $uid
                    ];
                }
                continue;
            }

            $cities[] = [
                "location" => "deck",
                "uid" => $uid,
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
        $income = [];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $income[$companyId] = $this->getRailwayIncome($companyId);
        }

        return [
            "publicCities" => $publicCities,
            "income" => $income,
            "CITIES" => $this->CITIES,
        ];
    }

    public function getRailwayIncome(int $companyId): int
    {
        $income = 0;

        foreach ($this->getRailwayCities($companyId) as $city) {
            $income += $city->getIncome();
        }

        return $income;
    }

    /**
     * @return Collection<City>
     */
    public function getBuyableCities(int $companyId): Collection
    {
        /** @var Collection<City> $cities */
        $cities = self::$manager->getItemsByFieldNames([
            "location" => "table",
            "order" => 0,
        ]);

        $cities = $cities->filter(function ($city) use ($companyId) {
            $capital = $this->game->capital[$companyId]->get();
            return $capital >= $city->getCost();
        });

        return $cities;
    }

    /**
     * @return Collection<City>
     */
    public function getRailwayCities(int $companyId): Collection
    {
        return self::$manager->getItemsByFieldNames([
            "location" => "railway",
            "locationArg" => $companyId,
        ]);
    }
}

#[Item("city")]
class City
{
    public static array $CITIES;
    public static array $COMPANIES;

    #[ItemField(kind: ItemFieldKind::ID)]
    public int $id;

    #[ItemField(kind: ItemFieldKind::LOCATION, locationIndex: 0)]
    public string $location;

    #[ItemField(kind: ItemFieldKind::LOCATION, locationIndex: 1)]
    public int|null $locationArg;

    #[ItemField(kind: ItemFieldKind::ORDER)]
    public int $order;

    #[ItemField]
    public int $uid;

    public function getCost(): int
    {
        return self::$CITIES[$this->uid]["cost"];
    }

    public function getIncome(): int
    {
        return self::$CITIES[$this->uid]["income"];
    }

    public function getRoute(): int
    {
        return self::$CITIES[$this->uid]["route"];
    }

    public function getLabel(): string
    {
        return self::$CITIES[$this->uid]["label"];
    }

    public function getColorLabel(): string
    {
        $COMPANY = self::$COMPANIES[$this->locationArg];
        return $COMPANY["colorLabel"];
    }
}
