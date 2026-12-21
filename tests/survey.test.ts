import { test } from "node:test";
import assert from "node:assert/strict";
import { demo } from "../src/infrastructure/demo.ts";
import { authenticate } from "../src/infrastructure/api.ts";
import { Expired, validate } from "../src/application/ballot.ts";
test("changing a vote moves one count and leaves the total intact", async () => {
  const client = demo();
  const [poll] = await client.list();
  await assert.rejects(client.results(poll.id, "missing"));
  for (const { answer } of poll.answers) {
    const result = await client.results(poll.id, answer);
    assert.equal(
      result.answers.reduce((n, a) => n + a.count, 0),
      16,
    );
    assert.equal(
      result.answers.find((a) => a.isCurrentAccountAnswer)?.answer,
      answer,
    );
  }
  assert.ok((await client.list())[0].didAnswer);
  assert.equal((await demo().list())[0].didAnswer, false);
});
test("registration rejects confirmation mismatch", () => {
  assert.throws(() =>
    validate({
      name: "A",
      email: "a@example.com",
      password: "one",
      passwordConfirmation: "two",
    }),
  );
});
test("authenticated requests handle empty lists and expired sessions", async () => {
  const session = await authenticate(
    "/api",
    { email: "a@example.com", password: "example" },
    async (path, options) => {
      if (path === "/api/login")
        return Response.json({ name: "Alex", accessToken: "sample" });
      assert.equal(
        new Headers(options?.headers).get("x-access-token"),
        "sample",
      );
      return new Response(null, {
        status: path === "/api/surveys" ? 204 : 403,
      });
    },
  );
  assert.deepEqual(await session.list(), []);
  await assert.rejects(session.results("1"), Expired);
});
