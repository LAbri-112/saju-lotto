// Online conditional log-linear model on unordered six-number sets.
// Hyperparameters and the calendar seed are fixed independently of the outcomes.
const balls = Array.from({ length: 45 }, (_, i) => i + 1);
const take = 6;
const warmup = 50;
const maxTickets = 10;
const prevalence = take / balls.length;

function features(history) {
  const short = Array(46).fill(0);
  const long = Array(46).fill(0);
  const gap = Array(46).fill(history.length);
  history.forEach((row, i) => {
    for (const n of row.numbers) {
      if (i >= history.length - 10) short[n]++;
      long[n]++;
      gap[n] = history.length - i - 1;
    }
  });
  const standardized = (hits, size) => (hits - size * prevalence) /
    Math.sqrt(Math.max(1, size * prevalence * (1 - prevalence)));
  return balls.map(n => [
    standardized(short[n], Math.min(10, history.length)),
    standardized(long[n], history.length),
    (Math.min(25, gap[n]) - 7) / 7,
  ].map(value => Math.max(-3, Math.min(3, value))));
}

// table[i][k] is the summed weight of all k-ball sets from indices i onward.
function suffixWeights(weights) {
  const table = Array.from({ length: weights.length + 1 }, () => [1, 0, 0, 0, 0, 0, 0]);
  for (let i = weights.length - 1; i >= 0; i--) {
    for (let k = 1; k <= take; k++) {
      table[i][k] = table[i + 1][k] + weights[i] * table[i + 1][k - 1];
    }
  }
  return table;
}

function ballWeights(x, beta) {
  return x.map(row => Math.exp(row.reduce((sum, value, j) => sum + value * beta[j], 0)));
}

function update(beta, x, weights, outcome, step) {
  const right = suffixWeights(weights);
  const left = suffixWeights([...weights].reverse());
  const winning = new Set(outcome);
  const gradient = beta.map(value => -0.02 * value);
  for (let i = 0; i < weights.length; i++) {
    let others = 0;
    for (let k = 0; k < take; k++) {
      others += left[weights.length - i][k] * right[i + 1][take - 1 - k];
    }
    const marginal = weights[i] * others / right[0][take];
    const error = (Number(winning.has(i + 1)) - marginal) / take;
    x[i].forEach((value, j) => { gradient[j] += value * error; });
  }
  const rate = 0.08 / Math.sqrt(1 + step / warmup);
  return beta.map((value, i) => Math.max(-0.65, Math.min(0.65, value + rate * gradient[i])));
}

function dayOffset(date, offset) {
  return new Date(Date.parse(date + "T00:00:00Z") + offset * 86400000).toISOString().slice(0, 10);
}

function generator(date, round) {
  let seed = (Number(date.replaceAll("-", "")) ^ Math.imul(round, 2654435761)) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ seed >>> 15, seed | 1);
    x ^= x + Math.imul(x ^ x >>> 7, x | 61);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}

function issueWeek(weights, round, drawDate) {
  const pool = [...balls].sort((a, b) => weights[b - 1] - weights[a - 1] || a - b).slice(0, 25);
  const ranked = pool.map(n => weights[n - 1]);
  const table = suffixWeights(ranked);
  const days = Array.from({ length: 7 }, (_, weekday) => {
    const date = dayOffset(drawDate, weekday - 6);
    const random = generator(date, round);
    const distinct = new Map();
    for (let attempt = 0; distinct.size < maxTickets && attempt < 100; attempt++) {
      const ticket = [];
      for (let i = 0; ticket.length < take && i < pool.length; i++) {
        const k = take - ticket.length;
        const include = ranked[i] * table[i + 1][k - 1] / table[i][k];
        if (pool.length - i === k || random() < include) ticket.push(pool[i]);
      }
      ticket.sort((a, b) => a - b);
      distinct.set(ticket.join("-"), ticket);
    }
    // Deterministic completion even if repeated draws exhausted the retry budget.
    for (let i = take - 1; distinct.size < maxTickets; i++) {
      const ticket = [...pool.slice(0, take - 1), pool[i]].sort((a, b) => a - b);
      distinct.set(ticket.join("-"), ticket);
    }
    return { date, tickets: [...distinct.values()] };
  });
  return { pool, days };
}

export function firstPrizeForecast(draws) {
  if (!draws.length) throw new Error("A dated result is required for the first-prize forecast.");
  let beta = [0, 0, 0];
  const wins = Array.from({ length: 7 }, () => Array(maxTickets).fill(0));
  for (const [i, result] of draws.entries()) {
    const x = features(draws.slice(Math.max(0, i - warmup), i));
    const weights = ballWeights(x, beta);
    if (i >= warmup) {
      const { days } = issueWeek(weights, result.draw, result.date);
      const winningKey = [...result.numbers].sort((a, b) => a - b).join("-");
      days.forEach((day, weekday) => day.tickets.forEach((ticket, j) => {
        if (ticket.join("-") === winningKey) wins[weekday][j]++;
      }));
    }
    // Only now is this result available for training future recommendations.
    beta = update(beta, x, weights, result.numbers, i);
  }
  const latest = draws.at(-1);
  const targetDate = dayOffset(latest.date, 7);
  const { pool, days } = issueWeek(ballWeights(features(draws.slice(-warmup)), beta), latest.draw + 1, targetDate);
  return { version: 1, basisRound: latest.draw, basisDate: latest.date, targetRound: latest.draw + 1, targetDate,
    trainingDraws: draws.length, pool, days, test: { fromRound: draws[warmup]?.draw ?? null,
      throughRound: latest.draw, rounds: Math.max(0, draws.length - warmup), wins } };
}
