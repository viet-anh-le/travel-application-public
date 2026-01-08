import { TOPIC } from '../constants';
import { CityResponse } from './city.type';
import { Session } from './common.type';

export interface PlaceResponse {
  id: string;
  type: TOPIC;
  name: string;
  description: string;
  image_urls: string[];
  opening_hours: string;
  sections: Session[];
  price_range: string;
  menu: string[];
  specialties: string[];
  event_date: string;
  event_location: string;
  related_posts: string[];
  created_at: string;
  updated_at: string;
  city: Partial<CityResponse>;
}

export interface PlaceWithRelevantResponse
  extends Omit<PlaceResponse, 'related_posts'> {
  related_posts: PlaceRelevant[];
}

export interface PlaceRelevant {
  id: string;
  type: TOPIC;
  name: string;
  description: string;
  opening_hours: string;
  price_range: string;
  image_urls: string[];
  city: Partial<CityResponse>;
}

export interface CreatePlacePayload {
  type: TOPIC;
  city_id: string;
  name: string;
  description?: string;
  image_urls?: string[];
  opening_hours?: string;
  sections?: Session[];
  price_range?: string;
  menu?: Menu[];
  specialties?: string[];
  event_date?: string;
  event_location?: string;
  related_posts?: string[];
}

export interface Menu {
  item: string;
  price: string;
}

export interface PlaceSection {
  title: string;
  content: string;
  images?: string[];
}
