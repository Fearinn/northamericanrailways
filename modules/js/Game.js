const BgaAnimations = await globalThis.importEsmLib("bga-animations", "1.x");
const BgaCards = await globalThis.importEsmLib("bga-cards", "1.x");
const BgaZoom = await globalThis.importEsmLib("bga-zoom", "1.x");

class Game {
    constructor(bga) {
        this.bga = bga;
    }
    setup(gamedatas) {
        this.gamedatas = gamedatas;
        const isSmallScreen = window.innerWidth <= 400;
        this.managers = {
            animations: new BgaAnimations.Manager({
                animationsActive: () => this.bga.gameui.bgaAnimationsActive(),
            }),
            zoom: new BgaZoom.Manager({
                element: this.bga.gameArea.getElement(),
                localStorageZoomKey: `bga-zoom_NAR_${isSmallScreen ? "sm" : "md"}`,
                defaultZoom: isSmallScreen ? 0.5 : 1,
            }),
        };
        this.setupNotifications();
    }
    setupNotifications() {
        this.bga.notifications.setupPromiseNotifications({
            handlers: this.bga.states.getStateClasses(),
        });
    }
}

export { Game };
