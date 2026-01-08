// import { JwtPayload, jwtDecode } from 'jwt-decode'
import type { AxiosError, AxiosResponse } from 'axios';

import axiosBuilder from './axios-builder';
import type { IHttpResponseDto } from './types/http.response';
import { useAuthStore } from '../stores/auth.store';

const BASE_URL =
  process.env.BASE_API_URL || 'https://moralless-marylee-fully.ngrok-free.dev';
axiosBuilder
  .setBaseUrl(BASE_URL)
  .addInterceptor(async (config: any) => {
    const accessToken = useAuthStore.getState().accessToken;
    config.params = {
      ...config.params,
    };
    if (accessToken && !config.skipAuth) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  })
  .setResponseInterceptor(
    async (response: AxiosResponse<IHttpResponseDto<unknown>, unknown>) => {
      if (response.status === 200) {
        return response;
      }
      return response;
    },
  )
  .setErrorInterceptor(async (error: AxiosError) => {
    if (error.response?.status === 401) {
    }
    throw error.response?.data || error;
  })
  .build();
export const httpClient = axiosBuilder;
