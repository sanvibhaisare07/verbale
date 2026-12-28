import test from "node:test";
import { strict as assert } from "node:assert";
import { POST } from "../app/api/feedback/route";
const body = {
  kind: "speaking",
  prompt: "Can silence mislead?",
  text: "Silence can signal tacit approval.",
  targets: ["tacit"],
};
const request = (input: unknown = body, token = true) =>
  new Request("http://localhost/api/feedback", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: token ? "Bearer session" : "",
    },
    body: JSON.stringify(input),
  });
test("feedback authenticates, honours quota, validates responses and recovers from timeouts", async () => {
  const before = process.env;
  const fetchBefore = globalThis.fetch;
  try {
    process.env = {
      ...before,
      NEXT_PUBLIC_SUPABASE_URL: "https://example.invalid",
      SUPABASE_SERVICE_ROLE_KEY: "test-service",
      OPENAI_API_KEY: "test-model",
      OPENAI_MODEL: "test",
      AI_DAILY_LIMIT: "1",
    };
    let quota = true,
      mode = "ok",
      calls = 0;
    globalThis.fetch = async (url, init) => {
      if (String(url).includes("/auth/v1/user"))
        return Response.json({ id: "11111111-1111-4111-8111-111111111111" });
      if (String(url).includes("/rest/v1/rpc/take_ai_call"))
        return Response.json(quota);
      assert.equal(String(url), "https://api.openai.com/v1/chat/completions");
      calls++;
      const data = JSON.parse(String(init!.body));
      assert.match(data.messages[0].content, /Transcript only/);
      assert.equal(data.messages[1].role, "user");
      assert.equal(data.response_format.json_schema.strict, true);
      assert(init?.signal);
      if (mode === "timeout")
        throw new DOMException("Timed out", "TimeoutError");
      const result = {
        summary: "test-only",
        scores: [{ criterion: "clarity", score: 7 }],
        strengths: [],
        weaknesses: [],
        corrections: [],
        exercise: "test",
        successfulTargets: [],
      };
      return Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: mode === "bad" ? "{}" : JSON.stringify(result),
            },
          },
        ],
      });
    };
    assert.equal((await POST(request(body, false))).status, 401);
    assert.equal((await POST(request({ ...body, kind: "other" }))).status, 400);
    assert.equal(
      (await POST(request({ ...body, text: "a".repeat(66000) }))).status,
      413,
    );
    quota = false;
    assert.equal((await POST(request())).status, 429);
    assert.equal(calls, 0);
    quota = true;
    const response = await POST(request());
    assert.equal(response.status, 200);
    assert.equal((await response.json()).rubric, "expression-1");
    mode = "bad";
    assert.equal((await POST(request())).status, 502);
    mode = "timeout";
    assert.equal((await POST(request())).status, 502);
    delete process.env.OPENAI_API_KEY;
    assert.equal((await POST(request())).status, 503);
    assert.equal(calls, 3);
  } finally {
    globalThis.fetch = fetchBefore;
    process.env = before;
  }
});
