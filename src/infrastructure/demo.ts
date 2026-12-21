import { tally, type Survey } from "../domain/survey.ts";
import type { Ballot } from "../application/ballot.ts";
function poll(id: string, question: string, ...answers: string[]): Survey {
  return { id, question, answers: answers.map((answer) => ({ answer })) };
}
export function demo(): Ballot {
  const polls = [
    poll(
      "a",
      "What should we improve next?",
      "Build times",
      "API docs",
      "Test coverage",
    ),
    poll(
      "b",
      "When should we hold office hours?",
      "Morning",
      "Afternoon",
      "Evening",
    ),
    poll(
      "c",
      "Choose our next workshop",
      "Observability",
      "Accessibility",
      "Event modeling",
    ),
  ];
  const votes = new Map<string, string>();
  return {
    name: "Guest",
    async list() {
      return polls.map((p) => ({ ...p, didAnswer: votes.has(p.id) }));
    },
    async results(id, answer) {
      const survey = polls.find((p) => p.id === id);
      if (!survey) throw Error("Unknown survey.");
      const choice = answer ?? votes.get(id) ?? "";
      const result = tally(survey, [7, 5, 3], choice);
      votes.set(id, choice);
      return result;
    },
  };
}
