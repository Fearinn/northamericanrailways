<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Bga;
use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\Games\NorthAmericanRailways\Game;

class Trains
{
    protected readonly Game $game;
    protected readonly Bga $bga;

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
        $this->bga = $this->game->bga;
        $this->COMPANIES = $this->game->COMPANIES;
        self::init($game);
    }

    public function initDb()
    {
        self::$manager->initDb();
    }

    public function setup(int $leader): void
    {
        $trains = [[
            "location" => "hand",
            "locationArg" => $leader,
            "companyId" => 0,
        ]];

        foreach ($this->COMPANIES as $companyId => $COMPANY) {
            $trains[] = [
                "location" => "railway",
                "locationArg" => $companyId,
                "companyId" => $companyId,
            ];

            $trains[] = [
                "location" => "deck",
                "companyId" => $companyId,
            ];
        }

        self::$manager->createItems($trains);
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
        /** @var ?Train $train */
        $train = self::$manager->getItemsByFieldNames([
            "location" => "hand",
            "companyId" => $companyId
        ], 1)->first();

        if (!$train) {
            return null;
        }

        return $train->locationArg;
    }

    public function updateDirector(int $playerId, int $companyId): void
    {
        /** @var Train $train */
        $train = self::$manager->getItemsByFieldNames([
            "location" => ["hand", "deck"],
            "companyId" => $companyId
        ], 1)->first();

        self::$manager->moveItem($train, ["hand", $playerId]);

        $COMPANY = $this->COMPANIES[$companyId];
        $colorLabel = $COMPANY["colorLabel"];

        $this->bga->notify->all(
            "updateDirector",
            clienttranslate('${player_name} is the new ${colorLabel} Director'),
            [
                "playerId" => $playerId,
                "train" => $train,
                "colorLabel" => $colorLabel,
                "i18n" => ["colorLabel"],
            ]
        );
    }

    public function changeLeader(int $playerId): void
    {
        /** @var ?Train $train */
        $train = self::$manager->getItemsByFieldNames([
            "location" => "hand",
            "companyId" => 0,
        ], 1)->first();

        self::$manager->moveItem($train, ["hand", $playerId]);

        $this->bga->notify->all(
            "changeLeader",
            "",
            [
                "playerId" => $playerId,
                "train" => $train,
            ]
        );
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
