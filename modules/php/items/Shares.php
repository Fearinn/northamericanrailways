<?php

namespace Bga\Games\NorthAmericanRailways\items;

use Bga\GameFramework\Bga;
use Bga\GameFramework\Components\ItemManager\Item;
use Bga\GameFramework\Components\ItemManager\ItemField;
use Bga\GameFramework\Components\ItemManager\ItemFieldKind;

use Bga\GameFramework\Components\ItemManager\ItemLocation;
use Bga\GameFramework\Components\ItemManager\ItemManager;
use Bga\GameFramework\Helpers\Collection;
use Bga\Games\NorthAmericanRailways\Game;

class Shares
{
    protected readonly Game $game;
    protected readonly Bga $bga;

    public static ?ItemManager $manager = null;
    protected readonly array $COMPANIES;

    public static function init(Game $game): void
    {
        if (self::$manager === null) {
            Share::$COMPANIES = $game->COMPANIES;

            self::$manager = $game->bga->itemManagerFactory->createItemManager(
                Share::class,
                locations: [
                    ...ItemLocation::getDefaults(),
                    new ItemLocation("box"),
                ],
            );
        }
    }

    public function __construct(Game $game)
    {
        $this->game = $game;
        $this->bga = $this->game->bga;

        $this->COMPANIES = $this->game->COMPANIES;
        Share::$COMPANIES = $this->COMPANIES;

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
                "location" => "deck",
                "companyId" => $companyId,
                "chosen" => 0,
                "item_nbr" => 6,
            ];
        }

        self::$manager->createItems($shares);
        self::$manager->shuffle("deck");
        self::$manager->pickItems(2, "deck", "box");

        for ($column = 1; $column <= 4; $column++) {
            self::$manager->pickItems(7, "deck", ["table", $column]);
        }
    }

    public function getDatas(int $currentPlayerId): array
    {
        $publicShares = self::$manager->getItemsByFieldName("location", ["table"]);
        $handCounts = $this->getHandCounts();

        return [
            "publicShares" => $publicShares,
            "handCounts" => $handCounts,
        ];
    }

    public function getHandCount(int $playerId, int $companyId): int
    {
        $shares = self::$manager->getItemsByFieldNames([
            "companyId" => $companyId,
            "location" => "hand",
            "locationArg" => $playerId
        ]);

        return $shares->count();
    }

    public function getHandCounts(): array
    {
        $players = $this->game->loadPlayersBasicInfos();
        $handCounts = [];

        foreach ($players as $playerId => $player) {
            $handCounts[$playerId] = [];

            foreach ($this->COMPANIES as $companyId => $COMPANY) {
                $handCounts[$playerId][$companyId] = $this->getHandCount($playerId, $companyId);
            }
        }

        return $handCounts;
    }

    /**
     * @return Collection<Share>
     */
    public function getChoosableShares(int $playerId): Collection
    {
        /** @var Collection<Share> $shares */
        $shares = self::$manager->getItemsByFieldNames([
            "location" => "table",
            "order" => 0,
        ]);

        $offeredCompanies = $this->bga->globals->get(gOfferedCompanies);

        $shares = $shares->filter(function ($share) use ($offeredCompanies, $playerId) {
            $canAfford = !($this->game->money->get($playerId) < 10 &&
                $this->getDirector($share->companyId) === $playerId);

            return $canAfford && !in_array($share->companyId, $offeredCompanies);
        });

        return $shares;
    }

    public function getChosen(): Share
    {
        $share = self::$manager->getItemsByFieldName("chosen", 1)->first();
        return $share;
    }

    public function getDirector(int $companyId): ?int
    {
        $Trains = new Trains($this->game);
        return $Trains->getDirector($companyId);
    }

    public function updateDirector(int $playerId, int $companyId): int
    {
        $director = $this->getDirector($companyId);

        if (
            !$director || ($playerId !== $director &&
                $this->getHandCount($playerId, $companyId) >= $this->getHandCount($director, $companyId))
        ) {
            $Trains = new Trains($this->game);
            $Trains->updateDirector($playerId, $companyId);
            return $playerId;
        }

        return $director;
    }

    public function buy(int $playerId, Share $share, int $offer): void
    {
        $this->game->money->inc($playerId, -$offer);
        $this->game->bga->playerStats->inc(sMoneySpent, $offer, $playerId);
        $this->game->bga->playerStats->inc(sSharesBought, 1, $playerId);
        Shares::$manager->moveItem($share, ["hand", $playerId]);

        $share->chosen = 0;
        Shares::$manager->updateItem($share, "chosen");

        $this->game->bga->notify->all(
            "buyShare",
            clienttranslate('${player_name} buys a ${colorLabel} Share for $${offer}'),
            [
                "playerId" => $playerId,
                "share" => $share,
                "offer" => $offer,
                "colorLabel" => $share->getColorLabel(),
                "i18n" => ["colorLabel"],
            ]
        );

        $this->updateDirector($playerId, $share->companyId);
    }
}

#[Item("share")]
class Share
{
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
    public int $companyId;

    #[ItemField]
    public int $chosen;

    public function getColorLabel(): string
    {
        $COMPANY = self::$COMPANIES[$this->companyId];
        return $COMPANY["colorLabel"];
    }
}
