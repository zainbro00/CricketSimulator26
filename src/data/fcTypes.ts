import { PlayerRole } from './intlTeams';

export type FcLeagueId =
  | 'FC_IND'
  | 'FC_ENG'
  | 'FC_AUS'
  | 'FC_PAK'
  | 'FC_SA'
  | 'FC_NZ'
  | 'FC_WI'
  | 'FC_SL'
  | 'FC_BAN'
  | 'FC_ZIM'
  | 'FC_AFG'
  | 'FC_IRE';

export type FcScoringSystem =
  | 'ranji'
  | 'ecb'
  | 'shield'
  | 'qea'
  | 'csa'
  | 'plunket'
  | 'wic'
  | 'slc'
  | 'ncl'
  | 'logan'
  | 'abdali'
  | 'interpro';

export type FcPlayoffType =
  | 'table_top'
  | 'top2_final'
  | 'pool_top2_final'
  | 'ranji_ko'
  | 'div1_champ'
  | 'div1_top2_final';

export interface FcGroupDef {
  id: string;
  label: string;
  teamIds: string[];
  /** Number of times each pair plays within this group (1 = single RR, 2 = double RR) */
  roundsPerPair?: number;
}

export interface FcRulesConfig {
  scoring: FcScoringSystem;
  playoffType: FcPlayoffType;
  daysPerMatch: 4;
  oversPerDay: 90;
  followOnLead: 150;
  decimalPts?: boolean;
  bonusColLabel: string;
  rulesSummary: string[];
  groups?: FcGroupDef[];
}

export interface FcMatchPointsOut {
  ptsA: number;
  ptsB: number;
  bonusA: number;
  bonusB: number;
  leadWinner: string | null;
  noteA: string;
  noteB: string;
}

export interface FcPlayerSeed {
  id?: string;
  name: string;
  role: PlayerRole;
  bat: number;
  bowl: number;
  pwr: number;
  intlTeam?: string;
}

function roundPts(val: number, decimal?: boolean): number {
  return decimal ? Math.round(val * 100) / 100 : Math.round(val);
}

/**
 * Computes official domestic First-Class competition points for both sides
 * based on match result, 1st-innings lead, innings/10-wkt bonus, and batting/bowling bonus points.
 */
