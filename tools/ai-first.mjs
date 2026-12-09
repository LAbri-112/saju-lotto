// Online conditional log-linear model on all unordered seven-ball draws (six main plus bonus).
// Hyperparameters and weekday allocation are fixed independently of the outcomes.
const balls = Array.from({ length: 45 }, (_, i) => i + 1);
const ticketSize = 6;
const drawSize = 7;
const allDrawSets = 45_379_620; // C(45, 7)
const warmup = 50;
const maxTickets = 10;
const prevalence = drawSize / balls.length;

function features(history) {
  const short = Array(46).fill(0);
  const long = Array(46).fill(0);
  const gap = Array(46).fill(history.length);
  history.forEach((row, i) => {
    for (const n of [...row.numbers, row.bonus]) {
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
  const table = Array.from({ length: weights.length + 1 }, () => [1, 0, 0, 0, 0, 0, 0, 0]);
  for (let i = weights.length - 1; i >= 0; i--) {
    for (let k = 1; k <= drawSize; k++) {
      table[i][k] = table[i + 1][k] + weights[i] * table[i + 1][k - 1];
    }
  }
  return table;
}

function ballWeights(x, beta) {
  return x.map(row => Math.exp(row.reduce((sum, value, j) => sum + value * beta[j], 0)));
}

function update(beta, x, weights, right, outcome, step) {
  const left = suffixWeights([...weights].reverse());
  const winning = new Set(outcome);
  const gradient = beta.map(value => -0.02 * value);
  for (let i = 0; i < weights.length; i++) {
    let others = 0;
    for (let k = 0; k < drawSize; k++) {
      others += left[weights.length - i][k] * right[i + 1][drawSize - 1 - k];
    }
    const marginal = weights[i] * others / right[0][drawSize];
    const error = (Number(winning.has(i + 1)) - marginal) / drawSize;
    x[i].forEach((value, j) => { gradient[j] += value * error; });
  }
  const rate = 0.08 / Math.sqrt(1 + step / warmup);
  return beta.map((value, i) => Math.max(-0.65, Math.min(0.65, value + rate * gradient[i])));
}

function dayOffset(date, offset) {
  return new Date(Date.parse(date + "T00:00:00Z") + offset * 86400000).toISOString().slice(0, 10);
}

// Each increasing list of six pool indices fits in 30 bits. The code is also a
// deterministic lexicographic tie-breaker for equal-weight combinations.
function indexCode(indices) {
  return indices.reduce((code, index) => code * 32 + index, 0);
}

function precedes(a, b) {
  return a.mass > b.mass || (a.mass === b.mass && a.code < b.code);
}

class TicketQueue {
  heap = [];

  push(ticket) {
    let i = this.heap.length;
    this.heap.push(ticket);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!precedes(ticket, this.heap[parent])) break;
      this.heap[i] = this.heap[parent];
      i = parent;
    }
    this.heap[i] = ticket;
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (!this.heap.length) return top;
    let i = 0;
    while (2 * i + 1 < this.heap.length) {
      let child = 2 * i + 1;
      if (child + 1 < this.heap.length && precedes(this.heap[child + 1], this.heap[child])) child++;
      if (!precedes(this.heap[child], last)) break;
      this.heap[i] = this.heap[child];
      i = child;
    }
    this.heap[i] = last;
    return top;
  }
}

// A ticket wins a top-two prize in its 39 seven-ball supersets. Under the
// model their total mass, up to the common normalizer, is product(T) * sum(outside T).
// Replacing any member with a lighter ball cannot increase this mass. Starting
// at the highest six, we can therefore enumerate in descending priority.
export function issueWeek(weights, round, drawDate) {
  const pool = [...balls].sort((a, b) => weights[b - 1] - weights[a - 1] || a - b).slice(0, 25);
  const ranked = pool.map(n => weights[n - 1]);
  const total = weights.reduce((a, b) => a + b, 0);
  const seen = new Set();
  const queue = new TicketQueue();
  function enqueue(indices) {
    const code = indexCode(indices);
    if (seen.has(code)) return;
    seen.add(code);
    let product = 1;
    let sum = 0;
    for (const i of indices) {
      product *= ranked[i];
      sum += ranked[i];
    }
    queue.push({ code, indices, mass: product * (total - sum) });
  }
  enqueue([0, 1, 2, 3, 4, 5]);
  const assigned = new Set();
  const days = Array.from({ length: 7 }, (_, i) => ({ date: dayOffset(drawDate, i - 6), tickets: [] }));
  for (let accepted = 0; accepted < days.length * maxTickets;) {
    const { indices } = queue.pop();
    for (let i = 0; i < ticketSize; i++) {
      if (indices[i] + 1 >= (indices[i + 1] ?? pool.length)) continue;
      const next = indices.slice();
      next[i]++;
      enqueue(next);
    }
    // A shared five-number subset is exactly the condition for two tickets'
    // winning seven-ball sets to intersect. Apply across all days in the round.
    const fives = indices.map((_, skip) => indexCode(indices.filter((_, i) => i !== skip)));
    if (fives.some(code => assigned.has(code))) continue;
    fives.forEach(code => assigned.add(code));
    const weekday = (round + accepted) % days.length;
    days[weekday].tickets.push(indices.map(i => pool[i]).sort((a, b) => a - b));
    accepted++;
  }
  return { pool, days };
}

export function topTwoPrizeForecast(draws) {
  if (!draws.length) throw new Error("A dated result is required for the AI forecast.");
  let beta = [0, 0, 0];
  let logLossSum = 0;
  const counts = () => Array.from({ length: 7 }, () => Array(maxTickets).fill(0));
  const first = counts();
  const second = counts();
  for (const [i, result] of draws.entries()) {
    const x = features(draws.slice(Math.max(0, i - warmup), i));
    const weights = ballWeights(x, beta);
    const right = suffixWeights(weights);
    const outcome = [...result.numbers, result.bonus];
    if (outcome.length !== drawSize || new Set(outcome).size !== drawSize ||
        !outcome.every(n => Number.isInteger(n) && n >= 1 && n <= 45)) {
      throw new Error("Expected six distinct main numbers and a separate bonus for draw " + result.draw);
    }
    if (i >= warmup) {
      const { days } = issueWeek(weights, result.draw, result.date);
      logLossSum += Math.log(right[0][drawSize]) - outcome.reduce((sum, n) => sum + Math.log(weights[n - 1]), 0);
      const drawn = new Set(outcome);
      days.forEach((day, weekday) => day.tickets.forEach((ticket, j) => {
        if (!ticket.every(n => drawn.has(n))) return;
        const prize = ticket.includes(result.bonus) ? second : first;
        prize[weekday][j]++;
      }));
    }
    beta = update(beta, x, weights, right, outcome, i);
  }
  const latest = draws.at(-1);
  const targetDate = dayOffset(latest.date, 7);
  const { pool, days } = issueWeek(ballWeights(features(draws.slice(-warmup)), beta), latest.draw + 1, targetDate);
  const rounds = Math.max(0, draws.length - warmup);
  return { version: 2, basisRound: latest.draw, basisDate: latest.date, targetRound: latest.draw + 1, targetDate,
    trainingDraws: draws.length, pool, days, test: { fromRound: draws[warmup]?.draw ?? null,
      throughRound: latest.draw, rounds, first, second, modelLogLoss: rounds ? logLossSum / rounds : null,
      uniformLogLoss: Math.log(allDrawSets) } };
}
