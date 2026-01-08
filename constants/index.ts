export enum ROLE {
  USER = 'user',
  ADMIN = 'admin',
}

export enum MESSAGE_ROLE {
  AI = 'ai',
  HUMAN = 'human',
}

export enum TOPIC {
  ATTRACTION = 'Attraction',
  FOOD = 'Food',
  FESTIVAL = 'Festival',
  ACCOMMODATION = 'Accommodation',
  GENERAL = 'General',
  TIPS = 'Tips',
  TRANSPORT = 'Transport',
  PLAN = 'Plan',
  RESTAURANT = 'Restaurant',
}

export enum RESPONSE_TYPE {
  LOADING = 'loading',
  ERROR = 'error',
  SUCCESS = 'success',
}

export enum DOCUMENT_STATUS {
  UPLOADED = 'uploaded',
  SYNCING = 'syncing',
  SYNCED = 'synced',
  ERROR = 'error',
}
