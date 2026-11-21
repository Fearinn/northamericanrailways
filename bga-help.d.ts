interface BgaHelpPopinSettings {
  title: string;
  html?: string;
  onPopinCreated?: (popinContentElement: HTMLElement) => void;
  buttonExtraClasses?: string;
  buttonBackground?: string;
  buttonColor?: string;
}

interface BgaHelpButton {
  add(toElement: HTMLElement): void;
}

export interface BgaHelp {
  HelpManager: new (
    game: GameGui,
    settings: { buttons: BgaHelpButton[] },
  ) => object;
}

declare global {
  const BgaHelpPopinButton: new (
    settings: BgaHelpPopinSettings,
  ) => BgaHelpButton;
}

export {};
