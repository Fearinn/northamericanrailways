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

class Offer extends GameState
{
    protected readonly Shares $Shares;

    function __construct(
        protected Game $game,
    ) {
        parent::__construct(
            $game,
            id: 3,
            type: StateType::ACTIVE_PLAYER,
            description: clienttranslate('${actplayer} may make an offer for the Share'),
            descriptionMyTurn: clienttranslate('${you} may make an offer for the Share'),
        );

        $this->Shares = new Shares($this->game);
    }

    public function getArgs(int $activePlayerId): array
    {
        $maxOffer = $this->game->money->get($activePlayerId);

        return [
            "_private" => [
                "active" => [
                    "maxOffer" => $maxOffer,
                ],
            ],
        ];
    }

    #[PossibleAction]
    public function actOffer(
        int $activePlayerId,
        int $money,
    ): string {
        $share = Shares::$manager->getItemsInLocation([
            "chosen",
            $activePlayerId
        ])->first();

        $director = $this->Shares->getDirector($share->companyId);

        if ($director) {
            return $this::class;
        }

        $this->game->money->inc($activePlayerId, -$money);
        $this->game->capital[$share->companyId]->inc($money);
        Shares::$manager->moveItem($share, ["hand", $activePlayerId]);

        $this->bga->notify->all(
            "buyShare",
            clienttranslate('${player_name} buys a ${colorLabel} Share'),
            [
                "playerId" => $activePlayerId,
                "share" => $share,
                "colorLabel" => $share->getColorLabel(),
            ]
        );

        return $this::class;
    }

    function zombie(int $playerId): string
    {
        return $this->actOffer($playerId, 1);
    }
}
