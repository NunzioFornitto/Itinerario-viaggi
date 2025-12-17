export interface ItineraryItem {
  time: string;
  activity: string;
  description: string;
  locationName: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  items: ItineraryItem[];
}

export interface Trip {
  id: string;
  destination: string;
  duration: number;
  createdAt: number;
  itinerary: DayPlan[];
}

// For Maps Grounding
export interface MapPlace {
  title: string;
  uri: string;
  address?: string;
  rating?: number;
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
  maps?: {
    uri?: string;
    title?: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            snippet?: string;
        }[]
    }[]
  };
}

export enum AppView {
  HOME = 'HOME',
  PLANNER = 'PLANNER',
  EXPLORER = 'EXPLORER',
  LENS = 'LENS',
  SAVED = 'SAVED'
}

export type Language = 'en' | 'it';
