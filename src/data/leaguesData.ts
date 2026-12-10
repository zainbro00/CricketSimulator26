import { PlayerRole } from './intlTeams';
import {
  PSLTier,
  PSLPlayerDef,
  PSLTeamDef,
  PSL_PURSE_CR,
  PSL_SQUAD_TARGET,
  PSL_MIN_RESERVE_CR,
  PSL_TEAMS,
  PSL_TEAM_IDS,
  PSL_DIRECT_SIGNING_POOL,
  PSL_ALL_PLAYERS
} from './pslData';

import { FcLeagueId, FcRulesConfig } from './fcTypes';
import { FC_LEAGUE_CONFIGS } from './fcLeaguesData';

export type LeagueId = 'IPL' | 'PSL' | 'BBL' | FcLeagueId;

export interface LeaguePlayerDef extends PSLPlayerDef {
  country: 'PAK' | 'IND' | 'AUS' | 'OS' | any;
}

export interface LeagueTeamDef extends PSLTeamDef {
  officialSquad: string[];
  group?: string;
}

export interface LeagueConfig {
  id: LeagueId;
  kind: 'T20' | 'FC';
  shortTitle: string;
  name: string;
  tagline: string;
  badge: string;
  accentC1: string;
  accentC2: string;
  purse: number;
  minReserve: number;
  squadTarget: number;
  unitMode: 'PKR_CR' | 'INR_CR' | 'AUD_K';
  domesticCode: string;
  domesticLabel: string;
  stageLeague: string;
  leagueMatches: number;
  playoffLabels: [string, string, string, string];
  batCapName: string;
  bowlCapName: string;
  teams: Record<string, LeagueTeamDef>;
  teamIds: string[];
  directPool: LeaguePlayerDef[];
  allPlayers: LeaguePlayerDef[];
  playersById: Record<string, LeaguePlayerDef>;
  fcRules?: FcRulesConfig;
}

export function formatLeagueMoney(L: LeagueConfig, val: number): string {
  if (L.unitMode === 'INR_CR') return `₹${val.toFixed(1)}Cr`;
  if (L.unitMode === 'AUD_K') return `$${Math.round(val)}K`;
  return `${val.toFixed(1)}Cr`;
}

export function formatLeaguePurseFull(L: LeagueConfig, val: number): string {
  if (L.unitMode === 'INR_CR') return `₹${val.toFixed(1)} Cr`;
  if (L.unitMode === 'AUD_K') return `A$${Math.round(val)}K`;
  return `PKR ${val.toFixed(1)} Cr`;
}

/* ==========================================================================
   1. PSL 11 (2026) — OFFICIAL 16-PLAYER REAL SQUADS ADDED TO EXISTING DATA
   ========================================================================== */
const mkPsl = (
  id: string,
  name: string,
  role: PlayerRole,
  bat: number,
  bowl: number,
  pwr: number,
  country: 'PAK' | 'OS',
  natCode: string,
  tier: PSLTier,
  priceCr: number
): LeaguePlayerDef => ({
  id: `psl_${id}`,
  name,
  role,
  bat,
  bowl,
  pwr,
  country,
  natCode,
  tier,
  priceCr
});

// Extra real PSL 11 2026 squad members (Devon Conway, Glenn Maxwell, Steve Smith, etc.)
const PSL_EXTRA_PLAYERS: LeaguePlayerDef[] = [
  mkPsl('devon_conway', 'Devon Conway', 'OPN', 84, 10, 79, 'OS', 'NZ', 'PLATINUM', 4.6),
  mkPsl('max_bryant', 'Max Bryant', 'OPN', 78, 10, 88, 'OS', 'AUS', 'GOLD', 2.6),
  mkPsl('andries_gous', 'Andries Gous', 'OPN', 78, 10, 83, 'OS', 'USA', 'GOLD', 2.4),
  mkPsl('shamar_joseph', 'Shamar Joseph', 'STK', 20, 84, 24, 'OS', 'WI', 'DIAMOND', 3.4),
  mkPsl('sameer_minhas', 'Sameer Minhas', 'MID', 73, 12, 77, 'PAK', 'PAK', 'EMERGING', 1.0),
  mkPsl('dipendra_airee', 'Dipendra Singh Airee', 'AR', 72, 74, 83, 'OS', 'NEP', 'SILVER', 1.6),
  mkPsl('dunith_wellalage', 'Dunith Wellalage', 'AR', 64, 81, 66, 'OS', 'SL', 'GOLD', 2.5),
  mkPsl('moeen_ali', 'Moeen Ali', 'AR', 77, 79, 85, 'OS', 'ENG', 'PLATINUM', 4.2),
  mkPsl('khuzaima_tanvir', 'Khuzaima Bin Tanvir', 'BWL', 18, 78, 22, 'PAK', 'PAK', 'SILVER', 1.3),
  mkPsl('shahid_aziz', 'Shahid Aziz', 'BWL', 24, 78, 30, 'PAK', 'PAK', 'EMERGING', 1.0),
  mkPsl('aqib_ilyas', 'Aqib Ilyas', 'AR', 73, 73, 76, 'OS', 'OMN', 'SILVER', 1.5),
  mkPsl('steve_smith', 'Steve Smith', 'MID', 85, 20, 81, 'OS', 'AUS', 'PLATINUM', 5.4),
  mkPsl('josh_philippe', 'Josh Philippe', 'OPN', 80, 10, 84, 'OS', 'AUS', 'DIAMOND', 3.2),
  mkPsl('ashton_turner', 'Ashton Turner', 'MID', 79, 32, 87, 'OS', 'AUS', 'DIAMOND', 3.3),
  mkPsl('reeza_hendricks', 'Reeza Hendricks', 'OPN', 81, 10, 80, 'OS', 'SA', 'DIAMOND', 3.5),
  mkPsl('dawid_malan', 'Dawid Malan', 'OPN', 80, 12, 80, 'OS', 'ENG', 'DIAMOND', 3.4),
  mkPsl('peter_siddle', 'Peter Siddle', 'STK', 20, 81, 24, 'OS', 'AUS', 'GOLD', 2.4),
  mkPsl('ben_mcdermott', 'Ben McDermott', 'OPN', 79, 10, 85, 'OS', 'AUS', 'GOLD', 2.7),
  mkPsl('sam_harper', 'Sam Harper', 'MID', 78, 10, 83, 'OS', 'AUS', 'GOLD', 2.3),
  mkPsl('bevon_jacobs', 'Bevon Jacobs', 'MID', 77, 18, 86, 'OS', 'NZ', 'SILVER', 1.7),
  mkPsl('brett_hampton', 'Brett Hampton', 'AR', 65, 76, 76, 'OS', 'NZ', 'SILVER', 1.5),
  mkPsl('marnus_labuschagne', 'Marnus Labuschagne', 'MID', 79, 45, 73, 'OS', 'AUS', 'PLATINUM', 4.5),
  mkPsl('glenn_maxwell', 'Glenn Maxwell', 'AR', 83, 78, 93, 'OS', 'AUS', 'PLATINUM', 5.7),
  mkPsl('kusal_perera', 'Kusal Perera', 'OPN', 81, 10, 87, 'OS', 'SL', 'DIAMOND', 3.5),
  mkPsl('hassan_khan_psl', 'Hassan Khan', 'AR', 66, 79, 75, 'OS', 'USA', 'GOLD', 2.3),
  mkPsl('usman_khawaja', 'Usman Khawaja', 'OPN', 79, 10, 73, 'OS', 'AUS', 'DIAMOND', 3.6),
  mkPsl('asif_afridi', 'Asif Afridi', 'BWL', 24, 80, 28, 'PAK', 'PAK', 'GOLD', 2.0),
  mkPsl('rishad_hossain', 'Rishad Hossain', 'BWL', 46, 83, 58, 'OS', 'BAN', 'DIAMOND', 3.2),
  mkPsl('amad_butt', 'Amad Butt', 'AR', 60, 78, 72, 'PAK', 'PAK', 'SILVER', 1.6),
  mkPsl('khalid_usman', 'Khalid Usman', 'BWL', 26, 78, 32, 'PAK', 'PAK', 'SILVER', 1.4),
  mkPsl('adam_zampa', 'Adam Zampa', 'BWL', 20, 88, 24, 'OS', 'AUS', 'PLATINUM', 4.6)
];

const PSL_COMBINED_PLAYERS: LeaguePlayerDef[] = [...PSL_ALL_PLAYERS, ...PSL_EXTRA_PLAYERS];

const PSL_OFFICIAL_SQUADS: Record<string, string[]> = {
  PZ: [
    'psl_babar_azam', 'psl_saim_ayub', 'psl_mohammad_haris', 'psl_james_vince',
    'psl_michael_bracewell', 'psl_kusal_mendis', 'psl_haris_sohail_os', 'psl_azmat_abdul_samad',
    'psl_amir_jamal', 'psl_sufyan_muqeem', 'psl_ali_raza',
    'psl_khurram_shahzad', 'psl_nahid_rana', 'psl_mirza_tahir_baig', 'psl_shahnawaz_dahani', 'psl_khalid_usman'
  ],
  IU: [
    'psl_devon_conway', 'psl_colin_munro', 'psl_mark_chapman', 'psl_haider_ali',
    'psl_shadab_khan', 'psl_imad_wasim', 'psl_faheem_ashraf', 'psl_mohammad_wasim',
    'psl_richard_gleeson', 'psl_shamar_joseph', 'psl_mohammad_hasnain',
    'psl_max_bryant', 'psl_andries_gous', 'psl_salman_irshad', 'psl_mehran_mumtaz', 'psl_dipendra_airee'
  ],
  LQ: [
    'psl_fakhar_zaman', 'psl_abdullah_shafique', 'psl_naeem_young', 'psl_omair_yousuf',
    'psl_sikandar_raza', 'psl_d_shanaka', 'psl_dunith_wellalage', 'psl_shaheen_afridi',
    'psl_haris_rauf', 'psl_zaman_khan', 'psl_mustafizur',
    'psl_usama_mir', 'psl_ubaid_shah', 'psl_qasim_akram', 'psl_mir_hamza', 'psl_asif_ali'
  ],
  KK: [
    'psl_david_warner', 'psl_tim_seifert', 'psl_salman_agha', 'psl_johnson_charles',
    'psl_moeen_ali', 'psl_khushdil_shah', 'psl_azam_khan', 'psl_adam_zampa',
    'psl_hasan_ali', 'psl_abbas_afridi', 'psl_naveen_ul_haq',
    'psl_saad_baig', 'psl_khuzaima_tanvir', 'psl_shahid_aziz', 'psl_dan_lawrence', 'psl_aqib_ilyas'
  ],
  MS: [
    'psl_sahibzada_farhan', 'psl_shaheen_check_no', 'psl_steve_smith', 'psl_reeza_hendricks',
    'psl_iftikhar_ahmed', 'psl_shadab_no_m_nawaz', 'psl_david_willey', 'psl_aking_hosein',
    'psl_peter_siddle', 'psl_tabraiz_shamsi', 'psl_arshad_iqbal',
    'psl_josh_philippe', 'psl_ashton_turner', 'psl_dawid_malan', 'psl_arafat_minhas', 'psl_faisal_akram'
  ],
  QG: [
    'psl_hasan_nawaz', 'psl_khawaja_nafay', 'psl_saud_shakeel', 'psl_rilee_rossouw',
    'psl_ben_mcdermott', 'psl_ben_duckett', 'psl_jahandad_khan', 'psl_abrar_ahmed',
    'psl_usman_tariq', 'psl_ahmed_daniyal', 'psl_jason_roy',
    'psl_sam_harper', 'psl_shamyl_hussain', 'psl_bevon_jacobs', 'psl_brett_hampton', 'psl_jahanzeb_sultan'
  ],
  HK: [
    'psl_usman_khan', 'psl_kusal_perera', 'psl_marnus_labuschagne', 'psl_glenn_maxwell',
    'psl_irfan_niazi', 'psl_ibrahim_zadran', 'psl_muhammad_nabi', 'psl_hassan_khan_psl',
    'psl_noor_ahmad', 'psl_akif_javed', 'psl_riley_meredith',
    'psl_hunain_shah', 'psl_maaz_sadaqat', 'psl_shai_hope', 'psl_tayyab_tahir', 'psl_saad_masood'
  ],
  RP: [
    'psl_usman_khawaja', 'psl_yasir_khan', 'psl_mohammad_rizwan', 'psl_kamran_ghulam',
    'psl_daryl_mitchell', 'psl_sam_billings', 'psl_amad_butt', 'psl_naseem_shah',
    'psl_mohammad_amir', 'psl_rishad_hossain', 'psl_asif_afridi',
    'psl_shahzaib_khan', 'psl_sherfane_rutherford', 'psl_adam_milne', 'psl_rashid_khan', 'psl_arif_yaqoob'
  ]
};

