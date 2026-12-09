(function () {
  const NUMBER_COUNT = 45;
  const TICKET_SIZE = 6;
  // All unordered sets of six main numbers and one bonus number: C(45, 7).
  const DRAW_SET_COUNT = 45_379_620;

  const numbers = Array.from({ length: NUMBER_COUNT }, (_, i) => i + 1);
  const poolSize = 25;

  function candidatePool(values) {
    return numbers.slice().sort((a, b) => values[b] - values[a] || a - b).slice(0, poolSize);
  }

  function select(scores, count, pool = numbers) {
    if (!Number.isInteger(count) || count < 1 || count > 10) {
      throw new RangeError("Select between 1 and 10 Lotto 6/45 games.");
    }
    const candidates = pool.map((number) => {
      const score = scores[number]?.score;
      if (!Number.isFinite(score) || score < 0 || score > 1) {
        throw new RangeError(`Invalid preference score for number ${number}.`);
      }
      return { number, score, uses: 0 };
    });

    if (candidates.length < poolSize || new Set(pool).size !== pool.length) {
      throw new RangeError("Expected at least 25 distinct candidates.");
    }
    const tickets = [];
    let maxOverlap = 0;
    while (tickets.length < count) {
      // Among equally effective tickets, favour the supplied score and spread
      // repeated preferences across games. This ordering does not affect odds.
      candidates.sort((a, b) =>
        b.score / (1 + b.uses) - a.score / (1 + a.uses) ||
        a.uses - b.uses || a.number - b.number);
      const next = new Set();
      const overlap = tickets.map(() => 0);
      for (const candidate of candidates) {
        const number = candidate.number;
        if (tickets.some((ticket, i) => overlap[i] === 4 && ticket.has(number))) continue;
        next.add(number);
        candidate.uses += 1;
        tickets.forEach((ticket, i) => {
          if (ticket.has(number)) overlap[i] += 1;
        });
        if (next.size === TICKET_SIZE) break;
      }
      // Each of at most nine prior tickets can block at most its two remaining
      // numbers after four matches. There are always enough numbers to finish.
      maxOverlap = Math.max(maxOverlap, ...overlap);
      tickets.push(next);
    }

    // Each ticket wins a top-two prize in exactly 39 seven-number draw sets.
    // Sharing at most four numbers keeps those sets disjoint across tickets.
    return {
      items: tickets.map((ticket) => ({ numbers: [...ticket].sort((a, b) => a - b) })),
      coveredDrawSets: tickets.length * (NUMBER_COUNT - TICKET_SIZE),
      totalDrawSets: DRAW_SET_COUNT,
      maxOverlap,
    };
  }

  window.LOTTO_TOP_TWO = { select, candidatePool, poolSize };
})();
