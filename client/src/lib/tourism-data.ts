// This file can be used for any client-side data processing or constants
export const BELA_KRAJINA_CENTER = {
  latitude: 45.57,
  longitude: 15.31,
  zoom: 11
};

export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/sharer/sharer.php?u=",
  twitter: "https://twitter.com/intent/tweet?url=",
  instagram: "https://www.instagram.com/"
};

export const FILTER_CATEGORIES = [
  "all",
  "nature", 
  "culture",
  "adventure",
  "cuisine",
  "accommodation"
] as const;

export type FilterCategory = typeof FILTER_CATEGORIES[number];
