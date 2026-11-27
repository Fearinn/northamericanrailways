const BgaHelp = (await globalThis.importDojoLibs([
    `${g_gamethemeurl}modules/js/bga-help.js`,
]))[0];
const BgaAnimations = await globalThis.importEsmLib("bga-animations", "1.x");
const BgaCards = await globalThis.importEsmLib("bga-cards", "1.x");
const BgaZoom = await globalThis.importEsmLib("bga-zoom", "1.x");

class Cards {
    constructor(game) {
        this.game = game;
        this.bga = this.game.bga;
        this.COMPANIES = this.game.gamedatas.COMPANIES;
    }
}

class Cities extends Cards {
    constructor(game) {
        super(game);
        const { cities } = this.game.gamedatas;
        this.CITIES = cities.CITIES;
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.managers.animations,
            type: "nar_city",
            cardHeight: 100,
            cardWidth: 145.6,
            selectableCardStyle: {
                outlineSize: 0,
            },
            isCardVisible: ({ uid }) => {
                return uid !== undefined;
            },
            setupDiv: (card, element) => {
                element.classList.add("nar_card");
            },
            setupFrontDiv: ({ uid }, element) => {
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`cities/city_${uid}.jpg`)})`;
                const { label, cost, income, route } = this.CITIES[uid];
                const tooltip = `
          <div class="nar_cityTooltip">
            <div class="nar_cityTooltipTitle">${_(label)}</div>
            <div class="nar_cityTooltipRow"><span>${_("Buy cost")}</span><span>$${cost}</span></div>
            <div class="nar_cityTooltipRow"><span>${_("Income")}</span><span>$${income}</span></div>
            <div class="nar_cityTooltipRow"><span>${_("Route bonus")}</span><span>${route}</span></div>
          </div>
        `;
                this.bga.gameui.addTooltipHtml(element.id, tooltip);
            },
        });
        const stocks = {
            railways: {},
            table: {},
        };
        for (let column = 1; column <= 4; column++) {
            document
                .getElementById(`nar_cityTable`)
                .insertAdjacentHTML("beforeend", `<div id="nar_cityTable-${column}"></div>`);
            stocks.table[column] = new BgaCards.LineStock(manager, document.getElementById(`nar_cityTable-${column}`), {
                autoPlace: ({ location, locationArg }) => {
                    return location === "table" && locationArg === column;
                },
                center: false,
                direction: "column",
                sort: BgaCards.sort("order"),
            });
        }
        for (let companyId = 1; companyId <= 5; companyId++) {
            stocks.railways[companyId] = new BgaCards.LineStock(manager, document.getElementById(`nar_railway-${companyId}`), {
                autoPlace: ({ location, locationArg }) => {
                    return location === "railway" && locationArg === companyId;
                },
                center: false,
                sort: BgaCards.sort("order"),
            });
        }
        this.game.managers.cities = manager;
        this.game.stocks.cities = stocks;
    }
    setup() {
        this.build();
        const { gamedatas, managers } = this.game;
        const { publicCities } = gamedatas.cities;
        managers.cities.placeCards(publicCities);
    }
}

class Shares extends Cards {
    constructor(game) {
        super(game);
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.managers.animations,
            type: "nar_share",
            cardHeight: 100,
            cardWidth: 145.6,
            selectableCardStyle: {
                outlineSize: 0,
            },
            selectedCardStyle: {
                outlineSize: 3,
                outlineColor: "darkorchid",
            },
            isCardVisible: ({ companyId }) => {
                return companyId !== undefined;
            },
            setupDiv: (card, element) => {
                element.classList.add("nar_card");
            },
            setupFrontDiv: ({ companyId }, element) => {
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`shares/share_${companyId}.jpg`)})`;
                const { colorLabel } = this.COMPANIES[companyId];
                this.bga.gameui.addTooltip(element.id, this.bga.gameui.format_string("${colorLabel} company's share", {
                    colorLabel: _(colorLabel),
                }), "");
            },
        });
        const stocks = { table: {} };
        for (let column = 1; column <= 4; column++) {
            document
                .getElementById(`nar_shareTable`)
                .insertAdjacentHTML("beforeend", `<div id="nar_shareTable-${column}"></div>`);
            stocks.table[column] = new BgaCards.LineStock(manager, document.getElementById(`nar_shareTable-${column}`), {
                direction: "column",
                autoPlace: ({ location, locationArg }) => {
                    return location === "table" && locationArg === column;
                },
                sort: BgaCards.sort("order"),
            });
        }
        this.game.managers.shares = manager;
        this.game.stocks.shares = stocks;
    }
    setup() {
        this.build();
        const { gamedatas, managers } = this.game;
        const { publicShares } = gamedatas.shares;
        managers.shares.placeCards(publicShares);
    }
}

