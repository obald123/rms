import { mockUsers } from "@/mock/users";
import { mockResponse } from "@/services/mock-client";

export interface LoginPayload {
  email: string;
  password: string;
}

export const authService = {
  async login(payload: LoginPayload) {
    if (payload.email === "locked@restaurant.com") {
      await mockResponse(null, { minDelay: 400, maxDelay: 700 });
      throw new Error("This mock account is locked. Contact a manager to unlock it.");
    }

    const user = mockUsers.find((item) => item.email === payload.email);

    if (!user || !["password123", "password"].includes(payload.password)) {
      await mockResponse(null, { minDelay: 400, maxDelay: 700 });
      throw new Error("Wrong email or password.");
    }

    return mockResponse({ user, token: "mock-jwt-token" });
  },
  async forgotPassword(email: string) {
    return mockResponse({ email, sent: true });
  }
};
