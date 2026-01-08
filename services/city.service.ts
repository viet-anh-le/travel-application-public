import { httpClient as axios } from '../http';
import { ApiResponse } from '../http/types/http.response';
import { CityResponse } from '../types/city.type';
import { PaginatedResponse, SearchParams } from '../types/common.type';

class CityService {
  getCities = async (params?: Partial<SearchParams>) => {
    const response = await axios.get<
      ApiResponse<PaginatedResponse<CityResponse>>
    >('/city', { params });
    return response.data;
  };
}

const cityService = new CityService();
export default cityService;