class Trains extends Cards {
    constructor(game) {
        super(game);
    }
    build() {
        const manager = new BgaCards.Manager({
            animationManager: this.game.managers.animations,
            type: "nar_train",
            cardHeight: 25,
            cardWidth: 36.4,
            isCardVisible: ({ companyId }) => {
                return companyId !== undefined;
            },
            setupDiv: (card, element) => {
                element.classList.add("nar_card");
            },
            setupFrontDiv: ({ companyId }, element) => {
                element.style.backgroundImage = `url(${this.bga.images.getImgUrl(`trains/train_${companyId}.png`)})`;
                if (companyId === 0) {
                    this.bga.gameui.addTooltip(element.id, _("First player marker"), "");
                    return;
                }
                const { colorLabel } = this.COMPANIES[companyId];
                this.bga.gameui.addTooltip(element.id, this.bga.gameui.format_string("${colorLabel} company's marker", {
                    colorLabel: _(colorLabel),
                }), "");
            },
        });
        const stocks = {
            direction: {},
            railways: {},
        };
        const { players } = this.game.gamedatas;
        this.game.keysToNumbers(players).forEach((playerId) => {
            stocks.direction[playerId] = new BgaCards.LineStock(manager, document.getElementById(`nar_directionTrains-${playerId}`), {
                center: false,
                gap: "4px",
                sort: BgaCards.sort("companyId"),
                autoPlace: ({ location, locationArg }) => {
                    return location === "hand" && locationArg === playerId;
                },
            });
        });
        for (let companyId = 1; companyId <= 5; companyId++) {
            stocks.railways[companyId] = new BgaCards.CardStock(manager, document.getElementById(`nar_companyTrain-${companyId}`), {
                selectableCardStyle: {
                    outlineSize: 0,
                },
                selectedCardStyle: {
                    outlineSize: 0,
                },
                autoPlace: ({ location, locationArg }) => {
                    return location === "railway" && locationArg === companyId;
                },
            });
        }
        this.game.managers.trains = manager;
        this.game.stocks.trains = stocks;
    }
    setup() {
        this.build();
        const { managers, gamedatas } = this.game;
        const { publicTrains } = gamedatas.trains;
        managers.trains.placeCards(publicTrains);
    }
}

