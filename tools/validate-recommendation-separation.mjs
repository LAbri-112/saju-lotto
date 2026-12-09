import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runAppEngine } from "./backtest-model.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

async function readJson(path) {
  return JSON.parse(await readFile(resolve(root, path), "utf8"));
}

function ticketsFrom(result) {
  return Array.from(result.items, (item) => Array.from(item.numbers));
}

function topTwoPrize(ticket, main, bonus) {
  const matches = ticket.filter((number) => main.includes(number)).length;
  if (matches === 6) return 1;
  if (matches === 5 && ticket.includes(bonus)) return 2;
  return null;
}

function sevenBallSets(ticket) {
  const sets = new Set();
  for (let outside = 1; outside <= 45; outside += 1) {
    if (ticket.includes(outside)) continue;
    sets.add([...ticket, outside].sort((a, b) => a - b).join("-"));
  }
  return sets;
}

function assertCoverage(result, count) {
  const tickets = ticketsFrom(result);
  const pool = new Set(result.pool);
  assert.equal(result.pool.length, 25);
  assert.equal(pool.size, 25);
  assert.ok(tickets.flat().every((n) => pool.has(n)));
  const covered = new Set();
  let maxOverlap = 0;
  assert.equal(tickets.length, count);
  for (const [index, ticket] of tickets.entries()) {
    assert.equal(ticket.length, 6);
    assert.equal(new Set(ticket).size, 6);
    assert.ok(ticket.every((number) => Number.isInteger(number) && number >= 1 && number <= 45));
    for (const other of tickets.slice(0, index)) {
      const overlap = ticket.filter((number) => other.includes(number)).length;
      maxOverlap = Math.max(maxOverlap, overlap);
    }
    for (const outcome of sevenBallSets(ticket)) covered.add(outcome);
  }
  assert.ok(maxOverlap <= 4);
  assert.equal(maxOverlap, result.maxOverlap);
  assert.equal(covered.size, count * 39);
  assert.equal(result.coveredDrawSets, covered.size);
  assert.equal(result.totalDrawSets, 45_379_620);
}

function assertOfficialPrizeRule(ticket) {
  const covered = sevenBallSets(ticket);
  const outsiders = Array.from({ length: 45 }, (_, i) => i + 1).filter((number) => !ticket.includes(number));
  function check(main, bonus, expectedPrize) {
    assert.equal(topTwoPrize(ticket, main, bonus), expectedPrize);
    assert.equal(covered.has([...main, bonus].sort((a, b) => a - b).join("-")), expectedPrize !== null);
  }
  check(ticket, outsiders[0], 1);
  for (let bonusIndex = 0; bonusIndex < 6; bonusIndex += 1) {
    const five = ticket.filter((_, index) => index !== bonusIndex);
    const main = [...five, outsiders[0]];
    check(main, ticket[bonusIndex], 2);
    check(main, outsiders[1], null);
    check([...five.slice(0, 4), outsiders[0], outsiders[1]], ticket[bonusIndex], null);
  }
}

function runWalkForward(appSource, draws, referenceData) {
  const profile = {
    birthDate: "1973-12-05", birthTime: "13:00", birthCalendar: "solar",
    birthGender: "female", birthPlace: "busan", timeCorrection: true, mode: "balance",
  };
  const windowSize = 50;
  const gamesPerDraw = 5;
  assert.ok(draws.length > windowSize, "과거 50회와 평가할 회차가 필요합니다.");
  // Draw history is supplied to the generator separately for each target.
  const api = runAppEngine(appSource, { draws: [] }, profile, null, referenceData);
  const chart = api.buildSajuProfile();
  let firstPrizes = 0;
  let secondPrizes = 0;
  for (let index = windowSize; index < draws.length; index += 1) {
    const target = draws[index];
    const history = draws.slice(index - windowSize, index);
    const result = api.buildTopTwoRecommendation(chart, history, windowSize, gamesPerDraw, target.date);
    assert.equal(result.history.count, windowSize);
    assert.equal(result.history.lastRound, target.draw - 1);
    assert.equal(result.items.length, gamesPerDraw);
    for (const { numbers } of result.items) {
      const prize = topTwoPrize(numbers, target.numbers, target.bonus);
      if (prize === 1) firstPrizes += 1;
      if (prize === 2) secondPrizes += 1;
    }
  }
  const testedDraws = draws.length - windowSize;
  return {
    profile, windowSize, gamesPerDraw, fromDraw: draws[windowSize].draw, toDraw: draws.at(-1).draw,
    fromDate: draws[windowSize].date, toDate: draws.at(-1).date, testedDraws,
    games: testedDraws * gamesPerDraw, firstPrizes, secondPrizes,
  };
}

