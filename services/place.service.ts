import { httpClient as axios } from '../http/index';
import { ApiResponse } from '../http/types/http.response';
import { PaginatedResponse, SearchParams } from '../types/common.type';
import {
  CreatePlacePayload,
  PlaceResponse,
  PlaceWithRelevantResponse,
} from '../types/place.type';

class PlaceService {
  getPlaces = async (params?: Partial<SearchParams>) => {
    const response = await axios.get<
      ApiResponse<PaginatedResponse<PlaceResponse>>
    >('/place', { params });
    return response.data;
  };

  getPlaceById = async (id: string) => {
    const response = await axios.get<ApiResponse<PlaceWithRelevantResponse>>(
      `/place/${id}`,
    );
    return response.data;
  };

  getRelatedPlaces = async (queryParams: string[]) => {
    const response = await axios.get<ApiResponse<PlaceResponse[]>>(
      `/place/relevant`,
      {
        params: { placeIds: queryParams },
      },
    );
    return response.data;
  };

  createPlace = async (data: CreatePlacePayload) => {
    const response = await axios.post<ApiResponse<PlaceResponse>>(
      '/place',
      data,
    );
    return response.data;
  };

  updatePlace = async (id: string, data: Partial<CreatePlacePayload>) => {
    const response = await axios.put<ApiResponse<PlaceResponse>>(
      `/place/${id}`,
      data,
    );
    return response.data;
  };
}

const placeService = new PlaceService();
export default placeService;
