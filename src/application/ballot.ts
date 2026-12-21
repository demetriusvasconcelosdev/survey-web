import type { Survey, Result } from "../domain/survey.ts";
export interface Ballot {
  name: string;
  list(): Promise<Survey[]>;
  results(id: string, answer?: string): Promise<Result>;
}
export type Credentials = {
  name?: string;
  email: string;
  password: string;
  passwordConfirmation?: string;
};
export class Expired extends Error {}
export function validate(input: Credentials) {
  if (input.name !== undefined) {
    if (!input.name.trim()) throw Error("Enter your name.");
    if (input.password !== input.passwordConfirmation)
      throw Error("Passwords must match.");
  }
  if (!input.email.trim() || !input.password)
    throw Error("Enter your email and password.");
}
