export interface Settings {
  youtubeApiKey: string | null;
  suppressAutoplay: boolean;
  showSuggestions: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  youtubeApiKey: null,
  suppressAutoplay: true,
  showSuggestions: true,
};
