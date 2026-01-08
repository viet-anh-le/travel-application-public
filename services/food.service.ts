import { httpClient as axios } from '../http';
import { ApiResponse } from '../http/types/http.response';
import { PaginatedResponse } from '../types/common.type';
import { FoodResponse } from '../types/food.type';

class FoodService {
  getFoods = async (params?: any) => {
    const response = await axios.get<
      ApiResponse<PaginatedResponse<FoodResponse>>
    >('/food', { params });
    return response.data;
  };

  getFoodById = async (id: string) => {
    const response = await axios.get<ApiResponse<FoodResponse>>(`/food/${id}`);
    return response.data;
  };
}

const foodService = new FoodService();
export default foodService;
