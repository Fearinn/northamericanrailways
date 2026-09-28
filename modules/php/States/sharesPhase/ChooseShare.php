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

    public function getArgs(): array
    {
        $choosableShares = $this->Shares->getChoosableShares();

        return [
            "_private" => [
                "active" => [
                    "choosableShares" => $choosableShares,
                ],
            ],
        ];
    }

    #[PossibleAction]
    public function actChooseShare(
        int $activePlayerId,
        #[IntParam(min: 1, max: 30)] int $itemId
    ): string {
        /**  @var Share $share */
        $share = Shares::$manager->getItemById($itemId);
        
        $share->chosen = 1;
        Shares::$manager->updateItem($share, "chosen");

        /**  @var Share $share */
        $share = Shares::$manager->getItemById($itemId);

        $this->bga->notify->all(
            "chooseShare",
            clienttranslate('${player_name} chooses a ${colorLabel} Share'),
            [
                "playerId" => $activePlayerId,
                "share" => $share,
                "colorLabel" => $share->getColorLabel(),
            ]
        );

        return Offer::class;
    }

    function zombie(int $playerId, array $args): string
    {
        /** @var Collection<Share> $choosableShares */
        $choosableShares = $args["_private"]["active"]["choosableShares"];
        $itemId = $this->getRandomZombieChoice($choosableShares->keys());

        return $this->actChooseShare($playerId, $itemId);
    }
}