class State {
    constructor(game) {
        this.game = game;
        this.bga = this.game.bga;
    }
    getAllStocks() {
        const stocks = [];
        const extractStocks = (value) => {
            if (!value || typeof value !== "object") {
                return;
            }
            if ("setSelectionMode" in value && "unselectAll" in value) {
                stocks.push(value);
                return;
            }
            Object.values(value).forEach(extractStocks);
        };
        extractStocks(this.game.stocks);
        return stocks;
    }
    unselectAllOtherStocks(exceptionStocks = []) {
        this.getAllStocks().forEach((stock) => {
            if (!exceptionStocks.includes(stock)) {
                stock.unselectAll(true);
            }
        });
    }
    disableAllSelections(exceptionStocks = []) {
        this.getAllStocks().forEach((stock) => {
            if (!exceptionStocks.includes(stock)) {
                stock.setSelectionMode("none");
            }
        });
    }
    onEnteringState(args, isCurrentPlayerActive) { }
    onPlayerActivationChange(args, isCurrentPlayerActive) { }
    onLeavingState(args, isCurrentPlayerActive) {
        this.disableAllSelections();
        document.getElementById("nar_undoActions").innerHTML = "";
    }
    restoreButtons(args) {
        this.bga.statusBar.removeActionButtons();
    }
    addOfferInput(args) {
        const { maxOffer } = args;
        this.bga.statusBar.addActionButton("−", () => {
            const inputElement = document.getElementById("nar_offerInput");
            const currentInput = Number(inputElement.textContent.split("$")[1]);
            if (currentInput === 1) {
                return;
            }
            inputElement.textContent = `$${currentInput - 1}`;
        }, { id: "nar_offerInput-minus", color: "secondary" });
        this.bga.statusBar.addActionButton("+", () => {
            const inputElement = document.getElementById("nar_offerInput");
            const currentInput = Number(inputElement.textContent.split("$")[1]);
            if (currentInput === maxOffer) {
                return;
            }
            inputElement.textContent = `$${currentInput + 1}`;
        }, { id: "nar_offerInput-plus", color: "secondary" });
        document
            .getElementById("nar_offerInput-minus")
            .insertAdjacentHTML("afterend", `<span id="nar_offerInput" class="nar_offerInput action-button">$1</span>`);
    }
    async notif_buyShare(args) {
        const { managers, counters } = this.game;
        const { playerId, share } = args;
        await managers.shares.removeCard(share, {
            slideTo: document.getElementById(`nar_shareCounter-${playerId}-${share.companyId}`),
        });
        const counter = counters.shares[playerId][share.companyId];
        counter.incValue(1);
    }
    notif_updateIncome(args) {
        this.game.counters.income[args.companyId].toValue(args.income);
    }
    async notif_updateDirector(args) {
        const { trains } = this.game.stocks;
        const { playerId, train } = args;
        await trains.direction[playerId].addCard(train, {
            fromElement: document.getElementById(`nar_companyTrain-${train.companyId}`),
        });
    }
    async notif_changeLeader(args) {
        const { trains } = this.game.stocks;
        const { playerId, train } = args;
        await trains.direction[playerId].addCard(train);
    }
}
class Undoable extends State {
    constructor(game) {
        super(game);
    }
    restoreButtons(args) {
        super.restoreButtons(args);
        const undoActionsElement = document.getElementById("nar_undoActions");
        undoActionsElement.innerHTML = "";
        this.bga.statusBar.addActionButton(`<i class="fa6 fa6-backward-fast"></i>`, () => {
            this.bga.states.restoreServerGameState();
            this.bga.actions.performAction("actUndo");
        }, {
            id: "nar_undoButton",
            tooltip: _("restart turn"),
            color: "alert",
            destination: undoActionsElement,
        });
    }
}

class BuyCity extends Undoable {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        if (!isCurrentPlayerActive) {
            return;
        }
        const { buyableCities, companyId } = args;
        this.restoreButtons(args);
        const { railways } = this.game.stocks.trains;
        Object.values(railways).forEach((stock) => {
            stock.getCards().forEach((train) => {
                if (train.companyId === companyId) {
                    return;
                }
                stock
                    .getCardElement(train)
                    .classList.add("bga-cards_unselectable-card");
            });
        });
        const { table } = this.game.stocks.cities;
        Object.values(table).forEach((stock) => {
            stock.setSelectionMode("single", buyableCities);
            stock.onSelectionChange = (selection, { id }) => {
                this.bga.statusBar.removeActionButtons();
                if (selection.length === 0) {
                    return;
                }
                this.unselectAllOtherStocks([stock]);
                this.bga.statusBar.addActionButton(_("confirm"), () => {
                    this.bga.actions.performAction("actBuyCity", { cityId: id });
                });
            };
        });
    }
    onLeavingState(args, isCurrentPlayerActive) {
        super.onLeavingState(args, isCurrentPlayerActive);
        const { railways } = this.game.stocks.trains;
        Object.values(railways).forEach((stock) => {
            stock.getCards().forEach((train) => {
                if (train.companyId === args.companyId) {
                    return;
                }
                stock
                    .getCardElement(train)
                    .classList.remove("bga-cards_unselectable-card");
            });
        });
    }
    async notif_buyCity(args) {
        const { city } = args;
        const { railways } = this.game.stocks.cities;
        await railways[city.locationArg].addCard(city);
    }
}
let Args$5 = class Args {
};

class ChooseCompany extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        const { choosableCompanies } = args;
        const { trains } = this.game.stocks;
        for (let companyId = 1; companyId <= 5; companyId++) {
            const stock = trains.railways[companyId];
            stock.setSelectionMode("single", choosableCompanies.includes(companyId) ? null : []);
            stock.onCardClick = () => {
                this.unselectAllOtherStocks([stock]);
                this.bga.actions.performAction("actChooseCompany", { companyId });
            };
        }
    }
    restoreButtons(args) {
        super.restoreButtons(args);
        this.bga.statusBar.addActionButton(_("skip"), () => {
            this.bga.actions.performAction("actSkip");
        }, {
            color: "alert",
            confirm: _("You will not be able to buy any City this round"),
        });
    }
}
let Args$4 = class Args {
};

