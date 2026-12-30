import type { LoginError } from "@/messages";

/** The Login card's fields and their checks, shared by the form and its Server Action. */
export interface LoginFields {
  name: string;
  email: string;
  password: string;
  code: string;
}

export const MIN_PASSWORD = 8;
/** bcrypt reads no further. */
export const MAX_PASSWORD_BYTES = 72;
export const MAX_NAME = 40;
export const CODE_LENGTH = 6;

export const cleanEmail = (value: string) => value.trim().toLowerCase();
export const cleanName = (value: string) => [...value.trim().replace(/\s+/g, " ")].slice(0, MAX_NAME).join("");

export const checkEmail = (email: string): LoginError | null => (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "email");
export const checkName = (name: string): LoginError | null => (name === "" ? "name" : null);
export const checkCode = (code: string): LoginError | null => (new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code) ? null : "codeLength");
export function checkPassword(password: string): LoginError | null {
  if ([...password].length < MIN_PASSWORD) return "passwordShort";
  return new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES ? "passwordLong" : null;
}
