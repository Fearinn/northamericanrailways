<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\citiesPhase;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Cities;
use Bga\Games\NorthAmericanRailways\items\Shares;

class ChooseCompany extends GameState
{
    protected readonly Shares $Shares;
    protected readonly Cities $Cities;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 10,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('${actplayer} may choose a Company to a buy City to'),
            descriptionMyTurn: clienttranslate('${you} may choose a Company to a buy City to'),
        );

        $this->Shares = new Shares($this->game);
        $this->Cities = new Cities($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $companyIds = array_keys($this->game->COMPANIES);

        $choosableCompanies = array_filter(
            $companyIds,
            function ($companyId) use ($activePlayerId) {
                return $this->Shares->getHandCount($activePlayerId, $companyId) > 0
                    && !$this->Cities->getBuyableCities($companyId)->isEmpty();
            }
        );

        $choosableCompanies = array_values($choosableCompanies);

        return [
            "choosableCompanies" => $choosableCompanies,
            "_no_notify" => !$choosableCompanies,
        ];
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        $this->game->undoSavepoint();

        if ($args["_no_notify"]) {
            return $this->actSkip($activePlayerId);
        }
    }

    #[PossibleAction]
    public function actChooseCompany(
        array $args,
        #[IntParam(min: 1, max: 5)] int $companyId
    ): string {
        $choosableCompanies = (array) $args["choosableCompanies"];

        if (!in_array($companyId, $choosableCompanies)) {
            throw new VisibleSystemException(ErrorMessage . "4");
        }

        $this->bga->globals->set(gChosenCompany, $companyId);
        return BuyCity::class;
    }

    #[PossibleAction]
    public function actSkip(
        int $activePlayerId,
    ): string {
        $this->game->togglePhase($activePlayerId, "cities", true);
        return CityNext::class;
    }

    function zombie(array $args)
    {
        $choosableCompanies = (array) $args["choosableCompanies"];
        $companyId = $this->getRandomZombieChoice($choosableCompanies);
        return $this->actChooseCompany($args, $companyId);
    }
}
