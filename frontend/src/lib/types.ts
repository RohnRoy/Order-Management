export interface Order {
  id: number;
  customer_name: string;
  amount: string;
  amount_inr: string | null;
  status: string;
  created_at: string;
}

export interface OrderCreate {
  customer_name: string;
  amount: number;
}

export interface OrderUpdate {
  status: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  error: {
    code: string;
    description: string;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type WsEvent =
  | { event: "order_created"; order: Order }
  | { event: "order_updated"; order: Order }
  | { event: "order_deleted"; order_id: number };
