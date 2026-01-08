import { httpClient as axios } from '../http';
import { ApiResponse } from '../http/types/http.response';
import { SearchParams } from '../types/common.type';
import { AccommodationResponse } from '../types/accommodation.type';

class AccommodationService {
  getAccommodations = async (params: SearchParams) => {
    const res = await axios.get('/accommodation', { params });
    return res.data;
  };

  getAccommodationById = async (id: string) => {
    const response = await axios.get<ApiResponse<AccommodationResponse>>(
      `/accommodation/${id}`,
    );
    return response.data;
  };
}

export default new AccommodationService();
