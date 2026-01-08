import { httpClient as axios } from '../http/index';
import { ApiResponse } from '../http/types/http.response';
import {
  ChangePassword,
  ForgotPasswordResponse,
  GoogleCalendarAuthenticateResponse,
  ResetPassword,
  Signin,
  SigninResponse,
  Signup,
  User,
  VerifyCode,
} from '../types/auth.type';

class AuthService {
  getMeById = async () => {
    const response = await axios.get<ApiResponse<User>>(`/auth/me`);
    return response.data;
  };

  googleCalendarAuthenticate = async () => {
    const response = await axios.get<
      ApiResponse<GoogleCalendarAuthenticateResponse>
    >('/auth/google-calendar/authenticate');
    return response.data;
  };

  signup = async (payload: Signup) => {
    const response = await axios.post<ApiResponse<Signup>>(
      '/auth/signup',
      payload,
    );
    return response.data;
  };

  signinWithGoogle = async (token: string) => {
    const response = await axios.post<ApiResponse<SigninResponse>>(
      '/auth/google-login',
      { token },
      { skipAuth: true },
    );
    return response.data;
  };

  signin = async (payload: Signin) => {
    const response = await axios.post<ApiResponse<SigninResponse>>(
      '/auth/login',
      payload,
      {
        skipAuth: true,
      },
    );
    return response.data;
  };

  changePassword = async (payload: ChangePassword) => {
    const response = await axios.put<ApiResponse<null>>(
      '/auth/change-password',
      payload,
    );
    return response.data;
  };

  forgotPassword = async (email: string) => {
    const response = await axios.post<ApiResponse<ForgotPasswordResponse>>(
      '/auth/forgot-password',
      { email },
      { skipAuth: true },
    );
    return response.data;
  };

  resendOtp = async (user_id: string) => {
    const response = await axios.post<ApiResponse<ForgotPasswordResponse>>(
      '/auth/resend-otp',
      { user_id },
      { skipAuth: true },
    );
    return response.data;
  };

  verifyOtp = async (payload: VerifyCode) => {
    const response = await axios.post<ApiResponse<{ reset_token: string }>>(
      '/auth/verify-otp',
      payload,
      {
        skipAuth: true,
      },
    );
    return response.data;
  };

  resetPassword = async (payload: ResetPassword) => {
    const response = await axios.post<ApiResponse<null>>(
      '/auth/reset-password',
      payload,
      { skipAuth: true },
    );
    return response.data;
  };
}

const authService = new AuthService();
export default authService;
