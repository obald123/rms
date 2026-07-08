import { mockUsers } from "@/mock/users";
import { mockResponse } from "@/services/mock-client";

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async login(payload: LoginPayload) {
    const user = mockUsers.find((item) => item.email === payload.email) ?? mockUsers[0];
    return mockResponse({ user, token: "mock-jwt-token" });
  },
  async forgotPassword(email: string) {
    return mockResponse({ email, sent: true });
  }
};
