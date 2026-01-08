import { create } from 'zustand';

import { PlaceResponse } from '../types/place.type';

interface PlaceState {
  places: PlaceResponse[];
  cityId?: string;
  search?: string;

  currentPage: number;
  totalPages: number;
  limit: number;

  setCityId: (cityId: string) => void;
  setSearch: (search: string) => void;

  setCurrentPage: (page: number) => void;
  setTotalPages: (total: number) => void;
  setLimit: (limit: number) => void;
}

export const usePlaceStore = create<PlaceState>(set => ({
  places: [],
  currentPage: 1,
  totalPages: 1,
  limit: 10,

  setCityId: (cityId: string) => set({ cityId }),
  setSearch: (search: string) => set({ search }),

  setCurrentPage: (currentPage: number) => set({ currentPage }),
  setTotalPages: (totalPages: number) => set({ totalPages }),
  setLimit: (limit: number) => set({ limit }),
}));