class BuyShareForced extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        if (!isCurrentPlayerActive) {
            return;
        }
        const { choosableShares } = args;
        this.restoreButtons(args);
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.setSelectionMode("single", choosableShares);
            stock.onSelectionChange = (selection, { id }) => {
                this.restoreButtons(args);
                if (selection.length === 0) {
                    return;
                }
                this.unselectAllOtherStocks([stock]);
                this.bga.statusBar.addActionButton(_("confirm"), () => {
                    this.bga.actions.performAction("actBuyShareForced", {
                        shareId: id,
                    });
                });
            };
        });
    }
}
let Args$3 = class Args {
};

class ChooseShare extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        if (!isCurrentPlayerActive) {
            return;
        }
        const { choosableShares } = args;
        this.restoreButtons(args);
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.setSelectionMode("single", choosableShares);
            stock.onCardClick = ({ id }) => {
                this.unselectAllOtherStocks([stock]);
                this.bga.actions.performAction("actChooseShare", { shareId: id });
            };
        });
    }
    restoreButtons(args) {
        super.restoreButtons(args);
        this.bga.statusBar.addActionButton(_("skip"), () => {
            this.bga.actions.performAction("actSkip");
        }, {
            color: "alert",
            confirm: _("You will not be able to buy any Share this round"),
        });
    }
}
let Args$2 = class Args {
};

class CoverOffer extends State {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        const { chosenShare } = args;
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.getCards().forEach((share) => {
                if (share.id !== chosenShare.id) {
                    stock
                        .getCardElement(share)
                        .classList.add("bga-cards_unselectable-card");
                }
            });
        });
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
    }
    onLeavingState(args, isCurrentPlayerActive) {
        super.onLeavingState(args, isCurrentPlayerActive);
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.getCards().forEach((share) => {
                stock
                    .getCardElement(share)
                    .classList.remove("bga-cards_unselectable-card");
            });
        });
    }
    restoreButtons(args) {
        super.restoreButtons(args);
        const { canCoverOffer } = args;
        if (canCoverOffer) {
            this.bga.statusBar.addActionButton(_("cover"), () => {
                this.bga.actions.performAction("actCoverOffer");
            });
        }
        this.bga.statusBar.addActionButton(_("skip"), () => {
            this.bga.actions.performAction("actSkip");
        }, { color: "secondary" });
    }
}
let Args$1 = class Args {
};

class Offer extends Undoable {
    constructor(game) {
        super(game);
    }
    onEnteringState(args, isCurrentPlayerActive) {
        super.onEnteringState(args, isCurrentPlayerActive);
        const { chosenShare } = args;
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.getCards().forEach((share) => {
                if (share.id !== chosenShare.id) {
                    stock
                        .getCardElement(share)
                        .classList.add("bga-cards_unselectable-card");
                }
            });
        });
        if (!isCurrentPlayerActive) {
            return;
        }
        this.restoreButtons(args);
        this.addOfferInput(args);
        this.bga.statusBar.addActionButton(_("confirm"), () => {
            const inputElement = document.getElementById("nar_offerInput");
            const offer = Number(inputElement.textContent.split("$")[1]);
            this.bga.actions.performAction("actOffer", { offer });
        });
    }
    onLeavingState(args, isCurrentPlayerActive) {
        super.onLeavingState(args, isCurrentPlayerActive);
        const { table } = this.game.stocks.shares;
        Object.values(table).forEach((stock) => {
            stock.getCards().forEach((share) => {
                stock
                    .getCardElement(share)
                    .classList.remove("bga-cards_unselectable-card");
            });
        });
    }
}
class Args {
}

