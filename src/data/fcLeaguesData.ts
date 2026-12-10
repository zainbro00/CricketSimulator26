import { FcGroupDef, FcLeagueId, FcRulesConfig } from './fcTypes';
import { BuiltFcLeagueBundle } from './fcBuilders';
import { FC_IND_BUNDLE, FC_ENG_BUNDLE, FC_AUS_BUNDLE, FC_PAK_BUNDLE } from './fcTeamsA';
import {
  FC_SA_BUNDLE,
  FC_NZ_BUNDLE,
  FC_WI_BUNDLE,
  FC_SL_BUNDLE,
  FC_BAN_BUNDLE,
  FC_ZIM_BUNDLE,
  FC_AFG_BUNDLE,
  FC_IRE_BUNDLE
} from './fcTeamsB';

function groupsFromTeams(
  teams: Record<string, { id: string; group?: string }>,
  roundsPerPair = 1
): FcGroupDef[] {
  const byGroup = new Map<string, string[]>();
  Object.values(teams).forEach(t => {
    const g = t.group || 'LEAGUE';
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g)!.push(t.id);
  });
  return Array.from(byGroup.entries()).map(([label, teamIds]) => ({
    id: label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    label,
    teamIds,
    roundsPerPair
  }));
}

function totalMatchesFromGroups(groups: FcGroupDef[]): number {
  return groups.reduce((acc, g) => {
    const n = g.teamIds.length;
    const r = g.roundsPerPair || 1;
    return acc + ((n * (n - 1)) / 2) * r;
  }, 0);
}

export interface FcLeagueSeedConfig {
  id: FcLeagueId;
  shortTitle: string;
  name: string;
  tagline: string;
  badge: string;
  accentC1: string;
  accentC2: string;
  domesticCode: string;
  domesticLabel: string;
  stageLeague: string;
  leagueMatches: number;
  playoffLabels: [string, string, string, string];
  batCapName: string;
  bowlCapName: string;
  bundle: BuiltFcLeagueBundle;
  fcRules: FcRulesConfig;
}

const makeFcEntry = (cfg: Omit<FcLeagueSeedConfig, 'leagueMatches'> & { fcRules: Omit<FcRulesConfig, 'groups'>; roundsPerPair?: number }): FcLeagueSeedConfig => {
  const groups = groupsFromTeams(cfg.bundle.teams, cfg.roundsPerPair || 1);
  const leagueMatches = totalMatchesFromGroups(groups);
  return {
    ...cfg,
    leagueMatches,
    fcRules: {
      ...cfg.fcRules,
      groups
    }
  };
};