export function computeFcMatchPoints(
  scoring: FcScoringSystem,
  teamA: string,
  teamB: string,
  res: { w: string | null; txt: string; inn: any[] }
): FcMatchPointsOut {
  const inns: any[] = res.inn || [];
  const i1 = inns[0];
  const i2 = inns[1];
  const innA1 = inns.find((x: any) => x.id === teamA);
  const innB1 = inns.find((x: any) => x.id === teamB);

  let leadWinner: string | null = null;
  if (i1 && i2 && i1.id !== i2.id) {
    if (i1.runs > i2.runs) leadWinner = i1.id;
    else if (i2.runs > i1.runs) leadWinner = i2.id;
  } else if (innA1 && innB1) {
    if (innA1.runs > innB1.runs) leadWinner = teamA;
    else if (innB1.runs > innA1.runs) leadWinner = teamB;
  }

  const txtLow = (res.txt || '').toLowerCase();
  const isTie = txtLow.includes('tied');
  const isDraw = !res.w && !isTie;
  const isInningsWin = txtLow.includes('by an innings');
  const isTenWktWin = txtLow.includes('by 10 wkt');
  const isBonusOutright = !!res.w && (isInningsWin || isTenWktWin);

  // Estimate 1st-innings runs/wickets scaled within bonus-over cutoff (100 or 110 overs)
  const capStat = (inn: any, cutoffOv: number) => {
    if (!inn) return { runs: 0, wk: 0 };
    const maxB = cutoffOv * 6;
    if (!inn.balls || inn.balls <= maxB) return { runs: inn.runs || 0, wk: inn.wk || 0 };
    const ratio = maxB / inn.balls;
    return {
      runs: Math.round((inn.runs || 0) * ratio),
      wk: Math.min(10, Math.round((inn.wk || 0) * Math.min(1, ratio + 0.08)))
    };
  };

  const stepBonus = (val: number, steps: number[]): number => {
    let b = 0;
    for (const s of steps) {
      if (val >= s) b++;
    }
    return b;
  };

  let baseA = 0;
  let baseB = 0;
  let bonusA = 0;
  let bonusB = 0;
  let noteA = '';
  let noteB = '';

  const sA100 = capStat(innA1, 100);
  const sB100 = capStat(innB1, 100);
  const sA110 = capStat(innA1, 110);
  const sB110 = capStat(innB1, 110);

  if (scoring === 'ranji') {
    if (res.w === teamA) {
      baseA = 6;
      if (isBonusOutright) { bonusA = 1; noteA = 'W+BON'; } else noteA = 'WIN';
      noteB = 'LOSS';
    } else if (res.w === teamB) {
      baseB = 6;
      if (isBonusOutright) { bonusB = 1; noteB = 'W+BON'; } else noteB = 'WIN';
      noteA = 'LOSS';
    } else if (isTie) {
      baseA = 3; baseB = 3; noteA = 'TIE'; noteB = 'TIE';
    } else {
      if (leadWinner === teamA) { baseA = 3; baseB = 1; noteA = '1ST LEAD'; noteB = 'DRAW'; }
      else if (leadWinner === teamB) { baseA = 1; baseB = 3; noteA = 'DRAW'; noteB = '1ST LEAD'; }
      else { baseA = 1; baseB = 1; noteA = 'DRAW'; noteB = 'DRAW'; }
    }
  } else if (scoring === 'ecb') {
    if (res.w === teamA) baseA = 16;
    else if (res.w === teamB) baseB = 16;
    else { baseA = 8; baseB = 8; }
    bonusA = stepBonus(sA110.runs, [250, 300, 350, 400, 450]) + stepBonus(sB110.wk, [3, 6, 9]);
    bonusB = stepBonus(sB110.runs, [250, 300, 350, 400, 450]) + stepBonus(sA110.wk, [3, 6, 9]);
    noteA = `${res.w === teamA ? 'W' : isDraw ? 'D' : isTie ? 'T' : 'L'}+${bonusA}`;
    noteB = `${res.w === teamB ? 'W' : isDraw ? 'D' : isTie ? 'T' : 'L'}+${bonusB}`;
  } else if (scoring === 'shield') {
    if (res.w === teamA) baseA = 6;
    else if (res.w === teamB) baseB = 6;
    else if (isTie) { baseA = 3; baseB = 3; }
    else { baseA = 1; baseB = 1; }
    const batBonA = Math.min(2.0, Math.max(0, (sA100.runs - 200) * 0.01));
    const batBonB = Math.min(2.0, Math.max(0, (sB100.runs - 200) * 0.01));
    const bwlBonA = Math.min(1.0, sB100.wk * 0.1);
    const bwlBonB = Math.min(1.0, sA100.wk * 0.1);
    bonusA = roundPts(batBonA + bwlBonA, true);
    bonusB = roundPts(batBonB + bwlBonB, true);
    noteA = `+${bonusA.toFixed(2)}`;
    noteB = `+${bonusB.toFixed(2)}`;
  } else if (scoring === 'qea') {
    if (res.w === teamA) baseA = 16;
    else if (res.w === teamB) baseB = 16;
    else if (isTie) { baseA = 8; baseB = 8; }
    else { baseA = 5; baseB = 5; }
    bonusA = stepBonus(sA100.runs, [200, 250, 300, 350, 400]) + stepBonus(sB100.wk, [3, 6, 8]);
    bonusB = stepBonus(sB100.runs, [200, 250, 300, 350, 400]) + stepBonus(sA100.wk, [3, 6, 8]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'csa') {
    if (res.w === teamA) baseA = 16;
    else if (res.w === teamB) baseB = 16;
    else { baseA = 8; baseB = 8; }
    bonusA = stepBonus(sA100.runs, [150, 200, 250, 300, 350]) + stepBonus(sB100.wk, [3, 6, 9]);
    bonusB = stepBonus(sB100.runs, [150, 200, 250, 300, 350]) + stepBonus(sA100.wk, [3, 6, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'plunket') {
    if (res.w === teamA) baseA = 12;
    else if (res.w === teamB) baseB = 12;
    else if (isTie) { baseA = 6; baseB = 6; }
    else { baseA = 4; baseB = 4; }
    bonusA = stepBonus(sA110.runs, [250, 300, 350, 400]) + stepBonus(sB110.wk, [3, 5, 7, 9]);
    bonusB = stepBonus(sB110.runs, [250, 300, 350, 400]) + stepBonus(sA110.wk, [3, 5, 7, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'wic') {
    if (res.w === teamA) baseA = 12;
    else if (res.w === teamB) baseB = 12;
    else if (isTie) { baseA = 6; baseB = 6; }
    else { baseA = 3; baseB = 3; }
    const paceBonA = (sB110.wk >= 8 && sB110.runs <= 250) ? 1 : 0;
    const paceBonB = (sA110.wk >= 8 && sA110.runs <= 250) ? 1 : 0;
    bonusA = stepBonus(sA110.runs, [200, 250, 300, 350, 400]) + stepBonus(sB110.wk, [3, 6, 9]) + paceBonA;
    bonusB = stepBonus(sB110.runs, [200, 250, 300, 350, 400]) + stepBonus(sA110.wk, [3, 6, 9]) + paceBonB;
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'slc') {
    if (res.w === teamA) { baseA = 10; if (isBonusOutright) bonusA += 2; }
    else if (res.w === teamB) { baseB = 10; if (isBonusOutright) bonusB += 2; }
    else if (isTie) { baseA = 6; baseB = 6; }
    else {
      if (leadWinner === teamA) { baseA = 5; baseB = 2; }
      else if (leadWinner === teamB) { baseA = 2; baseB = 5; }
      else { baseA = 2; baseB = 2; }
    }
    bonusA += stepBonus(sA100.runs, [250, 300, 350]) + stepBonus(sB100.wk, [4, 7, 10]);
    bonusB += stepBonus(sB100.runs, [250, 300, 350]) + stepBonus(sA100.wk, [4, 7, 10]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'ncl') {
    if (res.w === teamA) { baseA = 8; if (isBonusOutright) bonusA += 1; }
    else if (res.w === teamB) { baseB = 8; if (isBonusOutright) bonusB += 1; }
    else if (isTie) { baseA = 4; baseB = 4; }
    else {
      if (leadWinner === teamA) { baseA = 3; baseB = 1; }
      else if (leadWinner === teamB) { baseA = 1; baseB = 3; }
      else { baseA = 1; baseB = 1; }
    }
    bonusA += stepBonus(sA100.runs, [250, 300, 350]) + stepBonus(sB100.wk, [3, 6, 9]);
    bonusB += stepBonus(sB100.runs, [250, 300, 350]) + stepBonus(sA100.wk, [3, 6, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'logan') {
    if (res.w === teamA) baseA = 6;
    else if (res.w === teamB) baseB = 6;
    else if (isTie) { baseA = 3; baseB = 3; }
    else {
      baseA = 2 + (leadWinner === teamA ? 1 : 0);
      baseB = 2 + (leadWinner === teamB ? 1 : 0);
    }
    bonusA = stepBonus(sA100.runs, [250, 325, 400]) + stepBonus(sB100.wk, [3, 6, 9]);
    bonusB = stepBonus(sB100.runs, [250, 325, 400]) + stepBonus(sA100.wk, [3, 6, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else if (scoring === 'abdali') {
    if (res.w === teamA) baseA = 16;
    else if (res.w === teamB) baseB = 16;
    else if (isTie) { baseA = 8; baseB = 8; }
    else {
      baseA = 6 + (leadWinner === teamA ? 2 : 0);
      baseB = 6 + (leadWinner === teamB ? 2 : 0);
    }
    bonusA = stepBonus(sA100.runs, [200, 250, 300, 350, 400]) + stepBonus(sB100.wk, [3, 6, 9]);
    bonusB = stepBonus(sB100.runs, [200, 250, 300, 350, 400]) + stepBonus(sA100.wk, [3, 6, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  } else {
    // interpro
    if (res.w === teamA) baseA = 16;
    else if (res.w === teamB) baseB = 16;
    else { baseA = 8; baseB = 8; }
    bonusA = stepBonus(sA100.runs, [200, 250, 300, 350, 400]) + stepBonus(sB100.wk, [3, 6, 9]);
    bonusB = stepBonus(sB100.runs, [200, 250, 300, 350, 400]) + stepBonus(sA100.wk, [3, 6, 9]);
    noteA = `+${bonusA}`;
    noteB = `+${bonusB}`;
  }

  const dec = scoring === 'shield';
  return {
    ptsA: roundPts(baseA + bonusA, dec),
    ptsB: roundPts(baseB + bonusB, dec),
    bonusA: roundPts(bonusA, dec),
    bonusB: roundPts(bonusB, dec),
    leadWinner,
    noteA,
    noteB
  };
}
