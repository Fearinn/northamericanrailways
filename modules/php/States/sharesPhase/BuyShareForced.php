<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\Helpers\Collection;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
use Bga\GameFramework\VisibleSystemException;
use Bga\Games\NorthAmericanRailways\Game;
use Bga\Games\NorthAmericanRailways\items\Share;
use Bga\Games\NorthAmericanRailways\items\Shares;

class BuyShareForced extends GameState
{
    protected readonly Shares $Shares;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 7,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('Shares phase: ${actplayer} must buy a Share for all his money'),
            descriptionMyTurn: clienttranslate('Shares phase: ${you} must buy a Share for all your money'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $choosableShares = $this->Shares->getChoosableShares($activePlayerId);

        return [
            "choosableShares" => $choosableShares,
        ];
    }

    #[PossibleAction]
    public function actBuyShareForced(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 30)] int $shareId
    ): string {
        /** @var Collection<Share> $choosableShares */
        $choosableShares = $args["choosableShares"];

        if (!in_array($shareId, $choosableShares->keys())) {
            throw new VisibleSystemException(ErrorMessage . "3");
        }

        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} is forced to buy a Share'),
            [
                "playerId" => $activePlayerId,
            ]
        );

        /**  @var Share $share */
        $share = Shares::$manager->getItemById($shareId);
        $offer = $this->game->money->get($activePlayerId);

        $this->Shares->buy($activePlayerId, $share, $offer);
        $capital = (int) ceil($offer / 2);
        $this->game->capital[$share->companyId]->inc($capital);

        $this->game->togglePhase($activePlayerId, "shares", true);
        return ShareNext::class;
    }

    function zombie(int $playerId, array $args): string
    {
        /** @var Collection<Share> $choosableShares */
        $choosableShares = $args["choosableShares"];
        $shareId = (int) $this->getRandomZombieChoice($choosableShares->keys());
        return $this->actBuyShareForced($playerId, $args, $shareId);
    }
}
