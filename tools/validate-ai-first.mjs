import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { issueWeek, topTwoPrizeForecast } from "./ai-first.mjs";

const readData = async (name) => JSON.parse(await readFile(new URL("../data/" + name, import.meta.url), "utf8"));
const [dataset, profile] = await Promise.all([readData("lotto-results.json"), readData("lotto-recall-profile.json")]);
const report = profile.aiFirst;
const balls = Array.from({ length: 45 }, (_, i) => i + 1);

assert.deepEqual(topTwoPrizeForecast(dataset.draws), report, "Published AI forecast must match the source history");
assert.equal(report.version, 2);
assert.equal(report.targetRound, dataset.latestDraw + 1);
assert.equal(report.test.rounds, dataset.draws.length - 50);
assert.equal(report.test.fromRound, dataset.draws[50].draw);
assert.equal(report.test.throughRound, dataset.latestDraw);
assert.equal(report.test.uniformLogLoss, Math.log(45_379_620));
assert.ok(Number.isFinite(report.test.modelLogLoss) && report.test.modelLogLoss > 0);
assert.equal(report.days.length, 7);
assert.equal(new Set(report.pool).size, 25);
assert.ok(report.pool.every(n => balls.includes(n)));
assert.equal(report.days[6].date, report.targetDate);

const covered = new Set();
for (const [weekday, day] of report.days.entries()) {
  assert.equal(new Date(day.date + "T00:00:00Z").getUTCDay(), weekday);
  assert.equal(day.tickets.length, 10);
  for (const [i, ticket] of day.tickets.entries()) {
    assert.equal(ticket.length, 6);
    assert.equal(new Set(ticket).size, 6);
    assert.ok(ticket.every(n => report.pool.includes(n)));
    for (const n of balls.filter(n => !ticket.includes(n))) {
      covered.add([...ticket, n].sort((a, b) => a - b).join(","));
    }
    assert.equal(covered.size, (10 * weekday + i + 1) * 39, "Each ticket must add 39 new winning draw sets");
  }
}

// Compare the priority queue with an independent exhaustive ranking of C(25,6) tickets.
const weights = balls.map(n => Math.exp(0.3 * Math.sin(n * 1.16) + 0.08 * Math.cos(n * 0.25)));
const round = 57;
const sample = issueWeek(weights, round, "2004-01-03");
const pool = balls.slice().sort((a, b) => weights[b - 1] - weights[a - 1]).slice(0, 25);
assert.deepEqual(sample.pool, pool);
const ranked = [];
function enumerate(ticket, start) {
  if (ticket.length === 6) {
    const product = ticket.reduce((mass, n) => mass * weights[n - 1], 1);
    const mass = balls.reduce((sum, n) => ticket.includes(n) ? sum : sum + product * weights[n - 1], 0);
    ranked.push({ ticket: [...ticket].sort((a, b) => a - b), mass });
    return;
  }
  for (let i = start; i <= pool.length - (6 - ticket.length); i++) {
    enumerate([...ticket, pool[i]], i + 1);
  }
}
enumerate([], 0);
assert.equal(ranked.length, 177100);
ranked.sort((a, b) => b.mass - a.mass);
const accepted = [];
for (const { ticket } of ranked) {
  if (accepted.some(other => ticket.filter(n => other.includes(n)).length >= 5)) continue;
  const i = accepted.length;
  assert.deepEqual(ticket, sample.days[(round + i) % 7].tickets[Math.floor(i / 7)]);
  accepted.push(ticket);
  if (accepted.length === 70) break;
}
assert.equal(accepted.length, 70);

// A controlled next draw proves the pre-draw recommendation and the two prize counts agree.
const prefix = dataset.draws.slice(0, 55);
const before = topTwoPrizeForecast(prefix);
const ticket = before.days[4].tickets[4];
const [a, b, c] = balls.filter(n => !ticket.includes(n));
for (const [numbers, bonus, expectedFirst, expectedSecond] of [
  [ticket, a, 1, 0],
  [[...ticket.slice(0, 5), a], ticket[5], 0, 1],
  [[...ticket.slice(0, 5), a], b, 0, 0],
  [[...ticket.slice(0, 4), a, b], ticket[5], 0, 0],
  [[...ticket.slice(0, 3), a, b, c], ticket[5], 0, 0],
]) {
  const next = { date: before.targetDate, draw: before.targetRound, numbers, bonus };
  const after = topTwoPrizeForecast([...prefix, next]);
  assert.equal(after.test.first[4][4] - before.test.first[4][4], expectedFirst);
  assert.equal(after.test.second[4][4] - before.test.second[4][4], expectedSecond);
  for (const [weekday, day] of before.days.entries()) {
    for (const [i, row] of day.tickets.entries()) {
      const matches = row.filter(n => numbers.includes(n)).length;
      assert.equal(after.test.first[weekday][i] - before.test.first[weekday][i], Number(matches === 6));
      assert.equal(after.test.second[weekday][i] - before.test.second[weekday][i], Number(matches === 5 && row.includes(bonus)));
    }
  }
}

for (const bonus of [undefined, 0, 46, prefix[0].numbers[0]]) {
  assert.throws(() => topTwoPrizeForecast([{ ...prefix[0], bonus }]), /separate bonus/);
}
const altered = prefix.map(row => ({ ...row, bonus: balls.find(n => n !== row.bonus && !row.numbers.includes(n)) }));
assert.notDeepEqual(topTwoPrizeForecast(altered).days, before.days, "Bonus history must influence the model");
const swapped = prefix.map(row => ({ ...row, numbers: [...row.numbers.slice(1), row.bonus], bonus: row.numbers[0] }));
const swappedReport = topTwoPrizeForecast(swapped);
assert.deepEqual(swappedReport.days, before.days, "A draw's seven balls define the common top-two objective");
assert.ok(Math.abs(swappedReport.test.modelLogLoss - before.test.modelLogLoss) < 1e-12);
console.log(`AI top-two validation passed: ${report.test.rounds} prior-only rounds, 70 tickets, ${covered.size} distinct winning draw sets.`);
