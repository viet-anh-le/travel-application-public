import { httpClient as axios } from '../http';
import { ApiResponse } from '../http/types/http.response';
import { FestivalResponse } from '../types/festival.type';
import { SearchParams } from '../types/common.type';

class FestivalService {
  getFestivals = async (params: SearchParams) => {
    const res = await axios.get('/festival', { params });
    return res.data;
  };

  getFestivalById = async (id: string) => {
    const response = await axios.get<ApiResponse<FestivalResponse>>(
      `/festival/${id}`,
    );
    return response.data;
  };
}

export default new FestivalService();
