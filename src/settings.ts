type Theme = "nord" | "catppuccin" | "periwinkle";
type Appearance = "system" | "light" | "dark";
type Font = "arial" | "atkinson" | "jetbrains-nerd";
type Highlight = "periwinkle" | "blue" | "pink" | "matcha" | "aqua";

type Settings = {
  theme: Theme;
  appearance: Appearance;
  font: Font;
  highlight: Highlight;
};

type Options = {
  storageKey: string;
  showHighlight?: boolean;
};

const settingsIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M12 2.75v2.1M12 19.15v2.1M2.75 12h2.1M19.15 12h2.1"></path>
    <path d="M5.46 5.46l1.49 1.49M17.05 17.05l1.49 1.49"></path>
    <path d="M18.54 5.46l-1.49 1.49M6.95 17.05l-1.49 1.49"></path>
    <circle cx="12" cy="12" r="6.2"></circle>
  </svg>
`;

const sunIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       aria-hidden="true">
    <circle cx="12" cy="12" r="3.5"></circle>
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"></path>
    <path d="M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42"></path>
    <path d="M18.72 5.28L17.3 6.7M6.7 17.3l-1.42 1.42"></path>
  </svg>
`;

const moonIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"></path>
  </svg>
`;

function loadSettings(storageKey: string): Settings {
  let saved: Partial<Settings> | null = null;

  try {
    saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  } catch {
    // stored preferences may be unavailable or invalid
  }

  return {
    theme:
      saved?.theme === "catppuccin" || saved?.theme === "periwinkle"
        ? saved.theme
        : "nord",
    appearance:
      saved?.appearance === "light" || saved?.appearance === "dark"
        ? saved.appearance
        : "system",
    font:
      saved?.font === "atkinson" || saved?.font === "jetbrains-nerd"
        ? saved.font
        : "arial",
    highlight:
      saved?.highlight === "blue" ||
      saved?.highlight === "pink" ||
      saved?.highlight === "matcha" ||
      saved?.highlight === "aqua"
        ? saved.highlight
        : "periwinkle",
  };
}

export function mountAppearanceSettings(host: HTMLElement, options: Options): void {
  const settings = loadSettings(options.storageKey);
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const highlightControl = options.showHighlight
    ? `<label for="appearance-highlight">Highlight</label>
       <select id="appearance-highlight">
         <option value="periwinkle">Pastel periwinkle</option>
         <option value="blue">Pastel blue</option>
         <option value="pink">Cool pastel pink</option>
         <option value="matcha">Pastel matcha green</option>
         <option value="aqua">Pastel aqua</option>
       </select>`
    : "";

  host.innerHTML = `
    <div class="appearance-controls">
      <button class="appearance-button" id="appearance-button" type="button"
              aria-label="Settings" aria-controls="appearance-panel"
              aria-expanded="false">${settingsIcon}</button>
      <button class="appearance-button" id="appearance-toggle" type="button"
              aria-label="Switch to dark mode">${moonIcon}</button>
      <div class="appearance-panel" id="appearance-panel" hidden>
        <label for="appearance-theme">Theme</label>
        <select id="appearance-theme">
          <option value="nord">Nord</option>
          <option value="catppuccin">Catppuccin</option>
          <option value="periwinkle">Periwinkle</option>
        </select>
        <label for="appearance-mode">Appearance</label>
        <select id="appearance-mode">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
        <label for="appearance-font">Font</label>
        <select id="appearance-font">
          <option value="arial">Arial</option>
          <option value="atkinson">Atkinson Hyperlegible Next</option>
          <option value="jetbrains-nerd">JetBrainsMono Nerd Font</option>
        </select>
        ${highlightControl}
      </div>
    </div>`;

  const button = host.querySelector<HTMLButtonElement>("#appearance-button")!;
  const toggle = host.querySelector<HTMLButtonElement>("#appearance-toggle")!;
  const panel = host.querySelector<HTMLElement>("#appearance-panel")!;
  const theme = host.querySelector<HTMLSelectElement>("#appearance-theme")!;
  const mode = host.querySelector<HTMLSelectElement>("#appearance-mode")!;
  const font = host.querySelector<HTMLSelectElement>("#appearance-font")!;
  const highlight = host.querySelector<HTMLSelectElement>("#appearance-highlight");

  const currentMode = (): "light" | "dark" => {
    if (settings.appearance === "system") {
      return systemDark.matches ? "dark" : "light";
    }

    return settings.appearance;
  };

  const update = (): void => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.mode = currentMode();
    document.documentElement.dataset.font = settings.font;
    document.documentElement.dataset.highlight = settings.highlight;
    theme.value = settings.theme;
    mode.value = settings.appearance;
    font.value = settings.font;
    if (highlight) highlight.value = settings.highlight;
    toggle.innerHTML = currentMode() === "dark" ? moonIcon : sunIcon;
    toggle.setAttribute(
      "aria-label",
      currentMode() === "dark" ? "Switch to light mode" : "Switch to dark mode",
    );
  };

  const save = (): void => {
    try {
      localStorage.setItem(options.storageKey, JSON.stringify(settings));
    } catch {
      // settings still apply for this visit
    }
    update();
  };

  const close = (): void => {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
  };

  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
  });

  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && !host.contains(event.target)) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    close();
    button.focus();
  });

  theme.addEventListener("change", () => { settings.theme = theme.value as Theme; save(); });
  mode.addEventListener("change", () => { settings.appearance = mode.value as Appearance; save(); });
  font.addEventListener("change", () => { settings.font = font.value as Font; save(); });
  highlight?.addEventListener("change", () => {
    settings.highlight = highlight.value as Highlight;
    save();
  });

  toggle.addEventListener("click", () => {
    settings.appearance = currentMode() === "dark" ? "light" : "dark";
    save();
  });

  systemDark.addEventListener("change", () => {
    if (settings.appearance === "system") update();
  });

  update();
}