function pensionSignature(api) {
  const result = api.generatePensionRecommendations();
  return {
    result,
    signature: Array.from(
      result.items,
      (item) => `${item.group}-${Array.from(item.digits).join("")}`,
    ),
  };
}

async function main() {
  const [appSource, dataset, recallProfile, pensionResults, solarTerms, classicalSources, expertRules] = await Promise.all([
    readFile(resolve(root, "app.js"), "utf8"),
    readJson("data/lotto-results.json"),
    readJson("data/lotto-recall-profile.json"),
    readJson("data/pension-results.json"),
    readJson("data/solar-terms.json"),
    readJson("data/saju-classical-sources.json"),
    readJson("data/saju-expert-rules.json"),
  ]);
  const referenceData = { pensionResults, solarTerms, classicalSources, expertRules };

  const common = {
    birthTime: "13:00",
    birthBranch: "7",
    unknownTime: false,
    recentWindow: 50,
    setCount: 5,
    minScore: 80,
    topOnly: true,
    walkRange: 10,
    candidatePoolSize: "7600",
    pensionSetCount: 5,
    pensionMode: "set",
  };
  const first = runAppEngine(appSource, dataset, {
    ...common,
    birthDate: "1998-08-27",
    birthGender: "male",
    birthPlace: "seoul",
    sajuWeight: 0,
    mode: "balance",
    modeLabel: "중화 보완형",
  }, recallProfile, referenceData);
  const second = runAppEngine(appSource, dataset, {
    ...common,
    birthDate: "1973-12-05",
    birthGender: "female",
    birthPlace: "busan",
    sajuWeight: 100,
    mode: "wealth",
    modeLabel: "재성 강화형",
  }, recallProfile, referenceData);

  const knownDraw = { draw: 1253, date: "2026-12-05" };
  for (const [at, round, date] of [
    ["2026-12-12T19:59:59+09:00", 1254, "2026-12-12"],
    ["2026-12-12T20:00:00+09:00", 1255, "2026-12-19"],
    ["2027-01-01T12:00:00+09:00", 1257, "2027-01-02"],
  ]) {
    const target = first.nextLottoTarget(knownDraw, new Date(at));
    assert.equal(target.round, round);
    assert.equal(target.date, date);
  }
  const record = recallProfile.referencePattern;
  const sample = record.best.birth;
  const targetDate = first.nextLottoTarget(dataset.draws.at(-1)).date;
  const referenceTickets = (api) => api.buildTopTwoRecommendation(
    api.buildReferenceChart(sample), dataset.draws, record.windowSize, 5, targetDate);
  const one = referenceTickets(first);
  const two = referenceTickets(second);
  assert.deepEqual(Array.from(one.pool), Array.from(two.pool));
  assert.deepEqual(ticketsFrom(one), ticketsFrom(two));
  const matchingPerson = runAppEngine(appSource, dataset, {
    ...common, birthDate: sample.date, birthTime: String(sample.hour).padStart(2, "0") + ":00",
    birthGender: sample.gender, birthPlace: "unknown", timeCorrection: false, mode: "balance",
  }, recallProfile, referenceData);
  const personal = matchingPerson.buildTopTwoRecommendation(matchingPerson.buildSajuProfile(),
    dataset.draws, record.windowSize, 5, targetDate);
  assert.deepEqual(Array.from(personal.pool), Array.from(one.pool));
  assert.deepEqual(ticketsFrom(personal), ticketsFrom(one));

  const drawDate = "2024-02-10";
  const history = dataset.draws.filter((draw) => draw.date < drawDate).slice(-100);
  assert.equal(history.length, 100);
  const firstChart = first.buildSajuProfile("balance");
  const secondChart = second.buildSajuProfile("balance");
  const recommend = (chart, source, count) => first.buildTopTwoRecommendation(chart, source, 20, count, drawDate);
  for (let count = 1; count <= 10; count += 1) assertCoverage(recommend(firstChart, history, count), count);
  const firstResult = recommend(firstChart, history, 5);
  const firstTickets = ticketsFrom(firstResult);
  assertOfficialPrizeRule(firstTickets[0]);
  assert.equal(firstResult.target.day.name, "갑진", "2024-02-10 추첨일 일진");
  const nextWeek = first.buildTopTwoRecommendation(firstChart, history, 20, 5, "2024-02-17");
  assert.equal(nextWeek.target.day.name, "신해");
  assert.notDeepEqual(
    Array.from(nextWeek.scores.slice(1), (item) => item.sajuScore),
    Array.from(firstResult.scores.slice(1), (item) => item.sajuScore),
    "같은 출생 명식에서도 추첨일의 기운이 달라져야 합니다.",
  );
  const expectedHits = Array(46).fill(0);
  for (const draw of history.slice(-20)) {
    for (const number of [...draw.numbers, draw.bonus]) expectedHits[number] += 1;
  }
  assert.deepEqual(Array.from(firstResult.scores.slice(1), (item) => item.hits), expectedHits.slice(1),
    "역대 1·2등 번호 흐름은 본번호와 보너스를 모두 집계해야 합니다.");
  const onOrAfterDraw = dataset.draws.filter((draw) => draw.date >= drawDate).slice(0, 30);
  assert.equal(onOrAfterDraw[0].date, drawDate);
  assert.deepEqual(
    ticketsFrom(recommend(firstChart, [...history, ...onOrAfterDraw], 5)), firstTickets,
    "목표 회차와 이후의 당첨번호가 추천에 반영되면 안 됩니다.",
  );
  assert.deepEqual(ticketsFrom(recommend(firstChart, history, 5)), firstTickets, "동일 입력의 추천 재현성");
  assert.notDeepEqual(ticketsFrom(recommend(secondChart, history, 5)), firstTickets, "사주 기운이 동률 후보 선택에 반영되어야 합니다.");
  const differentTrend = history.map((draw, index) => index < history.length - 20
    ? draw
    : { ...draw, numbers: [31, 32, 33, 34, 35, 36], bonus: 37 });
  assert.notDeepEqual(ticketsFrom(recommend(firstChart, differentTrend, 5)), firstTickets, "최근 회차 흐름이 동률 후보 선택에 반영되어야 합니다.");
  const firstPension = pensionSignature(first);
  const secondPension = pensionSignature(second);
  assert.deepEqual(
    secondPension.signature,
    firstPension.signature,
    `출생정보와 사주 설정이 달라도 연금복권 수동 추천은 같아야 합니다.\nfirst=${JSON.stringify(firstPension.signature)}\nsecond=${JSON.stringify(secondPension.signature)}`,
  );
  assert.equal(firstPension.result.items.length, 5, "연금복권은 정확히 5장만 추천해야 합니다.");
  assert.equal(firstPension.result.candidateCount, 5, "사용자에게 보이는 연금복권 후보 수는 5개여야 합니다.");

  const beforeReroll = [...firstPension.signature];
  const replaced = first.replaceSoldPensionRecommendation(firstPension.result, 2);
  const afterReroll = Array.from(
    firstPension.result.items,
    (item) => `${item.group}-${Array.from(item.digits).join("")}`,
  );
  assert.equal(replaced, true, "판매 완료 번호는 다음 통계 순위 후보로 교체되어야 합니다.");
  assert.equal(afterReroll.length, 5, "개별 교체 뒤에도 추천은 5장이어야 합니다.");
  assert.equal(afterReroll[0], beforeReroll[0], "교체하지 않은 첫 번째 번호는 유지되어야 합니다.");
  assert.equal(afterReroll[1], beforeReroll[1], "교체하지 않은 두 번째 번호는 유지되어야 합니다.");
  assert.notEqual(afterReroll[2], beforeReroll[2], "판매 완료로 표시한 번호만 바뀌어야 합니다.");
  assert.equal(afterReroll[3], beforeReroll[3], "교체하지 않은 네 번째 번호는 유지되어야 합니다.");
  assert.equal(afterReroll[4], beforeReroll[4], "교체하지 않은 다섯 번째 번호는 유지되어야 합니다.");
  assert.equal(new Set(afterReroll).size, 5, "교체 번호는 현재 5장과 중복되면 안 됩니다.");

  process.stdout.write(
    `${JSON.stringify({
      ok: true,
      topTwoCountsVerified: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      fiveGamesCoveredDrawSets: 195,
      pensionRecommendations: beforeReroll,
      pensionAfterSoldReroll: afterReroll,
      walkForward: process.argv.includes("--walk-forward") ? runWalkForward(appSource, dataset.draws, referenceData) : undefined,
    }, null, 2)}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error.message}\n`);
  process.exit(1);
});
