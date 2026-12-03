import { API_URL, DEMO_MODE } from "@/utils/env";
import { ApiError } from "./apiError";
import { demoGet } from "./demoService";

export { ApiError };

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (DEMO_MODE) return demoGet<T>(path);

  const response = await fetch(`${API_URL}${path}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new ApiError(response.status, `${response.status} ${response.statusText}`);
  }
  return (await response.json()) as T;
}