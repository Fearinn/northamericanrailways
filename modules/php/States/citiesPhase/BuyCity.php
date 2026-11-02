<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\City;
use Bga\Games\NorthAmericanRailways\items\Cities;

class BuyCity extends GameState
{
    protected readonly Cities $Cities;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 11,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('Cities phase: ${actplayer} may buy a City for the ${colorLabel} company'),
            descriptionMyTurn: clienttranslate('Cities phase: ${you} may buy a City for the ${colorLabel} company'),
        );

        $this->Cities = new Cities($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $companyId = (int) $this->bga->globals->get(gChosenCompany);
        $COMPANY = (array) $this->game->COMPANIES[$companyId];
        $colorLabel = (string) $COMPANY["colorLabel"];
        $buyableCities = $this->Cities->getBuyableCities($companyId);

        return [
            "buyableCities" => $buyableCities,
            "companyId" => $companyId,
            "colorLabel" => $colorLabel,
            "i18n" => ["colorLabel"],
        ];
    }

    #[PossibleAction]
    public function actBuyCity(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 41)] int $cityId
    ): string {
        $buyableCities = $args["buyableCities"];

        if (!in_array($cityId, $buyableCities->keys())) {
            throw new VisibleSystemException(ErrorMessage . "5");
        }

        /** @var City $city */
        $city = Cities::$manager->getItemById($cityId);
        $companyId = (int) $this->bga->globals->get(gChosenCompany);

        $cost = $city->getCost();
        $this->game->capital[$companyId]->inc(-$cost);
        Cities::$manager->moveItem($city, ["railway", $companyId]);

        $city->location = "railway";
        $city->locationArg = $companyId;


        $blockedCompanies = (array) $this->bga->globals->get(gBlockedCompanies);
        $blockedCompanies[$activePlayerId][] = $companyId;
        $this->bga->globals->set(gBlockedCompanies, $blockedCompanies);

        $this->bga->notify->all(
            "buyCity",
            clienttranslate('${player_name} buys ${cityLabel} for $${cost} (${colorLabel} company)'),
            [
                "playerId" => $activePlayerId,
                "city" => $city,
                "cost" => $cost,
                "cityLabel" => $city->getLabel(),
                "colorLabel" => $city->getColorLabel(),
                "i18n" => ["cityLabel", "colorLabel"],
            ]
        );

        $this->bga->notify->all(
            "updateIncome",
            "",
            [
                "companyId" => $companyId,
                "income" => $this->Cities->getRailwayIncome($companyId),
            ]
        );

        $this->bga->playerStats->inc(sCitiesBought, 1, $activePlayerId);
        $this->bga->globals->set(gCityPurchased, true);
        return CityNext::class;
    }

    #[PossibleAction]
    public function actUndo(): string
    {
        $this->game->undoRestorePoint();
        return ChooseCompany::class;
    }

    function zombie(int $playerId, array $args): string
    {
        $cityIds = $args["buyableCities"]->keys();
        $cityId = (int) $this->getRandomZombieChoice($cityIds);
        return $this->actBuyCity($playerId, $args, $cityId);
    }
}
