import { useState } from "react";
import { Access } from "./Access.tsx";
import { Expired, type Ballot } from "../application/ballot.ts";
import type { Survey, Result } from "../domain/survey.ts";
export function App() {
  const [session, setSession] = useState<Ballot>();
  const [polls, setPolls] = useState<Survey[]>([]);
  const [poll, setPoll] = useState<Survey>();
  const [result, setResult] = useState<Result>();
  const [choice, choose] = useState("");
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  function leave(message = "") {
    setSession(undefined);
    setPolls([]);
    setPoll(undefined);
    setResult(undefined);
    choose("");
    report(message);
  }
  async function run(task: () => Promise<void>) {
    wait(true);
    report("");
    try {
      await task();
    } catch (e) {
      if (e instanceof Expired) leave(e.message);
      else report("Could not load survey data. Please try again.");
    } finally {
      wait(false);
    }
  }
  function list(client: Ballot) {
    setSession(client);
    setResult(undefined);
    setPoll(undefined);
    choose("");
    return run(async () => setPolls(await client.list()));
  }
  return (
    <>
      <header>
        <strong>◒ Pulse</strong>
        {session && (
          <button className="link" disabled={busy} onClick={() => leave()}>
            Sign out
          </button>
        )}
      </header>
      <main>
        {!session ? (
          <Access enter={list} expired={error} />
        ) : (
          <div className="board">
            {poll ? (
              <>
                <button
                  className="link"
                  disabled={busy}
                  onClick={() => list(session)}
                >
                  All surveys
                </button>
                <h1>{poll.question}</h1>
                {result ? (
                  <section>
                    {result.answers.map((a) => (
                      <div key={a.answer} className="row">
                        <strong>{a.answer}</strong>{" "}
                        {a.isCurrentAccountAnswer && <small>Your vote</small>}
                        <p>
                          {a.count} votes · {a.percent}%
                        </p>
                        <progress
                          aria-label={a.answer}
                          value={a.percent}
                          max="100"
                        />
                      </div>
                    ))}
                    <button onClick={() => setResult(undefined)}>
                      Change vote
                    </button>
                  </section>
                ) : (
                  <section>
                    {poll.answers.map((a) => (
                      <label key={a.answer}>
                        <input
                          type="radio"
                          name="answer"
                          checked={choice === a.answer}
                          onChange={() => choose(a.answer)}
                        />
                        {a.answer}
                      </label>
                    ))}
                    <button
                      disabled={!choice || busy}
                      onClick={() =>
                        run(async () =>
                          setResult(await session.results(poll.id, choice)),
                        )
                      }
                    >
                      Submit vote
                    </button>
                  </section>
                )}
              </>
            ) : (
              <>
                <small>Team surveys</small>
                <h1>Welcome, {session.name}.</h1>
                {!busy && !error && !polls.length && (
                  <p>No surveys available yet.</p>
                )}
                {polls.map((p) => (
                  <article key={p.id}>
                    <h2>{p.question}</h2>
                    <button
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          if (p.didAnswer) {
                            const saved = await session.results(p.id);
                            setResult(saved);
                            choose(
                              saved.answers.find(
                                (a) => a.isCurrentAccountAnswer,
                              )?.answer ?? "",
                            );
                          }
                          setPoll(p);
                        })
                      }
                    >
                      {p.didAnswer ? "View results" : "Vote"}
                    </button>
                  </article>
                ))}
              </>
            )}
            {busy && <p role="status">Loading…</p>}
            {error && (
              <p role="alert">
                {error}{" "}
                <button className="link" onClick={() => list(session)}>
                  Reload surveys
                </button>
              </p>
            )}
          </div>
        )}
      </main>
    </>
  );
}
