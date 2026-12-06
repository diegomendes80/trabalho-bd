import type { Producer } from "./producer";

export interface BaseMedia {
  name: string;
  type: string;
  sinopse: string;
  genders: string[];
  srcBanner: string;
  srcBannerMobile: string;
  director: string;
  releaseYear: number;
  producer: Producer;
  saved: boolean;
  id?: number;
  rating?: number | null;
}

export interface Movie extends BaseMedia {
  type: "movies";
  minuteDuration: number;
}

export interface Serie extends BaseMedia {
  type: "series";
  qtdEpisodes: number;
  qtdSeasons: number;
}

export type Media = Movie | Serie;
