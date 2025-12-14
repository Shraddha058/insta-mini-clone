// Temporary JWT-based auth removed. Use Supabase Auth instead.

export function signToken(): never {
  throw new Error("signToken removed. Use Supabase Auth.");
}

export function verifyToken(): never {
  throw new Error("verifyToken removed. Use Supabase Auth.");
}

export async function getUserFromAuthHeader(): Promise<never> {
  throw new Error("getUserFromAuthHeader removed. Use Supabase Auth.");
}
