import axios from "axios";

// Một instance axios dùng chung cho toàn ứng dụng, baseURL đọc từ file .env của Vite
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// Chuyển lỗi từ axios / back-end thành câu thông báo dễ đọc
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    // Lỗi kiểm tra dữ liệu từ back-end: { message, errors: [{ field, message }] }
    if (data?.errors?.length) {
      return data.errors.map((e: { message: string }) => e.message).join("; ");
    }
    if (data?.message) return data.message;
    if (err.code === "ERR_NETWORK") {
      return "Không kết nối được máy chủ. Back-end đã chạy chưa?";
    }
    return err.message;
  }
  return "Đã có lỗi xảy ra";
}

export const TOKEN_KEY = "shopmini-token";

// Tự gắn token vào MỌI request nếu đã đăng nhập
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = String(error?.config?.url || "");
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }

    return Promise.reject(error);
  }
);