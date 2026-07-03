// FIFA trigram -> flagcdn.com ISO code. Non-ISO footballing nations use flagcdn's
// subdivision codes (e.g. England/Wales/Scotland under the UK).
const FLAG: Record<string, string> = {
  ARG: "ar", FRA: "fr", ESP: "es", ENG: "gb-eng", BRA: "br",
  POR: "pt", NED: "nl", BEL: "be", GER: "de", ITA: "it",
  URU: "uy", COL: "co", CRO: "hr", MAR: "ma", USA: "us",
  MEX: "mx", SUI: "ch", JPN: "jp", SEN: "sn", DEN: "dk",
  ECU: "ec", IRN: "ir", KOR: "kr", AUS: "au", CAN: "ca",
  GHA: "gh", TUN: "tn", POL: "pl", AUT: "at", NOR: "no",
  UKR: "ua", EGY: "eg", PAN: "pa", CRC: "cr", JOR: "jo",
  UZB: "uz", NZL: "nz", PAR: "py", BOL: "bo", CPV: "cv",
  CUW: "cw", HAI: "ht", JAM: "jm", KSA: "sa", QAT: "qa",
  RSA: "za", CIV: "ci", ALG: "dz", NGA: "ng", COD: "cd",
  WAL: "gb-wls", SCO: "gb-sct",
};

export function flagUrl(tla: string, crestFallback?: string): string {
  const iso = FLAG[tla];
  if (iso) return `https://flagcdn.com/w80/${iso}.png`;
  return crestFallback ?? "";
}
