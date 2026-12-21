export type Survey = {
  id: string;
  question: string;
  answers: { answer: string }[];
  didAnswer?: boolean;
};
export type Result = {
  question: string;
  answers: {
    answer: string;
    count: number;
    percent: number;
    isCurrentAccountAnswer: boolean;
  }[];
};
export function tally(poll: Survey, counts: number[], choice: string): Result {
  if (!poll.answers.some((a) => a.answer === choice))
    throw Error("Choose an available option.");
  const total = counts.reduce((a, b) => a + b, 1);
  return {
    question: poll.question,
    answers: poll.answers.map(({ answer }, index) => {
      const active = answer === choice;
      const count = counts[index] + Number(active);
      return {
        answer,
        count,
        percent: Math.round((100 * count) / total),
        isCurrentAccountAnswer: active,
      };
    }),
  };
}
