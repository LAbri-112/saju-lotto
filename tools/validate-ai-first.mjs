import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { firstPrizeForecast } from "./ai-first.mjs";

const readData = async (name) => JSON.parse(await readFile(new URL("../data/" + name, import.meta.url), "utf8"));
const [dataset, profile] = await Promise.all([readData("lotto-results.json"), readData("lotto-recall-profile.json")]);
const report = profile.aiFirst;
assert.deepEqual(firstPrizeForecast(dataset.draws), report, "Published AI forecast must match the source history");
assert.equal(report.targetRound, dataset.latestDraw + 1);
assert.equal(report.test.rounds, dataset.draws.length - 50);
assert.equal(report.days.length, 7);
assert.equal(new Set(report.pool).size, 25);
assert.ok(report.pool.every(n => Number.isInteger(n) && n >= 1 && n <= 45));
assert.equal(report.days[6].date, report.targetDate);
for (const [weekday, day] of report.days.entries()) {
  assert.equal(new Date(day.date + "T00:00:00Z").getUTCDay(), weekday);
  assert.equal(new Set(day.tickets.map(row => row.join("-"))).size, 10);
  for (const row of day.tickets) {
    assert.equal(row.length, 6);
    assert.equal(new Set(row).size, 6);
    assert.ok(row.every(n => report.pool.includes(n)));
  }
}

const prefix = dataset.draws.slice(0, 55);
const before = firstPrizeForecast(prefix);
const ticket = before.days[4].tickets[4];
const outside = Array.from({ length: 45 }, (_, i) => i + 1).find(n => !ticket.includes(n));
for (const [numbers, bonus, expected] of [
  [ticket, outside, 1],
  [[...ticket.slice(0, 5), outside], ticket[5], 0],
]) {
  const next = { date: before.targetDate, draw: before.targetRound, numbers, bonus };
  const after = firstPrizeForecast([...prefix, next]);
  assert.equal(after.test.wins[4][4] - before.test.wins[4][4], expected);
  for (const [weekday, day] of before.days.entries()) {
    for (const [i, row] of day.tickets.entries()) {
      const isWinner = Number(row.every(n => numbers.includes(n)));
      assert.equal(after.test.wins[weekday][i] - before.test.wins[weekday][i], isWinner);
    }
  }
}
const alteredBonus = prefix.map(draw => ({ ...draw, bonus: undefined }));
assert.deepEqual(firstPrizeForecast(alteredBonus), before, "Bonus balls must not influence training or prizes");
const relabelled = prefix.map(draw => ({ ...draw, numbers: draw.numbers.map(n => n % 45 + 1) }));
assert.notDeepEqual(firstPrizeForecast(relabelled).pool, before.pool, "Main numbers must influence the model");

console.log(`AI first-prize validation passed: ${report.test.rounds} prior-only rounds, 7 daily batches, 1–10 games.`);
