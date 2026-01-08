export interface Signup {
  email: string;
  password: string;
  full_name: string;
}

export interface SigninResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface ChangePassword {
  old_password: string;
  newPassword: string;
}

export interface Signin {
  email: string;
  password: string;
}

export interface VerifyCode {
  user_id: string;
  otp: string;
}

export interface ResetPassword {
  reset_token: string;
  password: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  address: string;
  avatar: string;
  role: string;
  created_at: string;
  updatedAt: string;
}

export interface ForgotPasswordResponse {
  user_id: string;
  expire_in: number;
}

export interface GoogleCalendarAuthenticateResponse {
  url?: string;
}
