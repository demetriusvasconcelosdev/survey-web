import { useState } from "react";
import { demo } from "../infrastructure/demo.ts";
import { authenticate } from "../infrastructure/api.ts";
import type { Ballot } from "../application/ballot.ts";
export function Access({
  enter,
  expired,
}: {
  enter: (b: Ballot) => void;
  expired: string;
}) {
  const [signup, mode] = useState(false);
  const [error, report] = useState(expired);
  const [busy, wait] = useState(false);
  const api = import.meta.env.VITE_SURVEY_API;
  return (
    <div className="intro">
      <div>
        <small>Team surveys</small>
        <h1>
          One question.
          <br />
          <em>Every voice.</em>
        </h1>
        <p>Vote on team decisions and see how the answers add up.</p>
        <div className="chart" aria-hidden="true">
          {[35, 70, 48, 94, 62, 80, 52].map((h) => (
            <i key={h} style={{ height: h + "%" }} />
          ))}
        </div>
      </div>
      <section>
        {api ? (
          <form
            key={String(signup)}
            onSubmit={async (event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              wait(true);
              report("");
              try {
                const fields = {
                  email: String(data.get("email")),
                  password: String(data.get("password")),
                };
                enter(
                  await authenticate(
                    api,
                    signup
                      ? {
                          ...fields,
                          name: String(data.get("name")),
                          passwordConfirmation: String(data.get("confirm")),
                        }
                      : fields,
                  ),
                );
              } catch (e) {
                report(e instanceof Error ? e.message : "Could not sign in.");
              } finally {
                wait(false);
              }
            }}
          >
            <h2>{signup ? "Join Pulse" : "Welcome back"}</h2>
            {signup && (
              <label>
                Name
                <input name="name" required autoComplete="name" />
              </label>
            )}
            <label>
              Email
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                required
              />
            </label>
            {signup && (
              <label>
                Confirm password
                <input
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </label>
            )}
            <button disabled={busy}>{signup ? "Register" : "Sign in"}</button>
            <button
              type="button"
              className="link"
              disabled={busy}
              onClick={() => {
                mode(!signup);
                report("");
              }}
            >
              {signup ? "Back to login" : "Create account"}
            </button>
          </form>
        ) : (
          <>
            <h2>Explore a sample team</h2>
            <p>
              Try three surveys with fictional votes. Your choices reset when
              you leave.
            </p>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          className={api ? "link" : ""}
          disabled={busy}
          onClick={() => enter(demo())}
        >
          Try the demo
        </button>
      </section>
    </div>
  );
}
