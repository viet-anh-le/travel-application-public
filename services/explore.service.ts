import { httpClient as axios } from '../http';
import { SearchParams } from '../types/common.type';

class ExploreService {
  getPlaces = async (params: SearchParams) => {
    const res = await axios.get('/place', { params });
    return res.data;
  };

  getFoods = async (params: SearchParams) => {
    const res = await axios.get('/food', { params });
    return res.data;
  };

  getFestivals = async (params: SearchParams) => {
    const res = await axios.get('/festival', { params });
    return res.data;
  };

  getAccommodations = async (params: SearchParams) => {
    const res = await axios.get('/accommodation', { params });
    return res.data;
  };
}

export default new ExploreService();
