export interface FestivalResponse {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  image_urls: string[];

  city: {
    id: string;
    name: string;
  };

  location_detail?: string;
}
