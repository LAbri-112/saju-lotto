import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { runAppEngine } from "./backtest-model.mjs";

const windowSize = 50;

function birthGrid() {
  const births = [];
  for (let year = 1962; year <= 1981; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let sample = 0; sample < 3; sample += 1) {
        const day = 1 + ((year - 1962) * 7 + month * 3 + sample * 9) % 28;
        const hour = 2 * ((year - 1962 + month + sample * 4) % 12);
        const date = [year, month, day].map((part) => String(part).padStart(2, "0")).join("-");
        for (const gender of ["female", "male"]) births.push({ date, hour, gender });
      }
    }
  }
  return births;
}

const elements = ["wood", "fire", "earth", "metal", "water"];
const cycleElements = [null, ...elements.flatMap((stemElement) =>
  elements.map((branchElement) => ({ stemElement, branchElement })))];

// A number's score is fixed history / 2 + date-and-cycle fit / 4 + natal fit / 4.
// The natal term lies in [0, 1/4] for every possible birth, including ties.
// Count outsiders that strictly beat the weakest winning ball even at those bounds.
function minimumOutsidersAboveWinner(api, context, winning) {
  const outsiders = Array.from({ length: 45 }, (_, i) => i + 1).filter((n) => !winning.includes(n));
  const limit = api.poolSize - winning.length;
  let minimum = outsiders.length;
  for (const pillar of cycleElements) {
    const dateFit = api.drawFlowFit(context, pillar);
    const lowerBound = (n) => context.stat[n] / 2 + dateFit[n] / 4;
    const upper = Math.min(...winning.map((n) => lowerBound(n) + 0.25));
    const higher = outsiders.filter((n) => lowerBound(n) > upper + 1e-10).length;
    minimum = Math.min(minimum, higher);
    if (minimum <= limit) break;
  }
  return minimum;
}

export async function auditReferencePatterns(draws) {
  const [app, terms] = await Promise.all(["app.js", "data/solar-terms.js"].map((file) =>
    readFile(new URL("../" + file, import.meta.url), "utf8")));
  const assets = { window: {} };
  vm.runInNewContext(terms, assets);
  const api = runAppEngine(app, { draws: [] }, {}, null, { solarTerms: assets.window.SAJU_SOLAR_TERMS });
  const profiles = birthGrid().map((birth) => ({ birth, chart: api.buildReferenceChart(birth), hitRounds: [] }));
  let leader = profiles[0];
  const impossibleRounds = [];
  const prospective = { hits: 0, first: 0, second: 0 };
  for (const [i, draw] of draws.entries()) {
    const prior = draws.slice(Math.max(0, i - windowSize), i);
    const context = api.topTwoDrawContext(prior, windowSize, draw.date);
    const minimum = minimumOutsidersAboveWinner(api, context, draw.numbers);
    if (minimum + draw.numbers.length > api.poolSize) {
      impossibleRounds.push({ round: draw.draw, date: draw.date, minimumOutsiders: minimum });
    }
    const priorLeader = leader;
    let best = profiles[0];
    for (const profile of profiles) {
      const { values } = api.chartNumberScores(profile.chart, context);
      const pool = api.candidatePool(values);
      const hit = draw.numbers.every((number) => pool.includes(number));
      if (hit) profile.hitRounds.push(draw.draw);
      else if (!profile.firstMiss) profile.firstMiss = draw.draw;
      if (profile === priorLeader && hit) prospective.hits += 1;
      // Stable birth-grid order breaks ties before any subsequent outcome exists.
      if (profile.hitRounds.length > best.hitRounds.length) best = profile;
    }
    const replay = api.buildTopTwoRecommendation(priorLeader.chart, prior, windowSize, 5, draw.date);
    for (const { numbers } of replay.items) {
      const matches = numbers.filter((number) => draw.numbers.includes(number)).length;
      if (matches === 6) prospective.first += 1;
      if (matches === 5 && numbers.includes(draw.bonus)) prospective.second += 1;
    }
    leader = best;
  }
  return {
    profiles: profiles.length, windowSize, poolSize: api.poolSize, rounds: draws.length,
    firstRound: draws[0].draw, lastRound: draws.at(-1).draw, lastDate: draws.at(-1).date,
    perfect: profiles.filter((profile) => profile.hitRounds.length === draws.length).length,
    tiedBest: profiles.filter((profile) => profile.hitRounds.length === leader.hitRounds.length).length,
    best: { birth: leader.birth, hits: leader.hitRounds.length, hitRounds: leader.hitRounds, firstMiss: leader.firstMiss ?? null },
    impossibleRounds, prospective,
  };
}
