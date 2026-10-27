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

class ChooseShare extends GameState
{
    protected readonly Shares $Shares;
    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 2,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('Shares phase: ${actplayer} may choose a Share'),
            descriptionMyTurn: clienttranslate('Shares phase: ${you} may choose a Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $choosableShares = $this->Shares->getChoosableShares($activePlayerId);
        $hasFinishedPhase = $this->game->hasFinishedPhase($activePlayerId, "shares");

        $money = $this->game->money->get($activePlayerId);
        $noMoney = $money === 0;

        $isDirectorOfAll = !$choosableShares->isEmpty() && $choosableShares->every(
            function ($share) use ($activePlayerId) {
                return $this->Shares->getDirector($share->companyId) === $activePlayerId;
            }
        );

        $forcedToBuy = $isDirectorOfAll && $money <= 10;
        $_no_notify = $noMoney || $hasFinishedPhase || $forcedToBuy || $choosableShares->isEmpty();

        return [
            "hasFinishedPhase" => $hasFinishedPhase,
            "noMoney" => $noMoney,
            "forcedToBuy" => $forcedToBuy,
            "_no_notify" => $_no_notify,
            "_private" => [
                "active" => [
                    "choosableShares" => $choosableShares
                ],
            ]
        ];
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        $this->game->undoSavepoint();

        if ($args["forcedToBuy"]) {
            return BuyShareForced::class;
        }

        if ($args["_no_notify"]) {
            $this->game->togglePhase($activePlayerId, "shares", true);

            if ($args["noMoney"]) {
                $this->game->money->inc($activePlayerId, 2);
                return ShareNext::class;
            }

            /** @var Collection<Share> $choosableShares */
            $choosableShares = $args["_private"]["active"]["choosableShares"];

            if ($choosableShares->isEmpty()) {
                $this->bga->notify->all(
                    "message",
                    clienttranslate('${player_name} failed to buy a Share'),
                    [
                        "playerId" => $activePlayerId
                    ]
                );
            }

            return ShareNext::class;
        }
    }

    #[PossibleAction]
    public function actChooseShare(
        int $activePlayerId,
        array $args,
        #[IntParam(min: 1, max: 30)] int $shareId
    ): string {
        /** @var Collection<Share> $choosableShares */
        $choosableShares = $args["_private"]["active"]["choosableShares"];

        if (!in_array($shareId, $choosableShares->keys())) {
            throw new VisibleSystemException(ErrorMessage . "3");
        }

        /**  @var Share $share */
        $share = Shares::$manager->getItemById($shareId);

        if ($this->Shares->getDirector($share->companyId) === $activePlayerId) {
            $this->Shares->buy($activePlayerId, $share, 10);
            $this->game->capital[$share->companyId]->inc(5);
            $this->game->togglePhase($activePlayerId, "shares", true);
            return ShareNext::class;
        }

        $share->chosen = 1;
        Shares::$manager->updateItem($share, "chosen");

        return Offer::class;
    }

    #[PossibleAction]
    public function actSkip(
        int $activePlayerId,
    ): string {
        $this->bga->notify->all(
            "message",
            clienttranslate('${player_name} skips buying a Share'),
            [
                "playerId" => $activePlayerId
            ]
        );

        $this->game->togglePhase($activePlayerId, "shares", true);
        return ShareNext::class;
    }

    function zombie(int $playerId, array $args): string
    {
        /** @var Collection<Share> $choosableShares */
        $choosableShares = $args["_private"]["active"]["choosableShares"];
        $shareId = (int) $this->getRandomZombieChoice($choosableShares->keys());
        return $this->actChooseShare($playerId, $args, $shareId);
    }
}
