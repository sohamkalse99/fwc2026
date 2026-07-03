// Approximate Elo snapshot (early 2026) for World Cup 2026 participants, used only
// to weight simulations. Not an authoritative feed — the live team list/results come
// from football-data.org; any team missing here falls back to a neutral 1500.
export const ELO: Record<string, number> = {
  ARG: 2100, FRA: 2085, ESP: 2075, ENG: 2040, BRA: 2035,
  POR: 2020, NED: 2000, BEL: 1985, GER: 1980, ITA: 1965,
  URU: 1945, COL: 1935, CRO: 1930, MAR: 1920, USA: 1900,
  MEX: 1890, SUI: 1880, JPN: 1875, SEN: 1860, DEN: 1855,
  ECU: 1850, IRN: 1830, KOR: 1825, AUS: 1815, CAN: 1810,
  GHA: 1800, TUN: 1790, POL: 1785, AUT: 1780, NOR: 1775,
  UKR: 1765, EGY: 1760, PAN: 1740, CRC: 1735, JOR: 1710,
  UZB: 1705, NZL: 1690, PAR: 1770, BOL: 1650, CPV: 1680,
  CUW: 1640, HAI: 1630, JAM: 1660, KSA: 1720, QAT: 1700,
  RSA: 1695, CIV: 1750, ALG: 1745, NGA: 1730, COD: 1670,
};

export function winProb(eloA: number, eloB: number): number {
  return 1 / (1 + 10 ** (-(eloA - eloB) / 400));
}