class Game {
    constructor(bga) {
        this.bga = bga;
        this.registerStates();
    }
    setup(gamedatas) {
        this.gamedatas = gamedatas;
        this.stocks = {};
        this.counters = {};
        this.insertBaseHTML();
        const gameplayArea = this.bga.gameArea.getElement();
        this.managers = {
            animations: new BgaAnimations.Manager({
                animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
            }),
            zoom: new BgaZoom.Manager({
                element: document.getElementById("nar_gameArea"),
                localStorageZoomKey: `bga-zoom_NAR_${gameplayArea.clientWidth <= 400
                    ? "sm"
                    : gameplayArea.clientWidth >= 1440
                        ? "lg"
                        : "md"}`,
                defaultZoom: gameplayArea.clientWidth <= 400 ? 0.5 : gameplayArea.clientWidth >= 1440 ? 1.5 : 1,
                zoomLevels: [0.25, 0.3, 0.375, 0.5, 0.625, 0.75, 0.875, 1, 1.5, 1.75],
            }),
        };
        const _Cities = new Cities(this);
        _Cities.setup();
        const _Shares = new Shares(this);
        _Shares.setup();
        const _Trains = new Trains(this);
        _Trains.setup();
        new BgaHelp.HelpManager(this.bga.gameui, {
            buttons: [
                new BgaHelpPopinButton({
                    title: _("Latest income"),
                    buttonExtraClasses: "nar_incomeButton",
                    buttonBackground: "white",
                    buttonColor: "black",
                    onPopinCreated: (content) => {
                        const incomeTable = this.gamedatas.latestIncomeTable;
                        if (incomeTable) {
                            content.innerHTML = this.renderIncomeTable(incomeTable.table);
                        }
                        else {
                            content.textContent = _("No income table yet");
                        }
                    },
                }),
            ],
        });
        this.incomeButton =
            document.querySelector(".nar_incomeButton");
        if (!this.incomeButton) {
            throw new Error("Income table help button was not created");
        }
        this.incomeButton.hidden = !this.gamedatas.latestIncomeTable;
        this.setupNotifications();
    }
    setupNotifications() {
        this.bga.notifications.setupPromiseNotifications({
            handlers: [this, new State(this), ...this.bga.states.getStateClasses()],
        });
    }
    notif_tableWindow(args) {
        if (args.id !== "incomePhase") {
            return;
        }
        this.gamedatas.latestIncomeTable = args;
        this.incomeButton.hidden = false;
    }
    renderIncomeTable(table) {
        const rows = table
            .map((row, rowIndex) => {
            const cells = row
                .map((cell) => {
                const isHeader = rowIndex === 0 ||
                    (typeof cell === "object" && cell.type === "header");
                const tag = isHeader ? "th" : "td";
                let content;
                if (typeof cell === "object") {
                    const args = { ...cell.args };
                    if (Array.isArray(args.i18n)) {
                        args.i18n = [...args.i18n];
                    }
                    content = this.bga.gameui.format_string_recursive(cell.str, args);
                }
                else {
                    content = this.escapeHTML(_(String(cell)));
                }
                return `<${tag}>${content}</${tag}>`;
            })
                .join("");
            return `<tr>${cells}</tr>`;
        })
            .join("");
        return `<table class="tableWindow">${rows}</table>`;
    }
    escapeHTML(value) {
        return value.replace(/[&<>"']/g, (character) => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            };
            return entities[character];
        });
    }
    insertBaseHTML() {
        const { players, COMPANIES, shares, capital, cities } = this.gamedatas;
        document.getElementById("gotonexttable_wrap").insertAdjacentHTML("afterend", 
        /* html */
        `<div id="nar_undoActions" class="nar_undoActions"></div>`);
        this.keysToNumbers(players).forEach((playerId) => {
            this.bga.playerPanels.getElement(playerId).insertAdjacentHTML("beforeend", 
            /* html */
            `<div id="nar_playerPanel-${playerId}" class="nar_playerPanel">
          <div id="nar_shareCounters-${playerId}" class="nar_shareCounters"></div>
          <div id="nar_directionTrains-${playerId}" class="nar_directionTrains"></div>
        </div>`);
            const countersElement = document.getElementById(`nar_shareCounters-${playerId}`);
            const counters = {};
            const handCounts = shares.handCounts[playerId];
            for (let companyId = 1; companyId <= 5; companyId++) {
                countersElement.insertAdjacentHTML("beforeend", 
                /* html */
                `<div id="nar_shareCounter-${playerId}-${companyId}" class="nar_shareCounter">
              <i data-company="${companyId}"></i>
              <span id="nar_shareCount-${playerId}-${companyId}"></span>
          </div>`);
                const { colorLabel } = COMPANIES[companyId];
                this.bga.gameui.addTooltip(`nar_shareCounter-${playerId}-${companyId}`, this.bga.gameui.format_string("Shares of ${colorLabel} company", {
                    colorLabel: _(colorLabel),
                }), "");
                counters[companyId] = new ebg.counter();
                counters[companyId].create(`nar_shareCount-${playerId}-${companyId}`, {
                    value: handCounts[companyId],
                });
            }
            this.counters.shares = {
                ...this.counters.shares,
                [playerId]: counters,
            };
        });
        const isSpectator = this.bga.players.isCurrentPlayerSpectator();
        if (!isSpectator) {
            const playerId = this.bga.players.getCurrentPlayerId();
            const { money } = this.bga.players.getCurrentPlayer();
            document.getElementById(`nar_playerPanel-${playerId}`).insertAdjacentHTML("afterbegin", 
            /* html */
            `<div id="nar_money" class="nar_money">
        <span id="nar_moneyCounter" class="nar_moneyCounter">
          $<span id="nar_moneyCount" class="nar_moneyCount"></span>
        </span>
      </div>`);
            this.bga.gameui.addTooltip("nar_money", _("money"), "");
            this.counters.money = new ebg.counter();
            this.counters.money.create(`nar_moneyCount`, {
                value: money,
                playerCounter: "money",
                playerId,
            });
        }
        this.bga.gameArea.getElement().insertAdjacentHTML("beforeend", 
        /* html */
        `<div id="nar_gameArea" class="nar_gameArea">
        <div id="nar_playArea" class="nar_playArea">
          <div id="nar_companies" class="nar_companies"></div>
        </div>
        <div id="nar_sharedArea" class="nar_sharedArea">
          <div id="nar_shareTable" class="nar_shareTable"></div>
          <div id="nar_cityTable" class="nar_cityTable"></div>
        </div>
      </div>`);
        this.counters.capital = {};
        this.counters.income = {};
        for (let companyId = 1; companyId <= 5; companyId++) {
            document.getElementById("nar_companies").insertAdjacentHTML("beforeend", 
            /* html */
            `<div id="nar_company-${companyId}" class="nar_company">
          <div id="nar_companyResources-${companyId}" class="nar_companyResources">
            <div id="nar_companyTrain-${companyId}" class="nar_companyTrain"></div>
            <div id="nar_capital-${companyId}" class="nar_money">
              <span id="nar_capitalCounter-${companyId}" class="nar_moneyCounter">
                $<span id="nar_capitalCount-${companyId}" class="nar_moneyCount"></span>
              </span>
            </div>
          </div>
          <div id="nar_railwayArea-${companyId}" class="nar_railwayArea">
            <div id="nar_income-${companyId}" class="nar_income">
              <span class="nar_incomeCounter">
                $<span id="nar_incomeCount-${companyId}" class="nar_incomeCount"></span>
              </span>
            </div>
            <div id="nar_railway-${companyId}" class="nar_railway"></div>
          </div>
        </div>`);
            const { colorLabel } = COMPANIES[companyId];
            this.bga.gameui.addTooltip(`nar_capital-${companyId}`, this.bga.gameui.format_string("${colorLabel} company's capital", {
                colorLabel: _(colorLabel),
            }), "");
            this.bga.gameui.addTooltip(`nar_income-${companyId}`, this.bga.gameui.format_string("${colorLabel} company's income", {
                colorLabel: _(colorLabel),
            }), "");
            const counter = new ebg.counter();
            counter.create(`nar_capitalCount-${companyId}`, {
                tableCounter: `capital_${companyId}`,
                value: capital[companyId],
            });
            this.counters.capital[companyId] = counter;
            const incomeCounter = new ebg.counter();
            incomeCounter.create(`nar_incomeCount-${companyId}`, {
                value: cities.income[companyId],
            });
            this.counters.income[companyId] = incomeCounter;
        }
    }
    registerStates() {
        const states = {
            BuyCity: new BuyCity(this),
            ChooseCompany: new ChooseCompany(this),
            ChooseShare: new ChooseShare(this),
            BuyShareForced: new BuyShareForced(this),
            Offer: new Offer(this),
            CoverOffer: new CoverOffer(this),
        };
        for (const stateName in states) {
            this.bga.states.register(stateName, states[stateName]);
        }
    }
    keysToNumbers(object) {
        return Object.keys(object).map((key) => {
            return Number(key);
        });
    }
    bgaFormatText(log, args) {
        try {
            Object.keys(args).forEach((key) => {
                if (["offer", "cost", "income"].includes(key)) {
                    args[key] = `<span style="font-weight: bold;">${args[key]}</span>`;
                }
                if (key === "colorLabel") {
                    args.colorLabel = `<span class="nar_colorLog" style="color: ${args.colorLabel};">${_(args.colorLabel)}</span>`;
                }
            });
        }
        catch (error) {
            console.error(error);
        }
        return { log, args };
    }
}

export { Game };