const PSL_LEAGUE_TEAMS: Record<string, LeagueTeamDef> = Object.fromEntries(
  PSL_TEAM_IDS.map(tid => [
    tid,
    { ...PSL_TEAMS[tid], officialSquad: PSL_OFFICIAL_SQUADS[tid] || [] }
  ])
);

/* ==========================================================================
   2. IPL 2026 — 10 FRANCHISES · UP-TO-DATE 2026 REAL SQUADS (₹120 Cr MEGA PURSE)
   ========================================================================== */
const mkIpl = (
  id: string,
  name: string,
  role: PlayerRole,
  bat: number,
  bowl: number,
  pwr: number,
  country: 'IND' | 'OS',
  natCode: string,
  tier: PSLTier,
  priceCr: number
): LeaguePlayerDef => ({
  id: `ipl_${id}`,
  name,
  role,
  bat,
  bowl,
  pwr,
  country,
  natCode,
  tier,
  priceCr
});

const IPL_TEAMS_PLAYERS: LeaguePlayerDef[] = [
  // CSK (Chennai Super Kings)
  mkIpl('gaikwad', 'Ruturaj Gaikwad', 'OPN', 87, 12, 82, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('samson', 'Sanju Samson', 'OPN', 90, 10, 92, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('dhoni', 'MS Dhoni', 'MID', 78, 10, 92, 'IND', 'IND', 'GOLD', 4.0),
  mkIpl('dube', 'Shivam Dube', 'AR', 84, 62, 92, 'IND', 'IND', 'PLATINUM', 12.0),
  mkIpl('brevis', 'Dewald Brevis', 'MID', 86, 35, 91, 'OS', 'SA', 'DIAMOND', 7.5),
  mkIpl('noor_ahmad', 'Noor Ahmad', 'BWL', 22, 89, 28, 'OS', 'AFG', 'PLATINUM', 10.0),
  mkIpl('khaleel', 'Khaleel Ahmed', 'STK', 16, 84, 20, 'IND', 'IND', 'DIAMOND', 4.8),
  mkIpl('nathan_ellis', 'Nathan Ellis', 'STK', 24, 86, 30, 'OS', 'AUS', 'DIAMOND', 5.2),
  mkIpl('overton', 'Jamie Overton', 'AR', 66, 81, 82, 'OS', 'ENG', 'GOLD', 3.2),
  mkIpl('henry', 'Matt Henry', 'STK', 24, 87, 30, 'OS', 'NZ', 'DIAMOND', 5.6),
  mkIpl('matt_short', 'Matthew Short', 'AR', 81, 70, 87, 'OS', 'AUS', 'DIAMOND', 4.6),
  mkIpl('akeal_hosein', 'Akeal Hosein', 'BWL', 38, 86, 48, 'OS', 'WI', 'DIAMOND', 4.4),
  mkIpl('rahul_chahar', 'Rahul Chahar', 'BWL', 24, 82, 30, 'IND', 'IND', 'GOLD', 3.2),
  mkIpl('ayush_mhatre', 'Ayush Mhatre', 'OPN', 78, 15, 83, 'IND', 'IND', 'EMERGING', 1.8),
  mkIpl('anshul_kamboj', 'Anshul Kamboj', 'AR', 48, 81, 56, 'IND', 'IND', 'SILVER', 3.4),
  mkIpl('gopal', 'Shreyas Gopal', 'BWL', 34, 80, 38, 'IND', 'IND', 'SILVER', 1.6),
  mkIpl('kartik_sharma', 'Kartik Sharma', 'MID', 78, 12, 87, 'IND', 'IND', 'DIAMOND', 14.2),
  mkIpl('prashant_veer', 'Prashant Veer', 'AR', 72, 78, 80, 'IND', 'IND', 'DIAMOND', 14.2),

  // MI (Mumbai Indians)
  mkIpl('hardik', 'Hardik Pandya', 'AR', 84, 84, 92, 'IND', 'IND', 'PLATINUM', 16.4),
  mkIpl('rohit', 'Rohit Sharma', 'OPN', 88, 14, 91, 'IND', 'IND', 'PLATINUM', 16.3),
  mkIpl('surya', 'Suryakumar Yadav', 'MID', 91, 14, 92, 'IND', 'IND', 'PLATINUM', 16.4),
  mkIpl('bumrah', 'Jasprit Bumrah', 'STK', 20, 97, 26, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('tilak', 'Tilak Varma', 'MID', 88, 35, 87, 'IND', 'IND', 'PLATINUM', 8.0),
  mkIpl('boult', 'Trent Boult', 'STK', 22, 90, 28, 'OS', 'NZ', 'PLATINUM', 12.5),
  mkIpl('dekock', 'Quinton de Kock', 'OPN', 86, 10, 88, 'OS', 'SA', 'PLATINUM', 7.8),
  mkIpl('rickelton', 'Ryan Rickelton', 'OPN', 83, 10, 86, 'OS', 'SA', 'DIAMOND', 4.6),
  mkIpl('will_jacks', 'Will Jacks', 'AR', 81, 72, 89, 'OS', 'ENG', 'DIAMOND', 5.3),
  mkIpl('santner', 'Mitchell Santner', 'AR', 66, 88, 72, 'OS', 'NZ', 'DIAMOND', 4.8),
  mkIpl('deepak_chahar', 'Deepak Chahar', 'STK', 32, 84, 42, 'IND', 'IND', 'DIAMOND', 9.3),
  mkIpl('shardul', 'Shardul Thakur', 'AR', 48, 81, 62, 'IND', 'IND', 'GOLD', 3.4),
  mkIpl('rutherford', 'Sherfane Rutherford', 'MID', 80, 28, 90, 'OS', 'WI', 'GOLD', 2.8),
  mkIpl('naman_dhir', 'Naman Dhir', 'AR', 78, 58, 85, 'IND', 'IND', 'DIAMOND', 5.3),
  mkIpl('corbin_bosch', 'Corbin Bosch', 'AR', 64, 83, 74, 'OS', 'SA', 'GOLD', 2.6),
  mkIpl('markande', 'Mayank Markande', 'BWL', 20, 81, 24, 'IND', 'IND', 'SILVER', 1.8),
  mkIpl('ghazanfar', 'Allah Ghazanfar', 'BWL', 24, 85, 28, 'OS', 'AFG', 'DIAMOND', 4.8),
  mkIpl('ashwani', 'Ashwani Kumar', 'STK', 18, 79, 22, 'IND', 'IND', 'EMERGING', 1.2),

  // RCB (Royal Challengers Bengaluru - 2026 Champions)
  mkIpl('kohli', 'Virat Kohli', 'OPN', 92, 14, 85, 'IND', 'IND', 'PLATINUM', 21.0),
  mkIpl('patidar', 'Rajat Patidar', 'MID', 86, 12, 88, 'IND', 'IND', 'PLATINUM', 11.0),
  mkIpl('salt', 'Phil Salt', 'OPN', 88, 10, 93, 'OS', 'ENG', 'PLATINUM', 11.5),
  mkIpl('jitesh', 'Jitesh Sharma', 'MID', 81, 10, 89, 'IND', 'IND', 'PLATINUM', 11.0),
  mkIpl('tim_david', 'Tim David', 'MID', 85, 20, 95, 'OS', 'AUS', 'DIAMOND', 6.5),
  mkIpl('venkatesh', 'Venkatesh Iyer', 'AR', 82, 58, 86, 'IND', 'IND', 'PLATINUM', 11.8),
  mkIpl('padikkal', 'Devdutt Padikkal', 'OPN', 80, 10, 79, 'IND', 'IND', 'GOLD', 3.0),
  mkIpl('krunal', 'Krunal Pandya', 'AR', 68, 84, 76, 'IND', 'IND', 'DIAMOND', 5.8),
  mkIpl('shepherd', 'Romario Shepherd', 'AR', 70, 81, 91, 'OS', 'WI', 'GOLD', 3.2),
  mkIpl('bethell', 'Jacob Bethell', 'AR', 81, 70, 85, 'OS', 'ENG', 'DIAMOND', 4.6),
  mkIpl('hazlewood', 'Josh Hazlewood', 'STK', 20, 92, 24, 'OS', 'AUS', 'PLATINUM', 12.5),
  mkIpl('bhuvneshwar', 'Bhuvneshwar Kumar', 'STK', 30, 86, 36, 'IND', 'IND', 'PLATINUM', 10.8),
  mkIpl('yash_dayal', 'Yash Dayal', 'STK', 18, 84, 22, 'IND', 'IND', 'DIAMOND', 5.0),
  mkIpl('thushara', 'Nuwan Thushara', 'STK', 18, 85, 22, 'OS', 'SL', 'GOLD', 2.8),
  mkIpl('suyash', 'Suyash Sharma', 'BWL', 18, 83, 22, 'IND', 'IND', 'GOLD', 2.6),
  mkIpl('rasikh', 'Rasikh Salam', 'STK', 24, 83, 30, 'IND', 'IND', 'DIAMOND', 6.0),
  mkIpl('duffy', 'Jacob Duffy', 'STK', 20, 86, 24, 'OS', 'NZ', 'GOLD', 2.4),
  mkIpl('jordan_cox', 'Jordan Cox', 'MID', 80, 10, 85, 'OS', 'ENG', 'SILVER', 2.0),

  // KKR (Kolkata Knight Riders)
  mkIpl('cameron_green', 'Cameron Green', 'AR', 84, 81, 89, 'OS', 'AUS', 'PLATINUM', 25.2),
  mkIpl('rinku', 'Rinku Singh', 'MID', 86, 15, 92, 'IND', 'IND', 'PLATINUM', 13.0),
  mkIpl('narine', 'Sunil Narine', 'AR', 77, 90, 91, 'OS', 'WI', 'PLATINUM', 12.0),
  mkIpl('varun', 'Varun Chakaravarthy', 'BWL', 16, 94, 20, 'IND', 'IND', 'PLATINUM', 12.0),
  mkIpl('rahane', 'Ajinkya Rahane', 'OPN', 80, 10, 79, 'IND', 'IND', 'GOLD', 3.0),
  mkIpl('harshit_rana', 'Harshit Rana', 'STK', 28, 86, 38, 'IND', 'IND', 'DIAMOND', 4.5),
  mkIpl('pathirana', 'Matheesha Pathirana', 'STK', 15, 90, 18, 'OS', 'SL', 'PLATINUM', 13.5),
  mkIpl('rachin', 'Rachin Ravindra', 'AR', 84, 72, 83, 'OS', 'NZ', 'DIAMOND', 5.2),
  mkIpl('finn_allen', 'Finn Allen', 'OPN', 86, 10, 94, 'OS', 'NZ', 'DIAMOND', 4.8),
  mkIpl('tim_seifert', 'Tim Seifert', 'OPN', 85, 10, 89, 'OS', 'NZ', 'GOLD', 2.8),
  mkIpl('powell', 'Rovman Powell', 'MID', 77, 28, 91, 'OS', 'WI', 'GOLD', 2.6),
  mkIpl('mustafizur', 'Mustafizur Rahman', 'STK', 16, 87, 20, 'OS', 'BAN', 'DIAMOND', 4.6),
  mkIpl('akash_deep', 'Akash Deep', 'STK', 24, 84, 32, 'IND', 'IND', 'DIAMOND', 6.8),
  mkIpl('vaibhav_arora', 'Vaibhav Arora', 'STK', 18, 83, 22, 'IND', 'IND', 'GOLD', 2.6),
  mkIpl('angkrish', 'Angkrish Raghuvanshi', 'MID', 80, 12, 83, 'IND', 'IND', 'GOLD', 3.0),
  mkIpl('ramandeep', 'Ramandeep Singh', 'AR', 75, 68, 89, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('umran', 'Umran Malik', 'STK', 16, 83, 20, 'IND', 'IND', 'SILVER', 1.8),
  mkIpl('anukul', 'Anukul Roy', 'AR', 62, 78, 70, 'IND', 'IND', 'EMERGING', 1.4),

  // SRH (Sunrisers Hyderabad)
  mkIpl('cummins', 'Pat Cummins', 'STK', 52, 91, 70, 'OS', 'AUS', 'PLATINUM', 18.0),
  mkIpl('head', 'Travis Head', 'OPN', 93, 38, 95, 'OS', 'AUS', 'PLATINUM', 14.0),
  mkIpl('abhishek', 'Abhishek Sharma', 'AR', 93, 62, 96, 'IND', 'IND', 'PLATINUM', 14.0),
  mkIpl('klaasen', 'Heinrich Klaasen', 'MID', 90, 10, 95, 'OS', 'SA', 'PLATINUM', 23.0),
  mkIpl('ishan', 'Ishan Kishan', 'OPN', 88, 10, 91, 'IND', 'IND', 'PLATINUM', 11.3),
  mkIpl('nitish_reddy', 'Nitish Kumar Reddy', 'AR', 78, 76, 84, 'IND', 'IND', 'DIAMOND', 6.0),
  mkIpl('livingstone', 'Liam Livingstone', 'AR', 81, 75, 93, 'OS', 'ENG', 'PLATINUM', 9.2),
  mkIpl('harshal', 'Harshal Patel', 'STK', 32, 86, 44, 'IND', 'IND', 'PLATINUM', 8.0),
  mkIpl('carse', 'Brydon Carse', 'AR', 54, 85, 68, 'OS', 'ENG', 'GOLD', 3.0),
  mkIpl('unadkat', 'Jaydev Unadkat', 'STK', 24, 82, 30, 'IND', 'IND', 'SILVER', 2.0),
  mkIpl('kamindu', 'Kamindu Mendis', 'AR', 80, 72, 79, 'OS', 'SL', 'GOLD', 2.4),
  mkIpl('eshan_malinga', 'Eshan Malinga', 'STK', 18, 82, 22, 'OS', 'SL', 'SILVER', 1.8),
  mkIpl('jack_edwards', 'Jack Edwards', 'AR', 68, 79, 78, 'OS', 'AUS', 'GOLD', 2.4),
  mkIpl('shivam_mavi', 'Shivam Mavi', 'STK', 24, 81, 30, 'IND', 'IND', 'SILVER', 1.8),
  mkIpl('zeeshan_ansari', 'Zeeshan Ansari', 'BWL', 20, 80, 24, 'IND', 'IND', 'EMERGING', 1.2),
  mkIpl('harsh_dubey', 'Harsh Dubey', 'AR', 64, 78, 70, 'IND', 'IND', 'EMERGING', 1.3),
  mkIpl('aniket_verma', 'Aniket Verma', 'MID', 76, 12, 86, 'IND', 'IND', 'EMERGING', 1.4),
  mkIpl('r_smaran', 'R. Smaran', 'MID', 75, 14, 79, 'IND', 'IND', 'EMERGING', 1.2),

  // DC (Delhi Capitals)
  mkIpl('axar', 'Axar Patel', 'AR', 78, 88, 84, 'IND', 'IND', 'PLATINUM', 16.5),
  mkIpl('kl_rahul', 'KL Rahul', 'OPN', 89, 10, 83, 'IND', 'IND', 'PLATINUM', 14.0),
  mkIpl('kuldeep', 'Kuldeep Yadav', 'BWL', 22, 92, 26, 'IND', 'IND', 'PLATINUM', 13.3),
  mkIpl('starc', 'Mitchell Starc', 'STK', 30, 91, 42, 'OS', 'AUS', 'PLATINUM', 11.8),
  mkIpl('miller', 'David Miller', 'MID', 85, 10, 90, 'OS', 'SA', 'PLATINUM', 8.5),
  mkIpl('duckett', 'Ben Duckett', 'OPN', 84, 10, 86, 'OS', 'ENG', 'DIAMOND', 4.8),
  mkIpl('nissanka', 'Pathum Nissanka', 'OPN', 84, 10, 81, 'OS', 'SL', 'DIAMOND', 4.4),
  mkIpl('stubbs', 'Tristan Stubbs', 'MID', 84, 38, 91, 'OS', 'SA', 'PLATINUM', 10.0),
  mkIpl('ngidi', 'Lungi Ngidi', 'STK', 18, 86, 22, 'OS', 'SA', 'DIAMOND', 4.0),
  mkIpl('jamieson', 'Kyle Jamieson', 'AR', 48, 85, 62, 'OS', 'NZ', 'GOLD', 3.4),
  mkIpl('nitish_rana', 'Nitish Rana', 'MID', 80, 52, 84, 'IND', 'IND', 'DIAMOND', 4.5),
  mkIpl('mukesh', 'Mukesh Kumar', 'STK', 16, 84, 20, 'IND', 'IND', 'PLATINUM', 8.0),
  mkIpl('porel', 'Abishek Porel', 'OPN', 80, 10, 84, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('karun_nair', 'Karun Nair', 'MID', 79, 15, 80, 'IND', 'IND', 'GOLD', 2.4),
  mkIpl('ashutosh', 'Ashutosh Sharma', 'MID', 79, 12, 91, 'IND', 'IND', 'DIAMOND', 3.8),
  mkIpl('prithvi_shaw', 'Prithvi Shaw', 'OPN', 80, 10, 88, 'IND', 'IND', 'GOLD', 2.8),
  mkIpl('chameera', 'Dushmantha Chameera', 'STK', 18, 84, 24, 'OS', 'SL', 'GOLD', 2.4),
  mkIpl('auqib_dar', 'Auqib Dar', 'AR', 52, 80, 58, 'IND', 'IND', 'EMERGING', 1.4),

  // PBKS (Punjab Kings)
  mkIpl('shreyas', 'Shreyas Iyer', 'MID', 88, 12, 86, 'IND', 'IND', 'PLATINUM', 26.8),
  mkIpl('arshdeep', 'Arshdeep Singh', 'STK', 18, 91, 22, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('chahal', 'Yuzvendra Chahal', 'BWL', 16, 90, 20, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('stoinis', 'Marcus Stoinis', 'AR', 82, 77, 90, 'OS', 'AUS', 'PLATINUM', 11.0),
  mkIpl('jansen', 'Marco Jansen', 'AR', 62, 87, 76, 'OS', 'SA', 'PLATINUM', 7.0),
  mkIpl('prabhsimran', 'Prabhsimran Singh', 'OPN', 83, 10, 89, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('shashank', 'Shashank Singh', 'MID', 82, 18, 89, 'IND', 'IND', 'DIAMOND', 5.5),
  mkIpl('wadhera', 'Nehal Wadhera', 'MID', 80, 20, 85, 'IND', 'IND', 'DIAMOND', 4.2),
  mkIpl('priyansh', 'Priyansh Arya', 'OPN', 80, 10, 89, 'IND', 'IND', 'GOLD', 3.8),
  mkIpl('omarzai', 'Azmatullah Omarzai', 'AR', 75, 82, 80, 'OS', 'AFG', 'GOLD', 3.4),
  mkIpl('ferguson', 'Lockie Ferguson', 'STK', 18, 88, 24, 'OS', 'NZ', 'GOLD', 3.5),
  mkIpl('bartlett', 'Xavier Bartlett', 'STK', 26, 85, 34, 'OS', 'AUS', 'GOLD', 2.6),
  mkIpl('dwarshuis', 'Ben Dwarshuis', 'STK', 40, 84, 52, 'OS', 'AUS', 'GOLD', 2.8),
  mkIpl('mitch_owen', 'Mitchell Owen', 'AR', 82, 74, 91, 'OS', 'AUS', 'GOLD', 2.8),
  mkIpl('brar', 'Harpreet Brar', 'AR', 52, 82, 62, 'IND', 'IND', 'SILVER', 2.0),
  mkIpl('connolly', 'Cooper Connolly', 'AR', 76, 74, 82, 'OS', 'AUS', 'GOLD', 2.5),
  mkIpl('vyshak', 'Vijaykumar Vyshak', 'STK', 18, 81, 22, 'IND', 'IND', 'SILVER', 1.8),
  mkIpl('yash_thakur', 'Yash Thakur', 'STK', 16, 81, 20, 'IND', 'IND', 'SILVER', 1.8),

  // GT (Gujarat Titans)
  mkIpl('gill', 'Shubman Gill', 'OPN', 91, 12, 84, 'IND', 'IND', 'PLATINUM', 16.5),
  mkIpl('rashid', 'Rashid Khan', 'BWL', 52, 95, 68, 'OS', 'AFG', 'PLATINUM', 18.0),
  mkIpl('buttler', 'Jos Buttler', 'OPN', 90, 10, 92, 'OS', 'ENG', 'PLATINUM', 15.8),
  mkIpl('sudharsan', 'Sai Sudharsan', 'OPN', 87, 10, 80, 'IND', 'IND', 'PLATINUM', 8.5),
  mkIpl('rabada', 'Kagiso Rabada', 'STK', 28, 91, 38, 'OS', 'SA', 'PLATINUM', 10.8),
  mkIpl('siraj', 'Mohammed Siraj', 'STK', 18, 88, 22, 'IND', 'IND', 'PLATINUM', 12.3),
  mkIpl('sundar', 'Washington Sundar', 'AR', 72, 82, 74, 'IND', 'IND', 'DIAMOND', 4.2),
  mkIpl('holder', 'Jason Holder', 'AR', 66, 84, 78, 'OS', 'WI', 'DIAMOND', 4.5),
  mkIpl('phillips', 'Glenn Phillips', 'MID', 83, 68, 91, 'OS', 'NZ', 'DIAMOND', 4.4),
  mkIpl('prasidh', 'Prasidh Krishna', 'STK', 16, 87, 20, 'IND', 'IND', 'PLATINUM', 9.5),
  mkIpl('tewatia', 'Rahul Tewatia', 'AR', 75, 68, 88, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('shahrukh', 'Shahrukh Khan', 'MID', 77, 22, 89, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('sai_kishore', 'Sai Kishore', 'BWL', 32, 85, 38, 'IND', 'IND', 'GOLD', 2.6),
  mkIpl('banton', 'Tom Banton', 'OPN', 80, 10, 86, 'OS', 'ENG', 'GOLD', 2.8),
  mkIpl('luke_wood', 'Luke Wood', 'STK', 24, 83, 30, 'OS', 'ENG', 'GOLD', 2.4),
  mkIpl('ishant', 'Ishant Sharma', 'STK', 16, 82, 20, 'IND', 'IND', 'SILVER', 1.6),
  mkIpl('manav_suthar', 'Manav Suthar', 'BWL', 30, 80, 34, 'IND', 'IND', 'EMERGING', 1.3),
  mkIpl('arshad_khan', 'Arshad Khan', 'AR', 52, 80, 62, 'IND', 'IND', 'EMERGING', 1.5),

  // RR (Rajasthan Royals)
  mkIpl('jaiswal', 'Yashasvi Jaiswal', 'OPN', 90, 15, 91, 'IND', 'IND', 'PLATINUM', 18.0),
  mkIpl('parag', 'Riyan Parag', 'AR', 84, 68, 88, 'IND', 'IND', 'PLATINUM', 14.0),
  mkIpl('jadeja', 'Ravindra Jadeja', 'AR', 78, 88, 84, 'IND', 'IND', 'PLATINUM', 16.0),
  mkIpl('sam_curran', 'Sam Curran', 'AR', 76, 84, 83, 'OS', 'ENG', 'PLATINUM', 8.5),
  mkIpl('archer', 'Jofra Archer', 'STK', 28, 92, 42, 'OS', 'ENG', 'PLATINUM', 12.5),
  mkIpl('jurel', 'Dhruv Jurel', 'MID', 83, 10, 85, 'IND', 'IND', 'PLATINUM', 14.0),
  mkIpl('hetmyer', 'Shimron Hetmyer', 'MID', 82, 10, 91, 'OS', 'WI', 'PLATINUM', 11.0),
  mkIpl('sooryavanshi', 'Vaibhav Sooryavanshi', 'OPN', 80, 10, 92, 'IND', 'IND', 'DIAMOND', 4.5),
  mkIpl('bairstow', 'Jonny Bairstow', 'OPN', 84, 10, 89, 'OS', 'ENG', 'DIAMOND', 5.2),
  mkIpl('ferreira', 'Donovan Ferreira', 'MID', 77, 56, 90, 'OS', 'SA', 'GOLD', 2.8),
  mkIpl('sandeep', 'Sandeep Sharma', 'STK', 16, 85, 20, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('deshpande', 'Tushar Deshpande', 'STK', 18, 84, 22, 'IND', 'IND', 'DIAMOND', 6.5),
  mkIpl('burger', 'Nandre Burger', 'STK', 18, 85, 22, 'OS', 'SA', 'GOLD', 3.2),
  mkIpl('maphaka', 'Kwena Maphaka', 'STK', 15, 83, 18, 'OS', 'SA', 'GOLD', 2.4),
  mkIpl('pretorius_lh', 'Lhuan-dre Pretorius', 'OPN', 78, 10, 85, 'OS', 'SA', 'EMERGING', 1.8),
  mkIpl('shubham_dubey', 'Shubham Dubey', 'MID', 76, 12, 85, 'IND', 'IND', 'SILVER', 1.5),
  mkIpl('yudhvir', 'Yudhvir Singh', 'AR', 48, 80, 58, 'IND', 'IND', 'EMERGING', 1.2),
  mkIpl('siddharth_m', 'M. Siddharth', 'BWL', 16, 81, 20, 'IND', 'IND', 'SILVER', 1.6),

  // LSG (Lucknow Super Giants)
  mkIpl('pant', 'Rishabh Pant', 'MID', 90, 10, 92, 'IND', 'IND', 'PLATINUM', 27.0),
  mkIpl('pooran', 'Nicholas Pooran', 'MID', 90, 10, 96, 'OS', 'WI', 'PLATINUM', 21.0),
  mkIpl('marsh', 'Mitchell Marsh', 'AR', 84, 72, 91, 'OS', 'AUS', 'PLATINUM', 7.5),
  mkIpl('markram', 'Aiden Markram', 'OPN', 84, 62, 83, 'OS', 'SA', 'DIAMOND', 5.2),
  mkIpl('shami', 'Mohammed Shami', 'STK', 20, 90, 26, 'IND', 'IND', 'PLATINUM', 10.0),
  mkIpl('mayank_yadav', 'Mayank Yadav', 'STK', 16, 89, 20, 'IND', 'IND', 'PLATINUM', 11.0),
  mkIpl('hasaranga', 'Wanindu Hasaranga', 'AR', 58, 90, 72, 'OS', 'SL', 'PLATINUM', 7.2),
  mkIpl('nortje', 'Anrich Nortje', 'STK', 18, 88, 24, 'OS', 'SA', 'DIAMOND', 6.5),
  mkIpl('inglis', 'Josh Inglis', 'OPN', 84, 10, 88, 'OS', 'AUS', 'DIAMOND', 5.4),
  mkIpl('avesh', 'Avesh Khan', 'STK', 18, 85, 22, 'IND', 'IND', 'PLATINUM', 9.8),
  mkIpl('mohsin', 'Mohsin Khan', 'STK', 18, 85, 22, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('abdul_samad', 'Abdul Samad', 'MID', 78, 22, 90, 'IND', 'IND', 'DIAMOND', 4.2),
  mkIpl('badoni', 'Ayush Badoni', 'MID', 80, 35, 84, 'IND', 'IND', 'DIAMOND', 4.0),
  mkIpl('shahbaz', 'Shahbaz Ahmed', 'AR', 66, 80, 72, 'IND', 'IND', 'GOLD', 2.4),
  mkIpl('digvesh', 'Digvesh Rathi', 'BWL', 18, 84, 22, 'IND', 'IND', 'EMERGING', 1.6),
  mkIpl('arjun', 'Arjun Tendulkar', 'AR', 48, 79, 58, 'IND', 'IND', 'SILVER', 1.6),
  mkIpl('breetzke', 'Matthew Breetzke', 'OPN', 80, 10, 84, 'OS', 'SA', 'GOLD', 2.4),
  mkIpl('arshin', 'Arshin Kulkarni', 'AR', 71, 70, 79, 'IND', 'IND', 'EMERGING', 1.3)
];

// IPL Direct Marquee Free Agent Pool for Draft Mode
const IPL_DIRECT_POOL: LeaguePlayerDef[] = [
  mkIpl('dir_warner', 'David Warner', 'OPN', 86, 10, 88, 'OS', 'AUS', 'PLATINUM', 9.0),
  mkIpl('dir_williamson', 'Kane Williamson', 'MID', 85, 20, 77, 'OS', 'NZ', 'PLATINUM', 8.0),
  mkIpl('dir_smith', 'Steve Smith', 'MID', 85, 20, 81, 'OS', 'AUS', 'PLATINUM', 8.5),
  mkIpl('dir_conway', 'Devon Conway', 'OPN', 84, 10, 80, 'OS', 'NZ', 'PLATINUM', 8.0),
  mkIpl('dir_bracewell', 'Michael Bracewell', 'AR', 78, 80, 83, 'OS', 'NZ', 'DIAMOND', 5.5),
  mkIpl('dir_hope', 'Shai Hope', 'MID', 84, 10, 82, 'OS', 'WI', 'DIAMOND', 5.0),
  mkIpl('dir_kusal_mendis', 'Kusal Mendis', 'OPN', 82, 10, 85, 'OS', 'SL', 'DIAMOND', 4.8),
  mkIpl('dir_zampa', 'Adam Zampa', 'BWL', 18, 91, 22, 'OS', 'AUS', 'PLATINUM', 8.2),
  mkIpl('dir_theekshana', 'Maheesh Theekshana', 'BWL', 24, 87, 30, 'OS', 'SL', 'DIAMOND', 5.8),
  mkIpl('dir_shaheen', 'Shaheen Shah Afridi', 'STK', 32, 91, 44, 'OS', 'PAK', 'PLATINUM', 12.0),
  mkIpl('dir_babar', 'Babar Azam', 'OPN', 84, 12, 76, 'OS', 'PAK', 'PLATINUM', 12.5),
  mkIpl('dir_gurbaz', 'Rahmanullah Gurbaz', 'OPN', 82, 10, 89, 'OS', 'AFG', 'DIAMOND', 5.0),
  mkIpl('dir_nabi', 'Mohammad Nabi', 'AR', 69, 82, 77, 'OS', 'AFG', 'GOLD', 3.6),
  mkIpl('dir_daryl', 'Daryl Mitchell', 'AR', 82, 62, 85, 'OS', 'NZ', 'PLATINUM', 7.8)
];

const IPL_ALL_PLAYERS: LeaguePlayerDef[] = [...IPL_TEAMS_PLAYERS, ...IPL_DIRECT_POOL];

const iplIdsByPrefix = (names: string[]) => names.map(id => `ipl_${id}`);

const IPL_TEAMS: Record<string, LeagueTeamDef> = {
  CSK: {
    id: 'CSK',
    name: 'Chennai Super Kings',
    short: 'CSK',
    city: 'Chennai',
    c1: '#eab308',
    c2: '#1d4ed8',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['gaikwad', 'samson', 'dhoni', 'dube', 'noor_ahmad', 'khaleel', 'nathan_ellis', 'brevis', 'kartik_sharma', 'prashant_veer']),
    directSuggestedId: 'ipl_dir_bracewell',
    officialSquad: iplIdsByPrefix([
      'gaikwad', 'samson', 'ayush_mhatre', 'dube', 'dhoni', 'brevis', 'matt_short', 'prashant_veer',
      'noor_ahmad', 'khaleel', 'nathan_ellis',
      'kartik_sharma', 'henry', 'overton', 'akeal_hosein', 'rahul_chahar', 'anshul_kamboj', 'gopal'
    ])
  },
  MI: {
    id: 'MI',
    name: 'Mumbai Indians',
    short: 'MI',
    city: 'Mumbai',
    c1: '#1d4ed8',
    c2: '#f59e0b',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['hardik', 'rohit', 'surya', 'bumrah', 'tilak', 'boult', 'dekock', 'deepak_chahar', 'will_jacks', 'santner']),
    directSuggestedId: 'ipl_dir_zampa',
    officialSquad: iplIdsByPrefix([
      'rohit', 'dekock', 'surya', 'tilak', 'hardik', 'naman_dhir', 'will_jacks', 'santner',
      'deepak_chahar', 'boult', 'bumrah',
      'rickelton', 'rutherford', 'shardul', 'corbin_bosch', 'ghazanfar', 'markande', 'ashwani'
    ])
  },
  RCB: {
    id: 'RCB',
    name: 'Royal Challengers Bengaluru',
    short: 'RCB',
    city: 'Bengaluru',
    c1: '#dc2626',
    c2: '#111827',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['kohli', 'patidar', 'salt', 'jitesh', 'venkatesh', 'tim_david', 'krunal', 'hazlewood', 'bhuvneshwar', 'yash_dayal']),
    directSuggestedId: 'ipl_dir_daryl',
    officialSquad: iplIdsByPrefix([
      'kohli', 'salt', 'padikkal', 'patidar', 'venkatesh', 'jitesh', 'tim_david', 'krunal',
      'bhuvneshwar', 'hazlewood', 'yash_dayal',
      'shepherd', 'bethell', 'thushara', 'rasikh', 'suyash', 'duffy', 'jordan_cox'
    ])
  },
  KKR: {
    id: 'KKR',
    name: 'Kolkata Knight Riders',
    short: 'KKR',
    city: 'Kolkata',
    c1: '#7c3aed',
    c2: '#eab308',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['cameron_green', 'rinku', 'narine', 'varun', 'rahane', 'harshit_rana', 'pathirana', 'rachin', 'finn_allen', 'ramandeep']),
    directSuggestedId: 'ipl_dir_gurbaz',
    officialSquad: iplIdsByPrefix([
      'finn_allen', 'rahane', 'angkrish', 'cameron_green', 'rinku', 'narine', 'ramandeep', 'harshit_rana',
      'varun', 'pathirana', 'akash_deep',
      'rachin', 'tim_seifert', 'powell', 'mustafizur', 'vaibhav_arora', 'umran', 'anukul'
    ])
  },
  SRH: {
    id: 'SRH',
    name: 'Sunrisers Hyderabad',
    short: 'SRH',
    city: 'Hyderabad',
    c1: '#f97316',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['head', 'abhishek', 'klaasen', 'ishan', 'nitish_reddy', 'cummins', 'livingstone', 'harshal', 'carse', 'unadkat']),
    directSuggestedId: 'ipl_dir_theekshana',
    officialSquad: iplIdsByPrefix([
      'head', 'abhishek', 'ishan', 'klaasen', 'nitish_reddy', 'livingstone', 'kamindu', 'cummins',
      'harshal', 'carse', 'unadkat',
      'aniket_verma', 'jack_edwards', 'eshan_malinga', 'shivam_mavi', 'zeeshan_ansari', 'harsh_dubey', 'r_smaran'
    ])
  },
  DC: {
    id: 'DC',
    name: 'Delhi Capitals',
    short: 'DC',
    city: 'Delhi',
    c1: '#2563eb',
    c2: '#dc2626',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['axar', 'kl_rahul', 'kuldeep', 'starc', 'stubbs', 'miller', 'duckett', 'mukesh', 'porel', 'nitish_rana']),
    directSuggestedId: 'ipl_dir_conway',
    officialSquad: iplIdsByPrefix([
      'kl_rahul', 'duckett', 'nissanka', 'stubbs', 'miller', 'axar', 'ashutosh', 'starc',
      'kuldeep', 'mukesh', 'ngidi',
      'porel', 'nitish_rana', 'karun_nair', 'prithvi_shaw', 'jamieson', 'chameera', 'auqib_dar'
    ])
  },
  PBKS: {
    id: 'PBKS',
    name: 'Punjab Kings',
    short: 'PBKS',
    city: 'Mullanpur',
    c1: '#dc2626',
    c2: '#fbbf24',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['shreyas', 'arshdeep', 'chahal', 'stoinis', 'jansen', 'prabhsimran', 'shashank', 'wadhera', 'ferguson', 'omarzai']),
    directSuggestedId: 'ipl_dir_warner',
    officialSquad: iplIdsByPrefix([
      'prabhsimran', 'priyansh', 'shreyas', 'wadhera', 'shashank', 'stoinis', 'jansen', 'omarzai',
      'arshdeep', 'chahal', 'ferguson',
      'bartlett', 'dwarshuis', 'mitch_owen', 'brar', 'connolly', 'vyshak', 'yash_thakur'
    ])
  },
  GT: {
    id: 'GT',
    name: 'Gujarat Titans',
    short: 'GT',
    city: 'Ahmedabad',
    c1: '#0f172a',
    c2: '#38bdf8',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['gill', 'rashid', 'buttler', 'sudharsan', 'rabada', 'siraj', 'prasidh', 'sundar', 'tewatia', 'phillips']),
    directSuggestedId: 'ipl_dir_williamson',
    officialSquad: iplIdsByPrefix([
      'gill', 'buttler', 'sudharsan', 'phillips', 'shahrukh', 'tewatia', 'sundar', 'rashid',
      'siraj', 'rabada', 'prasidh',
      'holder', 'sai_kishore', 'banton', 'luke_wood', 'ishant', 'manav_suthar', 'arshad_khan'
    ])
  },
  RR: {
    id: 'RR',
    name: 'Rajasthan Royals',
    short: 'RR',
    city: 'Jaipur',
    c1: '#ec4899',
    c2: '#1e3a8a',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['jaiswal', 'parag', 'jadeja', 'jurel', 'archer', 'hetmyer', 'sam_curran', 'deshpande', 'sandeep', 'sooryavanshi']),
    directSuggestedId: 'ipl_dir_hope',
    officialSquad: iplIdsByPrefix([
      'jaiswal', 'bairstow', 'sooryavanshi', 'parag', 'jurel', 'hetmyer', 'jadeja', 'sam_curran',
      'archer', 'sandeep', 'deshpande',
      'ferreira', 'burger', 'maphaka', 'pretorius_lh', 'shubham_dubey', 'yudhvir', 'siddharth_m'
    ])
  },
  LSG: {
    id: 'LSG',
    name: 'Lucknow Super Giants',
    short: 'LSG',
    city: 'Lucknow',
    c1: '#0284c7',
    c2: '#f97316',
    maxRetain: 6,
    retainPool: iplIdsByPrefix(['pant', 'pooran', 'marsh', 'markram', 'shami', 'mayank_yadav', 'avesh', 'badoni', 'mohsin', 'hasaranga']),
    directSuggestedId: 'ipl_dir_smith',
    officialSquad: iplIdsByPrefix([
      'markram', 'inglis', 'marsh', 'pant', 'pooran', 'badoni', 'abdul_samad', 'hasaranga',
      'shami', 'mayank_yadav', 'avesh',
      'nortje', 'mohsin', 'shahbaz', 'digvesh', 'arjun', 'breetzke', 'arshin'
    ])
  }
};

/* ==========================================================================
   3. BIG BASH LEAGUE (BBL 15 · 2025-26) — 8 FRANCHISES (A$3,200K CAP)
   ========================================================================== */
const mkBbl = (
  id: string,
  name: string,
  role: PlayerRole,
  bat: number,
  bowl: number,
  pwr: number,
  country: 'AUS' | 'OS',
  natCode: string,
  tier: PSLTier,
  priceCr: number
): LeaguePlayerDef => ({
  id: `bbl_${id}`,
  name,
  role,
  bat,
  bowl,
  pwr,
  country,
  natCode,
  tier,
  priceCr
});

const BBL_TEAMS_PLAYERS: LeaguePlayerDef[] = [
  // STR (Adelaide Strikers)
  mkBbl('m_short', 'Matthew Short', 'AR', 84, 71, 88, 'AUS', 'AUS', 'PLATINUM', 320),
  mkBbl('t_head', 'Travis Head', 'OPN', 93, 38, 95, 'AUS', 'AUS', 'PLATINUM', 360),
  mkBbl('carey', 'Alex Carey', 'MID', 82, 10, 81, 'AUS', 'AUS', 'DIAMOND', 240),
  mkBbl('lynn', 'Chris Lynn', 'OPN', 82, 10, 91, 'AUS', 'AUS', 'DIAMOND', 230),
  mkBbl('j_overton', 'Jamie Overton', 'AR', 66, 83, 83, 'OS', 'ENG', 'DIAMOND', 250),
  mkBbl('hasan_ali', 'Hasan Ali', 'BWL', 32, 83, 40, 'OS', 'PAK', 'DIAMOND', 230),
  mkBbl('luke_wood', 'Luke Wood', 'STK', 24, 83, 30, 'OS', 'ENG', 'GOLD', 190),
  mkBbl('boyce', 'Cameron Boyce', 'BWL', 20, 81, 24, 'AUS', 'AUS', 'GOLD', 160),
  mkBbl('thornton', 'Henry Thornton', 'STK', 18, 83, 22, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('pope', 'Lloyd Pope', 'BWL', 16, 81, 20, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('buckingham', 'Jordan Buckingham', 'STK', 18, 79, 22, 'AUS', 'AUS', 'SILVER', 110),
  mkBbl('kelly_t', 'Thomas Kelly', 'MID', 74, 12, 78, 'AUS', 'AUS', 'SILVER', 115),
  mkBbl('ross', 'Alex Ross', 'MID', 76, 10, 79, 'AUS', 'AUS', 'GOLD', 150),
  mkBbl('sangha_j', 'Jason Sangha', 'MID', 75, 22, 76, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('scott_l', 'Liam Scott', 'AR', 68, 76, 74, 'AUS', 'AUS', 'SILVER', 125),
  mkBbl('nielsen', 'Harry Nielsen', 'MID', 73, 10, 74, 'AUS', 'AUS', 'EMERGING', 85),

  // HEA (Brisbane Heat)
  mkBbl('khawaja', 'Usman Khawaja', 'OPN', 79, 10, 74, 'AUS', 'AUS', 'PLATINUM', 270),
  mkBbl('shaheen', 'Shaheen Shah Afridi', 'STK', 32, 91, 44, 'OS', 'PAK', 'PLATINUM', 350),
  mkBbl('labuschagne', 'Marnus Labuschagne', 'MID', 79, 45, 74, 'AUS', 'AUS', 'PLATINUM', 260),
  mkBbl('munro', 'Colin Munro', 'OPN', 82, 12, 87, 'OS', 'NZ', 'DIAMOND', 240),
  mkBbl('neser', 'Michael Neser', 'AR', 62, 84, 70, 'AUS', 'AUS', 'DIAMOND', 220),
  mkBbl('bartlett', 'Xavier Bartlett', 'STK', 28, 86, 36, 'AUS', 'AUS', 'DIAMOND', 235),
  mkBbl('spencer_j', 'Spencer Johnson', 'STK', 18, 86, 22, 'AUS', 'AUS', 'DIAMOND', 230),
  mkBbl('kuhnemann', 'Matt Kuhnemann', 'BWL', 20, 82, 24, 'AUS', 'AUS', 'GOLD', 170),
  mkBbl('mcsweeney', 'Nathan McSweeney', 'MID', 78, 34, 76, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('renshaw', 'Matt Renshaw', 'MID', 79, 24, 80, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('max_bryant', 'Max Bryant', 'OPN', 78, 10, 88, 'AUS', 'AUS', 'GOLD', 170),
  mkBbl('peirson', 'Jimmy Peirson', 'MID', 75, 10, 78, 'AUS', 'AUS', 'SILVER', 135),
  mkBbl('alsop', 'Tom Alsop', 'MID', 76, 10, 80, 'OS', 'ENG', 'SILVER', 130),
  mkBbl('wildermuth', 'Jack Wildermuth', 'AR', 64, 79, 75, 'AUS', 'AUS', 'SILVER', 130),
  mkBbl('vidler', 'Callum Vidler', 'STK', 16, 80, 20, 'AUS', 'AUS', 'EMERGING', 90),
  mkBbl('weibgen', 'Hugh Weibgen', 'AR', 72, 62, 76, 'AUS', 'AUS', 'EMERGING', 85),

  // HUR (Hobart Hurricanes)
  mkBbl('ellis', 'Nathan Ellis', 'STK', 26, 89, 32, 'AUS', 'AUS', 'PLATINUM', 290),
  mkBbl('tim_david', 'Tim David', 'MID', 85, 20, 95, 'AUS', 'AUS', 'PLATINUM', 330),
  mkBbl('wade', 'Matthew Wade', 'OPN', 80, 10, 86, 'AUS', 'AUS', 'DIAMOND', 230),
  mkBbl('mcdermott', 'Ben McDermott', 'OPN', 80, 10, 85, 'AUS', 'AUS', 'DIAMOND', 220),
  mkBbl('webster', 'Beau Webster', 'AR', 77, 77, 81, 'AUS', 'AUS', 'DIAMOND', 225),
  mkBbl('mitch_owen', 'Mitch Owen', 'AR', 82, 74, 92, 'AUS', 'AUS', 'PLATINUM', 270),
  mkBbl('meredith', 'Riley Meredith', 'STK', 16, 86, 20, 'AUS', 'AUS', 'DIAMOND', 230),
  mkBbl('c_jordan', 'Chris Jordan', 'STK', 38, 84, 52, 'OS', 'ENG', 'DIAMOND', 235),
  mkBbl('rehan', 'Rehan Ahmed', 'AR', 62, 82, 72, 'OS', 'ENG', 'GOLD', 190),
  mkBbl('rishad', 'Rishad Hossain', 'BWL', 46, 83, 58, 'OS', 'BAN', 'GOLD', 180),
  mkBbl('weatherald', 'Jake Weatherald', 'OPN', 78, 10, 84, 'AUS', 'AUS', 'GOLD', 160),
  mkBbl('chaudhary', 'Nikhil Chaudhary', 'AR', 72, 74, 82, 'AUS', 'AUS', 'SILVER', 130),
  mkBbl('stanlake', 'Billy Stanlake', 'STK', 15, 81, 18, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('wright', 'Mac Wright', 'MID', 74, 10, 77, 'AUS', 'AUS', 'EMERGING', 90),
  mkBbl('bird', 'Jackson Bird', 'STK', 18, 81, 22, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('carlisle', 'Iain Carlisle', 'BWL', 18, 77, 22, 'AUS', 'AUS', 'EMERGING', 80),

  // REN (Melbourne Renegades)
  mkBbl('sutherland', 'Will Sutherland', 'AR', 72, 84, 80, 'AUS', 'AUS', 'PLATINUM', 275),
  mkBbl('jfm', 'Jake Fraser-McGurk', 'OPN', 82, 10, 95, 'AUS', 'AUS', 'PLATINUM', 300),
  mkBbl('zampa', 'Adam Zampa', 'BWL', 18, 92, 22, 'AUS', 'AUS', 'PLATINUM', 320),
  mkBbl('lyon', 'Nathan Lyon', 'BWL', 26, 85, 28, 'AUS', 'AUS', 'DIAMOND', 220),
  mkBbl('behrendorff', 'Jason Behrendorff', 'STK', 18, 86, 22, 'AUS', 'AUS', 'DIAMOND', 235),
  mkBbl('rizwan', 'Mohammad Rizwan', 'OPN', 83, 10, 78, 'OS', 'PAK', 'PLATINUM', 330),
  mkBbl('seifert', 'Tim Seifert', 'OPN', 85, 10, 89, 'OS', 'NZ', 'DIAMOND', 230),
  mkBbl('hassan_k', 'Hassan Khan', 'AR', 66, 79, 75, 'OS', 'PAK', 'GOLD', 175),
  mkBbl('rogers_t', 'Tom Rogers', 'STK', 24, 83, 30, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('doggett', 'Brendan Doggett', 'STK', 16, 82, 20, 'AUS', 'AUS', 'GOLD', 160),
  mkBbl('josh_brown', 'Josh Brown', 'OPN', 76, 10, 90, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('jewell', 'Caleb Jewell', 'OPN', 75, 10, 79, 'AUS', 'AUS', 'SILVER', 125),
  mkBbl('oneill', 'Fergus O\'Neill', 'STK', 28, 81, 34, 'AUS', 'AUS', 'SILVER', 130),
  mkBbl('sandhu', 'Gurinder Sandhu', 'BWL', 24, 80, 30, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('dixon', 'Harry Dixon', 'OPN', 72, 12, 78, 'AUS', 'AUS', 'EMERGING', 90),
  mkBbl('peake', 'Ollie Peake', 'MID', 71, 14, 75, 'AUS', 'AUS', 'EMERGING', 85),

  // STA (Melbourne Stars)
  mkBbl('stoinis', 'Marcus Stoinis', 'AR', 84, 77, 91, 'AUS', 'AUS', 'PLATINUM', 330),
  mkBbl('maxwell', 'Glenn Maxwell', 'AR', 86, 78, 95, 'AUS', 'AUS', 'PLATINUM', 355),
  mkBbl('haris_rauf', 'Haris Rauf', 'STK', 18, 89, 22, 'OS', 'PAK', 'PLATINUM', 310),
  mkBbl('boland', 'Scott Boland', 'STK', 20, 87, 24, 'AUS', 'AUS', 'DIAMOND', 240),
  mkBbl('siddle', 'Peter Siddle', 'STK', 20, 82, 24, 'AUS', 'AUS', 'GOLD', 170),
  mkBbl('tom_curran', 'Tom Curran', 'AR', 64, 82, 74, 'OS', 'ENG', 'DIAMOND', 225),
  mkBbl('joe_clarke', 'Joe Clarke', 'OPN', 79, 10, 84, 'OS', 'ENG', 'GOLD', 190),
  mkBbl('harper', 'Sam Harper', 'MID', 77, 10, 83, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('cartwright', 'Hilton Cartwright', 'AR', 77, 54, 85, 'AUS', 'AUS', 'GOLD', 170),
  mkBbl('swepson', 'Mitchell Swepson', 'BWL', 20, 81, 24, 'AUS', 'AUS', 'GOLD', 155),
  mkBbl('steekee', 'Mark Steketee', 'STK', 22, 82, 26, 'AUS', 'AUS', 'SILVER', 135),
  mkBbl('hatcher', 'Liam Hatcher', 'STK', 18, 79, 22, 'AUS', 'AUS', 'SILVER', 110),
  mkBbl('kellaway', 'Campbell Kellaway', 'OPN', 73, 12, 75, 'AUS', 'AUS', 'EMERGING', 90),
  mkBbl('merlo', 'Jonathan Merlo', 'AR', 64, 72, 70, 'AUS', 'AUS', 'EMERGING', 85),
  mkBbl('mckenzie', 'Hamish McKenzie', 'BWL', 18, 77, 22, 'AUS', 'AUS', 'EMERGING', 80),
  mkBbl('whitney', 'Tom Whitney', 'BWL', 16, 76, 20, 'AUS', 'AUS', 'EMERGING', 75),

  // SCO (Perth Scorchers - BBL Champions)
  mkBbl('turner', 'Ashton Turner', 'MID', 81, 34, 88, 'AUS', 'AUS', 'PLATINUM', 270),
  mkBbl('m_marsh', 'Mitchell Marsh', 'AR', 85, 72, 92, 'AUS', 'AUS', 'PLATINUM', 330),
  mkBbl('inglis', 'Josh Inglis', 'OPN', 85, 10, 88, 'AUS', 'AUS', 'PLATINUM', 290),
  mkBbl('finn_allen', 'Finn Allen', 'OPN', 86, 10, 95, 'OS', 'NZ', 'PLATINUM', 325),
  mkBbl('l_evans', 'Laurie Evans', 'MID', 81, 12, 87, 'OS', 'ENG', 'DIAMOND', 235),
  mkBbl('payne', 'David Payne', 'STK', 20, 84, 24, 'OS', 'ENG', 'GOLD', 195),
  mkBbl('jhye', 'Jhye Richardson', 'STK', 30, 87, 38, 'AUS', 'AUS', 'PLATINUM', 265),
  mkBbl('morris', 'Lance Morris', 'STK', 18, 86, 24, 'AUS', 'AUS', 'DIAMOND', 225),
  mkBbl('agar', 'Ashton Agar', 'AR', 60, 82, 68, 'AUS', 'AUS', 'GOLD', 185),
  mkBbl('hardie', 'Aaron Hardie', 'AR', 77, 79, 82, 'AUS', 'AUS', 'DIAMOND', 230),
  mkBbl('connolly', 'Cooper Connolly', 'AR', 78, 75, 83, 'AUS', 'AUS', 'DIAMOND', 215),
  mkBbl('paris', 'Joel Paris', 'STK', 24, 83, 30, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('m_kelly', 'Matthew Kelly', 'STK', 22, 82, 26, 'AUS', 'AUS', 'SILVER', 135),
  mkBbl('hobson', 'Nick Hobson', 'MID', 75, 12, 82, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('beardman', 'Mahli Beardman', 'STK', 16, 81, 20, 'AUS', 'AUS', 'EMERGING', 95),
  mkBbl('couch', 'Brody Couch', 'BWL', 18, 79, 22, 'AUS', 'AUS', 'EMERGING', 85),

  // SIX (Sydney Sixers)
  mkBbl('henriques', 'Moises Henriques', 'AR', 79, 68, 82, 'AUS', 'AUS', 'DIAMOND', 245),
  mkBbl('smith', 'Steve Smith', 'OPN', 85, 18, 81, 'AUS', 'AUS', 'PLATINUM', 335),
  mkBbl('babar', 'Babar Azam', 'OPN', 84, 12, 76, 'OS', 'PAK', 'PLATINUM', 350),
  mkBbl('sam_curran', 'Sam Curran', 'AR', 77, 84, 83, 'OS', 'ENG', 'PLATINUM', 300),
  mkBbl('abbott', 'Sean Abbott', 'AR', 52, 85, 68, 'AUS', 'AUS', 'DIAMOND', 240),
  mkBbl('dwarshuis', 'Ben Dwarshuis', 'STK', 40, 85, 52, 'AUS', 'AUS', 'DIAMOND', 235),
  mkBbl('philippe', 'Josh Philippe', 'OPN', 81, 10, 85, 'AUS', 'AUS', 'DIAMOND', 225),
  mkBbl('silk', 'Jordan Silk', 'MID', 78, 10, 79, 'AUS', 'AUS', 'GOLD', 170),
  mkBbl('kerr', 'Hayden Kerr', 'AR', 62, 81, 72, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('edwards_j', 'Jack Edwards', 'AR', 71, 79, 79, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('murphy', 'Todd Murphy', 'BWL', 24, 83, 28, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('k_richardson', 'Kane Richardson', 'STK', 20, 83, 24, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('d_hughes', 'Daniel Hughes', 'OPN', 78, 10, 77, 'AUS', 'AUS', 'SILVER', 135),
  mkBbl('chohan', 'Jafer Chohan', 'BWL', 18, 80, 22, 'OS', 'ENG', 'EMERGING', 100),
  mkBbl('manenti', 'Ben Manenti', 'AR', 62, 78, 70, 'AUS', 'AUS', 'SILVER', 115),
  mkBbl('davies_j', 'Joel Davies', 'AR', 68, 74, 76, 'AUS', 'AUS', 'EMERGING', 90),

  // THU (Sydney Thunder)
  mkBbl('warner', 'David Warner', 'OPN', 88, 10, 90, 'AUS', 'AUS', 'PLATINUM', 340),
  mkBbl('ferguson', 'Lockie Ferguson', 'STK', 18, 89, 24, 'OS', 'NZ', 'PLATINUM', 310),
  mkBbl('shadab', 'Shadab Khan', 'AR', 70, 85, 81, 'OS', 'PAK', 'PLATINUM', 295),
  mkBbl('billings', 'Sam Billings', 'MID', 80, 10, 84, 'OS', 'ENG', 'DIAMOND', 235),
  mkBbl('willey', 'David Willey', 'AR', 55, 84, 65, 'OS', 'ENG', 'DIAMOND', 225),
  mkBbl('bancroft', 'Cameron Bancroft', 'OPN', 80, 10, 79, 'AUS', 'AUS', 'GOLD', 180),
  mkBbl('chris_green', 'Chris Green', 'AR', 58, 83, 68, 'AUS', 'AUS', 'DIAMOND', 210),
  mkBbl('sams', 'Daniel Sams', 'AR', 60, 84, 78, 'AUS', 'AUS', 'DIAMOND', 225),
  mkBbl('konstas', 'Sam Konstas', 'OPN', 78, 10, 82, 'AUS', 'AUS', 'GOLD', 165),
  mkBbl('w_agar', 'Wes Agar', 'STK', 20, 82, 24, 'AUS', 'AUS', 'GOLD', 155),
  mkBbl('o_davies', 'Ollie Davies', 'MID', 78, 14, 86, 'AUS', 'AUS', 'GOLD', 175),
  mkBbl('mcandrew', 'Nathan McAndrew', 'AR', 48, 82, 58, 'AUS', 'AUS', 'GOLD', 160),
  mkBbl('gilkes', 'Matt Gilkes', 'OPN', 75, 10, 80, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('maddinson', 'Nic Maddinson', 'MID', 75, 25, 82, 'AUS', 'AUS', 'SILVER', 120),
  mkBbl('andrews_t', 'Tom Andrews', 'AR', 58, 77, 65, 'AUS', 'AUS', 'EMERGING', 85),
  mkBbl('hadley', 'Ryan Hadley', 'STK', 16, 78, 20, 'AUS', 'AUS', 'EMERGING', 80)
];

const BBL_DIRECT_POOL: LeaguePlayerDef[] = [
  mkBbl('dir_buttler', 'Jos Buttler', 'OPN', 90, 10, 92, 'OS', 'ENG', 'PLATINUM', 360),
  mkBbl('dir_salt', 'Phil Salt', 'OPN', 86, 10, 92, 'OS', 'ENG', 'PLATINUM', 320),
  mkBbl('dir_rashid', 'Rashid Khan', 'BWL', 52, 95, 68, 'OS', 'AFG', 'PLATINUM', 370),
  mkBbl('dir_pooran', 'Nicholas Pooran', 'MID', 89, 10, 95, 'OS', 'WI', 'PLATINUM', 350),
  mkBbl('dir_livingstone', 'Liam Livingstone', 'AR', 82, 75, 93, 'OS', 'ENG', 'PLATINUM', 310),
  mkBbl('dir_boult', 'Trent Boult', 'STK', 22, 90, 28, 'OS', 'NZ', 'PLATINUM', 320),
  mkBbl('dir_mitchell', 'Daryl Mitchell', 'AR', 82, 62, 84, 'OS', 'NZ', 'PLATINUM', 290),
  mkBbl('dir_fakhar', 'Fakhar Zaman', 'OPN', 84, 12, 88, 'OS', 'PAK', 'DIAMOND', 270),
  mkBbl('dir_naseem', 'Naseem Shah', 'STK', 24, 87, 30, 'OS', 'PAK', 'DIAMOND', 280),
  mkBbl('dir_dekock', 'Quinton de Kock', 'OPN', 86, 10, 87, 'OS', 'SA', 'PLATINUM', 310),
  mkBbl('dir_hasaranga', 'Wanindu Hasaranga', 'AR', 58, 90, 72, 'OS', 'SL', 'PLATINUM', 300),
  mkBbl('dir_noor', 'Noor Ahmad', 'BWL', 22, 89, 28, 'OS', 'AFG', 'DIAMOND', 275)
];

const BBL_ALL_PLAYERS: LeaguePlayerDef[] = [...BBL_TEAMS_PLAYERS, ...BBL_DIRECT_POOL];

const bblIdsByPrefix = (names: string[]) => names.map(id => `bbl_${id}`);

const BBL_TEAMS: Record<string, LeagueTeamDef> = {
  STR: {
    id: 'STR',
    name: 'Adelaide Strikers',
    short: 'STR',
    city: 'Adelaide',
    c1: '#0284c7',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['m_short', 't_head', 'carey', 'lynn', 'j_overton', 'hasan_ali', 'luke_wood', 'thornton', 'boyce', 'pope']),
    directSuggestedId: 'bbl_dir_rashid',
    officialSquad: bblIdsByPrefix([
      'm_short', 't_head', 'lynn', 'carey', 'ross', 'sangha_j', 'j_overton', 'scott_l',
      'hasan_ali', 'luke_wood', 'thornton',
      'boyce', 'pope', 'buckingham', 'kelly_t', 'nielsen'
    ])
  },
  HEA: {
    id: 'HEA',
    name: 'Brisbane Heat',
    short: 'HEA',
    city: 'Brisbane',
    c1: '#06b6d4',
    c2: '#1e293b',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['khawaja', 'shaheen', 'labuschagne', 'munro', 'neser', 'bartlett', 'spencer_j', 'kuhnemann', 'renshaw', 'max_bryant']),
    directSuggestedId: 'bbl_dir_buttler',
    officialSquad: bblIdsByPrefix([
      'khawaja', 'munro', 'labuschagne', 'renshaw', 'mcsweeney', 'peirson', 'neser', 'bartlett',
      'shaheen', 'spencer_j', 'kuhnemann',
      'max_bryant', 'alsop', 'wildermuth', 'vidler', 'weibgen'
    ])
  },
  HUR: {
    id: 'HUR',
    name: 'Hobart Hurricanes',
    short: 'HUR',
    city: 'Hobart',
    c1: '#7c3aed',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['ellis', 'tim_david', 'wade', 'mcdermott', 'mitch_owen', 'webster', 'meredith', 'c_jordan', 'rehan', 'rishad']),
    directSuggestedId: 'bbl_dir_salt',
    officialSquad: bblIdsByPrefix([
      'wade', 'mcdermott', 'mitch_owen', 'tim_david', 'webster', 'chaudhary', 'rehan', 'c_jordan',
      'ellis', 'meredith', 'rishad',
      'weatherald', 'stanlake', 'wright', 'bird', 'carlisle'
    ])
  },
  REN: {
    id: 'REN',
    name: 'Melbourne Renegades',
    short: 'REN',
    city: 'Melbourne',
    c1: '#dc2626',
    c2: '#111827',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['sutherland', 'jfm', 'zampa', 'rizwan', 'seifert', 'behrendorff', 'lyon', 'rogers_t', 'josh_brown', 'hassan_k']),
    directSuggestedId: 'bbl_dir_livingstone',
    officialSquad: bblIdsByPrefix([
      'jfm', 'seifert', 'rizwan', 'josh_brown', 'jewell', 'sutherland', 'hassan_k', 'rogers_t',
      'zampa', 'behrendorff', 'lyon',
      'doggett', 'oneill', 'sandhu', 'dixon', 'peake'
    ])
  },
  STA: {
    id: 'STA',
    name: 'Melbourne Stars',
    short: 'STA',
    city: 'Melbourne',
    c1: '#16a34a',
    c2: '#052e16',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['stoinis', 'maxwell', 'haris_rauf', 'boland', 'tom_curran', 'joe_clarke', 'harper', 'cartwright', 'siddle', 'swepson']),
    directSuggestedId: 'bbl_dir_pooran',
    officialSquad: bblIdsByPrefix([
      'joe_clarke', 'harper', 'cartwright', 'maxwell', 'stoinis', 'tom_curran', 'merlo', 'boland',
      'haris_rauf', 'siddle', 'swepson',
      'steekee', 'hatcher', 'kellaway', 'mckenzie', 'whitney'
    ])
  },
  SCO: {
    id: 'SCO',
    name: 'Perth Scorchers',
    short: 'SCO',
    city: 'Perth',
    c1: '#f97316',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['m_marsh', 'inglis', 'finn_allen', 'turner', 'jhye', 'morris', 'hardie', 'connolly', 'l_evans', 'agar']),
    directSuggestedId: 'bbl_dir_boult',
    officialSquad: bblIdsByPrefix([
      'finn_allen', 'inglis', 'm_marsh', 'turner', 'l_evans', 'hardie', 'connolly', 'agar',
      'jhye', 'morris', 'payne',
      'paris', 'm_kelly', 'hobson', 'beardman', 'couch'
    ])
  },
  SIX: {
    id: 'SIX',
    name: 'Sydney Sixers',
    short: 'SIX',
    city: 'Sydney',
    c1: '#ec4899',
    c2: '#1e1b4b',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['smith', 'babar', 'henriques', 'sam_curran', 'philippe', 'abbott', 'dwarshuis', 'silk', 'edwards_j', 'murphy']),
    directSuggestedId: 'bbl_dir_hasaranga',
    officialSquad: bblIdsByPrefix([
      'smith', 'babar', 'philippe', 'henriques', 'silk', 'sam_curran', 'edwards_j', 'abbott',
      'dwarshuis', 'murphy', 'k_richardson',
      'kerr', 'd_hughes', 'chohan', 'manenti', 'davies_j'
    ])
  },
  THU: {
    id: 'THU',
    name: 'Sydney Thunder',
    short: 'THU',
    city: 'Sydney',
    c1: '#84cc16',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: bblIdsByPrefix(['warner', 'ferguson', 'shadab', 'billings', 'sams', 'chris_green', 'bancroft', 'willey', 'o_davies', 'konstas']),
    directSuggestedId: 'bbl_dir_fakhar',
    officialSquad: bblIdsByPrefix([
      'warner', 'bancroft', 'konstas', 'billings', 'o_davies', 'shadab', 'sams', 'willey',
      'chris_green', 'ferguson', 'mcandrew',
      'w_agar', 'gilkes', 'maddinson', 'andrews_t', 'hadley'
    ])
  }
};

/* ==========================================================================
   4. UNIFIED LEAGUES REGISTRY & GLOBAL LOOKUPS
   ========================================================================== */
const T20_LEAGUES: Record<'IPL' | 'PSL' | 'BBL', LeagueConfig> = {
  IPL: {
    id: 'IPL',
    kind: 'T20',
    shortTitle: 'IPL 2026',
    name: 'Indian Premier League',
    tagline: '10 Franchises · 70-Match Season & Top-4 Playoffs',
    badge: '10 TEAMS · ₹120 Cr',
    accentC1: '#f59e0b',
    accentC2: '#1d4ed8',
    purse: 120.0,
    minReserve: 1.0,
    squadTarget: 16,
    unitMode: 'INR_CR',
    domesticCode: 'IND',
    domesticLabel: 'INDIA (IND)',
    stageLeague: 'IPL LEAGUE',
    leagueMatches: 70,
    playoffLabels: ['QUALIFIER 1', 'ELIMINATOR', 'QUALIFIER 2', 'IPL 2026 FINAL'],
    batCapName: 'ORANGE CAP (MOST RUNS)',
    bowlCapName: 'PURPLE CAP (MOST WICKETS)',
    teams: IPL_TEAMS,
    teamIds: Object.keys(IPL_TEAMS),
    directPool: IPL_DIRECT_POOL,
    allPlayers: IPL_ALL_PLAYERS,
    playersById: Object.fromEntries(IPL_ALL_PLAYERS.map(pl => [pl.id, pl]))
  },
  PSL: {
    id: 'PSL',
    kind: 'T20',
    shortTitle: 'PSL 11',
    name: 'Pakistan Super League',
    tagline: '8 Franchises · Twin Expansion Era & 56-Match Season',
    badge: '8 TEAMS · PKR 50 Cr',
    accentC1: '#10b981',
    accentC2: '#f59e0b',
    purse: PSL_PURSE_CR,
    minReserve: PSL_MIN_RESERVE_CR,
    squadTarget: PSL_SQUAD_TARGET,
    unitMode: 'PKR_CR',
    domesticCode: 'PAK',
    domesticLabel: 'PAKISTAN (PAK)',
    stageLeague: 'PSL LEAGUE',
    leagueMatches: 56,
    playoffLabels: ['QUALIFIER 1', 'ELIMINATOR', 'QUALIFIER 2', 'PSL 11 FINAL'],
    batCapName: 'HANIF MOHAMMAD CAP (MOST RUNS)',
    bowlCapName: 'FAZAL MAHMOOD CAP (MOST WICKETS)',
    teams: PSL_LEAGUE_TEAMS,
    teamIds: PSL_TEAM_IDS,
    directPool: PSL_DIRECT_SIGNING_POOL,
    allPlayers: PSL_COMBINED_PLAYERS,
    playersById: Object.fromEntries(PSL_COMBINED_PLAYERS.map(pl => [pl.id, pl]))
  },
  BBL: {
    id: 'BBL',
    kind: 'T20',
    shortTitle: 'BBL 15',
    name: 'Big Bash League',
    tagline: '8 Franchises · 40-Match Season & Finals Series',
    badge: '8 TEAMS · A$3,200K',
    accentC1: '#06b6d4',
    accentC2: '#7c3aed',
    purse: 3200,
    minReserve: 75,
    squadTarget: 16,
    unitMode: 'AUD_K',
    domesticCode: 'AUS',
    domesticLabel: 'AUSTRALIA (AUS)',
    stageLeague: 'BBL LEAGUE',
    leagueMatches: 40,
    playoffLabels: ['THE QUALIFIER', 'THE KNOCKOUT', 'THE CHALLENGER', 'BBL 15 FINAL'],
    batCapName: 'BBL GOLDEN BAT (MOST RUNS)',
    bowlCapName: 'BBL GOLDEN ARM (MOST WICKETS)',
    teams: BBL_TEAMS,
    teamIds: Object.keys(BBL_TEAMS),
    directPool: BBL_DIRECT_POOL,
    allPlayers: BBL_ALL_PLAYERS,
    playersById: Object.fromEntries(BBL_ALL_PLAYERS.map(pl => [pl.id, pl]))
  }
};

const FC_LEAGUES: Record<FcLeagueId, LeagueConfig> = Object.fromEntries(
  FC_LEAGUE_CONFIGS.map(fc => [
    fc.id,
    {
      id: fc.id,
      kind: 'FC' as const,
      shortTitle: fc.shortTitle,
      name: fc.name,
      tagline: fc.tagline,
      badge: fc.badge,
      accentC1: fc.accentC1,
      accentC2: fc.accentC2,
      purse: 50.0,
      minReserve: 0.8,
      squadTarget: 15,
      unitMode: 'PKR_CR' as const,
      domesticCode: fc.domesticCode,
      domesticLabel: fc.domesticLabel,
      stageLeague: fc.stageLeague,
      leagueMatches: fc.leagueMatches,
      playoffLabels: fc.playoffLabels,
      batCapName: fc.batCapName,
      bowlCapName: fc.bowlCapName,
      teams: fc.bundle.teams as Record<string, LeagueTeamDef>,
      teamIds: Object.keys(fc.bundle.teams),
      directPool: fc.bundle.directPool as LeaguePlayerDef[],
      allPlayers: fc.bundle.players as LeaguePlayerDef[],
      playersById: Object.fromEntries(fc.bundle.players.map(pl => [pl.id, pl as LeaguePlayerDef])),
      fcRules: fc.fcRules
    }
  ])
) as Record<FcLeagueId, LeagueConfig>;

export const LEAGUES_BY_ID: Record<LeagueId, LeagueConfig> = {
  ...T20_LEAGUES,
  ...FC_LEAGUES
};

export const T20_LEAGUE_ORDER: LeagueId[] = ['IPL', 'PSL', 'BBL'];
export const FC_LEAGUE_ORDER: FcLeagueId[] = FC_LEAGUE_CONFIGS.map(c => c.id);
export const LEAGUE_ORDER: LeagueId[] = [...T20_LEAGUE_ORDER, ...FC_LEAGUE_ORDER];

export const ALL_LEAGUE_TEAMS: Record<string, LeagueTeamDef> = {
  ...IPL_TEAMS,
  ...PSL_LEAGUE_TEAMS,
  ...BBL_TEAMS,
  ...Object.assign({}, ...FC_LEAGUE_CONFIGS.map(fc => fc.bundle.teams))
};

export const ALL_LEAGUE_PLAYERS_BY_ID: Record<string, LeaguePlayerDef> = {
  ...LEAGUES_BY_ID.IPL.playersById,
  ...LEAGUES_BY_ID.PSL.playersById,
  ...LEAGUES_BY_ID.BBL.playersById,
  ...Object.assign({}, ...FC_LEAGUE_ORDER.map(id => LEAGUES_BY_ID[id].playersById))
};
