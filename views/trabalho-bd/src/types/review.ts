import type { Media } from "./media";

export interface Review {
  id?: number;
  text: string;
  username: string;
  date: string;
  rate: number;
  media: Media;
}