export interface AccommodationResponse {
  id: string;
  name: string;
  description: string;
  type: string;
  address: string;
  price_range: string;
  ratings: number;
  image_urls: string[];
  city: {
    id: string;
    name: string;
  };
}
