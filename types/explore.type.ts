// Base type cho các trường chung (City populate từ backend)
export interface CityShort {
  _id: string;
  name: string;
  country: string;
}

export interface BaseEntity {
  id: string;
  name: string;
  description?: string;
  image_urls?: string[]; // Giả định backend có trường ảnh
  city?: CityShort;
}

export interface Place extends BaseEntity {
  type: string; // Attraction, etc.
}

export interface Food extends BaseEntity {
  price_range?: string;
  address?: string;
}

export interface Festival extends BaseEntity {
  start_date?: string;
  end_date?: string;
}

export interface Accommodation extends BaseEntity {
  price_range?: string;
  address?: string;
  rating?: number;
}

// Union Type để dùng chung trong List
export type ExploreItem = Place | Food | Festival | Accommodation;
