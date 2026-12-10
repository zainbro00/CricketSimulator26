import { Player, PlayerRole } from './intlTeams';

export type PSLTier = 'PLATINUM' | 'DIAMOND' | 'GOLD' | 'SILVER' | 'EMERGING';

export interface PSLPlayerDef extends Player {
  country: 'PAK' | 'OS';
  natCode: string;
  tier: PSLTier;
  priceCr: number;
}

export interface PSLTeamDef {
  id: string;
  name: string;
  short: string;
  city: string;
  c1: string;
  c2: string;
  isNew?: boolean;
  maxRetain: number;
  retainPool: string[];
  directSuggestedId: string;
}

export const PSL_PURSE_CR = 50.0;
export const PSL_SQUAD_TARGET = 16;
export const PSL_MIN_RESERVE_CR = 0.6;

const p = (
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
): PSLPlayerDef => ({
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

// Retention pools + expansion franchise starter pools
const RETAIN_POOL_PLAYERS: PSLPlayerDef[] = [
  // ISLAMABAD UNITED (IU)
  p('shadab_khan', 'Shadab Khan', 'AR', 68, 84, 79, 'PAK', 'PAK', 'PLATINUM', 5.2),
  p('naseem_shah', 'Naseem Shah', 'STK', 24, 86, 30, 'PAK', 'PAK', 'PLATINUM', 4.8),
  p('salman_agha', 'Salman Ali Agha', 'AR', 78, 73, 77, 'PAK', 'PAK', 'DIAMOND', 3.4),
  p('azam_khan', 'Azam Khan', 'MID', 73, 10, 89, 'PAK', 'PAK', 'GOLD', 2.4),
  p('imad_wasim', 'Imad Wasim', 'AR', 66, 80, 74, 'PAK', 'PAK', 'DIAMOND', 3.1),
  p('colin_munro', 'Colin Munro', 'OPN', 82, 12, 86, 'OS', 'NZ', 'DIAMOND', 3.3),
  p('haider_ali', 'Haider Ali', 'MID', 75, 12, 82, 'PAK', 'PAK', 'GOLD', 2.0),
  p('hunain_shah', 'Hunain Shah', 'BWL', 18, 76, 22, 'PAK', 'PAK', 'EMERGING', 0.9),

  // KARACHI KINGS (KK)
  p('shaheen_check_no', 'Shan Masood', 'OPN', 75, 12, 72, 'PAK', 'PAK', 'GOLD', 2.6),
  p('hasan_ali', 'Hasan Ali', 'BWL', 34, 83, 42, 'PAK', 'PAK', 'DIAMOND', 3.2),
  p('james_vince', 'James Vince', 'OPN', 82, 12, 81, 'OS', 'ENG', 'DIAMOND', 3.4),
  p('khushdil_shah', 'Khushdil Shah', 'AR', 72, 69, 81, 'PAK', 'PAK', 'GOLD', 2.2),
  p('irfan_niazi', 'Irfan Khan Niazi', 'MID', 77, 28, 84, 'PAK', 'PAK', 'GOLD', 2.1),
  p('abbas_afridi', 'Abbas Afridi', 'BWL', 30, 82, 38, 'PAK', 'PAK', 'GOLD', 2.4),
  p('tim_seifert', 'Tim Seifert', 'OPN', 85, 10, 89, 'OS', 'NZ', 'DIAMOND', 3.0),
  p('arafat_minhas', 'Arafat Minhas', 'AR', 66, 79, 70, 'PAK', 'PAK', 'EMERGING', 1.1),

  // LAHORE QALANDARS (LQ)
  p('shaheen_afridi', 'Shaheen Shah Afridi', 'STK', 32, 91, 44, 'PAK', 'PAK', 'PLATINUM', 5.8),
  p('fakhar_zaman', 'Fakhar Zaman', 'OPN', 85, 16, 88, 'PAK', 'PAK', 'PLATINUM', 4.9),
  p('haris_rauf', 'Haris Rauf', 'STK', 18, 87, 22, 'PAK', 'PAK', 'PLATINUM', 4.7),
  p('sikandar_raza', 'Sikandar Raza', 'AR', 79, 82, 84, 'OS', 'ZIM', 'DIAMOND', 3.8),
  p('abdullah_shafique', 'Abdullah Shafique', 'OPN', 75, 10, 72, 'PAK', 'PAK', 'GOLD', 2.4),
  p('jahandad_khan', 'Jahandad Khan', 'AR', 62, 77, 74, 'PAK', 'PAK', 'SILVER', 1.6),
  p('zaman_khan', 'Zaman Khan', 'BWL', 16, 82, 20, 'PAK', 'PAK', 'GOLD', 2.3),
  p('naeem_young', 'Muhammad Naeem', 'OPN', 73, 12, 78, 'PAK', 'PAK', 'EMERGING', 1.0),

  // MULTAN SULTANS (MS)
  p('mohammad_rizwan', 'Mohammad Rizwan', 'OPN', 83, 10, 78, 'PAK', 'PAK', 'PLATINUM', 5.5),
  p('iftikhar_ahmed', 'Iftikhar Ahmed', 'AR', 75, 67, 83, 'PAK', 'PAK', 'DIAMOND', 3.3),
  p('usman_khan', 'Usman Khan', 'OPN', 80, 10, 84, 'PAK', 'PAK', 'DIAMOND', 3.2),
  p('usama_mir', 'Usama Mir', 'BWL', 28, 82, 34, 'PAK', 'PAK', 'GOLD', 2.5),
  p('david_willey', 'David Willey', 'AR', 52, 82, 60, 'OS', 'ENG', 'DIAMOND', 3.1),
  p('mohammad_hasnain', 'Mohammad Hasnain', 'STK', 16, 81, 20, 'PAK', 'PAK', 'GOLD', 2.2),
  p('tayyab_tahir', 'Tayyab Tahir', 'MID', 74, 15, 76, 'PAK', 'PAK', 'SILVER', 1.5),
  p('ubaid_shah', 'Ubaid Shah', 'BWL', 18, 79, 22, 'PAK', 'PAK', 'EMERGING', 1.1),

  // PESHAWAR ZALMI (PZ)
  p('babar_azam', 'Babar Azam', 'OPN', 84, 12, 76, 'PAK', 'PAK', 'PLATINUM', 6.0),
  p('saim_ayub', 'Saim Ayub', 'OPN', 86, 68, 88, 'PAK', 'PAK', 'PLATINUM', 5.0),
  p('mohammad_haris', 'Mohammad Haris', 'OPN', 79, 10, 86, 'PAK', 'PAK', 'DIAMOND', 3.1),
  p('tom_kohler', 'Tom Kohler-Cadmore', 'MID', 79, 10, 84, 'OS', 'ENG', 'GOLD', 2.6),
  p('arif_yaqoob', 'Arif Yaqoob', 'BWL', 20, 79, 24, 'PAK', 'PAK', 'SILVER', 1.5),
  p('sufyan_muqeem', 'Sufyan Muqeem', 'BWL', 18, 85, 22, 'PAK', 'PAK', 'GOLD', 2.4),
  p('mehran_mumtaz', 'Mehran Mumtaz', 'AR', 52, 77, 56, 'PAK', 'PAK', 'EMERGING', 1.0),
  p('ali_raza', 'Ali Raza', 'STK', 16, 80, 20, 'PAK', 'PAK', 'EMERGING', 1.1),

  // QUETTA GLADIATORS (QG)
  p('saud_shakeel', 'Saud Shakeel', 'MID', 76, 25, 70, 'PAK', 'PAK', 'DIAMOND', 3.6),
  p('abrar_ahmed', 'Abrar Ahmed', 'BWL', 20, 89, 24, 'PAK', 'PAK', 'PLATINUM', 4.4),
  p('mohammad_amir', 'Mohammad Amir', 'STK', 24, 86, 28, 'PAK', 'PAK', 'DIAMOND', 3.8),
  p('rilee_rossouw', 'Rilee Rossouw', 'MID', 82, 10, 86, 'OS', 'SA', 'DIAMOND', 3.5),
  p('khawaja_nafay', 'Khawaja Nafay', 'OPN', 79, 12, 83, 'PAK', 'PAK', 'SILVER', 1.7),
  p('hasan_nawaz', 'Hasan Nawaz', 'OPN', 82, 18, 88, 'PAK', 'PAK', 'GOLD', 2.5),
  p('faheem_ashraf', 'Faheem Ashraf', 'AR', 63, 79, 74, 'PAK', 'PAK', 'GOLD', 2.3),
  p('mohammad_wasim', 'Mohammad Wasim Jr', 'STK', 30, 82, 38, 'PAK', 'PAK', 'GOLD', 2.4),

  // HYDERABAD KINGSMEN (HK - Expansion Team)
  p('mirza_tahir_baig', 'Mirza Tahir Baig', 'OPN', 74, 10, 81, 'PAK', 'PAK', 'GOLD', 1.9),
  p('haseebullah_khan', 'Haseebullah Khan', 'MID', 76, 10, 77, 'PAK', 'PAK', 'GOLD', 2.1),
  p('jahanzeb_sultan', 'Jahanzeb Sultan', 'AR', 65, 73, 71, 'PAK', 'PAK', 'SILVER', 1.4),
  p('akif_javed', 'Akif Javed', 'STK', 16, 80, 20, 'PAK', 'PAK', 'GOLD', 2.0),
  p('usman_tariq', 'Usman Tariq', 'BWL', 19, 83, 24, 'PAK', 'PAK', 'GOLD', 2.2),
  p('saad_masood', 'Saad Masood', 'AR', 58, 72, 64, 'PAK', 'PAK', 'EMERGING', 0.9),

  // RAWALPINDIZ (RP - Expansion Team)
  p('sahibzada_farhan', 'Sahibzada Farhan', 'OPN', 89, 10, 89, 'PAK', 'PAK', 'DIAMOND', 3.3),
  p('haider_zaman_ali', 'Mubasir Khan', 'AR', 69, 75, 74, 'PAK', 'PAK', 'SILVER', 1.6),
  p('amir_jamal', 'Aamer Jamal', 'AR', 63, 79, 72, 'PAK', 'PAK', 'GOLD', 2.4),
  p('shadab_s_kashif', 'Kashif Ali', 'BWL', 18, 79, 22, 'PAK', 'PAK', 'SILVER', 1.5),
  p('maaz_sadaqat', 'Maaz Sadaqat', 'AR', 76, 72, 79, 'PAK', 'PAK', 'EMERGING', 1.0),
  p('ahmed_daniyal', 'Ahmed Daniyal', 'STK', 20, 78, 26, 'PAK', 'PAK', 'SILVER', 1.4)
];

// Direct Marquee Signings (before draft) - unpicked marquee stars enter draft pool
export const PSL_DIRECT_SIGNING_POOL: PSLPlayerDef[] = [
  p('david_warner', 'David Warner', 'OPN', 87, 10, 88, 'OS', 'AUS', 'PLATINUM', 5.6),
  p('finn_allen', 'Finn Allen', 'OPN', 84, 10, 93, 'OS', 'NZ', 'PLATINUM', 5.1),
  p('daryl_mitchell', 'Daryl Mitchell', 'AR', 82, 62, 84, 'OS', 'NZ', 'PLATINUM', 5.0),
  p('rashid_khan', 'Rashid Khan', 'BWL', 52, 94, 66, 'OS', 'AFG', 'PLATINUM', 6.2),
  p('jason_holder', 'Jason Holder', 'AR', 66, 84, 76, 'OS', 'WI', 'PLATINUM', 4.6),
  p('mark_chapman', 'Mark Chapman', 'MID', 81, 20, 85, 'OS', 'NZ', 'DIAMOND', 3.9),
  p('adam_milne', 'Adam Milne', 'STK', 20, 86, 26, 'OS', 'NZ', 'DIAMOND', 4.1),
  p('michael_bracewell', 'Michael Bracewell', 'AR', 77, 79, 82, 'OS', 'NZ', 'PLATINUM', 4.7),
  p('rassie_vd', 'Rassie van der Dussen', 'MID', 83, 10, 79, 'OS', 'SA', 'DIAMOND', 4.0),
  p('corbin_bosch', 'Corbin Bosch', 'AR', 64, 82, 74, 'OS', 'SA', 'DIAMOND', 3.7),
  p('kusal_mendis', 'Kusal Mendis', 'OPN', 83, 10, 84, 'OS', 'SL', 'DIAMOND', 3.9),
  p('haris_sohail_os', 'Matthew Short', 'AR', 79, 71, 86, 'OS', 'AUS', 'PLATINUM', 4.5),
  p('alzarri_joseph', 'Alzarri Joseph', 'STK', 26, 86, 36, 'OS', 'WI', 'PLATINUM', 4.6),
  p('noor_ahmad', 'Noor Ahmad', 'BWL', 24, 89, 30, 'OS', 'AFG', 'PLATINUM', 4.9)
];

// Rich PSL Draft Pool across all roles and price tiers
export const PSL_DRAFT_POOL: PSLPlayerDef[] = [
  // Overseas & Platinum / Diamond Stars
  p('alex_hales', 'Alex Hales', 'OPN', 83, 10, 89, 'OS', 'ENG', 'PLATINUM', 4.4),
  p('jason_roy', 'Jason Roy', 'OPN', 81, 10, 88, 'OS', 'ENG', 'DIAMOND', 3.6),
  p('sam_billings', 'Sam Billings', 'MID', 79, 10, 83, 'OS', 'ENG', 'DIAMOND', 3.3),
  p('kyle_mayers', 'Kyle Mayers', 'AR', 76, 73, 86, 'OS', 'WI', 'DIAMOND', 3.5),
  p('shai_hope', 'Shai Hope', 'MID', 82, 10, 79, 'OS', 'WI', 'DIAMOND', 3.6),
  p('sherfane_rutherford', 'Sherfane Rutherford', 'MID', 78, 22, 89, 'OS', 'WI', 'DIAMOND', 3.5),
  p('aking_hosein', 'Akeal Hosein', 'BWL', 38, 86, 48, 'OS', 'WI', 'DIAMOND', 3.8),
  p('muhammad_nabi', 'Mohammad Nabi', 'AR', 69, 81, 76, 'OS', 'AFG', 'DIAMOND', 3.4),
  p('ibrahim_zadran', 'Ibrahim Zadran', 'OPN', 81, 12, 75, 'OS', 'AFG', 'DIAMOND', 3.3),
  p('m_theekshana', 'Maheesh Theekshana', 'BWL', 24, 87, 30, 'OS', 'SL', 'PLATINUM', 4.3),
  p('d_shanaka', 'Dasun Shanaka', 'AR', 74, 74, 83, 'OS', 'SL', 'GOLD', 2.5),
  p('tabraiz_shamsi', 'Tabraiz Shamsi', 'BWL', 16, 85, 20, 'OS', 'SA', 'DIAMOND', 3.4),
  p('lizaad_williams', 'Lizaad Williams', 'STK', 18, 82, 24, 'OS', 'SA', 'GOLD', 2.6),
  p('ben_dwarshuis', 'Ben Dwarshuis', 'STK', 38, 82, 48, 'OS', 'AUS', 'GOLD', 2.7),
  p('chris_jordan', 'Chris Jordan', 'STK', 36, 83, 48, 'OS', 'ENG', 'DIAMOND', 3.2),
  p('t_mills', 'Tymal Mills', 'STK', 15, 83, 18, 'OS', 'ENG', 'GOLD', 2.6),
  p('litton_das', 'Litton Das', 'OPN', 78, 10, 79, 'OS', 'BAN', 'GOLD', 2.4),
  p('nahid_rana', 'Nahid Rana', 'STK', 15, 82, 18, 'OS', 'BAN', 'GOLD', 2.3),
  p('josh_little', 'Josh Little', 'STK', 18, 82, 22, 'OS', 'IRE', 'GOLD', 2.4),
  p('lorcan_tucker', 'Lorcan Tucker', 'MID', 75, 10, 76, 'OS', 'IRE', 'SILVER', 1.6),
  p('george_linde', 'George Linde', 'AR', 66, 81, 74, 'OS', 'SA', 'GOLD', 2.6),
  p('sean_abbott', 'Sean Abbott', 'AR', 52, 83, 66, 'OS', 'AUS', 'DIAMOND', 3.3),
  p('luke_wood', 'Luke Wood', 'STK', 24, 82, 30, 'OS', 'ENG', 'GOLD', 2.7),
  p('dan_lawrence', 'Dan Lawrence', 'MID', 77, 56, 78, 'OS', 'ENG', 'GOLD', 2.3),
  p('tom_aball', 'Tom Banton', 'OPN', 79, 10, 84, 'OS', 'ENG', 'GOLD', 2.6),
  p('johnson_charles', 'Johnson Charles', 'OPN', 78, 10, 88, 'OS', 'WI', 'GOLD', 2.5),
  p('gulbadin_naib', 'Gulbadin Naib', 'AR', 71, 77, 80, 'OS', 'AFG', 'GOLD', 2.5),
  p('naveen_ul_haq', 'Naveen-ul-Haq', 'STK', 22, 85, 28, 'OS', 'AFG', 'DIAMOND', 3.7),

  // Pakistani Stars & Domestic Depth
  p('shadab_no_m_nawaz', 'Mohammad Nawaz', 'AR', 69, 80, 75, 'PAK', 'PAK', 'DIAMOND', 3.2),
  p('iftikhar_sr_hussain', 'Mohammad Haris Jr', 'MID', 72, 10, 78, 'PAK', 'PAK', 'SILVER', 1.4),
  p('omair_yousuf', 'Omair Bin Yousuf', 'MID', 76, 12, 75, 'PAK', 'PAK', 'GOLD', 2.0),
  p('kamran_ghulam', 'Kamran Ghulam', 'MID', 77, 45, 74, 'PAK', 'PAK', 'GOLD', 2.1),
  p('usman_qadir', 'Usman Qadir', 'BWL', 20, 78, 26, 'PAK', 'PAK', 'GOLD', 1.9),
  p('salman_irshad', 'Salman Irshad', 'STK', 16, 79, 20, 'PAK', 'PAK', 'SILVER', 1.6),
  p('mir_hamza', 'Mir Hamza', 'STK', 18, 81, 20, 'PAK', 'PAK', 'GOLD', 2.1),
  p('khurram_shahzad', 'Khurram Shahzad', 'STK', 20, 82, 24, 'PAK', 'PAK', 'GOLD', 2.2),
  p('shahnawaz_dahani', 'Shahnawaz Dahani', 'STK', 16, 79, 20, 'PAK', 'PAK', 'SILVER', 1.7),
  p('ihsanullah', 'Ihsanullah', 'STK', 15, 83, 18, 'PAK', 'PAK', 'GOLD', 2.3),
  p('faisal_akram', 'Faisal Akram', 'BWL', 18, 79, 22, 'PAK', 'PAK', 'EMERGING', 1.0),
  p('noman_ali', 'Noman Ali', 'BWL', 34, 80, 36, 'PAK', 'PAK', 'SILVER', 1.5),
  p('zahid_mehmood', 'Zahid Mehmood', 'BWL', 18, 79, 22, 'PAK', 'PAK', 'SILVER', 1.4),
  p('asif_ali', 'Asif Ali', 'MID', 70, 10, 91, 'PAK', 'PAK', 'GOLD', 2.1),
  p('sarfaraz_ahmed', 'Sarfaraz Ahmed', 'MID', 73, 10, 71, 'PAK', 'PAK', 'SILVER', 1.6),
  p('shoaib_malik', 'Shoaib Malik', 'AR', 75, 68, 77, 'PAK', 'PAK', 'GOLD', 2.3),
  p('wahab_riaz', 'Rumman Raees', 'BWL', 20, 78, 22, 'PAK', 'PAK', 'SILVER', 1.4),
  p('muhammad_akhlq', 'Muhammad Akhlaq', 'OPN', 73, 10, 81, 'PAK', 'PAK', 'SILVER', 1.5),
  p('shamyl_hussain', 'Shamyl Hussain', 'OPN', 74, 10, 79, 'PAK', 'PAK', 'EMERGING', 1.0),
  p('azmat_abdul_samad', 'Abdul Samad', 'MID', 76, 25, 86, 'PAK', 'PAK', 'GOLD', 2.2),
  p('yasir_khan', 'Yasir Khan', 'OPN', 74, 10, 80, 'PAK', 'PAK', 'SILVER', 1.5),
  p('saad_baig', 'Saad Baig', 'OPN', 71, 10, 75, 'PAK', 'PAK', 'EMERGING', 0.8),
  p('shahzaib_khan', 'Shahzaib Khan', 'OPN', 73, 10, 76, 'PAK', 'PAK', 'EMERGING', 0.9),
  p('usman_shinwari', 'Usman Shinwari', 'STK', 16, 78, 20, 'PAK', 'PAK', 'SILVER', 1.4),
  p('haris_sohail_pk', 'Sohail Khan', 'BWL', 24, 77, 30, 'PAK', 'PAK', 'SILVER', 1.3),
  p('mohammad_ilyas', 'Mohammad Ilyas', 'BWL', 18, 77, 22, 'PAK', 'PAK', 'SILVER', 1.3),
  p('qasim_akram', 'Qasim Akram', 'AR', 68, 74, 73, 'PAK', 'PAK', 'SILVER', 1.6),
  p('zafar_gohar', 'Zafar Gohar', 'AR', 52, 77, 58, 'PAK', 'PAK', 'SILVER', 1.5),
  p('mubashir_nawaz', 'Hussain Talat', 'AR', 72, 66, 74, 'PAK', 'PAK', 'SILVER', 1.6),
  p('danish_aziz', 'Danish Aziz', 'AR', 68, 69, 75, 'PAK', 'PAK', 'SILVER', 1.4),
  p('amir_yamin', 'Aamer Yamin', 'AR', 58, 77, 68, 'PAK', 'PAK', 'SILVER', 1.4),
  p('mohammad_huraira', 'Mohammad Huraira', 'OPN', 75, 10, 72, 'PAK', 'PAK', 'SILVER', 1.5),
  p('imam_ul_haq', 'Imam-ul-Haq', 'OPN', 79, 10, 71, 'PAK', 'PAK', 'GOLD', 2.2),
  p('abid_ali_pk', 'Salman Nazir', 'MID', 70, 10, 74, 'PAK', 'PAK', 'SILVER', 1.1),
  p('mehran_sanwal', 'Mehran Sanwal', 'BWL', 18, 75, 22, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('ali_zaryab', 'Ali Zaryab', 'MID', 70, 15, 70, 'PAK', 'PAK', 'SILVER', 1.1),
  p('ahmed_safdar', 'Ahmad Hassan', 'AR', 62, 72, 69, 'PAK', 'PAK', 'EMERGING', 0.8),
  p('mohammad_zulkifl', 'Mohammad Zulkifal', 'BWL', 18, 76, 22, 'PAK', 'PAK', 'EMERGING', 0.8),
  p('saqib_khan', 'Saqib Khan', 'STK', 17, 76, 20, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('awais_anwar', 'Awais Anwar', 'BWL', 18, 75, 22, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('moeez_ghani', 'Moeez Ghani', 'AR', 61, 71, 66, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('saeed_ajmal_jr', 'Mubashir Ali', 'BWL', 16, 75, 20, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('waqar_salamkheil', 'Waqar Salamkheil', 'BWL', 20, 81, 24, 'OS', 'AFG', 'GOLD', 2.3),
  p('azmat_ullah', 'Azmatullah Omarzai', 'AR', 75, 81, 79, 'OS', 'AFG', 'PLATINUM', 4.3),
  p('darwish_rasooli', 'Darwish Rasooli', 'MID', 76, 15, 79, 'OS', 'AFG', 'SILVER', 1.7),
  p('ben_duckett', 'Tom Curran', 'AR', 60, 81, 71, 'OS', 'ENG', 'GOLD', 2.7),
  p('oliver_stone', 'Olly Stone', 'STK', 18, 82, 22, 'OS', 'ENG', 'GOLD', 2.5),
  p('richard_gleeson', 'Richard Gleeson', 'STK', 16, 81, 20, 'OS', 'ENG', 'GOLD', 2.3),
  p('dwaine_pretorius', 'Dwaine Pretorius', 'AR', 62, 81, 73, 'OS', 'SA', 'GOLD', 2.6),
  p('donovan_ferreira', 'Donovan Ferreira', 'MID', 76, 54, 88, 'OS', 'SA', 'GOLD', 2.6),
  p('imran_tahir', 'Imran Tahir', 'BWL', 18, 83, 22, 'OS', 'SA', 'GOLD', 2.4),
  p('josh_clarkson', 'Josh Clarkson', 'AR', 71, 72, 83, 'OS', 'NZ', 'SILVER', 1.8),
  p('doug_bracewell', 'Ben Sears', 'STK', 16, 83, 20, 'OS', 'NZ', 'GOLD', 2.7),
  p('riley_meredith', 'Riley Meredith', 'STK', 15, 84, 18, 'OS', 'AUS', 'DIAMOND', 3.4),
  p('ashton_agar', 'Ashton Agar', 'AR', 60, 81, 68, 'OS', 'AUS', 'GOLD', 2.7),
  p('chris_green', 'Chris Green', 'AR', 56, 81, 65, 'OS', 'AUS', 'GOLD', 2.5),
  p('dan_sams', 'Daniel Sams', 'AR', 58, 82, 74, 'OS', 'AUS', 'DIAMOND', 3.1),
  p('obed_mccoy', 'Obed McCoy', 'STK', 18, 81, 24, 'OS', 'WI', 'GOLD', 2.4),
  p('fabian_allen', 'Fabian Allen', 'AR', 66, 79, 80, 'OS', 'WI', 'GOLD', 2.5),
  p('binura_fernando', 'Binura Fernando', 'STK', 16, 81, 20, 'OS', 'SL', 'GOLD', 2.2),
  p('charith_asalanka', 'Charith Asalanka', 'MID', 80, 48, 80, 'OS', 'SL', 'DIAMOND', 3.5),
  p('taskin_ahmed', 'Taskin Ahmed', 'STK', 20, 84, 26, 'OS', 'BAN', 'DIAMOND', 3.4),
  p('mustafizur', 'Mustafizur Rahman', 'STK', 16, 87, 20, 'OS', 'BAN', 'PLATINUM', 4.3),
  p('paul_stirling', 'Paul Stirling', 'OPN', 78, 35, 86, 'OS', 'IRE', 'GOLD', 2.4),
  p('blessing_muz', 'Blessing Muzarabani', 'STK', 18, 84, 22, 'OS', 'ZIM', 'DIAMOND', 3.1),
  p('richard_ngarava', 'Richard Ngarava', 'STK', 16, 81, 20, 'OS', 'ZIM', 'GOLD', 2.2),
  p('rohail_nazir', 'Rohail Nazir', 'MID', 73, 10, 74, 'PAK', 'PAK', 'SILVER', 1.3),
  p('mohammad_faiq', 'Mohammad Faiq', 'MID', 71, 10, 76, 'PAK', 'PAK', 'EMERGING', 0.8),
  p('sameen_gul', 'Sameen Gul', 'STK', 18, 77, 22, 'PAK', 'PAK', 'SILVER', 1.2),
  p('arshad_iqbal', 'Arshad Iqbal', 'STK', 16, 79, 20, 'PAK', 'PAK', 'SILVER', 1.5),
  p('amjad_khan_pk', 'Ali Asfand', 'BWL', 20, 77, 24, 'PAK', 'PAK', 'EMERGING', 0.8),
  p('mohammad_shehzad_pk', 'Mohammad Shehzad', 'AR', 66, 75, 72, 'PAK', 'PAK', 'EMERGING', 0.9),
  p('irfanullah_shah', 'Irfanullah Shah', 'BWL', 18, 76, 22, 'PAK', 'PAK', 'SILVER', 1.1),
  p('zohaib_amanat', 'Zohaib Amanat', 'OPN', 70, 10, 75, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('tayyab_abbas', 'Tayyab Abbas', 'BWL', 18, 76, 20, 'PAK', 'PAK', 'EMERGING', 0.7),
  p('bilal_asif', 'Bilal Asif', 'AR', 55, 77, 62, 'PAK', 'PAK', 'SILVER', 1.2)
];

export const PSL_ALL_PLAYERS: PSLPlayerDef[] = [
  ...RETAIN_POOL_PLAYERS,
  ...PSL_DIRECT_SIGNING_POOL,
  ...PSL_DRAFT_POOL
];

export const PSL_PLAYERS_BY_ID: Record<string, PSLPlayerDef> = Object.fromEntries(
  PSL_ALL_PLAYERS.map(pl => [pl.id, pl])
);

export const PSL_TEAMS: Record<string, PSLTeamDef> = {
  IU: {
    id: 'IU',
    name: 'Islamabad United',
    short: 'IU',
    city: 'Islamabad',
    c1: '#dc2626',
    c2: '#f59e0b',
    maxRetain: 6,
    retainPool: [
      'psl_shadab_khan', 'psl_naseem_shah', 'psl_salman_agha', 'psl_azam_khan',
      'psl_imad_wasim', 'psl_colin_munro', 'psl_haider_ali', 'psl_hunain_shah'
    ],
    directSuggestedId: 'psl_michael_bracewell'
  },
  KK: {
    id: 'KK',
    name: 'Karachi Kings',
    short: 'KK',
    city: 'Karachi',
    c1: '#1d4ed8',
    c2: '#dc2626',
    maxRetain: 6,
    retainPool: [
      'psl_shaheen_check_no', 'psl_hasan_ali', 'psl_james_vince', 'psl_khushdil_shah',
      'psl_irfan_niazi', 'psl_abbas_afridi', 'psl_tim_seifert', 'psl_arafat_minhas'
    ],
    directSuggestedId: 'psl_david_warner'
  },
  LQ: {
    id: 'LQ',
    name: 'Lahore Qalandars',
    short: 'LQ',
    city: 'Lahore',
    c1: '#16a34a',
    c2: '#dc2626',
    maxRetain: 6,
    retainPool: [
      'psl_shaheen_afridi', 'psl_fakhar_zaman', 'psl_haris_rauf', 'psl_sikandar_raza',
      'psl_abdullah_shafique', 'psl_jahandad_khan', 'psl_zaman_khan', 'psl_naeem_young'
    ],
    directSuggestedId: 'psl_daryl_mitchell'
  },
  MS: {
    id: 'MS',
    name: 'Multan Sultans',
    short: 'MS',
    city: 'Multan',
    c1: '#0ea5e9',
    c2: '#15803d',
    maxRetain: 6,
    retainPool: [
      'psl_mohammad_rizwan', 'psl_iftikhar_ahmed', 'psl_usman_khan', 'psl_usama_mir',
      'psl_david_willey', 'psl_mohammad_hasnain', 'psl_tayyab_tahir', 'psl_ubaid_shah'
    ],
    directSuggestedId: 'psl_rashid_khan'
  },
  PZ: {
    id: 'PZ',
    name: 'Peshawar Zalmi',
    short: 'PZ',
    city: 'Peshawar',
    c1: '#eab308',
    c2: '#0f172a',
    maxRetain: 6,
    retainPool: [
      'psl_babar_azam', 'psl_saim_ayub', 'psl_mohammad_haris', 'psl_tom_kohler',
      'psl_arif_yaqoob', 'psl_sufyan_muqeem', 'psl_mehran_mumtaz', 'psl_ali_raza'
    ],
    directSuggestedId: 'psl_corbin_bosch'
  },
  QG: {
    id: 'QG',
    name: 'Quetta Gladiators',
    short: 'QG',
    city: 'Quetta',
    c1: '#7c3aed',
    c2: '#f59e0b',
    maxRetain: 6,
    retainPool: [
      'psl_saud_shakeel', 'psl_abrar_ahmed', 'psl_mohammad_amir', 'psl_rilee_rossouw',
      'psl_khawaja_nafay', 'psl_hasan_nawaz', 'psl_faheem_ashraf', 'psl_mohammad_wasim'
    ],
    directSuggestedId: 'psl_finn_allen'
  },
  HK: {
    id: 'HK',
    name: 'Hyderabad Kingsmen',
    short: 'HK',
    city: 'Hyderabad',
    c1: '#f97316',
    c2: '#0f172a',
    isNew: true,
    maxRetain: 4,
    retainPool: [
      'psl_mirza_tahir_baig', 'psl_haseebullah_khan', 'psl_jahanzeb_sultan',
      'psl_akif_javed', 'psl_usman_tariq', 'psl_saad_masood'
    ],
    directSuggestedId: 'psl_mark_chapman'
  },
  RP: {
    id: 'RP',
    name: 'Rawalpindiz',
    short: 'RP',
    city: 'Rawalpindi',
    c1: '#06b6d4',
    c2: '#7c3aed',
    isNew: true,
    maxRetain: 4,
    retainPool: [
      'psl_sahibzada_farhan', 'psl_haider_zaman_ali', 'psl_amir_jamal',
      'psl_shadab_s_kashif', 'psl_maaz_sadaqat', 'psl_ahmed_daniyal'
    ],
    directSuggestedId: 'psl_adam_milne'
  }
};

export const PSL_TEAM_IDS = Object.keys(PSL_TEAMS);
