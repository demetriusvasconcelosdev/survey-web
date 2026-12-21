import {
  validate,
  Expired,
  type Credentials,
  type Ballot,
} from "../application/ballot.ts";
export async function authenticate(
  base: string,
  input: Credentials,
  send = fetch,
): Promise<Ballot> {
  validate(input);
  async function request(path: string, token?: string, body?: object) {
    const response = await send(base.replace(/\/$/, "") + path, {
      method: body ? (token ? "PUT" : "POST") : "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "x-access-token": token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(9000),
      redirect: "error",
    });
    if (response.status === 204) return [];
    if (!response.ok) {
      if (token && [401, 403].includes(response.status))
        throw new Expired("Session expired. Please sign in.");
      throw Error("Request failed. Check your details and try again.");
    }
    return response.json();
  }
  const { accessToken, name } = await request(
    input.name === undefined ? "/login" : "/signup",
    undefined,
    input,
  );
  if (!accessToken) throw Error("Missing session.");
  return {
    name,
    list: () => request("/surveys", accessToken),
    results: (id, answer) =>
      request(
        "/surveys/" + encodeURIComponent(id) + "/results",
        accessToken,
        answer === undefined ? undefined : { answer },
      ),
  };
}
