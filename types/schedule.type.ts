import { TOPIC } from '../constants';

export interface GoogleCalendarEvent {
  summary: string;
  location: string;
  description: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
}

export interface SchedulePayload {
  trip_id: string;
  location: string;
  duration_days: number;
  start_date: string;
  end_date: string;
  weather_summary?: WeatherSummary;
  itinerary: Itinerary[];
  accommodation: Accommodation;
  tips?: string[];
  trip_cover_image?: string;
}

export interface ScheduleResponse {
  id: string;
  user_id: string;
  trip_id: string;
  location: string;
  duration_days: number;
  start_date: string;
  end_date: string;
  weather_summary: WeatherSummary;
  itinerary: Itinerary[];
  accommodation: Accommodation;
  tips: string[];
  created_at: string;
  trip_cover_image?: string;
  is_schedule_completed: boolean;
}

export interface GoogleCalendarEventPayload {
  schedule_id: string;
  user_id: string;
  events: GoogleCalendarEvent[];
}

export interface WeatherSummary {
  avg_temp: number;
  condition: string;
  notes?: string;
}

export interface Itinerary {
  day: number;
  title: string;
  activities: Activity[];
}

export interface Activity {
  time_start: string;
  time_end: string;
  description: string;
  type: TOPIC;
}

export interface Accommodation {
  name: string;
  address: string;
  price_range: string;
  notes?: string;
}