export const FC_LEAGUE_CONFIGS: FcLeagueSeedConfig[] = [
  makeFcEntry({
    id: 'FC_IND',
    shortTitle: 'RANJI TROPHY',
    name: 'Ranji Trophy (India)',
    tagline: '38 Teams · 4 Elite Groups + Plate · 1st-Inn Lead & Knockouts',
    badge: 'INDIA • 38 TEAMS',
    accentC1: '#1d4ed8',
    accentC2: '#f97316',
    domesticCode: 'IND',
    domesticLabel: 'INDIA (IND)',
    stageLeague: 'RANJI GROUP',
    playoffLabels: ['QUARTER-FINAL', 'SEMI-FINAL', 'PLATE FINAL', 'RANJI TROPHY FINAL'],
    batCapName: 'RANJI TOP SCORER',
    bowlCapName: 'RANJI TOP WICKET-TAKER',
    bundle: FC_IND_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'ranji',
      playoffType: 'ranji_ko',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: '1L',
      rulesSummary: [
        'Win: 6 pts (+1 bonus pt for Innings / 10-wkt win = 7 pts)',
        'Draw: 3 pts for 1st-innings lead · 1 pt if trailing',
        'Top 2 from Elite A, B, C & D qualify for Quarter-Finals -> Semis -> Final'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_ENG',
    shortTitle: 'COUNTY CHAMP',
    name: 'County Championship (England)',
    tagline: '18 Counties · Div 1 (10) & Div 2 (8) · 110-Over Bonus Points',
    badge: 'ENGLAND • 18 COUNTIES',
    accentC1: '#1e3a8a',
    accentC2: '#fbbf24',
    domesticCode: 'ENG',
    domesticLabel: 'ENGLAND (ENG)',
    stageLeague: 'COUNTY ROUND',
    playoffLabels: ['COUNTY FINALS', 'COUNTY FINALS', 'COUNTY FINALS', 'COUNTY FINALS'],
    batCapName: 'COUNTY RUN LEADER',
    bowlCapName: 'COUNTY WICKET LEADER',
    bundle: FC_ENG_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'ecb',
      playoffType: 'div1_champ',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 16 pts · Draw / Tie: 8 pts',
        '1st-Innings Bonus (<=110 ov): Up to 5 Bat (250..450+) & 3 Bowl (3/6/9 wkts)',
        'Division 1 #1 wins the County Championship Pennant; Div 2 Top 2 earn Promotion'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_AUS',
    shortTitle: 'SHEFFIELD SHIELD',
    name: 'Sheffield Shield (Australia)',
    tagline: '6 States · Double Round-Robin · Decimal Bonus Pts + Final',
    badge: 'AUSTRALIA • 6 STATES',
    accentC1: '#eab308',
    accentC2: '#15803d',
    domesticCode: 'AUS',
    domesticLabel: 'AUSTRALIA (AUS)',
    stageLeague: 'SHIELD ROUND',
    playoffLabels: ['SHIELD FINAL', 'SHIELD FINAL', 'SHIELD FINAL', 'SHEFFIELD SHIELD FINAL'],
    batCapName: 'SHIELD TOP SCORER',
    bowlCapName: 'SHIELD TOP BOWLER',
    bundle: FC_AUS_BUNDLE,
    roundsPerPair: 2,
    fcRules: {
      scoring: 'shield',
      playoffType: 'top2_final',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      decimalPts: true,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 6 pts · Tie: 3 pts · Draw: 1 pt',
        'Decimal 1st-Innings Bonus (<=100 ov): +0.01/run past 200 (max 2.00) & +0.10/wkt (max 1.00)',
        'Top 2 States after Double Round-Robin meet in the Sheffield Shield Final'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_PAK',
    shortTitle: 'QUAID-E-AZAM',
    name: 'Quaid-e-Azam Trophy (Pakistan)',
    tagline: '18 Regions · Pool A & Pool B · PCB Bonus Points + Final',
    badge: 'PAKISTAN • 18 REGIONS',
    accentC1: '#15803d',
    accentC2: '#e2e8f0',
    domesticCode: 'PAK',
    domesticLabel: 'PAKISTAN (PAK)',
    stageLeague: 'QEA POOL',
    playoffLabels: ['QEA FINAL', 'QEA FINAL', 'QEA FINAL', 'QUAID-E-AZAM FINAL'],
    batCapName: 'HANIF MOHAMMAD TROPHY',
    bowlCapName: 'FAZAL MAHMOOD TROPHY',
    bundle: FC_PAK_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'qea',
      playoffType: 'pool_top2_final',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 16 pts · Tie: 8 pts · Draw: 5 pts',
        '1st-Innings Bonus (<=100 ov): Up to 5 Bat (200..400+) & 3 Bowl (3/6/8 wkts)',
        'Pool A #1 vs Pool B #1 face off in the Quaid-e-Azam Trophy Final'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_SA',
    shortTitle: 'CSA 4-DAY SERIES',
    name: 'CSA 4-Day Domestic Series (SA)',
    tagline: '15 Provinces · Div 1 (8) & Div 2 (7) · Bonus Pts + Div 1 Final',
    badge: 'SOUTH AFRICA • 15 TEAMS',
    accentC1: '#16a34a',
    accentC2: '#fbbf24',
    domesticCode: 'SA',
    domesticLabel: 'SOUTH AFRICA (SA)',
    stageLeague: 'CSA 4-DAY',
    playoffLabels: ['CSA FINAL', 'CSA FINAL', 'CSA FINAL', 'CSA 4-DAY FINAL'],
    batCapName: 'CSA TOP BATTER',
    bowlCapName: 'CSA TOP BOWLER',
    bundle: FC_SA_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'csa',
      playoffType: 'div1_top2_final',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 16 pts · Draw / Tie: 8 pts',
        '1st-Innings Bonus (<=100 ov): Up to 5 Bat (150..350+) & 3 Bowl (3/6/9 wkts)',
        'Division 1 Top 2 meet in the CSA 4-Day Final; Div 2 Winner earns Promotion'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_NZ',
    shortTitle: 'PLUNKET SHIELD',
    name: 'Plunket Shield (New Zealand)',
    tagline: '6 Major Associations · Double Round-Robin · 12-Pt Format',
    badge: 'NEW ZEALAND • 6 TEAMS',
    accentC1: '#0f172a',
    accentC2: '#38bdf8',
    domesticCode: 'NZ',
    domesticLabel: 'NEW ZEALAND (NZ)',
    stageLeague: 'PLUNKET ROUND',
    playoffLabels: ['FINAL', 'FINAL', 'FINAL', 'PLUNKET CHAMPION'],
    batCapName: 'NZ FC TOP SCORER',
    bowlCapName: 'NZ FC TOP BOWLER',
    bundle: FC_NZ_BUNDLE,
    roundsPerPair: 2,
    fcRules: {
      scoring: 'plunket',
      playoffType: 'table_top',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 12 pts · Tie: 6 pts · Draw: 4 pts',
        '1st-Innings Bonus (<=110 ov): Up to 4 Bat (250..400+) & 4 Bowl (3/5/7/9 wkts)',
        'Table Topper after 10 rounds lifts the Plunket Shield directly'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_WI',
    shortTitle: 'WI CHAMPIONSHIP',
    name: 'West Indies Championship',
    tagline: '8 Territorial & CWI Teams · Fast-Bowling & Bat/Bowl Bonus',
    badge: 'WEST INDIES • 8 TEAMS',
    accentC1: '#831843',
    accentC2: '#facc15',
    domesticCode: 'WI',
    domesticLabel: 'WEST INDIES (WI)',
    stageLeague: 'WIC ROUND',
    playoffLabels: ['FINAL', 'FINAL', 'FINAL', 'WIC CHAMPION'],
    batCapName: 'WIC TOP BATTER',
    bowlCapName: 'WIC TOP BOWLER',
    bundle: FC_WI_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'wic',
      playoffType: 'table_top',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 12 pts · Tie: 6 pts · Draw: 3 pts',
        '1st-Innings Bonus (<=110 ov): Up to 5 Bat + 3 Bowl + 1 Strike Bonus (8+ wkts <=250)',
        'Table Topper after 7 rounds wins the Headley-Weekes Trophy'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_SL',
    shortTitle: 'SLC MAJOR LEAGUE',
    name: 'Major League Tournament (Sri Lanka)',
    tagline: '18 Clubs · Group A & Group B · 1st-Inn Lead + Final',
    badge: 'SRI LANKA • 18 CLUBS',
    accentC1: '#1e3a8a',
    accentC2: '#eab308',
    domesticCode: 'SL',
    domesticLabel: 'SRI LANKA (SL)',
    stageLeague: 'SLC GROUP',
    playoffLabels: ['SLC FINAL', 'SLC FINAL', 'SLC FINAL', 'SLC MAJOR LEAGUE FINAL'],
    batCapName: 'SLC TOP SCORER',
    bowlCapName: 'SLC TOP BOWLER',
    bundle: FC_SL_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'slc',
      playoffType: 'pool_top2_final',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 10 pts (+2 bonus win for Innings/10-wkt win) · Draw 1st-Inn Lead: 5 pts (Trail: 2 pts)',
        '1st-Innings Bonus: Up to 3 Bat (250..350+) & 3 Bowl (4/7/10 wkts)',
        'Group A #1 vs Group B #1 contest the SLC Major League Final'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_BAN',
    shortTitle: 'BANGLADESH NCL',
    name: 'National Cricket League (Bangladesh)',
    tagline: '8 Divisions · Single Round-Robin · Win + Lead & Bonus Pts',
    badge: 'BANGLADESH • 8 TEAMS',
    accentC1: '#047857',
    accentC2: '#dc2626',
    domesticCode: 'BAN',
    domesticLabel: 'BANGLADESH (BAN)',
    stageLeague: 'NCL ROUND',
    playoffLabels: ['FINAL', 'FINAL', 'FINAL', 'NCL CHAMPION'],
    batCapName: 'NCL TOP SCORER',
    bowlCapName: 'NCL TOP BOWLER',
    bundle: FC_BAN_BUNDLE,
    roundsPerPair: 1,
    fcRules: {
      scoring: 'ncl',
      playoffType: 'table_top',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 8 pts (+1 Innings/10-wkt win bonus) · Draw 1st-Inn Lead: 3 pts (Trail: 1 pt)',
        '1st-Innings Bonus: Up to 3 Bat (250..350+) & 3 Bowl (3/6/9 wkts)',
        'Table Topper after 7 rounds is crowned NCL Champion'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_ZIM',
    shortTitle: 'LOGAN CUP',
    name: 'Logan Cup (Zimbabwe)',
    tagline: '5 Franchises · Double Round-Robin · Bonus Points Champion',
    badge: 'ZIMBABWE • 5 TEAMS',
    accentC1: '#b91c1c',
    accentC2: '#fbbf24',
    domesticCode: 'ZIM',
    domesticLabel: 'ZIMBABWE (ZIM)',
    stageLeague: 'LOGAN CUP',
    playoffLabels: ['FINAL', 'FINAL', 'FINAL', 'LOGAN CUP CHAMPION'],
    batCapName: 'LOGAN TOP BATTER',
    bowlCapName: 'LOGAN TOP BOWLER',
    bundle: FC_ZIM_BUNDLE,
    roundsPerPair: 2,
    fcRules: {
      scoring: 'logan',
      playoffType: 'table_top',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 6 pts · Draw: 2 pts (+1 pt for 1st-innings lead) · Tie: 3 pts',
        '1st-Innings Bonus: Up to 3 Bat (250/325/400+) & 3 Bowl (3/6/9 wkts)',
        'Table Topper after Double Round-Robin lifts the Logan Cup'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_AFG',
    shortTitle: 'ABDALI 4-DAY',
    name: 'Ahmad Shah Abdali 4-Day (Afghanistan)',
    tagline: '6 Regions · Double Round-Robin · Bonus Pts + Top-2 Final',
    badge: 'AFGHANISTAN • 6 REGIONS',
    accentC1: '#1d4ed8',
    accentC2: '#dc2626',
    domesticCode: 'AFG',
    domesticLabel: 'AFGHANISTAN (AFG)',
    stageLeague: 'ABDALI 4-DAY',
    playoffLabels: ['ABDALI FINAL', 'ABDALI FINAL', 'ABDALI FINAL', 'ABDALI 4-DAY FINAL'],
    batCapName: 'ABDALI TOP BATTER',
    bowlCapName: 'ABDALI TOP BOWLER',
    bundle: FC_AFG_BUNDLE,
    roundsPerPair: 2,
    fcRules: {
      scoring: 'abdali',
      playoffType: 'top2_final',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 16 pts · Draw: 6 pts (+2 for 1st-innings lead) · Tie: 8 pts',
        '1st-Innings Bonus: Up to 5 Bat (200..400+) & 3 Bowl (3/6/9 wkts)',
        'Top 2 Regions meet in the Ahmad Shah Abdali 4-Day Final'
      ]
    }
  }),
  makeFcEntry({
    id: 'FC_IRE',
    shortTitle: 'INTER-PRO 4-DAY',
    name: 'Inter-Provincial Championship (Ireland)',
    tagline: '4 Provincial Unions · Double Round-Robin · Bonus Pts Table',
    badge: 'IRELAND • 4 UNIONS',
    accentC1: '#15803d',
    accentC2: '#f8fafc',
    domesticCode: 'IRE',
    domesticLabel: 'IRELAND (IRE)',
    stageLeague: 'INTER-PRO',
    playoffLabels: ['FINAL', 'FINAL', 'FINAL', 'INTER-PRO CHAMPION'],
    batCapName: 'INTER-PRO TOP SCORER',
    bowlCapName: 'INTER-PRO TOP BOWLER',
    bundle: FC_IRE_BUNDLE,
    roundsPerPair: 2,
    fcRules: {
      scoring: 'interpro',
      playoffType: 'table_top',
      daysPerMatch: 4,
      oversPerDay: 90,
      followOnLead: 150,
      bonusColLabel: 'BON',
      rulesSummary: [
        'Win: 16 pts · Draw / Tie: 8 pts',
        '1st-Innings Bonus: Up to 5 Bat (200..400+) & 3 Bowl (3/6/9 wkts)',
        'Table Topper after 6 rounds claims the Inter-Provincial Trophy'
      ]
    }
  })
];
