import { TorrentLink } from './components/TorrentLinks';
import { FanEdit } from './components/FanEdits';

export type EpisodeType = 'canon' | 'filler' | 'mixed-canon/filler' | 'anime-canon';

export interface Episode {
  number: number;
  title: string;
  type: EpisodeType;
  imdbRating: number;
}

export interface Arc {
  name: string;
  summary: string;
  episodes: Episode[];
}

export interface WatchOrderItem {
  title: string;
  type: 'Series' | 'Movie' | 'OVA' | 'Special' | 'Donghua';
  details: string;
}

export interface FanRatings {
  animation: number;
  story: number;
  fun: number;
}

export interface Character {
  name: string;
  role: string;
  imageUrl: string;
}

export interface Quote {
    text: string;
    character: string;
}

export interface AnimeData {
  title: string;
  summary: string;
  imageUrl: string;
  malRating: number;
  nextSeasonDate: string;
  trailerUrl: string;
  openingUrl: string;
  streamingUrl: string;
  watchOrder: WatchOrderItem[];
  arcs: Arc[];
  relatedAnime: string[];
  studio: string;
  sourceMaterial: string;
  fanRatings: FanRatings;
  characters: Character[];
  quotes: Quote[];
  sourceSummary: string;
  sourceStartPoint: string;
  sourceReadUrl: string;
  torrents: TorrentLink[];
  fanEdits: FanEdit[];
}

export interface AnimeTheme {
  name:string;
  bgGradient: string;
  auraColor: string;
  accentColor: string;
  highlightColor: string;
  textColor: string;
  secondaryTextColor: string;
  borderColor: string;
  uiStyle: 'grimoire' | 'scroll';
  audioSrc: string;
}

export interface User {
  username: string;
  isAdmin: boolean;
}