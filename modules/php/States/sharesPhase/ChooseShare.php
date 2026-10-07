<?php

declare(strict_types=1);

namespace Bga\Games\NorthAmericanRailways\States\sharesPhase;

use Bga\GameFramework\Actions\Types\IntParam;
use Bga\GameFramework\Helpers\Collection;
use Bga\GameFramework\StateType;
use Bga\GameFramework\States\GameState;
use Bga\GameFramework\States\PossibleAction;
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
            description: clienttranslate('${actplayer} may choose a Share'),
            descriptionMyTurn: clienttranslate('${you} may choose a Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $choosableShares = $this->Shares->getChoosableShares();
        $hasFinishedPhase = $this->game->hasFinishedPhase($activePlayerId, "shares");
        $noMoney = $this->game->money->get($activePlayerId) === 0;
        $_no_notify = $noMoney || $hasFinishedPhase || $choosableShares->isEmpty();

        return [
            "choosableShares" => $choosableShares,
            "hasFinishedPhase" => $hasFinishedPhase,
            "noMoney" => $noMoney,
            "_no_notify" => $_no_notify,
        ];
    }

    public function onEnteringState(int $activePlayerId, array $args)
    {
        $this->game->undoSavepoint();

        if ($args["_no_notify"]) {
            $this->game->togglePhase($activePlayerId, "shares", true);

            if ($args["noMoney"]) {
                $this->game->money->inc($activePlayerId, 2);
                return ShareNext::class;
            }

            /** @var Collection<Share> $choosableShares */
            $choosableShares = $args["choosableShares"];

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
        #[IntParam(min: 1, max: 30)] int $shareId
    ): string {
        /**  @var Share $share */
        $share = Shares::$manager->getItemById($shareId);

        if ($this->Shares->getDirector($share->companyId) === $activePlayerId) {
            $this->Shares->buy($activePlayerId, $share, 10);
            $this->game->capital[$share->companyId]->inc(5);
            $this->game->togglePhase($activePlayerId, "shares", true);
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
        $choosableShares = $args["choosableShares"];
        $shareId = (int) $this->getRandomZombieChoice($choosableShares->keys());

        return $this->actChooseShare($playerId, $shareId);
    }
}
