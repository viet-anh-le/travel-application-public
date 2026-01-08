import { CityResponse } from './city.type';
import { Session } from './common.type';

export interface FoodResponse {
  id: string;
  name: string;
  description: string;
  type: string;
  address: string;
  price_range: string;
  image_urls: string[];
  sections: Session[];
  created_at: string;
  updated_at: string;
  city: Partial<CityResponse>;
}

export interface FoodSection {
  title: string;
  content: string;
  images?: string[];
}
