/* eslint-disable @typescript-eslint/no-explicit-any */
import { INTL_TEAMS, Player, PlayerRole } from '../data/intlTeams';
import {
  LeagueId,
  LeaguePlayerDef,
  LeagueConfig,
  LEAGUES_BY_ID,
  LEAGUE_ORDER,
  T20_LEAGUE_ORDER,
  FC_LEAGUE_ORDER,
  ALL_LEAGUE_TEAMS,
  ALL_LEAGUE_PLAYERS_BY_ID,
  formatLeagueMoney,
  formatLeaguePurseFull
} from '../data/leaguesData';
import { computeFcMatchPoints } from '../data/fcTypes';
import { PSL_TEAM_IDS } from '../data/pslData';
import { uiIcon } from './uiIcons';

declare global {
  interface Window {
    __BAKED_SAVE__?: any;
    Peer?: any;
    NET_SQUADS?: boolean;
  }
}

const STORAGE_KEY = 'world_clash_2026_intl_v2';
const TEAMS = INTL_TEAMS;
const TEAM_IDS = Object.keys(TEAMS);

function getTeamMeta(tid: string) {
  return TEAMS[tid] || (ALL_LEAGUE_TEAMS as Record<string, any>)[tid] || TEAMS[TEAM_IDS[0]];
}

/* ==========================================================================
   SOUND FX
   ========================================================================== */
const SoundFX = {
  ctx: null as AudioContext | null,
  enabled: true,
  play(type: 'click' | 'bat' | 'boundary' | 'wicket') {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const now = this.ctx.currentTime;
      const master = this.ctx.createGain();
      master.gain.value = 0.22;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      master.connect(lp);
      lp.connect(this.ctx.destination);

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.connect(g);
      g.connect(master);

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
        g.gain.setValueAtTime(0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now); osc.stop(now + 0.055);
      } else if (type === 'bat') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.075);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now); osc.stop(now + 0.085);
      } else if (type === 'boundary') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554, now + 0.07);
        osc.frequency.setValueAtTime(659, now + 0.14);
        g.gain.setValueAtTime(0.35, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
        osc.start(now); osc.stop(now + 0.31);
      } else if (type === 'wicket') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
        osc.start(now); osc.stop(now + 0.24);
      }
    } catch { /* ignore audio context restriction */ }
  }
};

/* ==========================================================================
   PERSISTENT APPLICATION STATE & OFFLINE STORE
   ========================================================================== */
const ROSTER_VERSION = 6;

type InjuryTier = '1M' | 'SERIES' | '2M' | '6M';
type CampFocus = 'BALANCED' | 'BATTING' | 'BOWLING' | 'RECOVERY';

interface CupPlayerState {
  form?: number;
  inj: number;
  injTier?: InjuryTier | '';
  injReason: string;
  injLabel?: string;
  releaseRound?: number;
  releaseSeries?: string;
  batBoost: number;
  bowlBoost: number;
  pwrBoost: number;
  lastTxt: string;
}
interface AppStateType {
  p1Team: string;
  p2Team: string;
  onlineTeam: string;
  format: string;
  stadiumId?: string;
  squadTab: string;
  rosterVersion?: number;
  formatRosters: Record<string, { T20?: Player[]; TEST?: Player[] }>;
  customRosters: Record<string, Player[]>;
  recentMatches: any[];
  allTimeStats: Record<string, { id: string; name: string; team: string; runs: number; wkts: number }>;
  lifetime: { matches: number; wins: number; losses: number; trophies: number };
  lastSaved: string | null;
}

let AppState: AppStateType = {
  p1Team: 'PAK',
  p2Team: 'AUS',
  onlineTeam: 'PAK',
  format: 'OV20',
  squadTab: 'PAK',
  rosterVersion: ROSTER_VERSION,
  formatRosters: {},
  customRosters: {},
  recentMatches: [],
  allTimeStats: {},
  lifetime: { matches: 0, wins: 0, losses: 0, trophies: 0 },
  lastSaved: null
};

let Match: any = null;
let OnlineInvolved = false;
let AutoTimer: any = null;
let LastAutoSpeed = 500;
let BrkAutoTimer: any = null;
let PickerSlot = 'p1';
let SquadSel: number | null = null;
let SquadInspectIdx = 0;
let SquadDetailIdx: number | null = null;
let HelpTab: 'calc' | 'attrs' | 'engine' | 'modes' = 'calc';
let SquadFormatTab: 'T20' | 'TEST' = 'T20';
let SquadRoleFilter: 'ALL' | PlayerRole = 'ALL';
const LabState = {
  batTeam: 'IND',
  batIdx: 2,
  bowlTeam: 'AUS',
  bowlIdx: 7,
  fmt: 'T20' as 'T20' | 'TEST',
  eyeIn: 0 as 0 | 15 | 30,
  repeatAgg: false,
  trialRuns: null as null | Record<string, { runs: number; wkts: number; fours: number; sixes: number; dots: number }>
};
let ScRecord: any = null;
let ScInn = 0;
let TossCtx: { p1: string; p2: string; fmt: string; isCup: boolean; isPvp: boolean; cupMatch: any; isJourney?: boolean; journeyMatch?: any; isLeague?: boolean; leagueMatch?: any } = {
  p1: 'PAK', p2: 'AUS', fmt: 'OV20', isCup: false, isPvp: false, cupMatch: null, isJourney: false, journeyMatch: null, isLeague: false, leagueMatch: null
};
let TacCtx: {
  p1: string;
  p2: string;
  fmt: string;
  isCup: boolean;
  isPvp: boolean;
  cupMatch: any;
  isLeague?: boolean;
  leagueMatch?: any;
  selIdx: number | null;
  isOnlineRoom?: boolean;
  isH2h?: boolean;
  matchN?: number | null;
} | null = null;

const OfflineStore = {
  dbPromise: null as Promise<IDBDatabase | null> | null,
  openDB() {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise(resolve => {
      try {
        if (!window.indexedDB) return resolve(null);
        const req = indexedDB.open('WorldClash2026DB', 1);
        req.onupgradeneeded = (e: any) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = (e: any) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
    return this.dbPromise;
  },
  async putIDB(key: string, val: any) {
    try {
      const db = await this.openDB();
      if (!db) return;
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
    } catch { /* ignore */ }
  },
  async getIDB(key: string): Promise<any> {
    try {
      const db = await this.openDB();
      if (!db) return null;
      return await new Promise(resolve => {
        const tx = db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch { return null; }
  },
  readWindowName() {
    try {
      if (window.name && window.name.startsWith('WC26:')) {
        return JSON.parse(window.name.slice(5));
      }
    } catch { /* ignore */ }
    return null;
  },
  writeWindowName(bundle: any) {
    try {
      window.name = 'WC26:' + JSON.stringify(bundle);
    } catch { /* ignore */ }
  }
};

function syncRosterListWithBase(savedList: Player[] | undefined, baseList: Player[]): Player[] {
  const byName = new Map(baseList.map(p => [p.name, p]));
  const out: Player[] = [];
  const seen = new Set<string>();
  if (Array.isArray(savedList)) {
    savedList.forEach(p => {
      const fresh = byName.get(p.name);
      if (fresh && !seen.has(fresh.name)) {
        out.push({ ...fresh });
        seen.add(fresh.name);
      }
    });
  }
  baseList.forEach(p => {
    if (!seen.has(p.name)) {
      out.push({ ...p });
      seen.add(p.name);
    }
  });
  return out;
}

function sanitizeTeams() {
  if (!TEAMS[AppState.p1Team]) AppState.p1Team = TEAM_IDS[0] || 'PAK';
  if (!TEAMS[AppState.p2Team] || AppState.p2Team === AppState.p1Team) {
    AppState.p2Team = TEAM_IDS.find(t => t !== AppState.p1Team) || 'AUS';
  }
  if (!TEAMS[AppState.onlineTeam]) AppState.onlineTeam = AppState.p1Team;
  if (!TEAMS[AppState.squadTab]) AppState.squadTab = AppState.p1Team;
  if (!AppState.formatRosters) AppState.formatRosters = {};

  const forceResetRosters = AppState.rosterVersion !== ROSTER_VERSION;

  TEAM_IDS.forEach(tid => {
    const t = TEAMS[tid];
    const legacyT20 = AppState.customRosters && AppState.customRosters[tid];
    if (!AppState.formatRosters[tid]) AppState.formatRosters[tid] = {};
    if (forceResetRosters) {
      AppState.formatRosters[tid].T20 = JSON.parse(JSON.stringify(t.players));
      AppState.formatRosters[tid].TEST = JSON.parse(JSON.stringify(t.testPlayers));
    } else {
      const curT20 = AppState.formatRosters[tid].T20 || legacyT20 || t.players;
      const curTEST = AppState.formatRosters[tid].TEST || t.testPlayers;
      AppState.formatRosters[tid].T20 = syncRosterListWithBase(curT20, t.players);
      AppState.formatRosters[tid].TEST = syncRosterListWithBase(curTEST, t.testPlayers);
    }
  });
  AppState.rosterVersion = ROSTER_VERSION;
}

function loadState() {
  try {
    let loaded = false;
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('world_clash_2026_intl_v1');
    if (raw) {
      AppState = Object.assign(AppState, JSON.parse(raw));
      loaded = true;
    }
    if (!loaded) {
      const wn = OfflineStore.readWindowName();
      if (wn && wn.app) {
        AppState = Object.assign(AppState, wn.app);
        loaded = true;
      }
    }
    if (!loaded && window.__BAKED_SAVE__ && window.__BAKED_SAVE__.app) {
      AppState = Object.assign(AppState, window.__BAKED_SAVE__.app);
      loaded = true;
    }
    sanitizeTeams();
    OfflineStore.getIDB(STORAGE_KEY).then(idbData => {
      if (idbData && (!loaded || (idbData.lifetime && idbData.lifetime.matches > (AppState.lifetime.matches || 0)))) {
        AppState = Object.assign(AppState, idbData);
        sanitizeTeams();
        renderHome();
        renderQuickLobby();
        renderPvp();
        refreshMenu();
      }
    });
  } catch {
    sanitizeTeams();
  }
}

function saveState(silent = true) {
  try {
    AppState.lastSaved = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const jsonStr = JSON.stringify(AppState);
    try { localStorage.setItem(STORAGE_KEY, jsonStr); } catch { /* ignore */ }
    OfflineStore.putIDB(STORAGE_KEY, JSON.parse(jsonStr));
    OfflineStore.writeWindowName({
      app: AppState,
      cup: Cup.data.T20,
      odi: Cup.data.ODI,
      wtc: Cup.data.WTC,
      league: MultiRoom.isLeagueActive() ? (League.activeLeague ? League.saves[League.activeLeague] : null) : League.data,
      leagues: League.saves,
      activeLeague: League.activeLeague,
      journey: Journey.data
    });
    if (!silent) showToast('💾 Progress Saved!');
  } catch { /* ignore */ }
}

function showToast(msg: string) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

/* ==========================================================================
   SVG SHIELD & VIEW NAVIGATION
   ========================================================================== */
function shieldSVG(tid: string, size = 34) {
  const t = getTeamMeta(tid);
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" style="flex-shrink:0;">
    <defs>
      <linearGradient id="sh_${t.id}_${size}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${t.c1}"/>
        <stop offset="100%" stop-color="${t.c2}"/>
      </linearGradient>
    </defs>
    <path d="M24 3 L42 10 V24 C42 35 33 42 24 45 C15 42 6 35 6 24 V10 Z" fill="url(#sh_${t.id}_${size})" stroke="#f8fafc" stroke-width="2"/>
    <text x="24" y="28" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="900" font-size="11.5">${t.short}</text>
  </svg>`;
}

const VIEW_TITLE: Record<string, string> = {
  home: 'MATCH SETUP',
  match: 'LIVE MATCH',
  cup: 'TOURNAMENTS',
  league: 'LEAGUES • IPL • PSL • BBL',
  journey: 'WORLD JOURNEY • ICC RATINGS',
  leaders: 'LEADERS',
  squads: 'SQUADS',
  quick: 'ONLINE MATCH',
  pvp: 'PRIVATE ROOM',
  picker: 'SELECT TEAM',
  tactics: 'SQUAD TACTICS',
  toss: 'COIN TOSS',
  scorecard: 'SCORECARD',
  save: 'SAVE MANAGER',
  help: 'HELP & GUIDE',
  lab: 'MATCHUP LAB'
};

const FS_MODES = new Set(['picker', 'tactics', 'toss', 'scorecard', 'save', 'help', 'lab']);
let ActiveView = 'menu';
let FsReturnView = 'home';
let ScReturnView = 'home';

function refreshMenu() {
  const L = AppState.lifetime || {};
  const matches = L.matches || 0;
  const wins = L.wins || 0;
  const losses = L.losses || 0;
  const trophies = L.trophies || 0;
  const winPct = matches > 0 ? Math.round((wins / matches) * 100) : 0;
  const statsEl = document.getElementById('menu-stats');
  if (statsEl) {
    statsEl.innerHTML = `
      <span class="ms-kpi"><b>${matches}</b><small>PLAYED</small></span>
      <span class="ms-kpi"><b>${wins}-${losses}</b><small>W-L</small></span>
      <span class="ms-kpi"><b>${winPct}%</b><small>WIN%</small></span>
      <span class="ms-kpi gold"><b>${trophies}</b><small>TROPHIES</small></span>
    `;
  }
  const live = !!(Match && !Match.done);
  const resTile = document.getElementById('tile-resume');
  if (resTile) resTile.style.display = live ? '' : 'none';
  if (live) {
    const i = Match.innings[Match.innIdx];
    const sub = document.getElementById('tile-resume-sub');
    if (sub) sub.textContent = `${getTeamMeta(i.batId).short} ${i.runs}/${i.wkts} (${fmtOv(i.balls)})`;
  }
  MultiRoom.syncChrome();
}

function switchView(name: string) {
  SoundFX.play('click');
  const matchView = document.getElementById('view-match');
  if (matchView && matchView.classList.contains('active') && name !== 'match' && !FS_MODES.has(name) && Match && !Match.done) {
    stopAutoSim();
  }
  ActiveView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const v = document.getElementById('view-' + name);
  if (v) v.classList.add('active');
  const nav = document.querySelector(`.nav-btn[data-view="${name}"]`);
  if (nav) nav.classList.add('active');

  if (name !== 'quick' && name !== 'match' && !FS_MODES.has(name) && QM.state !== 'idle') {
    qmIdle('Search cancelled.');
  }

  document.body.classList.toggle('on-menu', name === 'menu');
  document.body.classList.toggle('full-mode', name === 'cup' || name === 'league' || name === 'journey' || FS_MODES.has(name));
  const hdrTitle = document.getElementById('hdr-title');
  if (hdrTitle) hdrTitle.textContent = VIEW_TITLE[name] || '';

  if (name === 'menu') refreshMenu();
  else if (name === 'home') renderHome();
  else if (name === 'quick') renderQuickLobby();
  else if (name === 'leaders') renderLeaders();
  else if (name === 'squads') renderSquads();
  else if (name === 'pvp') renderPvp();
  else if (name === 'cup') Cup.render();
  else if (name === 'league') League.render();
  else if (name === 'journey') Journey.render();
  else if (name === 'help') renderHelp();
  else if (name === 'lab') renderLab();
  MultiRoom.syncChrome();
}

function openFsView(viewName: string, returnView?: string) {
  if (!FS_MODES.has(ActiveView)) {
    FsReturnView = returnView || ActiveView || 'menu';
  }
  switchView(viewName);
}

function closeFsView() {
  if (ActiveView === 'scorecard') {
    closeScorecard(false);
    return;
  }
  if (ActiveView === 'tactics') {
    if (TacCtx?.isOnlineRoom && TacCtx?.isH2h && MultiRoom.room?.liveMatch?.mode === 'h2h' && MultiRoom.room.liveMatch.status === 'tactics' && MultiRoom.room.liveMatch.readyTeams?.[TacCtx.p1]) {
      MultiRoom.send({ type: 'h2h_abort' });
    }
    TacCtx = null;
  }
  const target = FS_MODES.has(FsReturnView) ? 'menu' : (FsReturnView || 'menu');
  switchView(target);
}

function closeScorecard(skipAutoExit = false) {
  const scActive = ActiveView === 'scorecard' || !!document.getElementById('view-scorecard')?.classList.contains('active');
  if (!scActive && !skipAutoExit) return;
  if (!skipAutoExit && Match && (Match.done || (ScRecord && !ScRecord.isLive))) {
    const dest = (Match?.isJourney || ScRecord?.isJourney)
      ? 'journey'
      : ((Match?.onlineRoomMode && Match?.roomKind === 'league') || Match?.isLeague || ScRecord?.isLeague)
        ? 'league'
        : ((Match?.onlineRoomMode && Match?.roomKind === 'cup') || Match?.isCup || ScRecord?.isCup)
          ? 'cup'
          : (Match?.online ? (privPeer ? 'pvp' : 'quick') : 'home');
    Match = null;
    ON.room = privConn ? ON.room : null;
    const navMatch = document.getElementById('nav-match');
    if (navMatch) navMatch.style.display = 'none';
    refreshMenu();
    switchView(dest);
    return;
  }
  if (!skipAutoExit) {
    const fallback = FS_MODES.has(ScReturnView) ? 'menu' : (ScReturnView || 'menu');
    switchView(fallback);
  }
}

function inlineConfirmClick(btn: HTMLElement, confirmLabel: string, onConfirmed: () => void) {
  if (btn.dataset.confirming === '1') {
    delete btn.dataset.confirming;
    btn.classList.remove('confirming');
    onConfirmed();
    return;
  }
  const origHtml = btn.innerHTML;
  btn.dataset.confirming = '1';
  btn.classList.add('confirming');
  btn.innerHTML = confirmLabel;
  setTimeout(() => {
    if (btn.isConnected && btn.dataset.confirming === '1') {
      delete btn.dataset.confirming;
      btn.classList.remove('confirming');
      btn.innerHTML = origHtml;
    }
  }, 3200);
}

/* ==========================================================================
   FORMAT-AWARE ROSTER HELPERS (SEPARATE T20 & TEST PLAYING XI)
   ========================================================================== */
function getRoster(tid: string, fmt?: string): Player[] {
  const key: 'T20' | 'TEST' = fmt === 'TEST' ? 'TEST' : 'T20';
  if (!window.NET_SQUADS && AppState.formatRosters?.[tid]?.[key]) {
    return JSON.parse(JSON.stringify(AppState.formatRosters[tid][key]));
  }
  const base = key === 'TEST' ? TEAMS[tid].testPlayers : TEAMS[tid].players;
  return JSON.parse(JSON.stringify(base));
}

function teamRatings(tid: string, fmt?: string) {
  const activeFmt: 'T20' | 'TEST' = (fmt === 'TEST' || (!fmt && AppState.format === 'TEST')) ? 'TEST' : 'T20';
  const xi = getRoster(tid, activeFmt).slice(0, 11);
  const bat = Math.round(xi.slice(0, 7).reduce((a, p) => a + p.bat, 0) / 7);
  const bwl = Math.round(xi.slice(5, 11).reduce((a, p) => a + p.bowl, 0) / 6);
  const pwr = Math.round(xi.slice(0, 7).reduce((a, p) => a + p.pwr, 0) / 7);
  return { bat, bwl, pwr };
}

function syncFormatPills() {
  document.querySelectorAll('.seg-btn[data-fmt]').forEach(b => {
    b.classList.toggle('active', (b as HTMLElement).dataset.fmt === AppState.format);
  });
}

/* ==========================================================================
   HOME VIEW, ONLINE LOBBIES & TEAM PICKER
   ========================================================================== */
function renderHome() {
  const fmtKey = AppState.format === 'TEST' ? 'TEST' : 'T20';
  (['p1', 'p2'] as const).forEach(slot => {
    const tid = slot === 'p1' ? AppState.p1Team : AppState.p2Team;
    const t = TEAMS[tid];
    const xi = getRoster(tid, fmtKey);
    const r = teamRatings(tid, fmtKey);
    const bodyEl = document.getElementById(`home-${slot}-body`);
    const metaEl = document.getElementById(`home-${slot}-meta`);
    const ovr = Math.round((r.bat + r.bwl + r.pwr) / 3);
    if (bodyEl) {
      bodyEl.innerHTML = `
        ${shieldSVG(tid, 28)}
        <div class="wc-row-txt">
          <div class="wc-row-title">${slot === 'p1' ? 'P1 YOUR TEAM' : 'P2 OPPOSITION'} · ${t.name}</div>
          <div class="wc-row-sub">${fmtKey === 'TEST' ? 'Test XI' : 'White-Ball XI'}: ${xi[0].name} · ${xi[1].name} · ${xi[10].name}</div>
        </div>
      `;
    }
    if (metaEl) {
      metaEl.textContent = `BAT ${r.bat} · BWL ${r.bwl} · PWR ${r.pwr} · OVR ${ovr}`;
    }
  });

  syncFormatPills();

  const cntEl = document.getElementById('lbl-match-count');
  if (cntEl) cntEl.textContent = `${AppState.recentMatches.length} Played`;
  const strip = document.getElementById('recent-strip');
  if (!strip) return;
  if (!AppState.recentMatches.length) {
    strip.innerHTML = `<div style="color:#64748b;font-size:11px;font-weight:700;padding:12px;">No matches completed yet. Play a match to see it listed here.</div>`;
  } else {
    strip.innerHTML = AppState.recentMatches.slice(0, 15).map((m, idx) => `
      <button class="wc-row" data-action="view-saved-card" data-idx="${idx}">
        <div class="wc-row-left">
          <div class="wc-row-txt">
            <div class="wc-row-title">${m.t1Short} vs ${m.t2Short} · ${m.format}</div>
            <div class="wc-row-sub" style="color:#34d399;">${m.resultText}</div>
          </div>
        </div>
        <div class="wc-row-right">
          <span class="wc-row-act">SCORECARD &rsaquo;</span>
        </div>
      </button>
    `).join('');
  }
}

function syncInvolved() {
  OnlineInvolved = false;
}

function renderQuickLobby() {
  const tid = AppState.onlineTeam || AppState.p1Team;
  const t = TEAMS[tid];
  const r = teamRatings(tid);
  const locked = QM.state !== 'idle';
  const card = document.getElementById('qm-team-card');
  if (card) {
    card.classList.toggle('locked', locked);
    card.dataset.action = locked ? '' : 'open-picker';
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        ${shieldSVG(tid, 38)}
        <div style="min-width:0;">
          <div style="font-size:9.5px;font-weight:900;color:#38bdf8;letter-spacing:0.6px;">YOUR ONLINE TEAM</div>
          <div style="font-family:var(--disp);font-size:18px;color:#fff;letter-spacing:0.6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.name}</div>
          <div style="display:flex;gap:4px;margin-top:2px;">
            <span class="badge b-mid">BAT ${r.bat}</span>
            <span class="badge b-bwl">BWL ${r.bwl}</span>
            <span class="badge b-ar">PWR ${r.pwr}</span>
          </div>
        </div>
      </div>
      <span class="badge b-opn ui-lbl" style="padding:3px 7px;font-size:9.5px;">${locked ? `${uiIcon('lock', 10)} LOCKED` : `${uiIcon('refresh', 10)} CHANGE TEAM`}</span>
    `;
  }
  syncFormatPills();
  syncInvolved();
  updateVoiceUI();
}

function renderPvp() {
  const card = document.getElementById('pvp-lobby-card');
  const multiPane = document.getElementById('pvp-multi-pane');
  const duelPane = document.getElementById('pvp-1v1-pane');
  const isMultiTab = MultiRoom.pvpTab === 'multi';
  if (card) card.classList.toggle('multi-mode', isMultiTab);
  document.querySelectorAll('.pvp-mode-tab[data-multi-tab]').forEach(btn => {
    btn.classList.toggle('on', (btn as HTMLElement).dataset.multiTab === MultiRoom.pvpTab);
  });
  if (multiPane) multiPane.style.display = isMultiTab ? 'flex' : 'none';
  if (duelPane) duelPane.style.display = isMultiTab ? 'none' : 'flex';
  if (isMultiTab) {
    MultiRoom.ensureConnected();
    MultiRoom.renderLobby();
    return;
  }

  const t1 = TEAMS[AppState.p1Team], t2 = TEAMS[AppState.p2Team];
  const r1 = teamRatings(t1.id), r2 = teamRatings(t2.id);
  const inRoom = !!(ON.room || privPeer);
  const isGuest = inRoom && !ON.host;
  const isHost = inRoom && ON.host;

  const p1CanPick = !isGuest;
  const p2CanPick = !isHost;

  const p1Badge = isHost ? 'YOU (HOST)' : (isGuest ? 'HOST (P1)' : 'P1 (HOST)');
  const p2Badge = isGuest ? 'YOU (GUEST)' : (isHost ? (ON.room ? 'GUEST (P2)' : 'WAITING P2') : 'P2 (GUEST)');

  const el = document.getElementById('pvp-matchup-preview');
  if (el) {
    el.innerHTML = `
      <div class="pvp-mini-card ${p1CanPick ? 'mine-card' : 'locked'}" ${p1CanPick ? 'data-action="open-picker" data-slot="p1"' : ''}>
        <div style="display:flex;width:100%;justify-content:space-between;align-items:center;">
          <span class="badge b-mid">${p1Badge}</span>
          ${p1CanPick ? `<span class="ui-lbl" style="font-size:9px;color:#38bdf8;font-weight:900;">${uiIcon('refresh', 10)} PICK</span>` : `<span style="font-size:9px;color:#64748b;">${uiIcon('lock', 10)}</span>`}
        </div>
        ${shieldSVG(t1.id, 34)}
        <b style="font-family:var(--disp);font-size:14px;color:#fff;letter-spacing:0.5px;">${t1.name}</b>
        <div style="display:flex;gap:3px;">
          <span class="badge b-mid">BAT ${r1.bat}</span>
          <span class="badge b-bwl">BWL ${r1.bwl}</span>
        </div>
      </div>

      <div style="font-family:var(--disp);font-size:20px;color:#64748b;">VS</div>

      <div class="pvp-mini-card ${p2CanPick ? 'mine-card' : 'locked'}" ${p2CanPick ? 'data-action="open-picker" data-slot="p2"' : ''}>
        <div style="display:flex;width:100%;justify-content:space-between;align-items:center;">
          <span class="badge b-stk">${p2Badge}</span>
          ${p2CanPick ? `<span class="ui-lbl" style="font-size:9px;color:#38bdf8;font-weight:900;">${uiIcon('refresh', 10)} PICK</span>` : `<span style="font-size:9px;color:#64748b;">${uiIcon('lock', 10)}</span>`}
        </div>
        ${shieldSVG(t2.id, 34)}
        <b style="font-family:var(--disp);font-size:14px;color:#fff;letter-spacing:0.5px;">${t2.name}</b>
        <div style="display:flex;gap:3px;">
          <span class="badge b-mid">BAT ${r2.bat}</span>
          <span class="badge b-bwl">BWL ${r2.bwl}</span>
        </div>
      </div>
    `;
  }

  const fmtPills = document.getElementById('pvp-fmt-pills');
  if (fmtPills) {
    fmtPills.style.opacity = isGuest ? '0.6' : '1';
    fmtPills.style.pointerEvents = isGuest ? 'none' : 'auto';
  }
  syncFormatPills();
  syncInvolved();
  updateVoiceUI();
}

function openTeamPicker(slot: string) {
  if (slot === 'online' && QM.state !== 'idle') {
    return showToast('Cancel search first to change your nation');
  }
  PickerSlot = slot;
  const titles: Record<string, string> = {
    p1: 'SELECT P1 NATION (ONE-CLICK)',
    p2: 'SELECT P2 NATION (ONE-CLICK)',
    online: 'SELECT YOUR ONLINE TEAM'
  };
  const titleEl = document.getElementById('picker-title');
  if (titleEl) titleEl.textContent = titles[slot] || 'SELECT INTERNATIONAL TEAM';
  const curSelected = slot === 'online' ? AppState.onlineTeam : (slot === 'p1' ? AppState.p1Team : AppState.p2Team);
  const fmtKey = AppState.format === 'TEST' ? 'TEST' : 'T20';

  const grid = document.getElementById('picker-grid');
  if (grid) {
    grid.innerHTML = TEAM_IDS.map(tid => {
      const t = TEAMS[tid];
      const r = teamRatings(tid, fmtKey);
      const ovr = Math.round((r.bat + r.bwl + r.pwr) / 3);
      const isSel = tid === curSelected;
      return `
        <button class="wc-row ${isSel ? 'on' : ''}" style="--c:${t.c1}" data-action="pick-team" data-tid="${tid}">
          <div class="wc-row-left">
            ${shieldSVG(tid, 26)}
            <div class="wc-row-txt">
              <div class="wc-row-title">${t.name} <small style="color:#94a3b8;font-weight:800;">(${t.short})</small></div>
              <div class="wc-row-sub">${fmtKey === 'TEST' ? 'Test Rating' : 'White-Ball Rating'} · ${t.players.length} Players</div>
            </div>
          </div>
          <div class="wc-row-right">
            <span class="wc-row-stats">BAT ${r.bat} · BWL ${r.bwl} · PWR ${r.pwr} · OVR ${ovr}</span>
            <span class="wc-row-act">${isSel ? 'CURRENT ✓' : 'SELECT &rsaquo;'}</span>
          </div>
        </button>
      `;
    }).join('');
  }
  openFsView('picker');
}

function pickTeam(tid: string) {
  SoundFX.play('click');
  if (PickerSlot === 'online') {
    AppState.onlineTeam = tid;
    AppState.p1Team = tid;
    saveState(true);
    closeFsView();
    renderQuickLobby();
    renderHome();
    renderPvp();
    showToast(`Online Team: ${TEAMS[tid].name}`);
    return;
  }

  if (PickerSlot === 'p1') {
    if (AppState.p2Team === tid) AppState.p2Team = AppState.p1Team;
    AppState.p1Team = tid;
  } else {
    if (AppState.p1Team === tid) {
      if (ON.room && !ON.host) {
        closeFsView();
        return showToast(`Host already picked ${TEAMS[tid].short}! Choose another team.`);
      }
      AppState.p1Team = AppState.p2Team;
    }
    AppState.p2Team = tid;
  }
  saveState(true);
  closeFsView();
  renderHome();
  renderPvp();

  if (ON.room) {
    if (ON.host) {
      ON.room.emit('sync', { p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, involved: OnlineInvolved }).catch(() => {});
    } else if (PickerSlot === 'p2') {
      ON.room.emit('team', { team: AppState.p2Team }).catch(() => {});
      showToast(`Selected ${TEAMS[tid].name} for P2`);
    }
  }
}

/* ==========================================================================
   TOSS, PRE-MATCH SQUAD TACTICS & MATCH LAUNCH (BEFORE MATCH ONLY)
   ========================================================================== */
function openPreMatchTactics(cfg: { p1: string; p2: string; fmt: string; isCup: boolean; isPvp: boolean; cupMatch?: any; isLeague?: boolean; leagueMatch?: any }) {
  const cMode: CupMode = cfg.cupMatch?.cupMode || (cfg.fmt === 'TEST' ? 'WTC' : 'T20');
  const S = cfg.isLeague ? League.data : (cfg.isCup ? Cup.s(cMode) : null);
  if (S) TrainingCamp.ensureState(S);
  const isOnlineRoom = MultiRoom.isActive() && ((!!cfg.isLeague && MultiRoom.room.kind === 'league') || (cfg.isCup && MultiRoom.room.kind === 'cup'));
  const isH2h = isOnlineRoom && MultiRoom.isHumanTeam(cfg.p1) && MultiRoom.isHumanTeam(cfg.p2);
  const matchN = cfg.leagueMatch?.n || cfg.cupMatch?.n || null;
  if (isOnlineRoom && isH2h && MultiRoom.room.liveMatch?.mode === 'h2h' && MultiRoom.room.liveMatch.matchN === matchN && MultiRoom.room.liveMatch.status === 'toss') {
    MultiRoom.openH2hTossFromRoom();
    return;
  }
  TacCtx = {
    p1: cfg.p1,
    p2: cfg.p2,
    fmt: cfg.fmt,
    isCup: cfg.isCup,
    isPvp: cfg.isPvp,
    cupMatch: cfg.cupMatch || null,
    isLeague: !!cfg.isLeague,
    leagueMatch: cfg.leagueMatch || null,
    selIdx: null,
    isOnlineRoom,
    isH2h,
    matchN
  };
  renderPreMatchTactics();
  openFsView('tactics');
}

function fmtStatDelta(label: string, val: number, delta: number) {
  const tag = delta > 0
    ? `<span class="boost-up">+${delta}</span>`
    : (delta < 0 ? `<span class="boost-dn">${delta}</span>` : '');
  return `<span class="stat-seg">${label} <b>${val}</b>${tag}</span>`;
}

function ovrDeltaHtml(dOvr: number) {
  if (dOvr > 0) return `<span class="ovr-tag up">OVR +${dOvr}</span>`;
  if (dOvr < 0) return `<span class="ovr-tag dn">OVR ${dOvr}</span>`;
  return `<span class="ovr-tag flat">BASE</span>`;
}

function injTagHtml(pst: Partial<CupPlayerState>) {
  const tier = pst.injTier || '1M';
  const cls = tier === '6M' ? 't-6m' : (tier === '2M' ? 't-2m' : (tier === 'SERIES' ? 't-series' : 't-1m'));
  const lbl = pst.injLabel || (tier === '6M' ? '6 MONTHS' : (tier === '2M' ? '2 MONTHS' : (tier === 'SERIES' ? 'SERIES OUT' : `${pst.inj || 1} MATCH`)));
  return `<span class="inj-tag ${cls}">${uiIcon('med', 10)} OUT · ${lbl}</span>`;
}

function renderPreMatchTactics() {
  if (!TacCtx) return;
  const ctx = TacCtx;
  const fmtKey: 'T20' | 'TEST' = ctx.fmt === 'TEST' ? 'TEST' : 'T20';
  const cMode: CupMode = ctx.cupMatch?.cupMode || (fmtKey === 'TEST' ? 'WTC' : 'T20');
  const S = ctx.isLeague ? League.data : (ctx.isCup ? Cup.s(cMode) : null);
  const hasCamp = (ctx.isCup || !!ctx.isLeague) && !!S;
  const campScale = ctx.isLeague ? 1.0 : 0.75;
  if (S) TrainingCamp.ensureState(S);
  const roster = hasCamp ? TrainingCamp.getRosterPlayers(S, ctx.p1, fmtKey) : getRoster(ctx.p1, fmtKey);

  const hdr = document.getElementById('tac-hdr');
  if (hdr) hdr.innerHTML = `${uiIcon('target', 12)} PRE-MATCH SQUAD TACTICS • ${getTeamMeta(ctx.p1).short}${ctx.isOnlineRoom ? MultiRoom.tag(ctx.p1) : ''} vs ${getTeamMeta(ctx.p2).short}${ctx.isOnlineRoom ? MultiRoom.tag(ctx.p2) : ''} • ${ctx.isLeague && fmtKey === 'TEST' ? 'FIRST-CLASS' : fmtKey} ${ctx.isOnlineRoom ? MultiRoom.topCodePillHtml() : ''}`;
  const fmtTag = document.getElementById('tac-fmt-tag');
  if (fmtTag) fmtTag.textContent = ctx.isLeague ? `${League.curCfg().shortTitle} • ${fmtKey === 'TEST' ? '4-DAY FIRST-CLASS' : 'T20'} + TRAINING CAMP` : (ctx.isCup ? 'TOURNAMENT (-25% BASE + TRAINING CAMP)' : `${fmtKey} FULL STRENGTH`);

  const swapBar = document.getElementById('tac-swap-bar')!;
  if (ctx.selIdx !== null && roster[ctx.selIdx]) {
    const sp = roster[ctx.selIdx];
    swapBar.innerHTML = `
      <div class="swap-banner">
        <span class="ui-lbl">${uiIcon('swap', 11)} Selected <b>#${ctx.selIdx + 1} ${sp.name}</b> (${sp.role}) — Tap another slot to reorder or swap</span>
        <button class="btn btn-dark btn-sm" data-action="tac-cancel-swap">CANCEL</button>
      </div>
    `;
  } else {
    swapBar.innerHTML = '';
  }

  let injInXI = 0;
  let boostSumXI = 0;
  const upgradeIds = hasCamp ? TrainingCamp.findBenchUpgradeIds(S, ctx.p1, fmtKey, campScale) : new Set<string>();

  const tileHtml = (p: Player, i: number) => {
    const isSel = ctx.selIdx === i;
    const rc = p.role === 'OPN' ? 'b-opn' : p.role === 'MID' ? 'b-mid' : p.role === 'AR' ? 'b-ar' : p.role === 'BWL' ? 'b-bwl' : 'b-stk';
    const slotLbl = i === 10 ? `#11 ${uiIcon('bowl', 9)}` : (i === 9 ? `#10 ${uiIcon('bowl', 9)}` : `#${i + 1}`);
    if (hasCamp) {
      const eff = TrainingCamp.getPlayerEffective(p, S, campScale);
      const isInj = eff.pst.inj > 0;
      if (i < 11) {
        if (isInj) injInXI++;
        boostSumXI += eff.dOvr;
      }
      const isPromoReady = i >= 11 && !isInj && upgradeIds.has(p.id);
      const netCls = isInj ? 'inj' : (eff.dOvr > 0 ? 'up' : (eff.dOvr < 0 ? 'dn' : ''));
      return `
        <div class="tac-tile ${isSel ? 'sel' : ''} ${netCls}" data-action="tac-swap" data-pidx="${i}">
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <span style="color:#fbbf24;font-weight:900;font-size:10px;">${slotLbl}</span>
              <b style="font-size:11px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.name}</b>
              ${isInj ? injTagHtml(eff.pst) : ovrDeltaHtml(eff.dOvr)}
              ${isPromoReady ? '<span class="camp-promo-tag">⬆ READY XI</span>' : ''}
            </div>
            <div style="font-size:9.5px;color:#94a3b8;font-weight:800;font-variant-numeric:tabular-nums;display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;">
              ${fmtStatDelta('BAT', eff.bat, eff.dBat)}
              ${fmtStatDelta('BWL', eff.bowl, eff.dBowl)}
              ${fmtStatDelta('PWR', eff.pwr, eff.dPwr)}
            </div>
          </div>
          <span class="badge ${rc}">${p.role}</span>
        </div>
      `;
    }
    return `
      <div class="tac-tile ${isSel ? 'sel' : ''}" data-action="tac-swap" data-pidx="${i}">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:5px;white-space:nowrap;overflow:hidden;">
            <span style="color:#fbbf24;font-weight:900;font-size:10px;">${slotLbl}</span>
            <b style="font-size:11px;color:#fff;overflow:hidden;text-overflow:ellipsis;">${p.name}</b>
          </div>
          <div style="font-size:9.5px;color:#94a3b8;font-weight:800;font-variant-numeric:tabular-nums;margin-top:2px;">
            BAT ${p.bat} · BWL ${p.bowl} · PWR ${p.pwr}
          </div>
        </div>
        <span class="badge ${rc}">${p.role}</span>
      </div>
    `;
  };

  const gridEl = document.getElementById('tac-xi-grid')!;
  gridEl.innerHTML = `
    <div class="tac-sec-lbl">PLAYING XI (#1–#5 BATTERS · #6–#11 AR &amp; BOWLERS · #10/#11 OPEN BOWLING)</div>
    <div class="tac-grid-2">${roster.slice(0, 11).map((p, i) => tileHtml(p, i)).join('')}</div>
    <div class="tac-sec-lbl">BENCH &amp; RESERVES (#12–#${Math.min(18, roster.length)})</div>
    <div class="tac-grid-2">${roster.slice(11, 18).map((p, i) => tileHtml(p, 11 + i)).join('')}</div>
  `;

  // Compute Matchup Preview
  const myXI = roster.slice(0, 11).map(p => hasCamp ? TrainingCamp.getPlayerEffective(p, S, campScale) : { ...p });
  const oppXI = ctx.isLeague
    ? League.getMatchXI(ctx.p2)
    : ((ctx.isCup && S)
      ? Cup.getMatchXI(ctx.p2, cMode, true, S)
      : getRoster(ctx.p2, fmtKey).slice(0, 11).map(p => ({ ...p })));
  const avg = (arr: any[]) => ({
    bat: Math.round(arr.slice(0, 7).reduce((a, x) => a + x.bat, 0) / 7),
    bwl: Math.round(arr.slice(5, 11).reduce((a, x) => a + x.bowl, 0) / 6),
    pwr: Math.round(arr.slice(0, 7).reduce((a, x) => a + x.pwr, 0) / 7)
  });
  const mR = avg(myXI), oR = avg(oppXI);

  document.getElementById('tac-matchup-box')!.innerHTML = `
    <div class="tac-matchup">
      <div class="tac-m-side">
        <b>${getTeamMeta(ctx.p1).name}${ctx.isOnlineRoom ? MultiRoom.tag(ctx.p1) : ''}</b>
        <small>BAT ${mR.bat} · BWL ${mR.bwl} · PWR ${mR.pwr}</small>
      </div>
      <span style="font-family:var(--disp);font-size:18px;color:#fbbf24;">VS</span>
      <div class="tac-m-side">
        <b>${getTeamMeta(ctx.p2).name}${ctx.isOnlineRoom ? MultiRoom.tag(ctx.p2) : ''}</b>
        <small>BAT ${oR.bat} · BWL ${oR.bwl} · PWR ${oR.pwr}</small>
      </div>
    </div>
  `;

  const openers = roster.slice(0, 2).map(p => p.name).join(' & ');
  const bowlPair = [roster[10]?.name, roster[9]?.name].filter(Boolean).join(' & ');
  const sumEl = document.getElementById('tac-summary-box');
  if (sumEl) {
    const campTxt = boostSumXI > 0
      ? `<span style="color:#4ade80;">+${boostSumXI} XI Form</span>`
      : (boostSumXI < 0 ? `<span style="color:#fca5a5;">${boostSumXI} XI Form</span>` : 'Cricket Order Ready');
    sumEl.innerHTML = `
      <div class="tac-summary-list">
        <div class="tac-sum-row"><span class="ui-lbl">${uiIcon('bat', 11)} Openers (#1–#2)</span><b>${openers}</b></div>
        <div class="tac-sum-row"><span class="ui-lbl">${uiIcon('bowl', 11)} Opening Bowlers (#11, #10)</span><b>${bowlPair}</b></div>
        ${hasCamp
          ? `<div class="tac-sum-row"><span class="ui-lbl">${uiIcon('camp', 11)} Squad Status</span><b>${campTxt}</b></div>`
          : `<div class="tac-sum-row"><span class="ui-lbl">${uiIcon('swap', 11)} Lineup Tip</span><b>Tap any two slots to swap</b></div>`}
      </div>
    `;
  }

  const warnEl = document.getElementById('tac-warn')!;
  const proceedBtn = document.getElementById('tac-proceed-btn') as HTMLButtonElement;
  if (ctx.isOnlineRoom && ctx.isH2h) {
    const lm = MultiRoom.room?.liveMatch;
    const isSameMatch = !!(lm && lm.mode === 'h2h' && lm.matchN === ctx.matchN);
    const iAmReady = !!(isSameMatch && lm.readyTeams?.[ctx.p1]);
    const oppReady = !!(isSameMatch && lm.readyTeams?.[ctx.p2]);
    if (iAmReady && !oppReady) {
      warnEl.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(56,189,248,0.12);border:1px solid #38bdf8;border-radius:7px;padding:6px 9px;font-size:10.5px;color:#7dd3fc;font-weight:800;"><span>⏳ Waiting for ${getTeamMeta(ctx.p2).short}${MultiRoom.tag(ctx.p2)} captain to ready up…</span><button class="btn btn-red btn-sm" data-action="h2h-abort">CANCEL</button></div>`;
      proceedBtn.disabled = true;
      proceedBtn.innerHTML = `⏳ WAITING FOR OPPONENT…`;
    } else if (!iAmReady && oppReady) {
      warnEl.innerHTML = `<div style="background:rgba(16,185,129,0.12);border:1px solid #10b981;border-radius:7px;padding:6px 9px;font-size:10.5px;color:#34d399;font-weight:800;">✓ ${getTeamMeta(ctx.p2).short}${MultiRoom.tag(ctx.p2)} is READY! Tap below to launch Coin Toss.</div>`;
      proceedBtn.disabled = false;
      proceedBtn.innerHTML = `${uiIcon('coin', 12)} READY FOR H2H COIN TOSS`;
    } else {
      warnEl.innerHTML = `<div style="font-size:10px;color:#94a3b8;font-weight:700;">Live Human vs Human Match: both captains lock XI to open Coin Toss.</div>`;
      proceedBtn.disabled = false;
      proceedBtn.innerHTML = `${uiIcon('coin', 12)} READY FOR H2H TOSS`;
    }
  } else {
    warnEl.innerHTML = '';
    proceedBtn.disabled = false;
    proceedBtn.innerHTML = `${uiIcon('coin', 12)} PROCEED TO COIN TOSS`;
  }
}

function autoSubInjuredInRoster(tid: string, mode: CupMode | 'TEST', S: any, scale = 0.75): string[] {
  const fmtKey: 'T20' | 'TEST' = (mode === 'WTC' || mode === 'TEST') ? 'TEST' : 'T20';
  const res = TrainingCamp.autoPromoteBestBench(S, tid, fmtKey, scale, {
    myTeamId: S?.me,
    promoteBest: true,
    notifyToast: false
  });
  return [...res.subs, ...res.promos].map(x => `${x.inName} → #${x.slotNum} (${x.outName})`);
}

function openToss(p1: string, p2: string, fmt: string, isCup: boolean, isPvp: boolean, cupMatch: any = null, isJourney = false, journeyMatch: any = null, isLeague = false, leagueMatch: any = null) {
  TossCtx = { p1, p2, fmt, isCup, isPvp, cupMatch, isJourney, journeyMatch, isLeague, leagueMatch };
  const isOnlineH2h = MultiRoom.isActive() && (isLeague || isCup) && MultiRoom.room?.liveMatch?.mode === 'h2h' && MultiRoom.room.liveMatch.status === 'toss';
  const label = isLeague
    ? `${League.curCfg().shortTitle} • ${leagueMatch?.stg || (fmt === 'TEST' ? 'FIRST-CLASS' : 'T20')} • ${fmt === 'TEST' ? '4 DAYS (90 OV/DAY)' : '20 OVERS'}`
    : (isJourney
      ? `WORLD JOURNEY • ${journeyMatch?.monthName || ''} • ${journeyMatch?.stage || fmt}`
      : (isCup
        ? (fmt === 'TEST' ? 'WORLD TEST CHAMPIONSHIP • 5 DAYS' : ((fmt === 'ODI' || fmt === 'OV50') ? 'ODI WORLD CUP • 50 OVERS' : 'T20 WORLD CUP • 20 OVERS'))
        : (fmt === 'TEST' ? 'TEST • 5 DAYS • 90 OVERS/DAY' : ((fmt === 'ODI' || fmt === 'OV50') ? 'ODI • 50 OVERS' : (fmt === 'OV5' ? '5 OVERS' : (fmt === 'OV10' ? '10 OVERS' : '20 OVERS'))))));
  const banner = document.getElementById('toss-banner');
  if (banner) {
    banner.innerHTML = `
      ${shieldSVG(p1, 38)} <span>${getTeamMeta(p1).short}${isOnlineH2h ? MultiRoom.tag(p1) : ''}</span>
      <span style="color:#64748b;">VS</span>
      <span>${getTeamMeta(p2).short}${isOnlineH2h ? MultiRoom.tag(p2) : ''}</span> ${shieldSVG(p2, 38)}
      <div style="width:100%;text-align:center;font-size:10px;font-weight:900;color:#fbbf24;margin-top:4px;">${label} ${isOnlineH2h ? MultiRoom.topCodePillHtml() : ''}</div>
    `;
  }
  const msg = document.getElementById('toss-msg');
  const callRow = document.getElementById('toss-call-row');
  const choiceRow = document.getElementById('toss-choice-row');
  const retView = isLeague ? 'league' : (isJourney ? 'journey' : (isCup ? 'cup' : (isPvp ? 'pvp' : 'home')));

  if (isOnlineH2h) {
    const lm = MultiRoom.room.liveMatch;
    const t = lm.toss || {};
    const myTid = MultiRoom.myTeamId();
    const callerTid = t.callerTeam || lm.teamA;
    if (!t.call) {
      if (myTid === callerTid) {
        if (msg) msg.textContent = `${getTeamMeta(callerTid).name} Captain (YOU): Call Heads or Tails!`;
        if (callRow) callRow.style.display = 'flex';
        if (choiceRow) choiceRow.style.display = 'none';
      } else {
        if (msg) msg.innerHTML = `⏳ Waiting for ${getTeamMeta(callerTid).short}${MultiRoom.tag(callerTid)} captain to call Heads or Tails…`;
        if (callRow) callRow.style.display = 'none';
        if (choiceRow) choiceRow.style.display = 'none';
      }
    } else if (t.winnerTeam) {
      if (callRow) callRow.style.display = 'none';
      if (myTid === t.winnerTeam) {
        if (msg) msg.textContent = `It's ${t.coin}! YOU WON THE TOSS. Choose Bat or Bowl:`;
        if (choiceRow) choiceRow.style.display = 'flex';
      } else {
        if (msg) msg.innerHTML = `It's ${t.coin}! ⏳ ${getTeamMeta(t.winnerTeam).short}${MultiRoom.tag(t.winnerTeam)} won the toss & is choosing…`;
        if (choiceRow) choiceRow.style.display = 'none';
      }
    }
    openFsView('toss', retView);
    return;
  }

  if (msg) msg.textContent = `${getTeamMeta(p1).name} Captain: Call Heads or Tails!`;
  if (callRow) callRow.style.display = 'flex';
  if (choiceRow) choiceRow.style.display = 'none';
  openFsView('toss', retView);
}

function handleTossCall(call: string) {
  SoundFX.play('click');
  if (MultiRoom.isActive() && (TossCtx.isLeague || TossCtx.isCup) && MultiRoom.room?.liveMatch?.mode === 'h2h' && MultiRoom.room.liveMatch.status === 'toss') {
    MultiRoom.send({ type: 'h2h_toss_call', call });
    return;
  }
  const coin = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
  const callRow = document.getElementById('toss-call-row');
  const choiceRow = document.getElementById('toss-choice-row');
  const msg = document.getElementById('toss-msg');
  if (callRow) callRow.style.display = 'none';
  if (call === coin) {
    if (msg) msg.textContent = `It's ${coin}! You won the toss. Choose Bat or Bowl:`;
    if (choiceRow) choiceRow.style.display = 'flex';
  } else {
    const aiBat = Math.random() < 0.55;
    const batFirst = aiBat ? TossCtx.p2 : TossCtx.p1;
    if (msg) msg.textContent = `It's ${coin}! ${getTeamMeta(TossCtx.p2).short} won and elected to ${aiBat ? 'BAT' : 'BOWL'}.`;
    setTimeout(() => {
      if (ActiveView !== 'toss') return;
      startMatch(TossCtx.p1, TossCtx.p2, TossCtx.fmt, false, TossCtx.isCup, TossCtx.isPvp, batFirst, TossCtx.cupMatch, !!TossCtx.isJourney, TossCtx.journeyMatch, !!TossCtx.isLeague, TossCtx.leagueMatch);
    }, 750);
  }
}

function handleTossChoice(choice: string) {
  if (MultiRoom.isActive() && (TossCtx.isLeague || TossCtx.isCup) && MultiRoom.room?.liveMatch?.mode === 'h2h' && MultiRoom.room.liveMatch.status === 'toss') {
    MultiRoom.send({ type: 'h2h_toss_choice', choice });
    return;
  }
  const batFirst = choice === 'BAT' ? TossCtx.p1 : TossCtx.p2;
  startMatch(TossCtx.p1, TossCtx.p2, TossCtx.fmt, false, TossCtx.isCup, TossCtx.isPvp, batFirst, TossCtx.cupMatch, !!TossCtx.isJourney, TossCtx.journeyMatch, !!TossCtx.isLeague, TossCtx.leagueMatch);
}

/* ==========================================================================
   CALIBRATED NEUTRAL ENGINE & 3-COLUMN TEXT BROADCAST MATCH UI
   ========================================================================== */
interface ShotDef {
  key: string;
  icon: string;
  name: string;
  eye: number;
}
interface ShotModelDef {
  floor: number;
  dist: Record<number, number>;
}

const LIMITED_SHOTS: Record<string, ShotDef> = {
  STOP:  { key: '1', icon: uiIcon('scale', 13), name: 'STOP',  eye: +8 },
  PUSH:  { key: '2', icon: uiIcon('bat', 13), name: 'PUSH',  eye: +5 },
  SMASH: { key: '3', icon: uiIcon('bolt', 13), name: 'SMASH', eye: +2 },
  LOFT:  { key: '4', icon: uiIcon('flame', 13), name: 'LOFT',  eye: -3 }
};

const LIMITED_SHOT_MODEL: Record<string, ShotModelDef> = {
  STOP:  { floor: 0.009, dist: { 0: 56, 1: 38, 2: 6 } },
  PUSH:  { floor: 0.023, dist: { 0: 18, 1: 54, 2: 19, 3: 3, 4: 6 } },
  SMASH: { floor: 0.065, dist: { 1: 48, 2: 23, 3: 3, 4: 21, 6: 5 } },
  LOFT:  { floor: 0.125, dist: { 1: 34, 2: 20, 3: 3, 4: 21, 6: 22 } }
};

const ODI_SHOT_MODEL: Record<string, ShotModelDef> = {
  STOP:  { floor: 0.005, dist: { 0: 68, 1: 29, 2: 3 } },
  PUSH:  { floor: 0.011, dist: { 0: 28, 1: 55, 2: 12, 3: 2, 4: 3 } },
  SMASH: { floor: 0.034, dist: { 1: 54, 2: 24, 3: 3, 4: 16, 6: 3 } },
  LOFT:  { floor: 0.078, dist: { 1: 40, 2: 23, 3: 3, 4: 19, 6: 15 } }
};

const TEST_SHOTS: Record<string, ShotDef> = {
  STOP:    { key: '1', icon: uiIcon('scale', 13), name: 'STOP',    eye: +8 },
  PUSH:    { key: '2', icon: uiIcon('bat', 13), name: 'PUSH',    eye: +5 },
  DRIVE:   { key: '3', icon: uiIcon('bolt', 13), name: 'DRIVE',   eye: +2 },
  ADVANCE: { key: '4', icon: uiIcon('flame', 13), name: 'ADVANCE', eye: -3 }
};

const TEST_SHOT_MODEL: Record<string, ShotModelDef> = {
  STOP:    { floor: 0.0045, dist: { 0: 78, 1: 20, 2: 2 } },
  PUSH:    { floor: 0.012,  dist: { 0: 40, 1: 48, 2: 9, 3: 1, 4: 2 } },
  DRIVE:   { floor: 0.042,  dist: { 1: 58, 2: 24, 3: 3, 4: 14, 6: 1 } },
  ADVANCE: { floor: 0.100,  dist: { 1: 45, 2: 25, 3: 4, 4: 17, 6: 9 } }
};

let SHOTS = LIMITED_SHOTS;
let SHOT_MODEL = LIMITED_SHOT_MODEL;

function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function RNG() {
  if (Match && Match.online && Match.rng) {
    Match.rngCalls = (Match.rngCalls || 0) + 1;
    return Match.rng();
  }
  return Math.random();
}

function fmtOv(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function testLead(teamId: string) {
  return Match.innings.slice(0, Match.innIdx + 1).reduce((t: number, x: any) => t + (x.batId === teamId ? x.runs : -x.runs), 0);
}
function leadText(n: number) { return n > 0 ? `LEAD BY ${n}` : (n < 0 ? `TRAIL BY ${-n}` : 'SCORES LEVEL'); }
function chaseTarget() {
  const i = Match.innings;
  if (!Match.isTest) return i[0].runs + 1;
  const chaser = i[3] ? i[3].batId : i[2].bowlId;
  let opp = 0, own = 0;
  i.slice(0, 3).forEach((x: any) => { if (x.batId === chaser) own += x.runs; else opp += x.runs; });
  return opp - own + 1;
}

const TEST_DAYS = 5, DAY_BALLS = 540, TEST_TOTAL = TEST_DAYS * DAY_BALLS, FOLLOW_ON_LEAD = 200;
function matchTestDays() { return Match?.testDays || TEST_DAYS; }
function matchTestTotal() { return matchTestDays() * DAY_BALLS; }
function matchFollowOnLead() { return Match?.followOnLead ?? FOLLOW_ON_LEAD; }
function testTotalBalls() { return Match.innings.reduce((t: number, x: any) => t + x.balls, 0); }
function testBallsLeft() { return Math.max(0, matchTestTotal() - testTotalBalls()); }
function testDay() { return Math.min(matchTestDays(), Math.floor(testTotalBalls() / DAY_BALLS) + 1); }
function testDayBalls() { return testTotalBalls() % DAY_BALLS; }
function humanControls(teamId: string) { return !Match.aiOnly && (Match.isPvp || teamId === Match.p1); }
function canDeclareNow() {
  if (!Match || Match.done || !Match.isTest || Match.online || Match.waitDecision || Match.spectate) return false;
  const inn = Match.innings[Match.innIdx];
  if (Match.innIdx >= 3 || inn.closed || inn.wkts >= 10) return false;
  return humanControls(inn.batId) && (Match.isPvp || !isAiBatting());
}
const ORD = ['1ST', '2ND', '3RD', '4TH'];
function innOrdLabel(inn: any, idx: number): string {
  if (inn?.isSuperOver) return inn.soRound && inn.soRound > 1 ? `⚡ SO${inn.soRound}` : '⚡ SO';
  return ORD[idx] || `${idx + 1}TH`;
}

function calcBatterPerformance(batter: any, isTest = false, isOdi = false) {
  const runs = batter.runs ?? batter.r ?? 0;
  const balls = batter.balls ?? batter.b ?? 0;
  const fours = batter.fours ?? batter.f ?? 0;
  const sixes = batter.sixes ?? batter.s ?? 0;
  const eye = Math.max(0, Math.min(100, batter.eyeIn ?? batter.eye ?? 10));

  const eyeMod = ((eye - 25) / 75) * 6;
  let runMod = Math.min(7, runs * 0.11) + Math.min(4, (fours + sixes * 1.5) * 0.7);
  if (balls >= 6) {
    const sr = (runs / balls) * 100;
    const parSR = isTest ? 52 : (isOdi ? 92 : 120);
    const srDiff = Math.max(-1, Math.min(1, (sr - parSR) / (isTest ? 35 : (isOdi ? 45 : 55))));
    runMod += srDiff * 4;
  }
  const boggedPenalty = (balls >= 8 && runs <= 3) ? -4 : 0;
  return Math.max(-10, Math.min(14, eyeMod + runMod + boggedPenalty));
}

function calcShotProbs(
  type: string,
  batter: any,
  bowler: any,
  forcedModel?: Record<string, ShotModelDef>,
  recentShotsOverride?: string[]
) {
  const activeModel = forcedModel || SHOT_MODEL;
  const M = activeModel[type] || activeModel.PUSH || LIMITED_SHOT_MODEL[type] || LIMITED_SHOT_MODEL.PUSH;
  const isTest = activeModel === TEST_SHOT_MODEL;
  const isOdi = activeModel === ODI_SHOT_MODEL;

  const batSkill = Math.max(0, Math.min(100, Number(batter?.bat ?? 55)));
  const bowlSkill = Math.max(0, Math.min(100, Number(bowler?.bowl ?? 50)));
  const pwrSkill = Math.max(0, Math.min(100, Number(batter?.pwr ?? 55)));

  const perf = calcBatterPerformance(batter || {}, isTest, isOdi);
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  // Direct Bowler impact on live OUT chances: up to +50% at 100 rating (no bowler vs batter comparison)
  const bowlOutMult = 1 + (bowlSkill / 100) * 0.50;

  // Symmetrical Batter rating OUT multiplier: 100 = +0%, 90 = +5%, 50 = +25% (every +2 rating = -1% OUT chance)
  const batOutMult = 1 + ((100 - batSkill) / 100) * 0.50;

  const liveInn = Match?.innings?.[Match.innIdx];
  const recent = recentShotsOverride || liveInn?.curShots || [];
  const isAgg = type === 'LOFT' || type === 'SMASH' || type === 'ADVANCE';
  const sameRecent = isAgg ? recent.slice(-2).filter((s: string) => s === type).length : 0;
  const repeatMult = (isAgg && sameRecent > 0) ? (1 + sameRecent * 0.08) : 1;
  const pOut = Math.min(0.75, Math.max(0.002, M.floor * bowlOutMult * batOutMult * repeatMult));

  const shotPwrRaw = (type === 'STOP' || type === 'PUSH')
    ? (batSkill * 0.80 + pwrSkill * 0.20 + perf * 0.5)
    : (type === 'SMASH' || type === 'DRIVE')
      ? (batSkill * 0.55 + pwrSkill * 0.45 + perf * 0.6)
      : (batSkill * 0.40 + pwrSkill * 0.60 + perf * 0.6);
  const shotPwr = Math.round(Math.max(10, Math.min(100, shotPwrRaw)));

  const batScoreEdge = (batSkill - 64) + perf * 0.65;
  const pwrMod = (pwrSkill - 60) / 130;
  const dotMult = clamp(1 - batScoreEdge / 78, 0.38, 1.90);
  const boundMult = clamp(1 + batScoreEdge / 80 + pwrMod, 0.35, 1.68);

  const cond: Record<number, number> = {};
  if (type === 'LOFT' || type === 'ADVANCE') {
    cond[0] = 0;
    let tot = 0;
    [1, 2, 3, 4, 6].forEach(k => {
      const baseW = M.dist[k] || 0;
      cond[k] = baseW * ((k === 4 || k === 6) ? boundMult : 1);
      tot += cond[k];
    });
    [1, 2, 3, 4, 6].forEach(k => { cond[k] = tot > 0 ? cond[k] / tot : 0; });
  } else if (type === 'SMASH' || type === 'DRIVE') {
    // Low dot ball chance scaling smoothly from 5% (low power) down to 1% (high power)
    const tPwr = clamp((pwrSkill - 25) / 70, 0, 1);
    const zeroFrac = 0.05 - tPwr * 0.04;
    cond[0] = zeroFrac;
    let tot = 0;
    [1, 2, 3, 4, 6].forEach(k => {
      const baseW = M.dist[k] || 0;
      cond[k] = baseW * ((k === 4 || k === 6) ? boundMult : 1);
      tot += cond[k];
    });
    [1, 2, 3, 4, 6].forEach(k => { cond[k] = tot > 0 ? (1 - zeroFrac) * (cond[k] / tot) : 0; });
  } else {
    let tot = 0;
    [0, 1, 2, 3, 4, 6].forEach(k => {
      const baseW = M.dist[k] || 0;
      if (baseW <= 0) { cond[k] = 0; return; }
      let mult = 1;
      if (k === 0) mult = dotMult;
      else if (k === 4 || k === 6) mult = boundMult;
      cond[k] = baseW * mult;
      tot += cond[k];
    });
    [0, 1, 2, 3, 4, 6].forEach(k => { cond[k] = tot > 0 ? cond[k] / tot : 0; });
  }

  const live = 1 - pOut;
  const pDot = cond[0] * live, pRun = (cond[1] + cond[2] + cond[3]) * live;
  const pFour = cond[4] * live, pSix = cond[6] * live;
  const rpb = (live * [1, 2, 3, 4, 6].reduce((t, k) => t + k * cond[k], 0)).toFixed(2);
  return {
    pOut,
    pDot,
    pRun,
    pFour,
    pSix,
    rpb,
    cond,
    floor: M.floor,
    shotPwr,
    bowlOutMult,
    batOutMult,
    bowlSkill,
    batSkill,
    pwrSkill
  };
}

function pickNextBowlerIdx(bowlers: any[], curIdx: number, maxOvBowler: number): number {
  const getBalls = (bw: any) => bw?.balls ?? bw?.b ?? 0;
  const eligible: number[] = [];
  for (let i = 0; i < bowlers.length; i++) {
    if (i !== curIdx && getBalls(bowlers[i]) < maxOvBowler * 6) eligible.push(i);
  }
  if (!eligible.length) {
    for (let i = 0; i < bowlers.length; i++) {
      if (getBalls(bowlers[i]) < maxOvBowler * 6) eligible.push(i);
    }
  }
  if (!eligible.length) return (curIdx + 1) % bowlers.length;
  let bestIdx = eligible[0];
  let bestScore = -1e9;
  for (const idx of eligible) {
    const bw = bowlers[idx];
    const ovBowled = getBalls(bw) / 6;
    const score = (Number(bw?.bowl ?? 50) * 0.25) - ovBowled * 5 - idx * 0.01;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

function extractBowlersFromXI(rawBowlXI: any[]) {
  return rawBowlXI.slice(5, 11).reverse();
}

function pickSuperOverSquad(rawBatXI: any[], rawBowlXI: any[]) {
  const sortedBat = [...rawBatXI].sort((a: any, b: any) => (b.bat * 0.6 + b.pwr * 0.4) - (a.bat * 0.6 + a.pwr * 0.4));
  const batters = sortedBat.slice(0, 3);
  const bowlersPool = extractBowlersFromXI(rawBowlXI);
  const bestBwl = [...(bowlersPool.length ? bowlersPool : rawBowlXI)].sort((a: any, b: any) => (b.bowl - a.bowl) || (b.pwr - a.pwr))[0];
  return { batters, bestBwl };
}

function makeSuperOverInnings(batId: string, bowlId: string, soRound: number) {
  const srcBatInn = Match?.innings?.find((x: any) => x.batId === batId && !x.isSuperOver);
  const srcBowlInn = Match?.innings?.find((x: any) => x.batId === bowlId && !x.isSuperOver);
  const rawBatXI = srcBatInn?.batting || getRoster(batId, 'T20').slice(0, 11);
  const rawBowlXI = srcBowlInn?.batting || getRoster(bowlId, 'T20').slice(0, 11);
  const { batters, bestBwl } = pickSuperOverSquad(rawBatXI, rawBowlXI);
  const batting = batters.map((p: any) => ({
    id: p.id, name: p.name, role: p.role, bat: p.bat, bowl: p.bowl, pwr: p.pwr,
    runs: 0, balls: 0, fours: 0, sixes: 0, out: false, status: 'yet to bat', eyeIn: 15
  }));
  if (batting[0]) batting[0].status = 'not out';
  if (batting[1]) batting[1].status = 'not out';
  const bowlers = [{
    id: bestBwl.id, name: bestBwl.name, role: bestBwl.role, bat: bestBwl.bat, bowl: bestBwl.bowl, pwr: bestBwl.pwr,
    balls: 0, maidens: 0, runs: 0, wkts: 0, overRuns: 0, dots: [] as string[], dotBalls: 0
  }];
  return {
    batId, bowlId, runs: 0, wkts: 0, balls: 0,
    striker: 0, nonStriker: 1, nextBat: 2,
    bowlers, curBowler: 0, batting,
    curOver: [] as string[], curShots: [] as string[], prevOver: '--', pshipR: 0, pshipB: 0, lastWkt: 'None', fow: [] as string[],
    closed: false, declared: false, followOn: false,
    isSuperOver: true, soRound
  };
}

function startLiveSuperOver(curInn: any) {
  stopAutoSim();
  const soRound = (curInn.soRound || 0) + 1;
  const soBatFirst = curInn.batId;
  const soBowlFirst = curInn.bowlId;
  const i1 = makeSuperOverInnings(soBatFirst, soBowlFirst, soRound);
  const i2 = makeSuperOverInnings(soBowlFirst, soBatFirst, soRound);
  Match.innings.push(i1, i2);
  Match.innIdx = Match.innings.length - 2;
  const batMeta = getTeamMeta(soBatFirst);
  const bowlMeta = getTeamMeta(soBowlFirst);
  const titleTxt = soRound > 1 ? `⚡ SUPER OVER #${soRound}!` : '⚡ MATCH TIED • SUPER OVER!';
  Match.hero = {
    title: titleTxt,
    sub: `1 Over • 2 Wickets • ${batMeta.short} bat first vs ${bowlMeta.short}`,
    cls: 'h-six'
  };
  Match.commLog = Match.commLog || [];
  Match.commLog.unshift({
    o: 'SO',
    k: '6',
    txt: `<b>${titleTxt}</b> ${batMeta.short} vs ${bowlMeta.short} (1 Over • 2 Wkts)`,
    sc: '0/0'
  });
  showToast(`⚡ ${titleTxt}`);
  if (!Match.online) {
    Match.brk = {
      title: soRound > 1 ? `⚡ SUPER OVER TIED • SUPER OVER #${soRound}!` : '⚡ MATCH TIED • SUPER OVER!',
      sub: `Scores finished level at <b>${curInn.runs}</b>!<br>` +
        `🏏 <b>${batMeta.name.toUpperCase()}</b> bat first • 1 Over (6 balls) • 2 Wickets max.` +
        (Match.aiOnly ? '<div style="font-size:10px;color:#94a3b8;margin-top:4px;">Continuing automatically...</div>' : ''),
      btn: Match.aiOnly ? '▶ CONTINUE NOW' : `⚡ START SUPER OVER`,
      shown: false,
      autoMs: Match.aiOnly ? 2500 : 0
    };
  }
  renderMatch();
}

function makeInnings(
  batId: string,
  bowlId: string,
  fmt: string,
  isCup = false,
  cupMode?: CupMode,
  isJourney = false,
  isLeague = false
) {
  const rosterFmt = fmt === 'TEST' ? 'TEST' : 'T20';
  const cMode: CupMode = cupMode || Match?.cupMatch?.cupMode || (rosterFmt === 'TEST' ? 'WTC' : ((fmt === 'ODI' || fmt === 'OV50') ? 'ODI' : 'T20'));
  const S = isCup ? Cup.s(cMode) : null;

  const rawBatXI = isLeague
    ? League.getMatchXI(batId, true, undefined, rosterFmt)
    : (isJourney
      ? Journey.getMatchXI(batId, rosterFmt)
      : ((isCup && S)
        ? Cup.getMatchXI(batId, cMode, true, S)
        : getRoster(batId, rosterFmt).slice(0, 11).map(p => ({ ...p }))));
  const rawBowlXI = isLeague
    ? League.getMatchXI(bowlId, true, undefined, rosterFmt)
    : (isJourney
      ? Journey.getMatchXI(bowlId, rosterFmt)
      : ((isCup && S)
        ? Cup.getMatchXI(bowlId, cMode, true, S)
        : getRoster(bowlId, rosterFmt).slice(0, 11).map(p => ({ ...p }))));

  const batting = rawBatXI.map((p: any) => ({ ...p, runs: 0, balls: 0, fours: 0, sixes: 0, out: false, status: 'yet to bat', eyeIn: 10 }));
  batting[0].status = 'not out';
  batting[1].status = 'not out';
  const bowlers = extractBowlersFromXI(rawBowlXI).map((p: any) => ({ ...p, balls: 0, maidens: 0, runs: 0, wkts: 0, overRuns: 0, dots: [] as string[], dotBalls: 0 }));
  return {
    batId, bowlId, runs: 0, wkts: 0, balls: 0,
    striker: 0, nonStriker: 1, nextBat: 2,
    bowlers, curBowler: 0, batting,
    curOver: [] as string[], curShots: [] as string[], prevOver: '--', pshipR: 0, pshipB: 0, lastWkt: 'None', fow: [] as string[],
    closed: false, declared: false, followOn: false
  };
}

let _lastHero: string | null = null;
let _pHero: string | null = null;

function startMatch(
  p1: string,
  p2: string,
  fmt: string,
  aiOnly: boolean,
  isCup: boolean,
  isPvp: boolean,
  batFirst: string,
  cupMatch: any = null,
  isJourney = false,
  journeyMatch: any = null,
  isLeague = false,
  leagueMatch: any = null
) {
  stopAutoSim();
  const pendingRoom = ON.pending;
  window.NET_SQUADS = !!(pendingRoom && !pendingRoom.roomMatch);
  const isFcLg = !!(isLeague && (fmt === 'TEST' || League.curCfg(leagueMatch?.leagueId).kind === 'FC'));
  const isTest = fmt === 'TEST' || isFcLg;
  const isOdi = !isTest && (fmt === 'ODI' || fmt === 'OV50');
  const testDays = isFcLg ? 4 : 5;
  const followOnLead = isFcLg ? 150 : 200;
  const rosterFmt = isTest ? 'TEST' : 'T20';
  const cMode: CupMode = cupMatch?.cupMode || (isTest ? 'WTC' : (isOdi ? 'ODI' : 'T20'));
  SHOTS = isTest ? TEST_SHOTS : LIMITED_SHOTS;
  SHOT_MODEL = isTest ? TEST_SHOT_MODEL : (isOdi ? ODI_SHOT_MODEL : LIMITED_SHOT_MODEL);
  const maxOvers = isTest ? 90 : (isOdi ? 50 : (fmt === 'OV5' ? 5 : (fmt === 'OV10' ? 10 : 20)));
  const bowlFirst = batFirst === p1 ? p2 : p1;
  const initInnings = isTest
    ? [makeInnings(batFirst, bowlFirst, rosterFmt, isCup, cMode, isJourney, isLeague)]
    : Array.from({ length: 2 }, (_, i) => i % 2 === 0
      ? makeInnings(batFirst, bowlFirst, rosterFmt, isCup, cMode, isJourney, isLeague)
      : makeInnings(bowlFirst, batFirst, rosterFmt, isCup, cMode, isJourney, isLeague));
  initInnings.forEach((inn: any) => {
    inn.curBowler = pickNextBowlerIdx(inn.bowlers, -1, isTest ? 9999 : Math.max(1, Math.ceil(maxOvers / 5)));
  });
  Match = {
    p1, p2, fmt: isFcLg ? '4-DAY FC' : (isTest ? 'TEST' : (isOdi ? 'ODI (50 OV)' : `${maxOvers} OV`)), isTest, isFC: isFcLg, testDays, followOnLead, isOdi, maxOvers, aiOnly, isCup, isPvp, cupMatch,
    isJourney,
    journeyMatch,
    isLeague,
    leagueMatch,
    innIdx: 0,
    innings: initInnings,
    brk: null, waitDecision: false,
    hero: {
      title: isTest ? 'DAY 1 • READY FOR 1ST BALL' : 'READY FOR 1ST BALL',
      sub: `${getTeamMeta(batFirst).short} bat first vs ${getTeamMeta(bowlFirst).short}`,
      cls: ''
    },
    done: false,
    guessOn: false,
    commLog: [] as { o: string; k: string; txt: string; sc: string }[]
  };
  window.NET_SQUADS = false;
  if (pendingRoom) {
    Match.online = true;
    Match.guessOn = false;
    Match.rngSeed = pendingRoom.seed;
    Match.rngCalls = 0;
    Match.rng = mulberry32(pendingRoom.seed);
    if (pendingRoom.roomMatch) {
      Match.onlineRoomMode = true;
      Match.roomKind = pendingRoom.roomKind;
      Match.roomMatchN = pendingRoom.matchN;
      Match.spectate = false;
    }
    ON.seq = 0;
    ON.pending = null;
  } else if (!aiOnly && MultiRoom.isActive() && ((isLeague && MultiRoom.room.kind === 'league') || (isCup && MultiRoom.room.kind === 'cup'))) {
    Match.onlineRoomMode = true;
    Match.roomKind = isLeague ? 'league' : 'cup';
    Match.roomMatchN = isLeague ? leagueMatch?.n : cupMatch?.n;
    Match.spectate = false;
    Match.guessOn = false;
    const S = isLeague ? League.data : Cup.s(cMode);
    const fk: 'T20' | 'TEST' = isLeague ? League.fmtKey() : (cMode === 'WTC' ? 'TEST' : 'T20');
    const rosterIds = S?.rosters?.[p1]?.[fk] || TrainingCamp.getRosterPlayers(S, p1, fk).map((p: any) => p.id);
    MultiRoom.send({
      type: 'solo_match_start',
      matchN: Match.roomMatchN,
      rosterIds,
      snapshot: MultiRoom.buildMatchSnapshot()
    });
  }
  const navMatch = document.getElementById('nav-match');
  if (navMatch) navMatch.style.display = 'inline-block';
  switchView('match');
  renderMatch();
  if (Match.aiOnly) setAutoSpeed(500);
}

function isAiBatting() {
  if (!Match) return false;
  if (Match.aiOnly) return true;
  if (Match.isPvp) return false;
  return Match.innings[Match.innIdx].batId !== Match.p1;
}

function chooseTestAiShot(inn: any) {
  const idx = Match.innIdx, leftOv = testBallsLeft() / 6, r = Math.random();
  const st = inn.batting[inn.striker];
  const isTail = (st?.bat ?? 50) < 50;
  const settleBonus = Math.min(0.14, Math.max(0, ((st?.eyeIn ?? 10) - 10) * 0.002));
  // Lock AI in Test simulation to STOP and PUSH only (never DRIVE or ADVANCE)
  if (isTail && idx < 3) return r < 0.72 ? 'STOP' : 'PUSH';
  if (idx === 3) {
    const need = chaseTarget() - inn.runs, rrr = need / Math.max(1, leftOv);
    if (rrr > 4.2 || (inn.wkts >= 7 && rrr > 2.6)) return r < 0.68 ? 'STOP' : 'PUSH';
    if (rrr >= 2.6 && inn.wkts <= 6) return r < (isTail ? 0.45 : 0.74) ? 'PUSH' : 'STOP';
  } else if (idx === 2) {
    const lead = testLead(inn.batId);
    if (lead < 0 && leftOv < 230) return r < 0.66 ? 'STOP' : 'PUSH';
    if (lead >= 100 && aiWantsToDeclareSoon(lead, leftOv)) return r < (isTail ? 0.42 : 0.74) ? 'PUSH' : 'STOP';
  } else if (idx === 1 && Match.innings[0].runs - inn.runs > 120 && leftOv < 160) {
    return r < 0.68 ? 'STOP' : 'PUSH';
  }
  const paceRuns = (inn.balls + 6) * 66 / 180;
  let push = Math.max(0.24, Math.min(0.78, 0.48 + settleBonus + (paceRuns - inn.runs) * 0.025));
  if (inn.wkts > 1 + inn.balls / 540 * 5) push *= 0.65;
  return r < push ? 'PUSH' : 'STOP';
}
function testReqDeclLead(leftOv: number) {
  return Math.max(265, Math.min(410, Math.round(leftOv * 3.9 + 65)));
}
function aiWantsToDeclareSoon(lead: number, leftOv: number) {
  return lead >= 220 && leftOv <= 140 && lead >= testReqDeclLead(leftOv) - 45;
}

function aiShouldDeclare(inn: any) {
  const idx = Match.innIdx;
  if (idx >= 3 || inn.wkts >= 10) return false;
  const leftOv = testBallsLeft() / 6, lead = testLead(inn.batId);
  if (idx === 0) return inn.runs >= 475 || (inn.runs >= 425 && testDay() >= 2 && inn.wkts >= 7 && Math.random() < 0.25);
  if (leftOv < 35) return false;
  if (idx === 1) return lead >= 260 || (lead >= 220 && leftOv <= 190);
  const reqLead = testReqDeclLead(leftOv);
  return lead >= 420 || (leftOv <= 125 && lead >= reqLead);
}

function chooseAiShot(inn: any) {
  if (Match.isTest) return chooseTestAiShot(inn);
  const st = inn.batting[inn.striker];
  const isTail = (st?.bat ?? 50) < 48;
  const isSO = !!inn.isSuperOver;
  const isChase = Match.innIdx % 2 === 1;
  const innMaxOv = isSO ? 1 : Match.maxOvers;
  const target = isChase ? Match.innings[Match.innIdx - 1].runs + 1 : 0;
  const remB = innMaxOv * 6 - inn.balls;
  if (isSO) {
    const r = Math.random();
    if (isChase && (target - inn.runs) <= 1) return r < 0.72 ? 'PUSH' : 'SMASH';
    if (inn.wkts >= 1 && remB > 2 && (!isChase || (target - inn.runs) <= remB * 1.4)) {
      return r < 0.42 ? 'SMASH' : (r < 0.76 ? 'LOFT' : 'PUSH');
    }
    return r < 0.48 ? 'LOFT' : (r < 0.86 ? 'SMASH' : 'PUSH');
  }
  const ov = Math.floor(inn.balls / 6);
  const req = isChase && remB > 0 ? ((target - inn.runs) / (remB / 6)) : (Match.maxOvers === 50 ? 5.8 : 8.5);
  if (Match.maxOvers === 50) {
    const r = Math.random();
    if (isTail && remB > 18 && req < 9.5) return r < 0.56 ? 'PUSH' : (r < 0.88 ? 'STOP' : 'SMASH');
    if (inn.wkts >= 7 && ov < 40 && req < 7.5) return r < 0.54 ? 'PUSH' : (r < 0.86 ? 'STOP' : 'SMASH');
    if (req > 9.0 || ov >= 40) return isTail ? (r < 0.25 ? 'LOFT' : r < 0.65 ? 'SMASH' : 'PUSH') : (r < 0.34 ? 'LOFT' : r < 0.72 ? 'SMASH' : 'PUSH');
    if (ov < 10) return r < 0.45 ? 'PUSH' : (r < 0.73 ? 'SMASH' : (r < 0.88 ? 'STOP' : 'LOFT'));
    return r < 0.54 ? 'PUSH' : (r < 0.75 ? 'SMASH' : (r < 0.93 ? 'STOP' : 'LOFT'));
  }
  if (isTail && remB > 6 && req < 14) {
    const r = Math.random();
    return r < 0.58 ? 'PUSH' : (r < 0.85 ? 'STOP' : 'SMASH');
  }
  if (inn.wkts >= 8 && req < 9) return Math.random() < 0.6 ? 'PUSH' : 'STOP';
  if (req > 11.5 || ov >= Match.maxOvers - 3) {
    const r = Math.random();
    return isTail
      ? (r < 0.35 ? 'LOFT' : (r < 0.72 ? 'SMASH' : 'PUSH'))
      : (r < 0.46 ? 'LOFT' : (r < 0.84 ? 'SMASH' : 'PUSH'));
  }
  const r = Math.random();
  return r < 0.45 ? 'PUSH' : (r < 0.72 ? 'SMASH' : (r < 0.90 ? 'LOFT' : 'STOP'));
}

const GUESS_BOOST = 2;

function currentPick() {
  const inn = Match.innings[Match.innIdx];
  const key = `${Match.innIdx}:${inn.balls}`;
  if (!Match.pick || Match.pick.key !== key) Match.pick = { key, guess: null, shot: null, bowled: false };
  return Match.pick;
}

function pickRole(): 'bat' | 'bowl' | null {
  if (Match.aiOnly || Match.spectate) return null;
  if (!Match.guessOn) {
    if (Match.online) return Match.innings[Match.innIdx].batId === ON.me ? 'bat' : null;
    return isAiBatting() ? null : 'bat';
  }
  if (Match.online) return Match.innings[Match.innIdx].batId === ON.me ? 'bat' : 'bowl';
  if (Match.isPvp) return currentPick().bowled ? 'bat' : 'bowl';
  return isAiBatting() ? 'bowl' : 'bat';
}

function onShotSelect(shot: string) {
  if (!Match || Match.done || !SHOTS[shot]) return;
  const role = pickRole(), pk = currentPick();
  if (!role || (role === 'bowl' && (pk.bowled || Match.simView))) return;
  if (role === 'bowl') pk.guess = shot; else pk.shot = shot;
  SoundFX.play('click');
  if (role === 'bat' && !Match.guessOn && !Match.online) { onPickGo(); return; }
  renderMatch();
}

function onPickGo() {
  if (!Match || Match.done || Match.spectate) return;
  const role = pickRole(), pk = currentPick();
  if (role === 'bowl') {
    if (!pk.guess || pk.bowled || Match.simView) return;
    if (Match.online) {
      if (!ON.room && Match.onlineRoomMode && MultiRoom.isActive()) ON.room = MultiRoom.makeRoomBridge();
      if (!ON.room) return;
      pk.bowled = true;
      ON.room.emit('bowl', { guess: pk.guess, seq: ON.seq }).catch(() => {});
    } else if (Match.isPvp) {
      pk.bowled = true;
    } else {
      stopAutoSim();
      playBall(chooseAiShot(Match.innings[Match.innIdx]), pk.guess);
      return;
    }
    renderMatch();
  } else if (role === 'bat') {
    if (!pk.shot || (Match.guessOn && Match.online && !pk.bowled)) return;
    if (Match.guessOn && !Match.online && !Match.isPvp) {
      const keys = Object.keys(SHOTS);
      pk.guess = keys[Math.floor(Math.random() * keys.length)];
    }
    onShotClick(pk.shot);
  }
}

function onShotClick(shot: string) {
  if (!Match || Match.done || Match.waitDecision || Match.spectate) return;
  if (Match.online) {
    if (!ON.room && Match.onlineRoomMode && MultiRoom.isActive()) ON.room = MultiRoom.makeRoomBridge();
    if (!ON.room) return;
    const pk = currentPick();
    if (Match.guessOn) {
      if (!pk.bowled) return;
      const g = pk.guess;
      const seq = ON.seq++;
      ON.room.emit('shot', { shot, seq }).catch(() => {});
      playBall(shot, g);
    } else {
      const seq = ON.seq++;
      ON.room.emit('shot', { shot, seq }).catch(() => {});
      playBall(shot, null);
    }
    return;
  }
  const g = Match.guessOn ? currentPick().guess : null;
  playBall(shot, g);
}

function rollRanges(p: ReturnType<typeof calcShotProbs>) {
  let cum = p.pOut, from = Math.round(cum * 10000);
  const list: { k: 'W' | number; lo: number; hi: number }[] = [{ k: 'W', lo: 1, hi: from }];
  const runKeys = [0, 1, 2, 3, 4, 6].filter(k => p.cond[k] > 0);
  runKeys.forEach((k, i) => {
    cum += p.cond[k] * (1 - p.pOut);
    const to = i === runKeys.length - 1 ? 10000 : Math.round(cum * 10000);
    list.push({ k, lo: from + 1, hi: to });
    from = to;
  });
  return list;
}

function rangesHTML(ranges: { k: 'W' | number; lo: number; hi: number }[], landed?: 'W' | number) {
  const n = (v: number) => (v / 100).toFixed(2);
  const name = (k: 'W' | number) => k === 'W' ? 'OUT' : k === 0 ? 'DOT' : k === 1 ? '1 RUN' : k === 4 ? 'FOUR' : k === 6 ? 'SIX' : `${k} RUNS`;
  const list = ranges.filter(x => x.hi >= x.lo);
  return list.map(x =>
    `<span class="rg rg-${x.k}${x.k === landed ? ' hit' : ''}${landed !== undefined && x.k !== landed ? ' dim' : ''} of${list.length}"><b>${name(x.k)}</b><i>${n(x.lo)}-${n(x.hi)}</i></span>`).join('');
}

function renderGuessBox(showSim: boolean) {
  const box = document.getElementById('m-guess-box');
  if (!box) return;
  const hideBox = Match.aiOnly || Match.online || Match.spectate || !Match.guessOn || showSim;
  box.style.display = hideBox ? 'none' : 'flex';
  if (hideBox) return;
  const bowlEl = document.getElementById('gs-bowl')!;
  const batEl = document.getElementById('gs-bat')!;
  const verdict = document.getElementById('gs-verdict')!;
  const label = (k: string) => `${SHOTS[k]?.icon || ''} ${k}`;
  const set = (el: HTMLElement, text: string, on: boolean) => {
    const b = el.querySelector('b');
    if (b) b.textContent = text;
    el.classList.toggle('on', on);
  };
  const role = pickRole(), pk = currentPick(), r = Match.result;
  box.className = '';
  bowlEl.style.visibility = Match.guessOn ? '' : 'hidden';
  [bowlEl, batEl].forEach(el => el.classList.remove('win', 'lose'));
  const rollEl = document.getElementById('gs-roll')!;
  const rangeEl = document.getElementById('gs-ranges')!;
  rollEl.className = 'gs-vs';
  rollEl.textContent = 'VS';
  rangeEl.innerHTML = '<em>Number ranges show here</em>';

  if (r && (showSim || (!pk.guess && !pk.shot && !pk.bowled))) {
    rollEl.className = 'gs-vs rolled' + (r.landed === 'W' ? ' is-out' : '');
    rollEl.innerHTML = `<small>ROLL</small><b>${(r.roll / 100).toFixed(2)}</b>`;
    rangeEl.innerHTML = rangesHTML(r.ranges, r.landed);
    if (!Match.guessOn) {
      set(batEl, label(r.shot), true);
      verdict.innerHTML = `OUT CHANCE = <b>${(r.ranges[0].hi / 100).toFixed(2)}%</b>`;
      return;
    }
    const hit = r.guess === r.shot;
    set(bowlEl, label(r.guess), true);
    set(batEl, label(r.shot), true);
    verdict.innerHTML = hit
      ? `OUT CHANCE UPDATED = <b>${(r.ranges[0].hi / 100).toFixed(2)}%</b>`
      : `OUT CHANCE = <b>${(r.ranges[0].hi / 100).toFixed(2)}%</b>`;
    const bowlerWin = hit, batterWin = !hit;
    const mark = (el: HTMLElement, won: boolean) => el.classList.add(won ? 'win' : 'lose');
    if (r.viewer === 'both') {
      mark(bowlEl, bowlerWin);
      mark(batEl, batterWin);
      box.className = 'shared';
    } else {
      const youWon = r.viewer === 'bowl' ? bowlerWin : batterWin;
      mark(bowlEl, youWon);
      mark(batEl, youWon);
      box.className = youWon ? 'ok' : 'fail';
    }
    return;
  }

  if (!Match.guessOn && !role) {
    set(batEl, 'CHOOSING…', false);
    verdict.textContent = 'Opponent is choosing a shot';
  } else if (showSim) {
    set(bowlEl, '--', false); set(batEl, '--', false);
    verdict.textContent = 'Sim balls have no guess';
  } else if (role === 'bowl') {
    set(bowlEl, pk.bowled ? '🔒 LOCKED' : (pk.guess ? label(pk.guess) : 'PICK'), !pk.bowled);
    set(batEl, pk.bowled ? 'CHOOSING…' : 'WAITING', pk.bowled);
    verdict.textContent = pk.bowled ? `Your guess: ${pk.guess}` : (pk.guess ? 'Tap BOWL to lock your guess' : "Guess the batter's shot");
  } else {
    const waiting = !!(Match.guessOn && Match.online && !pk.bowled);
    set(bowlEl, waiting ? 'CHOOSING…' : '🔒 HIDDEN', waiting);
    set(batEl, pk.shot ? label(pk.shot) : 'PICK', !waiting);
    if (pk.shot) {
      const inn = Match.innings[Match.innIdx];
      rangeEl.innerHTML = rangesHTML(rollRanges(calcShotProbs(pk.shot, inn.batting[inn.striker], inn.bowlers[inn.curBowler])));
    }
    verdict.textContent = !Match.guessOn
      ? (pk.shot ? 'Shot chances:' : 'Choose your shot')
      : pk.shot
        ? (waiting ? 'Waiting. Before guess bonus:' : 'Before guess bonus:')
        : (waiting ? 'Bowler is guessing your shot' : 'Choose your shot');
  }
}

function renderPickPanel() {
  const grid = document.getElementById('m-shots-grid')!;
  const go = document.getElementById('m-pick-go') as HTMLButtonElement;
  const role = pickRole(), pk = currentPick();
  const locked = role === 'bowl' && pk.bowled;
  const sel = role === 'bowl' ? pk.guess : pk.shot;
  grid.classList.remove('pick-bowl', 'pick-bat', 'locked');
  if (role) grid.classList.add('pick-' + role);
  if (locked || !role) grid.classList.add('locked');
  grid.querySelectorAll('.shot-card-btn').forEach(b => {
    const el = b as HTMLElement;
    el.classList.toggle('sel', el.dataset.shot === sel);
    el.setAttribute('aria-pressed', String(el.dataset.shot === sel));
  });
  go.style.display = (role === 'bat' && !Match.guessOn && !Match.online) ? 'none' : 'block';
  go.className = 'btn go-' + (role || 'bat');
  if (!role) {
    go.textContent = '⏳ OPPONENT IS BATTING…';
    go.disabled = true;
  } else if (role === 'bowl') {
    go.textContent = locked ? '⏳ BOWLED. BATTER CHOOSING…' : '🎳 BOWL';
    go.disabled = locked || !pk.guess;
  } else {
    const waiting = !!(Match.guessOn && Match.online && !pk.bowled);
    go.textContent = waiting ? '⏳ WAITING FOR BOWLER…' : '▶ PLAY SHOT';
    go.disabled = waiting || !pk.shot;
  }
}

function playBall(shotType: string, guess?: string | null) {
  if (!Match || Match.done || Match.waitDecision) return;
  const inn = Match.innings[Match.innIdx];
  const st = inn.batting[inn.striker];
  const bw = inn.bowlers[inn.curBowler];
  const p = calcShotProbs(shotType, st, bw);
  Match.lastShot = { shot: shotType, team: getTeamMeta(inn.batId).short };
  Match.result = null;
  if (guess) {
    const baseOut = p.pOut;
    if (guess === shotType) p.pOut = Math.min(0.95, p.pOut * GUESS_BOOST);
    const viewer = Match.online ? (inn.batId === ON.me ? 'bat' : 'bowl') : (Match.isPvp ? 'both' : (isAiBatting() ? 'bowl' : 'bat'));
    Match.result = { guess, shot: shotType, base: baseOut, final: p.pOut, viewer };
  } else if (!Match.guessOn) {
    Match.result = { guess: null, shot: shotType };
  }
  const roll = Math.floor(RNG() * 10000) + 1;
  const ranges = rollRanges(p);
  const landed = ranges.find(x => roll >= x.lo && roll <= x.hi)!;

  const isWkt = landed.k === 'W';
  const runs = isWkt ? 0 : (landed.k as number);
  const outc = String(landed.k);
  if (Match.result) Object.assign(Match.result, { roll, ranges, landed: landed.k });

  inn.balls++; st.balls++; bw.balls++; inn.pshipB++;
  bw.dots.push(outc);
  if (bw.dots.length > 6) bw.dots.shift();
  const ovTxt = fmtOv(inn.balls);
  const bwlLast = bw.name.split(' ').pop();
  let commTxt = '';

  if (isWkt) {
    SoundFX.play('wicket');
    inn.wkts++; bw.wkts++; bw.dotBalls++; st.out = true;
    const modes = ['c Deep Midwicket b', 'b', 'lbw b', 'c & b', 'c Keeper b'];
    st.status = `${modes[Math.floor(RNG() * modes.length)]} ${bwlLast}`;
    inn.lastWkt = `${st.name} ${st.runs}(${st.balls})`;
    inn.fow.push(`${inn.runs}-${inn.wkts} (${st.name}, ${ovTxt})`);
    Match.hero = { title: 'OUT', sub: `${st.name} ${st.runs}(${st.balls}) • ${bwlLast}`, cls: 'h-out' };
    commTxt = `WICKET! ${st.name} ${st.runs}(${st.balls}) ${st.status}`;
    inn.pshipR = 0; inn.pshipB = 0;
    const innMaxWkts = inn.isSuperOver ? 2 : 10;
    if (inn.wkts < innMaxWkts && inn.nextBat < inn.batting.length) {
      inn.striker = inn.nextBat++;
      inn.batting[inn.striker].status = 'not out';
    }
  } else {
    inn.runs += runs; st.runs += runs; bw.runs += runs; bw.overRuns += runs; inn.pshipR += runs;
    const settledBonus = SHOTS[shotType].eye > 0 && Number(st?.bat ?? 55) >= 85 ? 1 : 0;
    st.eyeIn = Math.max(0, Math.min(100, st.eyeIn + SHOTS[shotType].eye + settledBonus));
    if (runs === 4) {
      st.fours++; SoundFX.play('boundary');
      Match.hero = { title: '4', sub: st.name, cls: 'h-four' };
      commTxt = `FOUR! ${st.name} crunches ${shotType} off ${bwlLast}`;
    } else if (runs === 6) {
      st.sixes++; SoundFX.play('boundary');
      Match.hero = { title: '6', sub: st.name, cls: 'h-six' };
      commTxt = `SIX! ${st.name} launches ${shotType} off ${bwlLast}`;
    } else if (runs === 0) {
      bw.dotBalls++; SoundFX.play('bat');
      Match.hero = { title: '0', sub: st.name, cls: '' };
      commTxt = `${bwlLast} to ${st.name}, dot (${shotType})`;
    } else {
      SoundFX.play('bat');
      Match.hero = { title: String(runs), sub: st.name, cls: 'h-run' };
      commTxt = `${bwlLast} to ${st.name}, ${runs} run${runs === 1 ? '' : 's'} (${shotType})`;
    }
    if (runs % 2 === 1) { const tmp = inn.striker; inn.striker = inn.nonStriker; inn.nonStriker = tmp; }
  }

  Match.commLog = Match.commLog || [];
  Match.commLog.unshift({ o: ovTxt, k: outc, txt: commTxt, sc: `${inn.runs}/${inn.wkts}` });
  if (Match.commLog.length > 45) Match.commLog.length = 45;

  inn.curOver.push(outc);
  (inn.curShots = inn.curShots || []).push(shotType);

  if (inn.balls % 6 === 0) {
    inn.prevOver = `${inn.curOver.join(' ')}  (${bw.overRuns} RUNS)`;
    inn.curOver = [];
    inn.curShots = [];
    if (bw.overRuns === 0) bw.maidens++;
    bw.overRuns = 0;
    const tmp = inn.striker; inn.striker = inn.nonStriker; inn.nonStriker = tmp;

    if (!inn.isSuperOver) {
      const maxOvBowler = Match.isTest ? 9999 : Math.max(1, Math.ceil(Match.maxOvers / 5));
      inn.curBowler = pickNextBowlerIdx(inn.bowlers, inn.curBowler, maxOvBowler);
    }
  }

  const innMaxWkts = inn.isSuperOver ? 2 : 10;
  const maxB = (inn.isSuperOver ? 1 : Match.maxOvers) * 6;
  if (Match.isTest) {
    if (testAfterBall(inn)) return;
  } else if (Match.innIdx % 2 === 0) {
    if (inn.wkts >= innMaxWkts || inn.balls >= maxB) {
      stopAutoSim();
      Match.innIdx++;
      const nextInn = Match.innings[Match.innIdx];
      const isSO = !!inn.isSuperOver;
      const soLbl = isSO ? (inn.soRound > 1 ? `SUPER OVER #${inn.soRound}` : 'SUPER OVER') : 'INNINGS BREAK';
      Match.hero = {
        title: `${soLbl} • TARGET ${inn.runs + 1}`,
        sub: `${getTeamMeta(inn.batId).name} scored ${inn.runs}/${inn.wkts}`,
        cls: isSO ? 'h-six' : 'h-four'
      };
      if (Match.aiOnly) {
        const topBat = [...inn.batting].sort((a: any, b: any) => b.runs - a.runs)[0];
        const topBowl = [...inn.bowlers].sort((a: any, b: any) => b.wkts - a.wkts || a.runs - b.runs)[0];
        const nextName = getTeamMeta(nextInn.batId).name.toUpperCase();
        Match.brk = {
          title: isSO ? `⚡ ${soLbl} • CHASE` : '🏏 INNINGS BREAK • 1ST INNINGS',
          sub: `<b>${getTeamMeta(inn.batId).name}</b>: ${inn.runs}/${inn.wkts} (${fmtOv(inn.balls)} ov)` +
            (topBat && topBat.runs > 0 ? `<br>🏏 ${topBat.name} ${topBat.runs}(${topBat.balls})` : '') +
            (topBowl && topBowl.wkts > 0 ? ` • 🎳 ${topBowl.name} ${topBowl.wkts}/${topBowl.runs}` : '') +
            `<br><b style="color:#34d399;">TARGET ${inn.runs + 1} FOR ${nextName}</b>` +
            `<div style="font-size:10px;color:#94a3b8;margin-top:4px;">Continuing automatically...</div>`,
          btn: '▶ CONTINUE NOW',
          shown: false,
          autoMs: 2500
        };
      } else if (isSO) {
        showToast(`⚡ ${soLbl}: ${getTeamMeta(nextInn.batId).short} need ${inn.runs + 1} in 1 over!`);
      }
    }
  } else {
    const prevInn = Match.innings[Match.innIdx - 1];
    const target = prevInn.runs + 1;
    if (inn.runs >= target || inn.wkts >= innMaxWkts || inn.balls >= maxB) {
      if (inn.runs === prevInn.runs) {
        startLiveSuperOver(inn);
        return;
      }
      completeMatch();
      return;
    }
  }
  renderMatch();
  if (Match.onlineRoomMode && !Match.spectate && !Match.done && (!Match.online || ON.host)) {
    MultiRoom.syncLiveMatchSnapshot(!!Match.online);
  }
}

function testAfterBall(inn: any) {
  const tot = testTotalBalls();
  if (Match.innIdx === 3 && inn.runs >= chaseTarget()) { completeMatch(); return true; }
  if (inn.wkts >= 10) return testEndInnings(inn, 'all out');
  if (tot >= matchTestTotal()) { completeMatch(); return true; }
  if (inn.balls % 6 === 0 && isAiBatting() && aiShouldDeclare(inn)) return testEndInnings(inn, 'declared');
  if (tot % DAY_BALLS === 0) showStumps(inn);
  return false;
}

function showStumps(inn: any) {
  stopAutoSim();
  const day = testTotalBalls() / DAY_BALLS, left = matchTestDays() - day;
  const lead = testLead(inn.batId);
  Match.hero = { title: 'STUMPS', sub: `End of day ${day}`, cls: 'h-four' };
  Match.brk = {
    title: `🌙 STUMPS • DAY ${day}`,
    sub: `${getTeamMeta(inn.batId).name} ${inn.runs}/${inn.wkts} • ${Match.innIdx === 3 ? `NEED ${Math.max(0, chaseTarget() - inn.runs)} MORE` : leadText(lead)} • ${left} DAY${left === 1 ? '' : 'S'} LEFT` +
      (Match.aiOnly ? '<div style="font-size:10px;color:#94a3b8;margin-top:4px;">Continuing automatically...</div>' : ''),
    btn: Match.aiOnly ? '▶ CONTINUE NOW' : `START DAY ${day + 1}`,
    shown: false,
    autoMs: Match.aiOnly ? 2500 : 0
  };
}

function testEndInnings(inn: any, how: string) {
  stopAutoSim();
  inn.closed = true;
  inn.declared = how === 'declared';
  const idx = Match.innIdx;
  if (idx === 3) { completeMatch(); return true; }
  if (idx === 2 && testLead(inn.batId) < 0) { completeMatch(); return true; }
  if (testTotalBalls() >= matchTestTotal()) { completeMatch(); return true; }

  let follow = false, ask = false, lead1 = 0;
  const aId = Match.innings[0].batId;
  if (idx === 1) {
    lead1 = Match.innings[0].runs - inn.runs;
    if (lead1 >= matchFollowOnLead() && !Match.online) {
      if (humanControls(aId)) ask = true;
      else follow = testBallsLeft() / 6 >= 100 && Math.random() < 0.72;
    }
  }
  if (ask) {
    Match.waitDecision = true;
    Match.hero = { title: how === 'declared' ? 'DECLARED' : 'ALL OUT', sub: `${getTeamMeta(inn.batId).short} ${inn.runs}/${inn.wkts}`, cls: 'h-four' };
    popCard('brk', 'FOLLOW-ON?',
      `${getTeamMeta(aId).name} lead by ${lead1} runs.<br>Make ${getTeamMeta(inn.batId).short} bat again?`, [
        { label: '⏩ ENFORCE FOLLOW-ON', fn: () => testNextInnings(true) },
        { label: '🏏 BAT AGAIN', cls: 'btn-dark', fn: () => testNextInnings(false) }
      ]);
    renderMatch();
    return false;
  }
  testNextInnings(follow);
  return false;
}

function testNextInnings(follow: boolean) {
  const prev = Match.innings[Match.innIdx];
  Match.waitDecision = false;
  const batId = follow ? prev.batId : prev.bowlId;
  const bowlId = follow ? prev.bowlId : prev.batId;
  const ni = makeInnings(batId, bowlId, 'TEST', Match.isCup, Match.cupMatch?.cupMode || 'WTC', !!Match.isJourney, !!Match.isLeague);
  if (follow) ni.followOn = true;
  Match.innings.push(ni);
  Match.innIdx++;
  const tot = testTotalBalls(), stumps = tot % DAY_BALLS === 0;
  const lead = testLead(prev.batId);
  const day = tot / DAY_BALLS;
  const res = `${getTeamMeta(prev.batId).short} ${prev.runs}/${prev.wkts}${prev.declared ? ' dec' : ''}`;
  const status = Match.innIdx === 3 ? `TARGET ${chaseTarget()}` : leadText(lead);
  const topBat = [...prev.batting].sort((a: any, b: any) => b.runs - a.runs)[0];
  const topBowl = [...prev.bowlers].sort((a: any, b: any) => b.wkts - a.wkts || a.runs - b.runs)[0];
  const statsLine = (topBat && topBat.runs > 0 ? `🏏 ${topBat.name} ${topBat.runs}(${topBat.balls})` : '') +
    (topBowl && topBowl.wkts > 0 ? ` • 🎳 ${topBowl.name} ${topBowl.wkts}/${topBowl.runs}` : '');
  Match.hero = { title: prev.declared ? 'DECLARED' : 'ALL OUT', sub: res, cls: 'h-four' };
  Match.brk = {
    title: stumps ? `🌙 STUMPS • DAY ${day}` : (follow ? '⏩ FOLLOW-ON' : `🏏 INNINGS BREAK • ${ORD[Match.innIdx - 1]} INN`),
    sub: `<b>${res}</b> (${fmtOv(prev.balls)} ov)${statsLine ? `<br>${statsLine}` : ''}<br>${follow ? `${getTeamMeta(batId).short} FOLLOW ON • ` : ''}<b style="color:#34d399;">${status}</b>` +
      (Match.aiOnly ? '<div style="font-size:10px;color:#94a3b8;margin-top:4px;">Continuing automatically...</div>' : ''),
    btn: Match.aiOnly ? '▶ CONTINUE NOW' : (stumps ? `START DAY ${day + 1}` : (Match.innIdx === 3 ? 'START CHASE' : `START ${ORD[Match.innIdx]} INNINGS`)),
    shown: false,
    autoMs: Match.aiOnly ? 2500 : 0
  };
  stopAutoSim();
  renderMatch();
}

function declareNow() {
  if (!canDeclareNow()) return;
  const inn = Match.innings[Match.innIdx];
  if (!testEndInnings(inn, 'declared') && Match) renderMatch();
}

function recordMatchStats(rec: any) {
  AppState.recentMatches.unshift(rec);
  if (AppState.recentMatches.length > 30) AppState.recentMatches.length = 30;
  (rec.innings || []).forEach((inn: any) => {
    if (inn.isSuperOver) return;
    (inn.batting || []).forEach((b: any) => {
      if (b.balls > 0 || b.runs > 0) {
        if (!AppState.allTimeStats[b.id]) {
          AppState.allTimeStats[b.id] = { id: b.id, name: b.name, team: getTeamMeta(inn.batId)?.short || inn.batId, runs: 0, wkts: 0 };
        }
        AppState.allTimeStats[b.id].runs += b.runs;
      }
    });
    (inn.bowlers || []).forEach((bw: any) => {
      if (bw.wkts > 0) {
        if (!AppState.allTimeStats[bw.id]) {
          AppState.allTimeStats[bw.id] = { id: bw.id, name: bw.name, team: getTeamMeta(inn.bowlId)?.short || inn.bowlId, runs: 0, wkts: 0 };
        }
        AppState.allTimeStats[bw.id].wkts += bw.wkts;
      }
    });
  });
  AppState.lifetime.matches++;
  if (!Match?.aiOnly) {
    const mySide = Match?.onlineRoomMode
      ? (MultiRoom.myTeamId() || Match.p1)
      : (Match?.online ? (ON.me || Match.p1) : Match?.p1);
    if (rec.winnerId && mySide) {
      if (rec.winnerId === mySide) AppState.lifetime.wins++;
      else if (!Match.isPvp) AppState.lifetime.losses++;
    }
  }
}

function completeMatch() {
  if (!Match || Match.done) return;
  stopAutoSim();
  Match.done = true;

  let winnerId: string | null = null;
  let resultText = 'Match Tied';
  let fullResultText = 'MATCH TIED';

  if (Match.isTest) {
    const idx = Match.innIdx;
    const inn = Match.innings[idx];
    if (idx === 2 && testLead(inn.batId) < 0) {
      const margin = -testLead(inn.batId);
      const wid: string = inn.bowlId;
      winnerId = wid;
      resultText = `${getTeamMeta(wid).short} won by an innings & ${margin} runs`;
      fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON BY AN INNINGS & ${margin} RUNS`;
    } else if (idx === 3 && inn.runs >= chaseTarget()) {
      const wl = 10 - inn.wkts;
      const wid: string = inn.batId;
      winnerId = wid;
      resultText = `${getTeamMeta(wid).short} won by ${wl} wkt${wl === 1 ? '' : 's'}`;
      fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON BY ${wl} WICKET${wl === 1 ? '' : 'S'}`;
    } else if (idx === 3 && inn.wkts >= 10) {
      const tgt = chaseTarget();
      if (inn.runs === tgt - 1) {
        resultText = 'Test Tied!';
        fullResultText = 'TEST MATCH TIED';
      } else {
        const rm = tgt - 1 - inn.runs;
        const wid: string = inn.bowlId;
        winnerId = wid;
        resultText = `${getTeamMeta(wid).short} won by ${rm} run${rm === 1 ? '' : 's'}`;
        fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON BY ${rm} RUN${rm === 1 ? '' : 'S'}`;
      }
    } else {
      resultText = 'Match Drawn';
      fullResultText = 'TEST MATCH DRAWN';
    }
  } else {
    const lastIdx = Match.innings.length - 1;
    const i1 = Match.innings[lastIdx - 1], i2 = Match.innings[lastIdx];
    const isSO = !!i2.isSuperOver;
    const soLbl = (i2.soRound && i2.soRound > 1) ? `Super Over #${i2.soRound}` : 'Super Over';
    if (i2.runs > i1.runs) {
      const wl = (isSO ? 2 : 10) - i2.wkts;
      const wid: string = i2.batId;
      winnerId = wid;
      if (isSO) {
        resultText = `${getTeamMeta(wid).short} won ${soLbl} (${i2.runs}/${i2.wkts} vs ${i1.runs}/${i1.wkts})`;
        fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON ${soLbl.toUpperCase()} BY ${wl} WKT${wl === 1 ? '' : 'S'}`;
      } else {
        resultText = `${getTeamMeta(wid).short} won by ${wl} wkt${wl === 1 ? '' : 's'}`;
        fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON BY ${wl} WICKET${wl === 1 ? '' : 'S'}`;
      }
    } else if (i1.runs > i2.runs) {
      const rm = i1.runs - i2.runs;
      const wid: string = i1.batId;
      winnerId = wid;
      if (isSO) {
        resultText = `${getTeamMeta(wid).short} won ${soLbl} (${i1.runs}/${i1.wkts} vs ${i2.runs}/${i2.wkts})`;
        fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON ${soLbl.toUpperCase()} BY ${rm} RUN${rm === 1 ? '' : 'S'}`;
      } else {
        resultText = `${getTeamMeta(wid).short} won by ${rm} run${rm === 1 ? '' : 's'}`;
        fullResultText = `${getTeamMeta(wid).name.toUpperCase()} WON BY ${rm} RUN${rm === 1 ? '' : 'S'}`;
      }
    }
  }

  let potm = 'Team Effort';
  let best = -1;
  Match.innings.forEach((inn: any) => {
    inn.batting.forEach((b: any) => {
      const pts = b.runs * 1.2 + b.sixes * 3 + b.fours * 1.5;
      if (pts > best) { best = pts; potm = `${b.name} (${b.runs})`; }
    });
    inn.bowlers.forEach((bw: any) => {
      const pts = bw.wkts * 26 - bw.runs * 0.35;
      if (pts > best) { best = pts; potm = `${bw.name} (${bw.wkts}/${bw.runs})`; }
    });
  });

  const myTeam = Match.onlineRoomMode
    ? (MultiRoom.myTeamId() || Match.p1)
    : (Match.online ? (ON.me || Match.p1) : Match.p1);
  const endStatus = !winnerId ? 'neutral' : (Match.aiOnly || Match.isPvp ? 'win' : (winnerId === myTeam ? 'win' : 'lose'));

  Match.hero = {
    title: winnerId ? `${getTeamMeta(winnerId).short} WIN!` : resultText.toUpperCase(),
    sub: resultText,
    cls: endStatus === 'lose' ? 'h-wkt' : 'h-six'
  };

  const rec = {
    p1: Match.p1,
    p2: Match.p2,
    t1Short: getTeamMeta(Match.p1).short,
    t2Short: getTeamMeta(Match.p2).short,
    format: Match.fmt,
    winnerId,
    resultText,
    fullResultText,
    endStatus,
    potm,
    innings: Match.innings,
    isCup: Match.isCup,
    isJourney: !!Match.isJourney,
    isLeague: !!Match.isLeague,
    rematchCfg: (!Match.online && !Match.onlineRoomMode && !Match.isCup && !Match.isJourney && !Match.isLeague)
      ? { p1: Match.p1, p2: Match.p2, fmt: Match.isTest ? 'TEST' : (Match.maxOvers === 50 ? 'ODI' : (Match.maxOvers === 5 ? 'OV5' : (Match.maxOvers === 10 ? 'OV10' : 'OV20'))), aiOnly: Match.aiOnly, isCup: false, isPvp: Match.isPvp }
      : null
  };

  if (Match.spectate) {
    renderMatch();
    openScorecard(rec, false);
    return;
  }

  recordMatchStats(rec);

  if (Match.isJourney && Match.journeyMatch && Journey.data) {
    const targetMatch = Journey.data.matches.find((x: any) => x.id === Match.journeyMatch.id);
    if (targetMatch && !targetMatch.res) {
      const jrnRes = {
        w: winnerId,
        txt: resultText,
        potm,
        inn: Match.innings.map((inn: any) => ({
          id: inn.batId,
          runs: inn.runs,
          wk: inn.wkts,
          balls: inn.balls,
          declared: !!inn.declared,
          isSuperOver: !!inn.isSuperOver,
          soRound: inn.soRound || 0,
          bat: inn.batting.map((b: any) => ({ id: b.id, name: b.name, r: b.runs, b: b.balls, f: b.fours, s: b.sixes, out: b.status })),
          bowl: inn.bowlers.filter((bw: any) => bw.balls > 0).map((bw: any) => ({ id: bw.id, name: bw.name, b: bw.balls, m: bw.maidens ?? 0, r: bw.runs, w: bw.wkts, dots: bw.dotBalls })),
          fow: inn.fow || []
        }))
      };
      Journey.apply(targetMatch, jrnRes, true);
      Journey.render();
    }
  } else if (Match.isLeague && Match.leagueMatch && League.data) {
    const S = League.data;
    const targetMatch = [...S.fx, ...S.po].find((x: any) => x.n === Match.leagueMatch.n);
    if (targetMatch && !targetMatch.res) {
      const lgRes = {
        w: winnerId,
        txt: resultText,
        potm,
        inn: Match.innings.map((inn: any) => ({
          id: inn.batId,
          runs: inn.runs,
          wk: inn.wkts,
          balls: inn.balls,
          declared: !!inn.declared,
          isSuperOver: !!inn.isSuperOver,
          soRound: inn.soRound || 0,
          bat: inn.batting.map((b: any) => ({ id: b.id, name: b.name, r: b.runs, b: b.balls, f: b.fours, s: b.sixes, out: b.status })),
          bowl: inn.bowlers.filter((bw: any) => bw.balls > 0).map((bw: any) => ({ id: bw.id, name: bw.name, b: bw.balls, m: bw.maidens ?? 0, r: bw.runs, w: bw.wkts, dots: bw.dotBalls })),
          fow: inn.fow || []
        }))
      };
      League.apply(targetMatch, lgRes);
      if (S.champ === (Match.onlineRoomMode ? MultiRoom.myTeamId() : S.me)) AppState.lifetime.trophies++;
      if (Match.onlineRoomMode && MultiRoom.isLeagueActive()) {
        MultiRoom.commitLiveMatchResult('league', targetMatch.n, S, `Match #${targetMatch.n}: ${resultText}`);
      }
      League.render();
    }
  } else if (Match.isCup && Match.cupMatch) {
    const cMode: CupMode = Match.cupMatch.cupMode || (Match.isTest ? 'WTC' : 'T20');
    const S = Cup.s(cMode);
    if (S) {
      const targetMatch = [...S.fx, ...S.po].find((x: any) => x.n === Match.cupMatch.n);
      if (targetMatch && !targetMatch.res) {
        const cupRes = {
          w: winnerId,
          txt: resultText,
          potm,
          inn: Match.innings.map((inn: any) => ({
            id: inn.batId,
            runs: inn.runs,
            wk: inn.wkts,
            balls: inn.balls,
            declared: !!inn.declared,
            isSuperOver: !!inn.isSuperOver,
            soRound: inn.soRound || 0,
            bat: inn.batting.map((b: any) => ({ id: b.id, name: b.name, r: b.runs, b: b.balls, f: b.fours, s: b.sixes, out: b.status })),
            bowl: inn.bowlers.filter((bw: any) => bw.balls > 0).map((bw: any) => ({ id: bw.id, name: bw.name, b: bw.balls, m: bw.maidens ?? 0, r: bw.runs, w: bw.wkts, dots: bw.dotBalls })),
            fow: inn.fow || []
          }))
        };
        Cup.apply(targetMatch, cupRes, cMode);
        if (S.champ === (Match.onlineRoomMode ? MultiRoom.myTeamId() : S.me)) AppState.lifetime.trophies++;
        if (Match.onlineRoomMode && MultiRoom.isCupActive()) {
          MultiRoom.commitLiveMatchResult('cup', targetMatch.n, S, `Match #${targetMatch.n}: ${resultText}`);
        }
        if (Cup.mode === cMode) Cup.render();
      }
    }
  }

  saveState(true);
  renderMatch();
  renderHome();
  renderLeaders();
  if (Match.online && ON.quick) {
    setTimeout(() => { qmIdle('Match completed! Ready to queue again.'); }, 600);
  }
  openScorecard(rec, true);
}

function renderMatch() {
  if (!Match) return;
  const inn = Match.innings[Match.innIdx];
  const batT = getTeamMeta(inn.batId), bowlT = getTeamMeta(inn.bowlId);
  const st = inn.batting[inn.striker];
  const nst = inn.batting[inn.nonStriker];
  const bw = inn.bowlers[inn.curBowler];

  // Header
  const crr = inn.balls > 0 ? (inn.runs / (inn.balls / 6)).toFixed(2) : '0.00';
  const hdrBat = document.getElementById('m-hdr-bat')!;
  const batTag = Match.onlineRoomMode ? MultiRoom.tag(batT.id) : '';
  const bowlTag = Match.onlineRoomMode ? MultiRoom.tag(bowlT.id) : '';
  hdrBat.innerHTML = `
    ${shieldSVG(batT.id, 30)}
    <span class="hb-full" style="font-family:var(--disp);font-size:15px;letter-spacing:0.6px;color:#fff;">${batT.name}${batTag}</span>
    <span class="hb-short" style="display:none;font-family:var(--disp);font-size:15px;color:#fff;">${batT.short}${batTag}</span>
    <span class="mh-score-pill">
      <span class="mh-score-num">${inn.runs}/${inn.wkts}</span>
      <span class="mh-ov-crr">${fmtOv(inn.balls)} ov • CRR ${crr}</span>
    </span>
  `;

  const hdrCtx = document.getElementById('m-hdr-ctx')!;
  const roomBadge = Match.onlineRoomMode ? `<div style="margin-top:2px;">${MultiRoom.topCodePillHtml()}</div>` : '';
  const isSO = !!inn.isSuperOver;
  const innMaxOv = isSO ? 1 : Match.maxOvers;
  if (Match.isTest) {
    const day = testDay();
    const dOv = fmtOv(testDayBalls());
    const status = Match.innIdx === 3
      ? `TARGET ${chaseTarget()} • NEED ${Math.max(0, chaseTarget() - inn.runs)}`
      : (Match.innIdx === 0 ? `1ST INNINGS` : `${ORD[Match.innIdx]} INN • ${leadText(testLead(inn.batId))}`);
    hdrCtx.innerHTML = `<div class="mh-ctx-top">${Match.isFC ? 'FC' : 'TEST'} DAY ${day}/${matchTestDays()} • ${dOv} OV</div><div class="mh-ctx-bot">${status}</div>${roomBadge}`;
  } else if (Match.innIdx % 2 === 1) {
    const target = Match.innings[Match.innIdx - 1].runs + 1;
    const need = Math.max(0, target - inn.runs);
    const rem = Math.max(0, innMaxOv * 6 - inn.balls);
    const rrr = rem > 0 ? (need / (rem / 6)).toFixed(2) : '0.00';
    const soPrefix = isSO ? `⚡ SO${inn.soRound > 1 ? inn.soRound : ''} • ` : '';
    hdrCtx.innerHTML = `<div class="mh-ctx-top">${soPrefix}TARGET ${target} • ${rem} BALLS LEFT</div><div class="mh-ctx-bot">NEED ${need} (RRR ${rrr})</div>${roomBadge}`;
  } else {
    hdrCtx.innerHTML = `<div class="mh-ctx-top">${isSO ? `⚡ SUPER OVER${inn.soRound > 1 ? ` #${inn.soRound}` : ''} • 1ST` : `${Match.fmt} • 1ST INNINGS`}</div><div class="mh-ctx-bot">VS ${bowlT.name.toUpperCase()}</div>${roomBadge}`;
  }

  // Current Over Tiles in Header
  const curOvNum = Math.floor(inn.balls / 6) + 1;
  const ovNumEl = document.getElementById('m-over-num');
  const ovRunsEl = document.getElementById('m-over-runs');
  if (ovNumEl) ovNumEl.textContent = Match.isTest ? `OVER ${curOvNum}` : (isSO ? `SUPER OVER` : `OVER ${Math.min(innMaxOv, curOvNum)}/${innMaxOv}`);
  if (ovRunsEl) ovRunsEl.textContent = `${bw.overRuns} RUNS`;
  const ballTiles = document.getElementById('m-ball-tiles')!;
  ballTiles.innerHTML = Array.from({ length: 6 }, (_, i) => {
    const val = inn.curOver[i];
    if (val === undefined) return `<div class="ball-tile"></div>`;
    const cls = val === 'W' ? 'c-out' : val === '6' ? 'c-six' : val === '4' ? 'c-four' : val === '0' ? 'c-zero' : 'c-run';
    return `<div class="ball-tile ${cls}">${val}</div>`;
  }).join('');

  const hdrBowl = document.getElementById('m-hdr-bowl')!;
  const bowlPrevScores = Match.innings
    .slice(0, Match.innIdx)
    .filter((x: any) => x.batId === bowlT.id)
    .map((x: any) => `${x.runs}/${x.wkts}${x.declared ? 'd' : ''}`)
    .join(' & ');
  hdrBowl.innerHTML = `
    <span class="hb-label" style="font-size:9px;font-weight:900;color:#94a3b8;letter-spacing:0.5px;">${bowlPrevScores ? bowlPrevScores : 'BOWL'}</span>
    <span class="hb-code" style="font-weight:900;font-size:12px;color:#e2e8f0;">${bowlT.short}${bowlTag}${bowlPrevScores ? ` <small style="color:#fbbf24;">(${bowlPrevScores})</small>` : ''}</span>
    ${shieldSVG(bowlT.id, 26)}
    ${canDeclareNow() ? `<button class="btn btn-amber btn-sm" data-action="declare">${uiIcon('bolt', 11)} DECLARE</button>` : ''}
    <button class="btn btn-blue btn-sm" data-action="open-live-card" title="Live Scorecard">${uiIcon('chart', 11)} CARD</button>
    ${Match.onlineRoomMode ? RoomVoice.iconBtnsHtml(true) : ''}
  `;

  // Left Column: Crease Batters + Bowler with BAT / BWL / PWR
  const batCardHtml = (b: any, isSt: boolean) => {
    const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(0) : '0';
    return `
      <div class="bat-top-row">
        <div class="bat-name-wrap">
          ${isSt ? '<span class="bat-strike-tag">STR</span>' : ''}
          <span class="bat-name-txt">${b.name}</span>
        </div>
        <span class="bat-score-num">${b.runs}<small> (${b.balls})</small></span>
      </div>
      <div class="bat-meta-row">
        <span>4s:${b.fours}  6s:${b.sixes}  SR ${sr}</span>
        <div style="display:flex;align-items:center;gap:4px;width:58px;">
          <span style="font-size:8px;color:#7dd3fc;">EYE</span>
          <div class="eye-bar"><div class="eye-fill" style="width:${b.eyeIn}%;"></div></div>
        </div>
      </div>
      <div class="m-attr-mini">
        <span>BAT <b>${b.bat}</b></span>
        <span>PWR <b>${b.pwr}</b></span>
        <span>BWL <b>${b.bowl}</b></span>
      </div>
    `;
  };
  document.getElementById('m-striker')!.innerHTML = batCardHtml(st, true);
  document.getElementById('m-nonstriker')!.innerHTML = batCardHtml(nst, false);
  const pshipRr = inn.pshipB > 0 ? ` • ${(inn.pshipR / (inn.pshipB / 6)).toFixed(1)} RR` : '';
  document.getElementById('m-pship')!.textContent = `P'SHIP ${inn.pshipR} (${inn.pshipB})${pshipRr}`;
  document.getElementById('m-prev-over')!.textContent = inn.prevOver || '--';
  document.getElementById('m-last-wkt')!.textContent = inn.lastWkt || 'None';

  const econ = bw.balls > 0 ? (bw.runs / (bw.balls / 6)).toFixed(2) : '0.00';
  document.getElementById('m-bowler')!.innerHTML = `
    <div class="bwl-hdr-row">
      <span class="ui-lbl" style="font-size:9px;font-weight:900;color:#c084fc;letter-spacing:0.5px;">${uiIcon('bowl', 11)} BOWLING</span>
      <span class="badge b-bwl">BWL ${bw.bowl}</span>
    </div>
    <div class="bwl-main-row">
      <span style="font-weight:900;font-size:13px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${bw.name}</span>
      <span class="bwl-fig">${bw.wkts}-${bw.runs} <small>(${fmtOv(bw.balls)})</small></span>
    </div>
    <div class="bwl-meta-row">
      <span>M ${bw.maidens} • ECON ${econ}</span>
      <span>${bw.dots.length ? bw.dots.join(' ') : 'READY'}</span>
    </div>
  `;

  // Center Column: Hero Banner
  const heroBox = document.getElementById('m-hero-box')!;
  const heroTitle = document.getElementById('m-hero-title')!;
  const heroSub = document.getElementById('m-hero-sub')!;
  heroBox.className = 'hero-banner ' + (Match.hero.cls || '');
  const hTxt = String(Match.hero.title || '');
  heroTitle.textContent = hTxt;
  heroTitle.classList.toggle('long', hTxt.length > 4);
  if (_lastHero !== `${inn.balls}:${hTxt}`) {
    _lastHero = `${inn.balls}:${hTxt}`;
    heroTitle.classList.remove('pop');
    void heroTitle.offsetWidth;
    heroTitle.classList.add('pop');
  }
  heroSub.textContent = Match.hero.sub || '';
  const lsEl = document.getElementById('m-last-shot');
  if (lsEl) lsEl.textContent = Match.lastShot ? `${Match.lastShot.team} PLAYED ${Match.lastShot.shot}` : '';

  const logs = Match.commLog || [];

  // Right Column Mode: Shots Grid vs AI Sim Box vs Wait
  const aiBat = isAiBatting();
  const showSim = !Match.online && !Match.spectate && (Match.aiOnly || (aiBat && (!Match.guessOn || Match.simView)));
  renderGuessBox(showSim);
  const guessBoxEl = document.getElementById('m-guess-box');
  const guessHidden = !guessBoxEl || guessBoxEl.style.display === 'none';
  heroBox.classList.toggle('full-center', guessHidden);

  const grid = document.getElementById('m-shots-grid')!;
  const aiBox = document.getElementById('m-ai-box')!;
  const waitEl = document.getElementById('m-wait')!;
  const simToggle = document.getElementById('m-sim-toggle')!;
  const pickRow = document.getElementById('m-pick-row')!;

  if (!Match.online && !Match.spectate && aiBat && Match.guessOn && !Match.aiOnly) {
    simToggle.style.display = 'inline-flex';
    simToggle.innerHTML = Match.simView ? `${uiIcon('bowl', 11)} GUESS MODE` : `${uiIcon('bolt', 11)} SIM TOOLS`;
  } else {
    simToggle.style.display = 'none';
  }

  if (showSim) {
    grid.style.display = 'none';
    waitEl.style.display = 'none';
    pickRow.style.display = simToggle.style.display === 'none' ? 'none' : 'flex';
    const goBtn = document.getElementById('m-pick-go')!;
    goBtn.style.display = 'none';
    aiBox.style.display = 'flex';
    document.getElementById('m-ai-title')!.textContent = Match.aiOnly
      ? `${batT.name.toUpperCase()} (${inn.runs}/${inn.wkts})`
      : `${batT.name.toUpperCase()} BATTING`;
    const finishBtn = document.getElementById('m-ai-finish');
    if (finishBtn) finishBtn.style.display = Match.aiOnly ? 'inline-flex' : 'none';
    const projEl = document.getElementById('m-ai-proj')!;
    if (Match.isTest) {
      const leadStr = Match.innIdx === 3
        ? `Target ${chaseTarget()} • Need ${Math.max(0, chaseTarget() - inn.runs)}`
        : (Match.innIdx === 0 ? `Day ${testDay()}/5` : `Day ${testDay()}/5 • ${leadText(testLead(inn.batId))}`);
      projEl.textContent = `CRR ${crr} • ${leadStr}`;
    } else if (Match.innIdx % 2 === 1) {
      const prevInn = Match.innings[Match.innIdx - 1];
      const tgt = prevInn.runs + 1;
      const need = Math.max(0, tgt - inn.runs);
      const rem = Math.max(0, innMaxOv * 6 - inn.balls);
      const rrr = rem > 0 ? (need / (rem / 6)).toFixed(2) : '0.00';
      projEl.textContent = `${innOrdLabel(prevInn, Match.innIdx - 1)} ${getTeamMeta(prevInn.batId).short} ${prevInn.runs}/${prevInn.wkts} • Need ${need} off ${rem}b (RRR ${rrr})`;
    } else {
      const proj = inn.balls > 0 ? Math.round((inn.runs / inn.balls) * (innMaxOv * 6)) : '--';
      projEl.textContent = isSO ? `⚡ SUPER OVER • CRR ${crr}` : `CRR ${crr} • Projected Score: ${proj}`;
    }
    const ov5Btn = document.getElementById('m-ai-5ov');
    if (ov5Btn) ov5Btn.style.display = (!isSO && (Match.isTest || Match.maxOvers >= 10)) ? 'inline-flex' : 'none';
    const commEl = document.getElementById('m-ai-comm');
    if (commEl) {
      commEl.innerHTML = logs.length
        ? logs.map((c: any) => {
            const cls = c.k === 'W' ? 'k-W' : c.k === '6' ? 'k-6' : c.k === '4' ? 'k-4' : c.k === '0' ? 'k-0' : 'k-run';
            return `<div class="ai-comm-row ${cls}"><span class="ai-comm-ov">${c.o}</span><span class="ai-comm-txt">${c.txt}</span><span class="ai-comm-sc">${c.sc}</span></div>`;
          }).join('')
        : '<div class="ai-comm-empty">Press 1 BALL, 1 OVER, 5 OV, or choose AUTOPLAY speed to watch live.</div>';
    }
  } else {
    aiBox.style.display = 'none';
    const role = pickRole();
    const showPickRow = !!(role && (Match.online || Match.guessOn)) || simToggle.style.display !== 'none';
    pickRow.style.display = showPickRow ? 'flex' : 'none';
    if (Match.spectate) {
      grid.style.display = 'none';
      waitEl.innerHTML = `<span class="ui-lbl">${uiIcon('tv', 13)} SPECTATING LIVE MATCH • BALL BY BALL</span>`;
      waitEl.style.display = 'flex';
      document.getElementById('m-pick-go')!.style.display = 'none';
    } else if (Match.online && !role) {
      grid.style.display = 'none';
      waitEl.textContent = 'OPPONENT IS BATTING…';
      waitEl.style.display = 'flex';
      document.getElementById('m-pick-go')!.style.display = 'none';
    } else {
      waitEl.style.display = 'none';
      grid.style.display = 'grid';
      grid.innerHTML = Object.keys(SHOTS).map(k => {
        const s = SHOTS[k];
        const pr = calcShotProbs(k, st, bw);
        const outPct = (pr.pOut * 100).toFixed(1);
        const isHighRisk = pr.pOut >= 0.14;
        const pills = [0, 1, 2, 3, 4, 6]
          .filter(r => pr.cond[r] > 0.005)
          .map(r => `<span class="rs rs${r}"><i>${r}</i>${Math.round(pr.cond[r] * (1 - pr.pOut) * 100)}%</span>`)
          .join('');
        return `
          <button class="shot-card-btn" data-action="shot" data-shot="${k}">
            <div class="shot-top-row">
              <span class="shot-name-wrap">${s.icon} ${s.name} <span class="shot-key">${s.key}</span></span>
              <span class="shot-metrics">
                <span class="shot-stat">PWR <b>${pr.shotPwr}</b></span>
                <span class="shot-stat">RPB <b>${pr.rpb}</b></span>
                <span class="shot-out-pill ${isHighRisk ? 'high' : ''}">OUT ${outPct}%</span>
              </span>
            </div>
            <div class="runsplit">${pills}</div>
          </button>
        `;
      }).join('');
      renderPickPanel();
    }
  }

  // Test / Watch Innings Break / Stumps popup (auto-continues after 2.5s in Watch mode)
  if (Match.brk && !Match.brk.shown) {
    Match.brk.shown = true;
    const b = Match.brk;
    popCard('brk', b.title, b.sub, [{ label: b.btn, fn: () => { if (Match) Match.brk = null; } }]);
    if (b.autoMs && Match.aiOnly) {
      clearBrkAuto();
      BrkAutoTimer = setTimeout(() => {
        BrkAutoTimer = null;
        const layer = document.getElementById('popLayer');
        if (layer) { layer.classList.remove('modal'); layer.innerHTML = ''; }
        if (Match && !Match.done && Match.brk) {
          Match.brk = null;
          renderMatch();
          if (!Match.waitDecision) setAutoSpeed(LastAutoSpeed || 500);
        }
      }, b.autoMs);
    }
  }

  refreshMenu();
}

function simAiBall() {
  if (!Match || Match.done || Match.waitDecision) return;
  const inn = Match.innings[Match.innIdx];
  playBall(chooseAiShot(inn), null);
}

function simAiOver() {
  if (!Match || Match.done || Match.waitDecision) return;
  stopAutoSim();
  const startInn = Match.innIdx;
  const startBalls = Match.innings[startInn].balls;
  const remInOver = 6 - (startBalls % 6);
  for (let i = 0; i < remInOver; i++) {
    if (!Match || Match.done || Match.waitDecision || Match.innIdx !== startInn || Match.brk) break;
    playBall(chooseAiShot(Match.innings[Match.innIdx]), null);
  }
}

function simAiMultiOvers(n: number) {
  if (!Match || Match.done || Match.waitDecision) return;
  stopAutoSim();
  const startInn = Match.innIdx;
  const maxBalls = n * 6;
  for (let i = 0; i < maxBalls; i++) {
    if (!Match || Match.done || Match.waitDecision || Match.innIdx !== startInn || Match.brk) break;
    playBall(chooseAiShot(Match.innings[Match.innIdx]), null);
  }
}

function simAiInnings() {
  if (!Match || Match.done || Match.waitDecision) return;
  stopAutoSim();
  const startInn = Match.innIdx;
  let guard = 0;
  while (Match && !Match.done && !Match.waitDecision && Match.innIdx === startInn && guard < 3600) {
    if (Match.brk) Match.brk = null;
    playBall(chooseAiShot(Match.innings[Match.innIdx]), null);
    guard++;
  }
}

function simAiRestOfMatch() {
  if (!Match || Match.done || !Match.aiOnly) return;
  stopAutoSim();
  let guard = 0;
  while (Match && !Match.done && guard < 4200) {
    if (Match.brk) {
      Match.brk = null;
      const layer = document.getElementById('popLayer');
      if (layer) { layer.classList.remove('modal'); layer.innerHTML = ''; }
    }
    if (Match.waitDecision) break;
    playBall(chooseAiShot(Match.innings[Match.innIdx]), null);
    guard++;
  }
  if (Match && !Match.done) renderMatch();
}

function clearBrkAuto() {
  if (BrkAutoTimer) {
    clearTimeout(BrkAutoTimer);
    BrkAutoTimer = null;
  }
}

function stopAutoSim() {
  clearBrkAuto();
  if (AutoTimer) {
    clearInterval(AutoTimer);
    AutoTimer = null;
  }
  document.querySelectorAll('.seg-btn[data-spd]').forEach(b => {
    b.classList.toggle('active', (b as HTMLElement).dataset.spd === '0');
  });
}

function setAutoSpeed(ms: number) {
  stopAutoSim();
  if (ms > 0) LastAutoSpeed = ms;
  document.querySelectorAll('.seg-btn[data-spd]').forEach(b => {
    b.classList.toggle('active', (b as HTMLElement).dataset.spd === String(ms));
  });
  if (ms > 0) {
    AutoTimer = setInterval(() => {
      if (!Match || Match.done || Match.waitDecision || Match.brk) {
        stopAutoSim();
        return;
      }
      if (!Match.aiOnly && !isAiBatting()) {
        stopAutoSim();
        return;
      }
      simAiBall();
    }, ms);
  }
}

/* ==========================================================================
   TV BROADCAST SCORECARD MODAL (2-INNINGS & 4-INNINGS SUPPORT)
   ========================================================================== */
function openLiveScorecard() {
  if (!Match) return;
  const played = Match.innings.slice(0, Match.innIdx + 1);
  const inn = Match.innings[Match.innIdx];
  const batShort = getTeamMeta(inn.batId).short;
  const crr = inn.balls > 0 ? (inn.runs / (inn.balls / 6)).toFixed(2) : '0.00';
  const innMaxOv = inn.isSuperOver ? 1 : Match.maxOvers;
  let statusLine = `${innOrdLabel(inn, Match.innIdx)} INN • ${batShort} ${inn.runs}/${inn.wkts} (${fmtOv(inn.balls)} ov, CRR ${crr})`;
  if (Match.isTest) {
    if (Match.innIdx === 3) {
      statusLine = `TEST DAY ${testDay()}/5 • ${batShort} NEED ${Math.max(0, chaseTarget() - inn.runs)} RUNS`;
    } else if (Match.innIdx > 0) {
      statusLine = `TEST DAY ${testDay()}/5 • ${batShort} ${leadText(testLead(inn.batId))}`;
    } else {
      statusLine = `TEST DAY ${testDay()}/5 • ${batShort} ${inn.runs}/${inn.wkts} (${fmtOv(inn.balls)} OV)`;
    }
  } else if (Match.innIdx % 2 === 1) {
    const tgt = Match.innings[Match.innIdx - 1].runs + 1;
    const need = Math.max(0, tgt - inn.runs);
    const rem = Math.max(0, innMaxOv * 6 - inn.balls);
    const rrr = rem > 0 ? (need / (rem / 6)).toFixed(2) : '0.00';
    statusLine = `${inn.isSuperOver ? '⚡ SUPER OVER • ' : ''}${batShort} NEED ${need} OFF ${rem} BALLS (RRR ${rrr})`;
  }
  const rec = {
    t1Id: Match.p1, t2Id: Match.p2,
    t1Short: getTeamMeta(Match.p1).short, t2Short: getTeamMeta(Match.p2).short,
    format: Match.fmt, winnerId: null,
    isLive: !Match.done,
    activeInnIdx: Match.innIdx,
    strikerIdx: inn.striker,
    nonStrikerIdx: inn.nonStriker,
    bowlerIdx: inn.curBowler,
    resultText: statusLine,
    fullResultText: statusLine,
    endStatus: 'neutral',
    potm: `P'ship ${inn.pshipR} (${inn.pshipB})`,
    innings: played
  };
  openScorecard(rec, false);
}

function openScorecard(rec: any, showRematch = false) {
  if (!FS_MODES.has(ActiveView)) ScReturnView = ActiveView || 'menu';
  ScRecord = rec;
  ScInn = rec.isLive ? rec.innings.length - 1 : Math.min(rec.innings.length - 1, rec.innings.length > 1 ? rec.innings.length - 1 : 0);

  const innBar = document.getElementById('sc-inn-bar');
  if (innBar) {
    innBar.innerHTML = (rec.innings || []).map((inn: any, i: number) => {
      const liveStar = rec.isLive && i === rec.activeInnIdx ? '*' : '';
      const lbl = innOrdLabel(inn, i);
      const soCls = inn.isSuperOver ? ' so' : '';
      return `<button class="sc-inn-pill${soCls}" id="sc-btn-${i}" data-action="sc-inn" data-inn="${i}">${lbl} • ${getTeamMeta(inn.batId).short} <span class="sc-ip-sc">${inn.runs}/${inn.wkts}${inn.declared ? 'd' : ''}${liveStar}</span></button>`;
    }).join('');
  }

  const hdr = document.getElementById('sc-hdr');
  if (hdr) hdr.innerHTML = `${uiIcon('chart', 12)} ${rec.t1Short} vs ${rec.t2Short} • ${rec.format} ${MultiRoom.isActive() ? MultiRoom.topCodePillHtml() : ''}`;

  const banner = document.getElementById('sc-win-banner')!;
  const pillText = rec.endStatus === 'win'
    ? 'WON'
    : rec.endStatus === 'lose'
      ? 'LOST'
      : (rec.winnerId ? 'RESULT' : (rec.isLive ? 'LIVE' : 'DRAWN'));
  banner.className = `sc-status-bar st-${rec.endStatus || 'neutral'}`;
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
      <span class="tv-status-pill">${pillText}</span>
      <div class="tv-headline">${rec.fullResultText || rec.resultText}</div>
    </div>
    <div class="tv-potm-pill ui-lbl">${rec.isLive ? `${uiIcon('users', 11)} ${rec.potm}` : `${uiIcon('star', 11)} POTM: ${rec.potm}`}</div>
  `;

  const footer = document.getElementById('sc-footer-actions')!;
  const onMatchScreen = !!document.getElementById('view-match')?.classList.contains('active');
  if (showRematch && rec.rematchCfg && !rec.isCup && !rec.isJourney && !rec.isLeague) {
    footer.innerHTML = `<button class="btn btn-green btn-sm" data-action="rematch">${uiIcon('refresh', 11)} REMATCH</button><button class="btn btn-dark btn-sm" data-action="close-scorecard">${onMatchScreen ? `${uiIcon('home', 11)} BACK TO SETUP` : `${uiIcon('back', 11)} BACK`}</button>`;
  } else if (rec.isJourney && !rec.isLive) {
    footer.innerHTML = `${onMatchScreen ? '' : `<button class="btn btn-green btn-sm" data-action="back-to-journey">${uiIcon('globe', 11)} JOURNEY HUB</button>`}<button class="btn btn-green btn-sm" data-action="close-scorecard">${onMatchScreen ? `${uiIcon('globe', 11)} CONTINUE JOURNEY` : `${uiIcon('back', 11)} BACK`}</button>`;
  } else if (rec.isLeague && !rec.isLive && onMatchScreen) {
    footer.innerHTML = `<button class="btn btn-green btn-sm" data-action="close-scorecard">${uiIcon('stadium', 11)} BACK TO ${League.curCfg().shortTitle}</button>`;
  } else if (rec.isCup && !rec.isLive && onMatchScreen) {
    footer.innerHTML = `<button class="btn btn-green btn-sm" data-action="close-scorecard">${uiIcon('trophy', 11)} BACK TO TOURNAMENT</button>`;
  } else {
    footer.innerHTML = `<button class="btn btn-dark btn-sm" data-action="close-scorecard">${uiIcon('back', 11)} BACK</button>`;
  }

  renderScorecardTab(ScInn);
  openFsView('scorecard');
}

function renderScorecardTab(idx: number) {
  if (!ScRecord || !ScRecord.innings[idx]) return;
  ScInn = idx;
  (ScRecord.innings || []).forEach((inn: any, i: number) => {
    const b = document.getElementById(`sc-btn-${i}`);
    if (b) b.className = `sc-inn-pill${inn.isSuperOver ? ' so' : ''}${i === idx ? ' on' : ''}`;
  });

  const inn = ScRecord.innings[idx];
  const batTeam = getTeamMeta(inn.batId);
  const bowlTeam = getTeamMeta(inn.bowlId);
  const crr = inn.balls > 0 ? (inn.runs / (inn.balls / 6)).toFixed(2) : '0.00';
  const totFours = inn.batting.reduce((s: number, b: any) => s + (b.fours || 0), 0);
  const totSixes = inn.batting.reduce((s: number, b: any) => s + (b.sixes || 0), 0);
  const bdryRuns = totFours * 4 + totSixes * 6;
  const bdryPct = inn.runs > 0 ? Math.round((bdryRuns / inn.runs) * 100) : 0;
  const isCurLiveInn = !!(ScRecord.isLive && idx === (ScRecord.activeInnIdx ?? -1));

  const batHdr = document.getElementById('sc-bat-hdr');
  if (batHdr) batHdr.innerHTML = `<span style="display:flex;align-items:center;gap:6px;">${shieldSVG(batTeam.id, 18)} ${batTeam.name.toUpperCase()} BATTING</span><span>${inn.runs}/${inn.wkts}${inn.declared ? 'd' : ''} (${fmtOv(inn.balls)} ov)</span>`;
  const bowlHdr = document.getElementById('sc-bowl-hdr');
  if (bowlHdr) bowlHdr.innerHTML = `<span style="display:flex;align-items:center;gap:6px;">${shieldSVG(bowlTeam.id, 18)} ${bowlTeam.name.toUpperCase()} BOWLING</span><span>CRR ${crr}</span>`;
  const batFoot = document.getElementById('sc-bat-foot');
  if (batFoot) batFoot.innerHTML = `<span>TOTAL: <b>${inn.runs}/${inn.wkts}${inn.declared ? 'd' : ''}</b> (${fmtOv(inn.balls)} ov, RR ${crr})</span><span>4s: ${totFours} • 6s: ${totSixes} (${bdryPct}% bdry)</span>`;

  const batted: { b: any; i: number }[] = [];
  const yetToBat: any[] = [];
  inn.batting.forEach((b: any, i: number) => {
    if (b.balls > 0 || b.runs > 0 || b.out || b.status === 'not out') batted.push({ b, i });
    else yetToBat.push(b);
  });

  const batEl = document.getElementById('sc-bat')!;
  batEl.innerHTML = batted.map(({ b, i }) => {
    const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0';
    const isNotOut = !b.out && b.status === 'not out';
    const isStriker = isCurLiveInn && i === ScRecord.strikerIdx;
    const isMilestone = b.runs >= 50;
    return `<tr class="${isNotOut ? 'row-notout' : ''}">
      <td style="font-weight:800;color:${b.out ? '#cbd5e1' : '#fff'};">${b.name}${isStriker ? ` ${uiIcon('bat', 10)}` : (isNotOut ? ' *' : '')}</td>
      <td class="${isNotOut ? 'sc-notout' : ''}" style="color:#94a3b8;font-size:10px;">${isStriker ? 'batting' : b.status}</td>
      <td class="num">${isMilestone ? `<span class="sc-milestone">${b.runs}</span>` : `<b style="color:${b.runs > 0 ? '#34d399' : '#94a3b8'};">${b.runs}</b>`}</td>
      <td class="num">${b.balls}</td><td class="num">${b.fours}</td><td class="num">${b.sixes}</td><td class="num">${sr}</td>
    </tr>`;
  }).join('');

  const yetEl = document.getElementById('sc-yet-bat');
  if (yetEl) {
    if (yetToBat.length) {
      yetEl.style.display = 'block';
      yetEl.innerHTML = `<b>${isCurLiveInn ? 'YET TO BAT:' : 'DID NOT BAT:'}</b> ${yetToBat.map(x => x.name).join(', ')}`;
    } else {
      yetEl.style.display = 'none';
    }
  }

  const bowlEl = document.getElementById('sc-bowl')!;
  const indexedBowlers = inn.bowlers.map((bw: any, i: number) => ({ bw, i }));
  const usedBowlers = indexedBowlers.filter((x: any) => x.bw.balls > 0 || (isCurLiveInn && x.i === ScRecord.bowlerIdx));
  bowlEl.innerHTML = (usedBowlers.length ? usedBowlers : indexedBowlers.slice(0, 5)).map(({ bw, i }: any) => {
    const econ = bw.balls > 0 ? (bw.runs / (bw.balls / 6)).toFixed(2) : '0.00';
    const isActiveBwl = isCurLiveInn && i === ScRecord.bowlerIdx;
    return `<tr class="${isActiveBwl ? 'row-notout' : ''}">
      <td style="font-weight:800;color:#fff;">${bw.name}${isActiveBwl ? ` ${uiIcon('bowl', 10)}` : ''}</td>
      <td class="num">${fmtOv(bw.balls)}</td><td class="num">${bw.maidens}</td><td class="num">${bw.runs}</td>
      <td class="num">${bw.wkts >= 3 ? `<span class="sc-wkt-badge">${bw.wkts}</span>` : `<b style="color:${bw.wkts > 0 ? '#fbbf24' : '#94a3b8'};">${bw.wkts}</b>`}</td>
      <td class="num">${bw.dotBalls ?? 0}</td>
      <td class="num">${econ}</td>
    </tr>`;
  }).join('');

  const potmEl = document.getElementById('sc-potm')!;
  const fowChips = inn.fow && inn.fow.length
    ? inn.fow.map((w: string) => `<span class="sc-fow-chip">${w}</span>`).join('')
    : '<span style="font-size:10px;color:#64748b;">No wickets fell in this innings</span>';
  potmEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:10px;font-weight:900;color:#fbbf24;letter-spacing:0.5px;">FALL OF WICKETS</span>
      <span style="font-size:9.5px;font-weight:800;color:#94a3b8;">${inn.wkts} WKT${inn.wkts === 1 ? '' : 'S'} FELL</span>
    </div>
    <div class="sc-fow-chips">${fowChips}</div>
  `;
}

/* ==========================================================================
   TRAINING CAMP, BOOSTS (+ / -), AUTO-PROMOTION & RARE TIERED INJURIES
   Shared engine for Tournaments (Cup), World Journey, and future Leagues.
   Quick Match ("Play") & Online modes explicitly do NOT use this system.
   ========================================================================== */
type CampNewsKind = 'star' | 'drop' | 'promo' | 'sub' | 'inj' | 'heal' | 'match3v3';

interface CampNewsEntry {
  team: string;
  fmt: string;
  kind: CampNewsKind;
  headline: string;
  detail?: string;
  badge?: string;
  stamp?: string;
  txt?: string;
}

const CAMP_FOCUS_META: Record<CampFocus, { label: string; short: string; ico: string; desc: string }> = {
  BALANCED: { label: 'Balanced All-Round', short: 'Balanced', ico: uiIcon('scale', 13), desc: 'Balanced 3v3 nets · +1 bonus skill to 3v3 Camp MVP' },
  BATTING:  { label: 'Batting Power Nets', short: 'Batting Nets', ico: uiIcon('bat', 13), desc: '3v3 batters scoring 15+ gain +1 extra BAT' },
  BOWLING:  { label: 'Bowling Precision',  short: 'Bowling Nets', ico: uiIcon('bowl', 13), desc: '3v3 bowlers taking a wkt or ≤7.0 econ gain +1 extra BWL' },
  RECOVERY: { label: 'Physio & Recovery',  short: 'Recovery', ico: uiIcon('med', 13), desc: 'Halves match/nets injury risk & shields minor 3v3 dips' }
};

const TrainingCamp = {
  MIN_BOOST: -18,
  MAX_BOOST: 30,
  newsModalState: {
    S: null as any,
    team: 'ALL' as string,
    fmt: 'ALL' as 'ALL' | 'T20' | 'TEST',
    kind: 'ALL' as 'ALL' | 'star' | 'promo' | 'inj' | 'heal'
  },

  ensureState(S: any) {
    if (!S) return S;
    if (!S.pState) S.pState = {};
    if (!S.rosters) S.rosters = {};
    if (!S.campFocus) S.campFocus = {};
    if (!S.campLog) S.campLog = [];
    if (!S.campDone) S.campDone = {};
    if (!S.campReports) S.campReports = {};
    if (!S.campSeq) S.campSeq = {};
    return S;
  },

  campKey(tid: string, fmtKey: 'T20' | 'TEST') {
    return `${tid}_${fmtKey}`;
  },

  hasDone3v3(S: any, tid: string, fmtKey: 'T20' | 'TEST'): boolean {
    if (!S) return false;
    this.ensureState(S);
    return !!S.campDone[this.campKey(tid, fmtKey)];
  },

  getLast3v3Report(S: any, tid: string, fmtKey: 'T20' | 'TEST') {
    if (!S) return null;
    this.ensureState(S);
    return S.campReports[this.campKey(tid, fmtKey)] || null;
  },

  getFocus(S: any, tid: string): CampFocus {
    this.ensureState(S);
    const f = S?.campFocus?.[tid];
    return (f && CAMP_FOCUS_META[f as CampFocus]) ? (f as CampFocus) : 'BALANCED';
  },

  setFocus(S: any, tid: string, focus: CampFocus) {
    this.ensureState(S);
    S.campFocus[tid] = focus;
  },

  getBaseRoster(S: any, tid: string, fmtKey: 'T20' | 'TEST'): Player[] {
    const customIds: string[] | undefined = S?.customTeams?.[tid];
    if (Array.isArray(customIds) && customIds.length) {
      return customIds.map(id => ALL_LEAGUE_PLAYERS_BY_ID[id]).filter(Boolean).map(p => ({ ...p }));
    }
    return getRoster(tid, fmtKey);
  },

  getRosterIds(S: any, tid: string, fmtKey: 'T20' | 'TEST'): string[] {
    this.ensureState(S);
    if (!S.rosters[tid]) S.rosters[tid] = {};
    const base = this.getBaseRoster(S, tid, fmtKey);
    const validSet = new Set(base.map(p => p.id));
    let ids: string[] | undefined = S.rosters[tid][fmtKey];
    if (!Array.isArray(ids) || !ids.length) {
      ids = base.map(p => p.id);
      S.rosters[tid][fmtKey] = ids;
    } else {
      const seen = new Set<string>();
      const cleaned: string[] = [];
      ids.forEach(id => {
        if (validSet.has(id) && !seen.has(id)) {
          seen.add(id);
          cleaned.push(id);
        }
      });
      base.forEach(p => {
        if (!seen.has(p.id)) {
          seen.add(p.id);
          cleaned.push(p.id);
        }
      });
      ids = cleaned;
      S.rosters[tid][fmtKey] = ids;
    }
    return ids;
  },

  getRosterPlayers(S: any, tid: string, fmtKey: 'T20' | 'TEST'): Player[] {
    const base = this.getBaseRoster(S, tid, fmtKey);
    if (!S) return base;
    const byId = new Map(base.map(p => [p.id, p]));
    return this.getRosterIds(S, tid, fmtKey).map(id => byId.get(id)!).filter(Boolean);
  },

  swapSlots(S: any, tid: string, fmtKey: 'T20' | 'TEST', idxA: number, idxB: number): boolean {
    const ids = this.getRosterIds(S, tid, fmtKey);
    if (idxA < 0 || idxB < 0 || idxA >= ids.length || idxB >= ids.length || idxA === idxB) return false;
    const tmp = ids[idxA];
    ids[idxA] = ids[idxB];
    ids[idxB] = tmp;
    return true;
  },

  getPState(S: any, pid: string): CupPlayerState {
    this.ensureState(S);
    if (!S.pState[pid]) {
      S.pState[pid] = {
        inj: 0, injTier: '', injReason: '', injLabel: '',
        batBoost: 0, bowlBoost: 0, pwrBoost: 0, lastTxt: ''
      };
    }
    const pst: CupPlayerState = S.pState[pid];
    if (typeof pst.form === 'number' && pst.form !== 0) {
      const mod = pst.form * 3;
      pst.batBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, (pst.batBoost || 0) + mod));
      pst.bowlBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, (pst.bowlBoost || 0) + mod));
      pst.pwrBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, (pst.pwrBoost || 0) + mod));
      delete pst.form;
    } else if ('form' in pst) {
      delete pst.form;
    }
    if (pst.inj > 0 && !pst.injTier) {
      pst.injTier = pst.inj >= 2 ? 'SERIES' : '1M';
      pst.injLabel = pst.inj >= 2 ? `${pst.inj} MATCHES` : '1 MATCH';
    }
    return pst;
  },

  getPlayerEffective(p: Player, S: any, scale = 0.75) {
    const pst = this.getPState(S, p.id);
    const bat75 = Math.max(10, Math.round(p.bat * scale));
    const bowl75 = Math.max(10, Math.round(p.bowl * scale));
    const pwr75 = Math.max(10, Math.round(p.pwr * scale));
    const clampB = (v: number) => Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, v || 0));
    const bB = clampB(pst.batBoost);
    const wB = clampB(pst.bowlBoost);
    const pB = clampB(pst.pwrBoost);
    const bat = Math.max(10, Math.min(100, bat75 + bB));
    const bowl = Math.max(10, Math.min(100, bowl75 + wB));
    const pwr = Math.max(10, Math.min(100, pwr75 + pB));
    const dBat = bat - bat75;
    const dBowl = bowl - bowl75;
    const dPwr = pwr - pwr75;
    const dOvr = dBat + dBowl + dPwr;
    const pwrRating = Math.round((bat + bowl + pwr) / 3);
    return { ...p, bat75, bowl75, pwr75, bat, bowl, pwr, dBat, dBowl, dPwr, dOvr, pwrRating, pst };
  },

  roleCompat(r: PlayerRole): PlayerRole[] {
    if (r === 'OPN' || r === 'MID') return ['OPN', 'MID', 'AR'];
    if (r === 'AR') return ['AR', 'MID', 'BWL'];
    return ['BWL', 'STK', 'AR'];
  },

  slotScore(eff: { bat: number; bowl: number; pwr: number; role: PlayerRole }, slotIdx: number): number {
    if (slotIdx < 5) return eff.bat * 0.62 + eff.pwr * 0.38;
    if (slotIdx < 7) return eff.bat * 0.42 + eff.bowl * 0.40 + eff.pwr * 0.18;
    return eff.bowl * 0.72 + eff.pwr * 0.14 + eff.bat * 0.14;
  },

  findBenchUpgradeIds(S: any, tid: string, fmtKey: 'T20' | 'TEST', scale = 0.75, protectedSlotIdx = -1): Set<string> {
    const out = new Set<string>();
    if (!S) return out;
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    for (let j = 11; j < roster.length; j++) {
      const cand = roster[j];
      if (this.getPState(S, cand.id).inj > 0) continue;
      const cEff = this.getPlayerEffective(cand, S, scale);
      for (let i = 0; i < 11; i++) {
        if (i === protectedSlotIdx) continue;
        const starter = roster[i];
        const sPst = this.getPState(S, starter.id);
        if (sPst.inj > 0) continue;
        if (!this.roleCompat(starter.role).includes(cand.role)) continue;
        const sEff = this.getPlayerEffective(starter, S, scale);
        if (this.slotScore(cEff, i) > this.slotScore(sEff, i) + 1.0) {
          out.add(cand.id);
          break;
        }
      }
    }
    return out;
  },

  autoPromoteBestBench(
    S: any,
    tid: string,
    fmtKey: 'T20' | 'TEST',
    scale = 0.75,
    opts?: { myTeamId?: string; protectedSlotIdx?: number; promoteBest?: boolean; notifyToast?: boolean; stamp?: string }
  ) {
    this.ensureState(S);
    const ids = this.getRosterIds(S, tid, fmtKey);
    const base = this.getBaseRoster(S, tid, fmtKey);
    const byId = new Map(base.map(p => [p.id, p]));
    const subs: { inId: string; inName: string; outId: string; outName: string; slotNum: number; reason: string }[] = [];
    const promos: { inId: string; inName: string; outId: string; outName: string; slotNum: number; reason: string }[] = [];
    const protectedIdx = opts?.protectedSlotIdx ?? -1;
    const stamp = opts?.stamp || `${fmtKey} Camp`;

    // 1. Replace any injured XI player with highest-power compatible bench player
    for (let i = 0; i < 11; i++) {
      if (i === protectedIdx) continue;
      const p = byId.get(ids[i]);
      if (!p) continue;
      const pState = this.getPState(S, p.id);
      if (pState.inj <= 0) continue;
      const compat = this.roleCompat(p.role);
      let bestJ = -1, bestScore = -999;
      for (let j = 11; j < ids.length; j++) {
        const cand = byId.get(ids[j]);
        if (!cand || this.getPState(S, cand.id).inj > 0) continue;
        const eff = this.getPlayerEffective(cand, S, scale);
        const fit = compat.includes(cand.role) ? 45 : 0;
        const sc = fit + this.slotScore(eff, i);
        if (sc > bestScore) { bestScore = sc; bestJ = j; }
      }
      if (bestJ >= 0) {
        const subP = byId.get(ids[bestJ])!;
        const subEff = this.getPlayerEffective(subP, S, scale);
        const tmp = ids[bestJ]; ids[bestJ] = ids[i]; ids[i] = tmp;
        const reason = `Replaced injured ${p.name} (${pState.injLabel || 'OUT'}) in #${i + 1} · Slot PWR ${Math.round(this.slotScore(subEff, i))}`;
        subs.push({ inId: subP.id, inName: subP.name, outId: p.id, outName: p.name, slotNum: i + 1, reason });
        this.pushLog(S, {
          team: tid, fmt: fmtKey, kind: 'sub',
          headline: `${getTeamMeta(tid).short}: ${subP.name} replaced injured ${p.name} (#${i + 1})`,
          detail: `${p.name} ${pState.injReason || 'injured'} (${pState.injLabel || 'OUT'}) · ${subP.name} enters XI`,
          badge: 'INJ COVER',
          stamp
        });
      }
    }

    // 2. Auto-promote stronger Training Camp bench players on Powers
    if (opts?.promoteBest !== false) {
      for (let pass = 0; pass < 3; pass++) {
        let bestGain = 1.0, bestI = -1, bestJ = -1, bestNewSc = 0, bestOldSc = 0;
        for (let i = 0; i < 11; i++) {
          if (i === protectedIdx) continue;
          const starter = byId.get(ids[i]);
          if (!starter || this.getPState(S, starter.id).inj > 0) continue;
          const sEff = this.getPlayerEffective(starter, S, scale);
          const sScore = this.slotScore(sEff, i);
          const compat = this.roleCompat(starter.role);
          for (let j = 11; j < ids.length; j++) {
            const cand = byId.get(ids[j]);
            if (!cand || this.getPState(S, cand.id).inj > 0) continue;
            if (!compat.includes(cand.role)) continue;
            const cEff = this.getPlayerEffective(cand, S, scale);
            const cScore = this.slotScore(cEff, i);
            const gain = cScore - sScore;
            if (gain > bestGain) {
              bestGain = gain; bestI = i; bestJ = j; bestNewSc = cScore; bestOldSc = sScore;
            }
          }
        }
        if (bestI >= 0 && bestJ >= 0) {
          const oldP = byId.get(ids[bestI])!;
          const newP = byId.get(ids[bestJ])!;
          const tmp = ids[bestJ]; ids[bestJ] = ids[bestI]; ids[bestI] = tmp;
          this.getPState(S, newP.id).lastTxt = `⬆ Replaced ${oldP.name} (#${bestI + 1})`;
          const reason = `Higher slot power (${Math.round(bestNewSc)} vs ${Math.round(bestOldSc)})`;
          promos.push({ inId: newP.id, inName: newP.name, outId: oldP.id, outName: oldP.name, slotNum: bestI + 1, reason });
          this.pushLog(S, {
            team: tid, fmt: fmtKey, kind: 'promo',
            headline: `${getTeamMeta(tid).short}: ${newP.name} replaced ${oldP.name} in #${bestI + 1}`,
            detail: `Promoted on higher power (${Math.round(bestNewSc)} vs ${Math.round(bestOldSc)})`,
            badge: 'XI SWAP',
            stamp
          });
        } else {
          break;
        }
      }
    }

    if (opts?.notifyToast && opts?.myTeamId === tid && promos.length) {
      setTimeout(() => showToast(`🔄 ${promos[0].inName} replaced ${promos[0].outName} (#${promos[0].slotNum}) on power!`), 650);
    }
    return { subs, promos, changed: subs.length > 0 || promos.length > 0 };
  },

  pushLog(S: any, entry: CampNewsEntry) {
    this.ensureState(S);
    const full: CampNewsEntry = {
      ...entry,
      txt: entry.txt || `${entry.headline}${entry.detail ? ` — ${entry.detail}` : ''}`
    };
    S.campLog.unshift(full);
    if (S.campLog.length > 60) S.campLog.length = 60;
  },

  getMatchXI(S: any, tid: string, fmtKey: 'T20' | 'TEST', scale = 0.75, autoSubInj = true) {
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    if (!S) {
      return roster.slice(0, 11).map(p => ({
        ...p,
        bat: Math.max(10, Math.round(p.bat * scale)),
        bowl: Math.max(10, Math.round(p.bowl * scale)),
        pwr: Math.max(10, Math.round(p.pwr * scale))
      }));
    }
    const xi = roster.slice(0, 11);
    const bench = roster.slice(11);
    if (autoSubInj) {
      for (let i = 0; i < xi.length; i++) {
        if (this.getPState(S, xi[i].id).inj <= 0) continue;
        const compat = this.roleCompat(xi[i].role);
        let bestJ = -1, bestScore = -999;
        for (let j = 0; j < bench.length; j++) {
          if (this.getPState(S, bench[j].id).inj > 0) continue;
          const eff = this.getPlayerEffective(bench[j], S, scale);
          const fit = compat.includes(bench[j].role) ? 45 : 0;
          const sc = fit + this.slotScore(eff, i);
          if (sc > bestScore) { bestScore = sc; bestJ = j; }
        }
        if (bestJ >= 0) {
          const tmp = xi[i];
          xi[i] = bench[bestJ];
          bench[bestJ] = tmp;
        }
      }
    }
    return xi.map(p => this.getPlayerEffective(p, S, scale));
  },

  rollInjury(isTest: boolean, isNets: boolean): { tier: InjuryTier; cupMatches: number; label: string; reason: string } {
    const r = Math.random();
    let tier: InjuryTier = '1M';
    if (isNets) {
      if (r < 0.72) tier = '1M';
      else if (r < 0.90) tier = 'SERIES';
      else if (r < 0.975) tier = '2M';
      else tier = '6M';
    } else {
      if (r < 0.65) tier = '1M';
      else if (r < 0.87) tier = 'SERIES';
      else if (r < 0.97) tier = '2M';
      else tier = '6M';
    }
    const matchReasons = isTest
      ? ['Hamstring Strain', 'Side Strain', 'Calf Tightness', 'Back Spasm', 'Groin Niggle', 'Shoulder Soreness']
      : ['Hamstring Pull', 'Finger Bruise', 'Calf Spasm', 'Groin Tightness', 'Shoulder Soreness', 'Ankle Twist'];
    const netsReasons = ['3v3 Camp: Finger Split', '3v3 Camp: Rolled Ankle', '3v3 Camp: Shoulder Pull', '3v3 Camp: Rib Bruise'];
    const reasonPool = isNets ? netsReasons : matchReasons;
    const reason = reasonPool[Math.floor(Math.random() * reasonPool.length)];
    const cupMatches = tier === '1M' ? 1 : (tier === 'SERIES' ? 2 : (tier === '2M' ? 4 : 8));
    const label = tier === '1M' ? '1 MATCH' : (tier === 'SERIES' ? 'SERIES OUT' : (tier === '2M' ? '2 MONTHS' : '6 MONTHS'));
    return { tier, cupMatches, label, reason };
  },

  /* ---------- BALANCED 3v3 BENCH MATCH ENGINE ---------- */
  buildBalanced3v3Sides(S: any, tid: string, fmtKey: 'T20' | 'TEST', scale: number, protectedSlotIdx = -1) {
    this.ensureState(S);
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    const seq = (S.campSeq[this.campKey(tid, fmtKey)] || 0);
    S.campSeq[this.campKey(tid, fmtKey)] = seq + 1;

    const healthyBench = roster.slice(11)
      .filter(p => this.getPState(S, p.id).inj === 0)
      .map(p => ({ ...this.getPlayerEffective(p, S, scale), isSparring: false }));

    let pool: any[] = [];
    if (healthyBench.length >= 6) {
      // Rotate out 1 player fairly if 7 healthy bench players exist, while keeping >=2 bowlers if possible
      const rotated = healthyBench.map((_, idx) => healthyBench[(idx + seq) % healthyBench.length]);
      const bowlers = rotated.filter(p => p.role === 'BWL' || p.role === 'STK' || p.role === 'AR' || p.bowl >= 52);
      const others = rotated.filter(p => !bowlers.includes(p));
      const picked: any[] = [];
      for (const bw of bowlers) { if (picked.length < 3) picked.push(bw); }
      for (const ot of others) { if (picked.length < 6) picked.push(ot); }
      for (const bw of bowlers) { if (!picked.includes(bw) && picked.length < 6) picked.push(bw); }
      pool = picked.slice(0, 6);
    } else {
      pool = [...healthyBench];
      // Supplement with healthy tail/reserve XI sparring partners so it is always 3v3
      for (let i = 10; i >= 0 && pool.length < 6; i--) {
        if (i === protectedSlotIdx) continue;
        const p = roster[i];
        if (!p || this.getPState(S, p.id).inj > 0) continue;
        pool.push({ ...this.getPlayerEffective(p, S, scale), isSparring: true });
      }
      // Emergency fallback if extreme injuries
      for (let i = 0; i < roster.length && pool.length < 6; i++) {
        const p = roster[i];
        if (!pool.some(x => x.id === p.id)) {
          pool.push({ ...this.getPlayerEffective(p, S, scale), isSparring: true });
        }
      }
    }

    // Evaluate all 10 unique 3v3 partitions of 6 players for optimal BAT / BWL / PWR balance
    const combos: [number[], number[]][] = [
      [[0, 1, 2], [3, 4, 5]], [[0, 1, 3], [2, 4, 5]], [[0, 1, 4], [2, 3, 5]], [[0, 1, 5], [2, 3, 4]],
      [[0, 2, 3], [1, 4, 5]], [[0, 2, 4], [1, 3, 5]], [[0, 2, 5], [1, 3, 4]],
      [[0, 3, 4], [1, 2, 5]], [[0, 3, 5], [1, 2, 4]], [[0, 4, 5], [1, 2, 3]]
    ];
    let bestDiff = 999999;
    let bestA = [pool[0], pool[1], pool[2]];
    let bestB = [pool[3], pool[4], pool[5]];

    combos.forEach(([idxA, idxB]) => {
      const a = idxA.map(k => pool[k]);
      const b = idxB.map(k => pool[k]);
      const sBatA = a.reduce((s, x) => s + x.bat, 0), sBatB = b.reduce((s, x) => s + x.bat, 0);
      const sBwlA = a.reduce((s, x) => s + x.bowl, 0), sBwlB = b.reduce((s, x) => s + x.bowl, 0);
      const sPwrA = a.reduce((s, x) => s + x.pwr, 0), sPwrB = b.reduce((s, x) => s + x.pwr, 0);
      const maxBwlA = Math.max(...a.map(x => x.bowl)), maxBwlB = Math.max(...b.map(x => x.bowl));
      const maxBatA = Math.max(...a.map(x => x.bat)), maxBatB = Math.max(...b.map(x => x.bat));
      const rolePen = (maxBwlA < 42 || maxBwlB < 42 ? 120 : 0) + (maxBatA < 45 || maxBatB < 45 ? 100 : 0);
      const diff = Math.abs(sBatA - sBatB) + Math.abs(sBwlA - sBwlB) + Math.abs(sPwrA - sPwrB) + rolePen;
      if (diff < bestDiff) {
        bestDiff = diff;
        bestA = a;
        bestB = b;
      }
    });

    const calcAvg = (side: any[]) => ({
      bat: Math.round(side.reduce((s, x) => s + x.bat, 0) / Math.max(1, side.length)),
      bowl: Math.round(side.reduce((s, x) => s + x.bowl, 0) / Math.max(1, side.length)),
      pwr: Math.round(side.reduce((s, x) => s + x.pwr, 0) / Math.max(1, side.length))
    });

    return { alpha: bestA, omega: bestB, alphaAvg: calcAvg(bestA), omegaAvg: calcAvg(bestB) };
  },

  sim3v3Innings(batSide: any[], bowlSide: any[], target: number | null, label: string) {
    const prevSHOTS = SHOTS, prevMODEL = SHOT_MODEL;
    SHOTS = LIMITED_SHOTS; SHOT_MODEL = LIMITED_SHOT_MODEL;
    try {
      const batOrder = [...batSide].sort((a, b) => (b.bat * 0.65 + b.pwr * 0.35) - (a.bat * 0.65 + a.pwr * 0.35))
        .map(p => ({ ...p, r: 0, b: 0, f: 0, s: 0, out: 'not out', eye: 12 }));
      const bowlOrder = [...bowlSide].sort((a, b) => b.bowl - a.bowl)
        .map(p => ({ ...p, b: 0, r: 0, w: 0, dots: 0 }));

      // 5 overs (30 balls), 2 wickets = All Out (last batter cannot bat alone), bowlers share 2-2-1 overs
      const maxBalls = 30;
      const bowlPlan = [0, 1, 2, 0, 1];
      let runs = 0, wk = 0, balls = 0, str = 0, nst = 1, nextB = 2;

      while (balls < maxBalls && wk < 2 && (target === null || runs < target)) {
        const overIdx = Math.floor(balls / 6);
        const bi = bowlPlan[overIdx % bowlPlan.length];
        const btr = batOrder[str];
        const bwl = bowlOrder[bi];
        if (!btr || !bwl) break;

        const rem = maxBalls - balls;
        const req = target !== null ? ((target - runs) / Math.max(1, rem / 6)) : 9.2;
        const isTail = btr.bat < 48;
        const rnd = Math.random();
        let shot = 'PUSH';
        if (isTail && req < 13) shot = rnd < 0.55 ? 'PUSH' : (rnd < 0.85 ? 'SMASH' : 'STOP');
        else if (req > 11.5 || balls >= 18) shot = rnd < 0.45 ? 'LOFT' : (rnd < 0.86 ? 'SMASH' : 'PUSH');
        else shot = rnd < 0.42 ? 'PUSH' : (rnd < 0.74 ? 'SMASH' : (rnd < 0.92 ? 'LOFT' : 'STOP'));

        const pr = calcShotProbs(shot, { ...btr, eyeIn: btr.eye }, bwl, LIMITED_SHOT_MODEL);
        const ranges = rollRanges(pr);
        const roll = Math.floor(Math.random() * 10000) + 1;
        const hit = ranges.find(x => roll >= x.lo && roll <= x.hi)!;

        balls++; btr.b++; bwl.b++;
        if (hit.k === 'W') {
          wk++; bwl.w++; bwl.dots++;
          btr.out = `b ${bwl.name.split(' ').pop()}`;
          if (wk < 2 && nextB < 3) str = nextB++;
        } else {
          const r = hit.k as number;
          runs += r; btr.r += r; bwl.r += r;
          if (r === 4) btr.f++;
          if (r === 6) btr.s++;
          if (r === 0) bwl.dots++;
          btr.eye = Math.max(0, Math.min(100, btr.eye + LIMITED_SHOTS[shot].eye));
          if (r % 2 === 1) { const tmp = str; str = nst; nst = tmp; }
        }
        if (balls % 6 === 0) {
          const tmp = str; str = nst; nst = tmp;
        }
      }

      return {
        label,
        runs,
        wk,
        balls,
        bat: batOrder.map(b => ({ id: b.id, name: b.name, isSparring: !!b.isSparring, r: b.r, b: b.b, f: b.f, s: b.s, out: b.out })),
        bowl: bowlOrder.filter(bw => bw.b > 0).map(bw => ({ id: bw.id, name: bw.name, isSparring: !!bw.isSparring, b: bw.b, r: bw.r, w: bw.w, dots: bw.dots }))
      };
    } finally {
      SHOTS = prevSHOTS; SHOT_MODEL = prevMODEL;
    }
  },

  run3v3Session(
    S: any,
    tid: string,
    fmtKey: 'T20' | 'TEST',
    scale = 0.75,
    opts?: {
      myTeamId?: string;
      protectedIds?: Set<string>;
      protectedSlotIdx?: number;
      journeyRound?: number;
      seriesId?: string;
      notifyToast?: boolean;
      stamp?: string;
    }
  ) {
    this.ensureState(S);
    const focus = this.getFocus(S, tid);
    const stamp = opts?.stamp || `${fmtKey} 3v3 Camp`;
    const { alpha, omega, alphaAvg, omegaAvg } = this.buildBalanced3v3Sides(S, tid, fmtKey, scale, opts?.protectedSlotIdx ?? -1);

    const alphaBatsFirst = Math.random() < 0.5;
    const firstSide = alphaBatsFirst ? alpha : omega;
    const secondSide = alphaBatsFirst ? omega : alpha;
    const firstLbl = alphaBatsFirst ? 'CAMP ALPHA III' : 'CAMP OMEGA III';
    const secondLbl = alphaBatsFirst ? 'CAMP OMEGA III' : 'CAMP ALPHA III';

    const i1 = this.sim3v3Innings(firstSide, secondSide, null, firstLbl);
    const i2 = this.sim3v3Innings(secondSide, firstSide, i1.runs + 1, secondLbl);
    const alphaInn = alphaBatsFirst ? i1 : i2;
    const omegaInn = alphaBatsFirst ? i2 : i1;

    let winner: 'ALPHA' | 'OMEGA' = 'ALPHA';
    let resultTxt = '';
    if (i2.runs > i1.runs) {
      winner = alphaBatsFirst ? 'OMEGA' : 'ALPHA';
      const wl = 2 - i2.wk;
      resultTxt = `${secondLbl} WON BY ${wl} WKT${wl === 1 ? '' : 'S'}`;
    } else if (i1.runs > i2.runs) {
      winner = alphaBatsFirst ? 'ALPHA' : 'OMEGA';
      const rm = i1.runs - i2.runs;
      resultTxt = `${firstLbl} WON BY ${rm} RUN${rm === 1 ? '' : 'S'}`;
    } else {
      winner = Math.random() < 0.5 ? 'ALPHA' : 'OMEGA';
      resultTxt = `${winner === 'ALPHA' ? 'CAMP ALPHA III' : 'CAMP OMEGA III'} WON SUPER BALL`;
    }

    // Score each player's 3v3 impact to determine MVP and +/- performance upgrades
    const allParticipants = [...alpha, ...omega];
    const perfMap: Record<string, { bat?: any; bowl?: any; mvpScore: number }> = {};
    allParticipants.forEach(p => { perfMap[p.id] = { mvpScore: 0 }; });
    [i1, i2].forEach(inn => {
      inn.bat.forEach((b: any) => {
        if (!perfMap[b.id]) perfMap[b.id] = { mvpScore: 0 };
        perfMap[b.id].bat = b;
        perfMap[b.id].mvpScore += b.r * 1.4 + b.s * 3 + b.f * 1.5;
      });
      inn.bowl.forEach((bw: any) => {
        if (!perfMap[bw.id]) perfMap[bw.id] = { mvpScore: 0 };
        perfMap[bw.id].bowl = bw;
        const econ = bw.b > 0 ? bw.r / (bw.b / 6) : 8;
        perfMap[bw.id].mvpScore += bw.w * 20 + Math.max(-5, (8.5 - econ) * 2);
      });
    });

    let mvpPlayer: any = null;
    let bestMvp = -999;
    allParticipants.forEach(p => {
      if (p.isSparring || opts?.protectedIds?.has(p.id)) return;
      const sc = perfMap[p.id]?.mvpScore ?? -999;
      if (sc > bestMvp) { bestMvp = sc; mvpPlayer = p; }
    });

    const changes: any[] = [];
    const stars: string[] = [];
    const drops: string[] = [];

    allParticipants.forEach(p => {
      if (p.isSparring || opts?.protectedIds?.has(p.id)) return;
      const pst = this.getPState(S, p.id);
      const pm = perfMap[p.id] || {};
      const bt = pm.bat;
      const bw = pm.bowl;
      let dBat = 0, dBowl = 0, dPwr = 0;
      const perfBits: string[] = [];

      if (bt && (bt.b > 0 || bt.r > 0)) {
        const sr = bt.b > 0 ? (bt.r / bt.b) * 100 : 0;
        perfBits.push(`${bt.r}(${bt.b})`);
        if (bt.r >= 32 && sr >= 155) { dBat += 2; dPwr += 2; }
        else if (bt.r >= 22 || (bt.r >= 16 && sr >= 145)) { dBat += 2; dPwr += 1; }
        else if (bt.r >= 11 && sr >= 110) { dBat += 1; if (bt.s >= 1 || sr >= 145) dPwr += 1; }
        else if ((bt.b >= 7 && bt.r <= 4) || (bt.r === 0 && bt.out !== 'not out' && bt.b >= 2)) {
          if (focus !== 'RECOVERY') {
            dBat -= 1;
            if (bt.r === 0 && bt.b >= 3) dPwr -= 1;
          }
        }
        if (focus === 'BATTING' && bt.r >= 15) dBat += 1;
      }

      if (bw && bw.b > 0) {
        const econ = bw.r / (bw.b / 6);
        perfBits.push(`${bw.w}/${bw.r}`);
        if (bw.w >= 2 || (bw.w >= 1 && bw.b >= 12 && econ <= 6.0)) {
          dBowl += 2;
          if (bw.w >= 2 && econ <= 7.0) dPwr += 1;
        } else if (bw.w === 1 || (bw.b >= 12 && econ <= 7.5)) {
          dBowl += 1;
        } else if (bw.b >= 6 && bw.w === 0 && econ >= 12.5) {
          if (focus !== 'RECOVERY') dBowl -= 1;
        }
        if (focus === 'BOWLING' && (bw.w >= 1 || econ <= 7.0)) dBowl += 1;
      }

      if (mvpPlayer && mvpPlayer.id === p.id) {
        if (focus === 'BALANCED') {
          if (p.role === 'BWL' || p.role === 'STK') dBowl += 1;
          else if (p.role === 'AR') { dBat += 1; dBowl += 1; }
          else { dBat += 1; dPwr += 1; }
        } else {
          dPwr += 1;
        }
      }

      pst.batBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.batBoost + dBat));
      pst.bowlBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.bowlBoost + dBowl));
      pst.pwrBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.pwrBoost + dPwr));

      const after = this.getPlayerEffective(p, S, scale);
      const deltaTxtParts: string[] = [];
      if (dBat !== 0) deltaTxtParts.push(`${dBat > 0 ? '+' : ''}${dBat} BAT`);
      if (dBowl !== 0) deltaTxtParts.push(`${dBowl > 0 ? '+' : ''}${dBowl} BWL`);
      if (dPwr !== 0) deltaTxtParts.push(`${dPwr > 0 ? '+' : ''}${dPwr} PWR`);
      pst.lastTxt = deltaTxtParts.length
        ? `3v3: ${deltaTxtParts.join(' ')}`
        : `3v3: ${perfBits.join(' & ') || 'Net Practice'}`;

      const net = dBat + dBowl + dPwr;
      if (net >= 2) stars.push(`${p.name} (${perfBits.join(' & ')})`);
      else if (net < 0) drops.push(`${p.name} (${perfBits.join(' & ')})`);

      changes.push({
        id: p.id,
        name: p.name,
        role: p.role,
        isMvp: mvpPlayer?.id === p.id,
        dBat, dBowl, dPwr, net,
        batAfter: after.bat,
        bowlAfter: after.bowl,
        pwrAfter: after.pwr,
        perfTxt: perfBits.join(' & ') || 'Fielding'
      });
    });

    // Very Low Chance Training Nets Injury during 3v3 (~1.5% / ~0.8% on Recovery)
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    const curInj = roster.filter(pl => this.getPState(S, pl.id).inj > 0).length;
    const netsInjProb = focus === 'RECOVERY' ? 0.008 : 0.015;
    const injuries: any[] = [];
    if (curInj < 2 && Math.random() < netsInjProb) {
      const benchCands = allParticipants.filter(pl => !pl.isSparring && !opts?.protectedIds?.has(pl.id) && this.getPState(S, pl.id).inj === 0);
      if (benchCands.length) {
        const victim = benchCands[Math.floor(Math.random() * benchCands.length)];
        const vp = this.getPState(S, victim.id);
        const rolled = this.rollInjury(fmtKey === 'TEST', true);
        vp.injTier = rolled.tier;
        vp.injReason = rolled.reason;
        vp.injLabel = rolled.label;
        if (typeof opts?.journeyRound === 'number') {
          vp.inj = 1;
          if (rolled.tier === 'SERIES') vp.releaseSeries = opts.seriesId || '';
          else if (rolled.tier === '2M') vp.releaseRound = opts.journeyRound + 2;
          else if (rolled.tier === '6M') vp.releaseRound = opts.journeyRound + 6;
        } else {
          vp.inj = rolled.cupMatches;
        }
        vp.lastTxt = `🏥 ${rolled.reason} (${rolled.label})`;
        injuries.push({ id: victim.id, name: victim.name, tier: rolled.tier, label: rolled.label, reason: rolled.reason });
        this.pushLog(S, {
          team: tid, fmt: fmtKey, kind: 'inj',
          headline: `${getTeamMeta(tid).short}: ${victim.name} injured in 3v3 Camp`,
          detail: `${rolled.reason} — Out for ${rolled.label}`,
          badge: rolled.label,
          stamp
        });
        if (opts?.notifyToast && tid === opts?.myTeamId) {
          setTimeout(() => showToast(`🏥 3v3 Camp Injury: ${victim.name} out ${rolled.label} (${rolled.reason})`), 500);
        }
      }
    }

    // Power-based automatic replacement into Playing XI
    const promoRes = this.autoPromoteBestBench(S, tid, fmtKey, scale, {
      myTeamId: opts?.myTeamId,
      protectedSlotIdx: tid === opts?.myTeamId ? (opts?.protectedSlotIdx ?? -1) : -1,
      promoteBest: true,
      notifyToast: opts?.notifyToast,
      stamp
    });

    // Structured Camp News for the 3v3 session
    if (mvpPlayer) {
      const mvpChg = changes.find(c => c.id === mvpPlayer.id);
      this.pushLog(S, {
        team: tid, fmt: fmtKey, kind: 'star',
        headline: `${getTeamMeta(tid).short} 3v3 Star: ${mvpPlayer.name} (${mvpChg?.perfTxt || 'MVP'})`,
        detail: `${resultTxt} · Camp gains: ${[mvpChg?.dBat ? `${mvpChg.dBat > 0 ? '+' : ''}${mvpChg.dBat} BAT` : '', mvpChg?.dBowl ? `${mvpChg.dBowl > 0 ? '+' : ''}${mvpChg.dBowl} BWL` : '', mvpChg?.dPwr ? `${mvpChg.dPwr > 0 ? '+' : ''}${mvpChg.dPwr} PWR` : ''].filter(Boolean).join(' ') || 'Steady'}`,
        badge: mvpChg && mvpChg.net > 0 ? `+${mvpChg.net} OVR` : '3v3 MVP',
        stamp
      });
    } else {
      this.pushLog(S, {
        team: tid, fmt: fmtKey, kind: 'match3v3',
        headline: `${getTeamMeta(tid).short}: ${resultTxt}`,
        detail: `Balanced 3v3 Bench Match (${fmtKey})`,
        badge: '3v3 CAMP',
        stamp
      });
    }
    if (drops.length) {
      this.pushLog(S, {
        team: tid, fmt: fmtKey, kind: 'drop',
        headline: `${getTeamMeta(tid).short} 3v3 Dip: ${drops[0]}`,
        detail: `Lost stats in 3v3 camp simulation`,
        badge: '-FORM',
        stamp
      });
    }

    const report = {
      team: tid,
      fmt: fmtKey,
      focus,
      stamp,
      alphaAvg,
      omegaAvg,
      alphaInn,
      omegaInn,
      winner,
      resultTxt,
      mvp: mvpPlayer ? { id: mvpPlayer.id, name: mvpPlayer.name, perfTxt: changes.find(c => c.id === mvpPlayer.id)?.perfTxt || '' } : null,
      changes,
      injuries,
      promotions: [...promoRes.subs, ...promoRes.promos]
    };

    const ck = this.campKey(tid, fmtKey);
    S.campDone[ck] = true;
    S.campReports[ck] = report;
    return report;
  },

  processPostMatch(
    S: any,
    opts: {
      teamA: string;
      teamB: string;
      fmtKey: 'T20' | 'TEST';
      scale: number;
      xiIds: Set<string>;
      matchBat: Record<string, { r: number; b: number }>;
      matchBowl: Record<string, { w: number; r: number; b: number }>;
      potmName: string;
      myTeamId: string;
      journeyRound?: number;
      seriesId?: string;
      protectedIds?: Set<string>;
      protectedSlotIdx?: number;
      notifyToast?: boolean;
      stamp?: string;
    }
  ) {
    this.ensureState(S);
    const { teamA, teamB, fmtKey, scale, xiIds, matchBat, matchBowl, potmName, myTeamId, journeyRound, seriesId, protectedIds, protectedSlotIdx, notifyToast, stamp } = opts;
    const newsStamp = stamp || (typeof journeyRound === 'number' ? `R${journeyRound} ${fmtKey}` : `${fmtKey} Cup`);

    // 1. Heal injured players who sat out (clears any legacy injuries cleanly)
    [teamA, teamB].forEach(tid => {
      this.getBaseRoster(S, tid, fmtKey).forEach(pl => {
        const pst = this.getPState(S, pl.id);
        if (pst.inj <= 0 || xiIds.has(pl.id)) return;
        let healed = false;
        if (typeof journeyRound === 'number') {
          if (pst.injTier === '1M') {
            pst.inj = Math.max(0, pst.inj - 1);
            if (pst.inj === 0) healed = true;
          } else if (pst.injTier === 'SERIES') {
            if (!pst.releaseSeries || (seriesId && seriesId !== pst.releaseSeries)) {
              pst.inj = 0;
              healed = true;
            }
          } else {
            if (journeyRound >= (pst.releaseRound || journeyRound + 1)) {
              pst.inj = 0;
              healed = true;
            }
          }
        } else {
          pst.inj = Math.max(0, pst.inj - 1);
          if (pst.inj === 0) healed = true;
        }
        if (healed) {
          pst.injTier = '';
          pst.injReason = '';
          pst.injLabel = '';
          delete pst.releaseRound;
          delete pst.releaseSeries;
          pst.lastTxt = 'Recovered & Fit';
        }
      });
    });

    // 2. Match XI performance boosts (+ green / - red)
    [teamA, teamB].forEach(tid => {
      const roster = this.getRosterPlayers(S, tid, fmtKey);
      let topStarTxt = '';
      let topStarScore = 0;

      roster.forEach(pl => {
        if (protectedIds?.has(pl.id)) return;
        const pst = this.getPState(S, pl.id);

        if (xiIds.has(pl.id)) {
          const bt = matchBat[pl.id];
          const bw = matchBowl[pl.id];
          let dBat = 0, dPwr = 0, dBowl = 0;

          if (bt && (bt.b > 0 || bt.r > 0)) {
            const sr = bt.b > 0 ? (bt.r / bt.b) * 100 : 0;
            if (fmtKey === 'T20') {
              if (bt.r >= 70) { dBat += 3; dPwr += 3; }
              else if (bt.r >= 45) { dBat += 2; dPwr += 2; }
              else if (bt.r >= 28 || (bt.r >= 18 && sr >= 150)) { dBat += 1; dPwr += 1; }
              else if (bt.b >= 10 && bt.r <= 5 && (pl.role === 'OPN' || pl.role === 'MID' || pl.role === 'AR')) {
                dBat -= 1; dPwr -= 1;
              }
            } else {
              if (bt.r >= 120) { dBat += 4; dPwr += 3; }
              else if (bt.r >= 65) { dBat += 2; dPwr += 2; }
              else if (bt.r >= 38) { dBat += 1; dPwr += 1; }
              else if (bt.b >= 30 && bt.r <= 14 && (pl.role === 'OPN' || pl.role === 'MID')) {
                dBat -= 1; dPwr -= 1;
              }
            }
          }
          if (bw && bw.b > 0) {
            const econ = bw.r / (bw.b / 6);
            if (fmtKey === 'T20') {
              if (bw.w >= 4) dBowl += 4;
              else if (bw.w >= 2) dBowl += 2;
              else if (bw.b >= 18 && econ <= 6.2) dBowl += 1;
              else if (bw.b >= 18 && bw.w === 0 && econ >= 11.2) dBowl -= 1;
            } else {
              if (bw.w >= 6) dBowl += 4;
              else if (bw.w >= 4) dBowl += 2;
              else if (bw.w >= 2 && econ <= 3.3) dBowl += 1;
              else if (bw.b >= 96 && bw.w === 0 && econ >= 4.6) dBowl -= 1;
            }
          }
          if (potmName && pl.name === potmName) {
            if (pl.role === 'BWL' || pl.role === 'STK') dBowl += 2;
            else if (pl.role === 'AR') { dBat += 1; dBowl += 1; dPwr += 1; }
            else { dBat += 2; dPwr += 1; }
          }

          pst.batBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.batBoost + dBat));
          pst.bowlBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.bowlBoost + dBowl));
          pst.pwrBoost = Math.max(this.MIN_BOOST, Math.min(this.MAX_BOOST, pst.pwrBoost + dPwr));

          const net = dBat + dBowl + dPwr;
          if (net > topStarScore) {
            topStarScore = net;
            const bits = [bt ? `${bt.r}(${bt.b})` : '', bw ? `${bw.w}/${bw.r}` : ''].filter(Boolean).join(' & ');
            topStarTxt = `${pl.name} (${bits}) +${net} OVR`;
          }
          const parts: string[] = [];
          if (dBat !== 0) parts.push(`${dBat > 0 ? '+' : ''}${dBat} BAT`);
          if (dBowl !== 0) parts.push(`${dBowl > 0 ? '+' : ''}${dBowl} BWL`);
          if (dPwr !== 0) parts.push(`${dPwr > 0 ? '+' : ''}${dPwr} PWR`);
          pst.lastTxt = parts.join(' ') || 'Steady Match';
        }
      });

      if (topStarScore >= 3 && topStarTxt) {
        this.pushLog(S, {
          team: tid, fmt: fmtKey, kind: 'star',
          headline: `${getTeamMeta(tid).short} Match Star: ${topStarTxt}`,
          detail: `Boosted in ${fmtKey} official match`,
          badge: `+${topStarScore} OVR`,
          stamp: newsStamp
        });
      }

      this.autoPromoteBestBench(S, tid, fmtKey, scale, {
        myTeamId,
        protectedSlotIdx: tid === myTeamId ? protectedSlotIdx : -1,
        promoteBest: true,
        notifyToast,
        stamp: newsStamp
      });
    });
  },

  newsIcon(kind: CampNewsKind) {
    if (kind === 'star') return uiIcon('star', 13);
    if (kind === 'drop') return uiIcon('chart', 13);
    if (kind === 'promo' || kind === 'sub') return uiIcon('swap', 13);
    if (kind === 'inj') return uiIcon('med', 13);
    if (kind === 'heal') return uiIcon('check', 13);
    return uiIcon('bat', 13);
  },

  newsRowHtml(item: CampNewsEntry) {
    const kind = item.kind || 'match3v3';
    const hl = item.headline || item.txt || '';
    const dt = item.detail || '';
    const bCls = (kind === 'star' || kind === 'heal') ? 'up' : (kind === 'inj' || kind === 'drop' ? 'dn' : (kind === 'match3v3' ? 'gold' : ''));
    const bTxt = item.badge || (kind === 'inj' ? 'INJURED' : (kind === 'promo' ? 'XI SWAP' : (kind === 'heal' ? 'FIT' : 'CAMP')));
    return `
      <div class="camp-log-item ${kind}">
        <span class="ui-ico" style="color:#7dd3fc;">${this.newsIcon(kind)}</span>
        <div class="camp-log-main">
          <b>${hl}</b>
          ${dt ? `<small>${dt}${item.stamp ? ` · ${item.stamp}` : ''}</small>` : (item.stamp ? `<small>${item.stamp}</small>` : '')}
        </div>
        <span class="camp-news-badge ${bCls}">${bTxt}</span>
      </div>
    `;
  },

  roleLabel(idx: number): string {
    if (idx <= 1) return 'OPENER';
    if (idx === 2) return 'TOP ORDER';
    if (idx <= 4) return 'MIDDLE ORDER';
    if (idx <= 6) return 'ALL-ROUNDER';
    if (idx <= 8) return 'BOWLER';
    if (idx <= 10) return 'OPEN BOWL';
    return 'RESERVE';
  },

  _arrangeCricketXI(xiPool: Player[], reserves: Player[], S: any, scale: number, protectedSlotIdx = -1): Player[] {
    const slots: (Player | null)[] = new Array(11).fill(null);
    const pool = [...xiPool];
    if (protectedSlotIdx >= 0 && protectedSlotIdx < 11 && pool[protectedSlotIdx]) {
      slots[protectedSlotIdx] = pool[protectedSlotIdx];
      pool.splice(protectedSlotIdx, 1);
    }

    const effMap = new Map<string, ReturnType<typeof TrainingCamp.getPlayerEffective>>();
    const eff = (p: Player) => {
      if (!effMap.has(p.id)) effMap.set(p.id, this.getPlayerEffective(p, S, scale));
      return effMap.get(p.id)!;
    };

    const pickOne = (prefRoles: PlayerRole[], scoreFn: (p: Player) => number): Player | null => {
      if (!pool.length) return null;
      const preferred = pool.filter(p => prefRoles.includes(p.role));
      const cands = preferred.length ? preferred : pool;
      cands.sort((a, b) => scoreFn(b) - scoreFn(a));
      const chosen = cands[0];
      const idx = pool.findIndex(x => x.id === chosen.id);
      if (idx >= 0) pool.splice(idx, 1);
      return chosen;
    };

    // #1-#2 Openers
    [0, 1].forEach(si => {
      if (!slots[si]) slots[si] = pickOne(['OPN'], p => { const e = eff(p); return e.bat * 0.65 + e.pwr * 0.35; });
    });
    // #3-#5 Top & Middle Order
    [2, 3, 4].forEach(si => {
      if (!slots[si]) slots[si] = pickOne(['MID', 'OPN'], p => { const e = eff(p); return e.bat * 0.68 + e.pwr * 0.32; });
    });
    // #6-#7 All-Rounders & Finishers
    [5, 6].forEach(si => {
      if (!slots[si]) slots[si] = pickOne(['AR', 'MID'], p => { const e = eff(p); return e.bat * 0.50 + e.bowl * 0.50 + e.pwr * 0.12; });
    });
    // #8-#11 Bowlers sorted ASCENDING by bowl so #10 & #11 are top 2 opening bowlers (extractBowlersFromXI reverses 5..10)
    const bwlSlots = [7, 8, 9, 10].filter(si => !slots[si]);
    const bwlPicks: Player[] = [];
    for (let k = 0; k < bwlSlots.length; k++) {
      const picked = pickOne(['BWL', 'STK', 'AR'], p => { const e = eff(p); return e.bowl * 0.85 + e.pwr * 0.10 + e.bat * 0.05; });
      if (picked) bwlPicks.push(picked);
    }
    bwlPicks.sort((a, b) => {
      const ea = eff(a), eb = eff(b);
      return (ea.bowl - eb.bowl) || (eb.bat - ea.bat);
    });
    bwlSlots.forEach((si, idx) => {
      if (bwlPicks[idx]) slots[si] = bwlPicks[idx];
    });
    for (let si = 0; si < 11; si++) {
      if (!slots[si] && pool.length) slots[si] = pool.shift()!;
    }

    const sortedRest = [...reserves, ...pool].sort((a, b) => {
      const ea = eff(a), eb = eff(b);
      return eb.pwrRating - ea.pwrRating;
    });
    return [...(slots.filter(Boolean) as Player[]), ...sortedRest];
  },

  orderCricketXI(S: any, tid: string, fmtKey: 'T20' | 'TEST', scale = 1.0, protectedSlotIdx = -1) {
    this.ensureState(S);
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    const ordered = this._arrangeCricketXI(roster.slice(0, 11), roster.slice(11), S, scale, protectedSlotIdx);
    if (!S.rosters[tid]) S.rosters[tid] = {};
    S.rosters[tid][fmtKey] = ordered.map(p => p.id);
    return ordered;
  },

  buildBestCricketXI(S: any, tid: string, fmtKey: 'T20' | 'TEST', scale = 1.0, protectedSlotIdx = -1) {
    this.ensureState(S);
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    const locked = (protectedSlotIdx >= 0 && protectedSlotIdx < 11 && roster[protectedSlotIdx]) ? roster[protectedSlotIdx] : null;
    const pool = roster.filter((_, idx) => !(locked && idx === protectedSlotIdx));
    const healthy = pool.filter(p => this.getPState(S, p.id).inj === 0);
    const injured = pool.filter(p => this.getPState(S, p.id).inj > 0);

    const eff = (p: Player) => this.getPlayerEffective(p, S, scale);
    const needCount = locked ? 10 : 11;
    const pickedXI: Player[] = [];
    const used = new Set<string>();

    const grab = (pref: PlayerRole[], scoreFn: (p: Player) => number, cnt: number) => {
      const candidates = healthy.filter(p => !used.has(p.id) && pref.includes(p.role)).sort((a, b) => scoreFn(b) - scoreFn(a));
      for (const p of candidates) {
        if (pickedXI.length >= needCount || cnt <= 0) break;
        pickedXI.push(p);
        used.add(p.id);
        cnt--;
      }
    };

    const opnNeed = (protectedSlotIdx === 0 || protectedSlotIdx === 1) ? 1 : 2;
    const midNeed = (protectedSlotIdx >= 2 && protectedSlotIdx <= 4) ? 2 : 3;
    const arNeed = (protectedSlotIdx === 5 || protectedSlotIdx === 6) ? 1 : 2;
    const bwlNeed = Math.max(0, needCount - opnNeed - midNeed - arNeed);

    grab(['OPN'], p => { const e = eff(p); return e.bat * 0.65 + e.pwr * 0.35; }, opnNeed);
    grab(['MID', 'OPN'], p => { const e = eff(p); return e.bat * 0.68 + e.pwr * 0.32; }, midNeed);
    grab(['AR'], p => { const e = eff(p); return e.bat * 0.50 + e.bowl * 0.50 + e.pwr * 0.12; }, arNeed);
    grab(['BWL', 'STK', 'AR'], p => { const e = eff(p); return e.bowl * 0.85 + e.pwr * 0.10 + e.bat * 0.05; }, bwlNeed);

    const fallback = [...healthy, ...injured].filter(p => !used.has(p.id)).sort((a, b) => eff(b).pwrRating - eff(a).pwrRating);
    for (const p of fallback) {
      if (pickedXI.length >= needCount) break;
      pickedXI.push(p);
      used.add(p.id);
    }

    const preArr: Player[] = [...pickedXI];
    if (locked) preArr.splice(Math.min(protectedSlotIdx, preArr.length), 0, locked);
    const reserves = roster.filter(p => p.id !== locked?.id && !used.has(p.id));
    const ordered = this._arrangeCricketXI(preArr.slice(0, 11), reserves, S, scale, protectedSlotIdx);
    if (!S.rosters[tid]) S.rosters[tid] = {};
    S.rosters[tid][fmtKey] = ordered.map(p => p.id);
    return ordered;
  },

  renderCricketOrderCampHtml(opts: {
    S: any;
    tid: string;
    fmtKey: 'T20' | 'TEST';
    scale: number;
    isMine: boolean;
    selIdx: number | null;
    toolbarHtml: string;
    swapAttr: string;
    orderAttr: string;
    bestAttr: string;
  }) {
    const { S, tid, fmtKey, scale, isMine, selIdx, toolbarHtml, swapAttr, orderAttr, bestAttr } = opts;
    const roster = this.getRosterPlayers(S, tid, fmtKey);
    const selP = selIdx !== null ? roster[selIdx] : null;
    const teamShort = getTeamMeta(tid).short;

    const rowHtml = (p: Player, idx: number) => {
      const eff = this.getPlayerEffective(p, S, scale);
      const isSel = isMine && selIdx === idx;
      const rc = p.role === 'OPN' ? 'b-opn' : p.role === 'MID' ? 'b-mid' : p.role === 'AR' ? 'b-ar' : p.role === 'BWL' ? 'b-bwl' : 'b-stk';
      return `
        <div class="xi-cricket-row ${isMine ? 'clickable' : ''} ${isSel ? 'sel' : ''}" ${isMine ? `${swapAttr}="${idx}"` : ''}>
          <span class="xi-c-num">#${idx + 1}</span>
          <span class="xi-c-slot">${this.roleLabel(idx)}</span>
          <span class="xi-c-name">${p.name}</span>
          <span class="badge ${rc}">${p.role}</span>
          <span class="xi-c-stat">B ${eff.bat}</span>
          <span class="xi-c-stat">W ${eff.bowl}</span>
          <span class="xi-c-stat">P ${eff.pwr}</span>
          <span class="xi-c-stat">${fmtKey}</span>
          <span class="xi-c-ovr">OVR ${eff.pwrRating}</span>
        </div>
      `;
    };

    const groups = [
      { title: '#1–#2 OPENERS', note: 'New Ball & Powerplay Batters', items: roster.slice(0, 2).map((p, k) => ({ p, idx: k })) },
      { title: '#3–#5 TOP & MIDDLE ORDER', note: 'Innings Builders & Strike Rotators', items: roster.slice(2, 5).map((p, k) => ({ p, idx: 2 + k })) },
      { title: '#6–#7 ALL-ROUNDERS & FINISHERS', note: 'Death Batting & Support Bowling', items: roster.slice(5, 7).map((p, k) => ({ p, idx: 5 + k })) },
      { title: '#8–#11 BOWLING ATTACK', note: '#10 & #11 Open Bowling', items: roster.slice(7, 11).map((p, k) => ({ p, idx: 7 + k })) }
    ];
    const bench = roster.slice(11).map((p, k) => ({ p, idx: 11 + k }));
    if (bench.length) {
      groups.push({ title: `#12+ RESERVES & BENCH`, note: `${bench.length} Squad Reserves`, items: bench });
    }

    return `
      <div class="cup-sq-wrap">
        <div class="camp-soon-banner">
          <div>
            <div class="camp-soon-title ui-lbl">${uiIcon('camp', 14)} TRAINING CAMP — UPDATE COMING SOON</div>
            <div class="camp-soon-sub">Training drills &amp; upgrades are under rework for the next update. Manage ${teamShort} in cricket batting &amp; bowling order below.</div>
          </div>
          ${isMine ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-blue btn-sm" ${orderAttr}="1">${uiIcon('list', 11)} CRICKET ORDER XI</button>
              <button class="btn btn-green btn-sm" ${bestAttr}="1">${uiIcon('bolt', 11)} BEST FIT XI</button>
            </div>
          ` : ''}
        </div>
        ${toolbarHtml}
        ${selP ? `<div class="swap-banner"><span class="ui-lbl">${uiIcon('swap', 11)} Selected <b>#${selIdx! + 1} ${selP.name}</b> — tap any player to swap in ${teamShort}</span><button class="btn btn-dark btn-sm" ${swapAttr}="-1">CANCEL</button></div>` : ''}
        ${groups.map(g => g.items.length ? `
          <div class="xi-cricket-group">
            <div class="xi-cricket-hdr">
              <span>${g.title}</span>
              <span>${g.note}</span>
            </div>
            ${g.items.map(it => rowHtml(it.p, it.idx)).join('')}
          </div>
        ` : '').join('')}
      </div>
    `;
  }
};

function modeUtilBtnsHtml() {
  return `${MultiRoom.topCodePillHtml()}${RoomVoice.iconBtnsHtml(true)}<button class="icon-pill mini-util" data-action="open-save" title="Save &amp; Export">${uiIcon('save', 11)}</button><button class="icon-pill mini-util" data-action="toggle-sfx" title="Toggle Sound">${uiIcon(SoundFX.enabled ? 'soundOn' : 'soundOff', 11)}</button><button class="icon-pill mini-util" data-action="toggle-fs" title="Fullscreen">${uiIcon('fullscreen', 11)}</button>`;
}

const _viewRenderScrollCtx: Record<string, { ctx: string }> = {};

function renderWithScrollPreserve(root: HTMLElement, ctxKey: string, renderFn: () => void) {
  const rootId = root.id || 'root';
  const prev = _viewRenderScrollCtx[rootId];
  const saved: Record<string, { top: number; left: number }> = {};
  const canRestore = !!(prev && prev.ctx === ctxKey);
  const sel = '[data-scroll-id], .pc-main, .pc-sidebar, .lg-fs-body, .fs-body';
  if (canRestore) {
    root.querySelectorAll<HTMLElement>(sel).forEach((el, idx) => {
      const sid = el.dataset.scrollId || (el.classList.contains('pc-main') ? '__pc_main' : el.classList.contains('pc-sidebar') ? '__pc_side' : `__auto_${idx}`);
      if (el.scrollTop > 0 || el.scrollLeft > 0) {
        saved[sid] = { top: el.scrollTop, left: el.scrollLeft };
      }
    });
  }
  renderFn();
  _viewRenderScrollCtx[rootId] = { ctx: ctxKey };
  if (canRestore && Object.keys(saved).length) {
    const restore = () => {
      root.querySelectorAll<HTMLElement>(sel).forEach((el, idx) => {
        const sid = el.dataset.scrollId || (el.classList.contains('pc-main') ? '__pc_main' : el.classList.contains('pc-sidebar') ? '__pc_side' : `__auto_${idx}`);
        const pos = saved[sid];
        if (pos) {
          el.scrollTop = pos.top;
          el.scrollLeft = pos.left;
        }
      });
    };
    restore();
    requestAnimationFrame(restore);
  }
}

function renderPcShellHtml(opts: {
  teamId: string;
  title: string;
  kicker: string;
  kpis: { label: string; val: string; cls?: string }[];
  form?: string[];
  navItems: { id: string; label: string; count?: string; attr: string }[];
  activeTab: string;
  footHtml: string;
  mainKicker: string;
  topActionsHtml?: string;
  mainBodyHtml: string;
}) {
  const { teamId, title, kicker, kpis, form, navItems, activeTab, footHtml, mainKicker, topActionsHtml, mainBodyHtml } = opts;
  return `
    <div class="pc-shell">
      <aside class="pc-sidebar">
        <div class="pc-side-brand">
          ${shieldSVG(teamId, 34)}
          <div class="pc-side-brand-meta">
            <div class="pc-side-title">${title}</div>
            <div class="pc-side-kicker">${kicker}</div>
          </div>
        </div>
        <div class="pc-kpi-grid">
          ${kpis.map(k => `
            <div class="pc-kpi-box">
              <small>${k.label}</small>
              <b class="${k.cls || ''}">${k.val}</b>
            </div>
          `).join('')}
        </div>
        ${Array.isArray(form) ? `
          <div class="pc-form-row">
            <span class="pc-form-lbl">FORM</span>
            ${form.length
              ? form.map(f => `<span class="pc-form-chip ${f}">${f}</span>`).join('')
              : '<span style="font-size:10px;color:#64748b;font-weight:800;">--</span>'}
          </div>
        ` : ''}
        <nav class="pc-nav-list">
          ${navItems.map(n => `
            <button class="pc-nav-btn ${activeTab === n.id ? 'on' : ''}" ${n.attr}="${n.id}">
              <span>${n.label}</span>
              ${n.count !== undefined ? `<span class="pc-nav-cnt">${n.count}</span>` : ''}
            </button>
          `).join('')}
        </nav>
        <div class="pc-side-foot">${footHtml}</div>
      </aside>
      <main class="pc-main">
        <div class="pc-main-toputil">
          <span class="pc-main-kicker">${mainKicker}</span>
          <div class="pc-util-group">${topActionsHtml || ''}${modeUtilBtnsHtml()}</div>
        </div>
        ${mainBodyHtml}
      </main>
    </div>
  `;
}

function fmtInnScoreMini(inn: any, isTest = false): string {
  if (!inn) return '—';
  return `${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''}${!isTest && inn.balls ? ` (${fmtOv(inn.balls)})` : ''}`;
}

function renderSimResultCardHtml(opts: {
  a: string;
  b: string;
  myTeam: string;
  stage: string;
  res: { w: string | null; txt: string; potm?: string; inn?: any[] };
  cardAttr: string;
  nextAttr: string;
  nextLabel?: string;
}) {
  const { a, b, myTeam, stage, res, cardAttr, nextAttr, nextLabel } = opts;
  const isMeMatch = a === myTeam || b === myTeam;
  const isWin = !!(res.w && res.w === myTeam);
  const isLose = !!(res.w && isMeMatch && res.w !== myTeam);
  const cls = isWin ? 'win' : (isLose ? 'lose' : '');
  const tagTxt = isWin ? `${uiIcon('trophy', 10)} VICTORY` : (isLose ? `${uiIcon('close', 10)} DEFEAT` : (!res.w ? `${uiIcon('users', 10)} DRAW / TIE` : `${uiIcon('bolt', 10)} SIM RESULT`));
  const inns = res.inn || [];
  const hasSO = inns.some((x: any) => x.isSuperOver);
  const isTest = (!hasSO && inns.length > 2) || stage.includes('TEST') || stage.includes('WTC');
  const scoreFor = (tid: string) => {
    const teamInns = inns.filter((x: any) => x.id === tid);
    if (!teamInns.length) return '—';
    return teamInns.map((x: any) => {
      const base = fmtInnScoreMini(x, isTest);
      if (!x.isSuperOver) return base;
      const soTag = x.soRound && x.soRound > 1 ? `SO${x.soRound}` : 'SO';
      return `<span style="color:#fbbf24;">${soTag}: ${base}</span>`;
    }).join(' · ');
  };
  return `
    <div class="sim-res-card ${cls}">
      <div class="sim-res-top">
        <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="sim-res-tag ui-lbl">${tagTxt}</span>
          <span style="font-size:10px;font-weight:900;color:#94a3b8;">${stage}</span>
        </span>
        ${res.potm ? `<span class="sim-res-potm ui-lbl">${uiIcon('star', 10)} POTM: ${res.potm}</span>` : ''}
      </div>
      <div class="sim-res-mid">
        <div class="sim-res-teams">
          <div class="sim-res-side">
            ${shieldSVG(a, 24)}
            <div><b>${getTeamMeta(a).short}${MultiRoom.tag(a)}</b><small>${scoreFor(a)}</small></div>
          </div>
          <span style="font-family:var(--disp);font-size:13px;color:#64748b;">VS</span>
          <div class="sim-res-side">
            ${shieldSVG(b, 24)}
            <div><b>${getTeamMeta(b).short}${MultiRoom.tag(b)}</b><small>${scoreFor(b)}</small></div>
          </div>
        </div>
        <div class="sim-res-msg">${res.txt}</div>
        <div class="sim-res-acts">
          <button class="btn btn-blue btn-sm" ${cardAttr}>${uiIcon('chart', 11)} SCOREBOARD</button>
          <button class="btn btn-green btn-sm" ${nextAttr}>${nextLabel || `${uiIcon('play', 11)} NEXT MATCH`}</button>
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   MULTIPLAYER PRIVATE ROOMS (ONLINE LEAGUES & TOURNAMENTS OVER WEBSOCKETS)
   ========================================================================== */
function escHtmlStr(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ROOM_VOICE_ICE: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' }
];

const RoomVoice = {
  active: false,
  muted: false,
  roomCode: null as string | null,
  stream: null as MediaStream | null,
  peers: new Map<string, { pc: RTCPeerConnection; audio: HTMLAudioElement; pendingIce: RTCIceCandidateInit[] }>(),
  audioPoolEl: null as HTMLElement | null,

  ensureAudioPool(): HTMLElement {
    if (this.audioPoolEl && document.body.contains(this.audioPoolEl)) return this.audioPoolEl;
    const div = document.createElement('div');
    div.id = 'room-voice-audio-pool';
    div.style.display = 'none';
    document.body.appendChild(div);
    this.audioPoolEl = div;
    return div;
  },

  activeCount(): number {
    const members: any[] = MultiRoom.room?.members || [];
    return members.filter(m => m.connected && m.voiceActive).length;
  },

  innerHtml(compact = true): string {
    if (!MultiRoom.room || !MultiRoom.isHttpEnv()) return '';
    const cnt = this.activeCount();
    const cls = compact ? 'icon-pill mini-util' : 'btn btn-sm';
    const micBtn = this.active
      ? `<button class="${cls} room-voice-btn live" data-multi-act="room-voice-toggle" title="Leave Room Voice (${cnt} on mic)">${uiIcon('mic', 11)}${!compact ? ' ON MIC' : ''}${cnt > 0 ? `<span class="voice-cnt">${cnt}</span>` : ''}</button>`
      : `<button class="${cls} room-voice-btn ${cnt > 0 ? 'has-peers' : ''}" data-multi-act="room-voice-toggle" title="${cnt > 0 ? `${cnt} in Voice Chat — Click to Join` : 'Join Room Voice Chat'}">${uiIcon('mic', 11)}${!compact ? ' VOICE' : ''}${cnt > 0 ? `<span class="voice-cnt">${cnt}</span>` : ''}</button>`;
    const muteBtn = this.active
      ? `<button class="${cls} room-voice-mute ${this.muted ? 'muted' : ''}" data-multi-act="room-voice-mute" title="${this.muted ? 'Unmute Mic' : 'Mute Mic'}">${uiIcon(this.muted ? 'micOff' : 'soundOn', 11)}${!compact ? (this.muted ? ' MUTED' : ' LIVE') : ''}</button>`
      : '';
    return `${micBtn}${muteBtn}`;
  },

  iconBtnsHtml(compact = true): string {
    if (!MultiRoom.room || !MultiRoom.isHttpEnv()) return '';
    return `<span class="room-voice-wrap" data-voice-compact="${compact ? '1' : '0'}">${this.innerHtml(compact)}</span>`;
  },

  refreshUi() {
    document.querySelectorAll<HTMLElement>('.room-voice-wrap').forEach(wrap => {
      const compact = wrap.dataset.voiceCompact !== '0';
      wrap.innerHTML = this.innerHtml(compact);
    });
    if (ActiveView === 'match' && Match?.onlineRoomMode) {
      const bowlEl = document.getElementById('m-hdr-bowl');
      if (bowlEl && !bowlEl.querySelector('.room-voice-wrap')) renderMatch();
    }
  },

  removePeer(peerId: string) {
    const entry = this.peers.get(peerId);
    if (!entry) return;
    try { entry.pc.ontrack = null; entry.pc.onicecandidate = null; entry.pc.close(); } catch { /* ignore */ }
    try { entry.audio.srcObject = null; entry.audio.remove(); } catch { /* ignore */ }
    this.peers.delete(peerId);
  },

  async createPeer(peerId: string, initiateOffer: boolean) {
    if (!this.active || !this.stream || !peerId || peerId === MultiRoom.myId()) return null;
    const existing = this.peers.get(peerId);
    if (existing) return existing;

    const pc = new RTCPeerConnection({ iceServers: ROOM_VOICE_ICE });
    const audio = document.createElement('audio');
    audio.autoplay = true;
    (audio as any).playsInline = true;
    this.ensureAudioPool().appendChild(audio);

    const rec = { pc, audio, pendingIce: [] as RTCIceCandidateInit[] };
    this.peers.set(peerId, rec);

    this.stream.getTracks().forEach(track => pc.addTrack(track, this.stream!));

    pc.ontrack = (ev) => {
      const st = ev.streams?.[0] || new MediaStream([ev.track]);
      audio.srcObject = st;
      audio.play().catch(() => {});
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate && MultiRoom.connected) {
        MultiRoom.send({
          type: 'rtc_signal',
          targetId: peerId,
          signalType: 'ice',
          payload: ev.candidate.toJSON ? ev.candidate.toJSON() : ev.candidate
        });
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.removePeer(peerId);
      }
    };

    if (initiateOffer) {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        MultiRoom.send({
          type: 'rtc_signal',
          targetId: peerId,
          signalType: 'offer',
          payload: pc.localDescription
        });
      } catch {
        this.removePeer(peerId);
      }
    }
    return rec;
  },

  async toggleJoin() {
    if (!MultiRoom.room || !MultiRoom.isHttpEnv()) {
      showToast('Join an online room first to use Voice Chat.');
      return;
    }
    if (this.active) {
      this.stop(true);
      showToast('Left room voice chat');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof RTCPeerConnection === 'undefined') {
      showToast('Voice chat is not supported on this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      this.stream = stream;
      this.active = true;
      this.muted = false;
      this.roomCode = MultiRoom.room.code;

      const myId = MultiRoom.myId();
      const myMem = MultiRoom.me();
      if (myMem) { myMem.voiceActive = true; myMem.voiceMuted = false; }
      MultiRoom.send({ type: 'voice_join', muted: false });
      this.refreshUi();
      showToast('Voice chat connected');

      const members: any[] = MultiRoom.room.members || [];
      for (const m of members) {
        if (m.id && m.id !== myId && m.connected && m.voiceActive) {
          void this.createPeer(m.id, true);
        }
      }
    } catch {
      this.stop(false);
      showToast('Microphone permission denied');
    }
  },

  toggleMute() {
    if (!this.active || !this.stream) return;
    this.muted = !this.muted;
    this.stream.getAudioTracks().forEach(t => { t.enabled = !this.muted; });
    const myMem = MultiRoom.me();
    if (myMem) myMem.voiceMuted = this.muted;
    MultiRoom.send({ type: 'voice_mute', muted: this.muted });
    this.refreshUi();
    showToast(this.muted ? 'Mic muted' : 'Mic unmuted');
  },

  async handleSignal(msg: any) {
    const fromId = String(msg.fromId || '');
    const sigType = String(msg.signalType || '');
    const payload = msg.payload;
    if (!fromId || !this.active || !this.stream) return;

    try {
      if (sigType === 'offer' && payload) {
        const rec = await this.createPeer(fromId, false);
        if (!rec) return;
        const pc = rec.pc;
        if (pc.signalingState !== 'stable') {
          const myId = MultiRoom.myId() || '';
          const polite = myId > fromId;
          if (!polite) return;
          await pc.setLocalDescription({ type: 'rollback' } as any);
        }
        await pc.setRemoteDescription(new RTCSessionDescription(payload));
        while (rec.pendingIce.length) {
          const cand = rec.pendingIce.shift()!;
          await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
        }
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        MultiRoom.send({
          type: 'rtc_signal',
          targetId: fromId,
          signalType: 'answer',
          payload: pc.localDescription
        });
      } else if (sigType === 'answer' && payload) {
        const rec = this.peers.get(fromId);
        if (!rec) return;
        await rec.pc.setRemoteDescription(new RTCSessionDescription(payload));
        while (rec.pendingIce.length) {
          const cand = rec.pendingIce.shift()!;
          await rec.pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
        }
      } else if (sigType === 'ice' && payload) {
        const rec = this.peers.get(fromId);
        if (!rec) return;
        if (rec.pc.remoteDescription) {
          await rec.pc.addIceCandidate(new RTCIceCandidate(payload)).catch(() => {});
        } else {
          rec.pendingIce.push(payload);
        }
      }
    } catch {
      // Ignore transient WebRTC negotiation races cleanly
    }
  },

  syncRoom(room: any) {
    if (!room || (this.active && this.roomCode && room.code !== this.roomCode)) {
      this.stop(false);
      return;
    }
    const members: any[] = room.members || [];
    const activeIds = new Set(members.filter(m => m.connected && m.voiceActive).map(m => m.id));
    for (const pid of Array.from(this.peers.keys())) {
      if (!activeIds.has(pid)) this.removePeer(pid);
    }
    if (this.active) {
      const myId = MultiRoom.myId() || '';
      for (const m of members) {
        if (m.id && m.id !== myId && m.connected && m.voiceActive && !this.peers.has(m.id)) {
          if (myId < m.id) void this.createPeer(m.id, true);
        }
      }
    }
  },

  stop(notifyServer = true) {
    for (const pid of Array.from(this.peers.keys())) {
      this.removePeer(pid);
    }
    if (this.stream) {
      try { this.stream.getTracks().forEach(t => t.stop()); } catch { /* ignore */ }
      this.stream = null;
    }
    if (this.audioPoolEl) {
      try { this.audioPoolEl.remove(); } catch { /* ignore */ }
      this.audioPoolEl = null;
    }
    const wasActive = this.active;
    this.active = false;
    this.muted = false;
    this.roomCode = null;
    const myMem = MultiRoom.me();
    if (myMem) { myMem.voiceActive = false; myMem.voiceMuted = false; }
    if (notifyServer && wasActive && MultiRoom.connected && MultiRoom.room) {
      MultiRoom.send({ type: 'voice_leave' });
    }
    this.refreshUi();
  }
};

const MultiRoom = {
  SESSION_KEY: 'wc26_active_multi_session',
  SAVED_KEY: 'wc26_saved_online_rooms_v1',
  NAME_KEY: 'wc26_multi_player_name',

  ws: null as WebSocket | null,
  connected: false,
  connecting: false,
  connectStartedAt: 0,
  lastPongAt: 0,
  reconnectTimer: null as any,
  pingTimer: null as any,
  liveSyncTimer: null as any,
  lastWatchPushMs: 0,

  pvpTab: 'multi' as 'multi' | 'duel',
  room: null as any,
  savedRooms: [] as any[],
  joinCode: '',
  form: {
    name: '',
    kind: 'league' as 'league' | 'cup',
    leagueId: 'IPL' as LeagueId,
    cupMode: 'T20' as CupMode,
    mode: 'real' as 'real' | 'draft'
  },

  isHttpEnv(): boolean {
    return typeof window !== 'undefined' && window.location.protocol.startsWith('http');
  },

  loadSaved() {
    try {
      const savedName = localStorage.getItem(this.NAME_KEY);
      if (savedName) this.form.name = savedName;
      const raw = localStorage.getItem(this.SAVED_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) this.savedRooms = arr;
      }
      const sessRaw = localStorage.getItem(this.SESSION_KEY);
      if (sessRaw) {
        const sess = JSON.parse(sessRaw);
        if (sess?.name && !this.form.name) this.form.name = sess.name;
        if (sess?.code) this.joinCode = String(sess.code).toUpperCase();
      }
    } catch { /* ignore */ }
  },

  persistSaved() {
    try {
      localStorage.setItem(this.SAVED_KEY, JSON.stringify(this.savedRooms.slice(0, 15)));
    } catch { /* ignore */ }
  },

  setSession(code: string | null, name?: string) {
    try {
      if (name) localStorage.setItem(this.NAME_KEY, name);
      if (code && name) {
        localStorage.setItem(this.SESSION_KEY, JSON.stringify({ code, name }));
      } else {
        localStorage.removeItem(this.SESSION_KEY);
      }
    } catch { /* ignore */ }
  },

  getSession(): { code: string; name: string } | null {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed?.code && parsed?.name) ? parsed : null;
    } catch {
      return null;
    }
  },

  sendHeartbeatPing(forceReconnectIfDead = false) {
    const sess = this.getSession();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      if (forceReconnectIfDead && this.lastPongAt > 0 && Date.now() - this.lastPongAt > 40000) {
        try { this.ws.close(); } catch { /* ignore */ }
        this.connected = false;
        this.connecting = false;
        this.ensureConnected();
        return;
      }
      try {
        this.ws.send(JSON.stringify({
          type: 'ping',
          code: this.room?.code || sess?.code || null,
          name: this.me()?.name || sess?.name || null
        }));
      } catch {
        this.ensureConnected();
      }
    } else if (sess) {
      this.ensureConnected();
    }
  },

  ensureConnected() {
    if (!this.isHttpEnv()) return;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
      // Unblock stalled mobile CONNECTING sockets after 5 seconds
      if (Date.now() - this.connectStartedAt < 5000) return;
      try { this.ws.close(); } catch { /* ignore */ }
      this.ws = null;
      this.connecting = false;
    }
    if (this.connecting && Date.now() - this.connectStartedAt < 5000) return;
    this.connecting = true;
    this.connectStartedAt = Date.now();
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    try {
      const ws = new WebSocket(url);
      this.ws = ws;
      ws.onopen = () => {
        if (this.ws !== ws) return;
        const hadRoomBefore = !!this.room;
        this.connecting = false;
        this.connected = true;
        this.lastPongAt = Date.now();
        clearInterval(this.pingTimer);
        this.pingTimer = setInterval(() => this.sendHeartbeatPing(true), 12000);
        const sess = this.getSession();
        if (sess) {
          this.send({
            type: 'join_room',
            code: sess.code,
            name: sess.name,
            silent: hadRoomBefore && this.room?.code === sess.code
          });
        }
        if (ActiveView === 'pvp') this.renderLobby();
        this.syncChrome();
      };
      ws.onmessage = (ev) => {
        if (this.ws !== ws) return;
        this.lastPongAt = Date.now();
        this.connected = true;
        try {
          const msg = JSON.parse(String(ev.data));
          this.onMessage(msg);
        } catch { /* ignore */ }
      };
      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.ws = null;
        this.connecting = false;
        this.connected = false;
        clearInterval(this.pingTimer);
        this.pingTimer = null;
        if (ActiveView === 'pvp') this.renderLobby();
        if (this.getSession()) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = setTimeout(() => this.ensureConnected(), 1200);
        }
      };
      ws.onerror = () => {
        if (this.ws !== ws) return;
        this.connecting = false;
        this.connected = false;
      };
    } catch {
      this.connecting = false;
      this.connected = false;
    }
  },

  tryAutoReconnect() {
    if (!this.isHttpEnv()) return;
    const sess = this.getSession();
    if (sess) this.ensureConnected();
  },

  bindLifecycleHooks(): () => void {
    if (!this.isHttpEnv()) return () => {};
    const onResume = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (this.getSession() || ActiveView === 'pvp') {
        this.sendHeartbeatPing(true);
      }
    };
    const onFocusOrOnline = () => {
      if (this.getSession() || ActiveView === 'pvp') {
        this.sendHeartbeatPing(true);
      }
    };
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('focus', onFocusOrOnline);
    window.addEventListener('online', onFocusOrOnline);
    return () => {
      document.removeEventListener('visibilitychange', onResume);
      window.removeEventListener('focus', onFocusOrOnline);
      window.removeEventListener('online', onFocusOrOnline);
    };
  },

  send(payload: Record<string, any>): boolean {
    if (!this.isHttpEnv()) {
      showToast('Multiplayer requires running online server.');
      return false;
    }
    this.ensureConnected();
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      showToast('Connecting to multiplayer server… try again in a second.');
      return false;
    }
    this.ws.send(JSON.stringify(payload));
    return true;
  },

  isActive(): boolean {
    return !!(this.room && this.room.status === 'active' && this.room.gameState);
  },

  isCupActive(): boolean {
    return this.isActive() && this.room.kind === 'cup';
  },

  isLeagueActive(): boolean {
    return this.isActive() && this.room.kind === 'league';
  },

  myId(): string | null {
    return this.room?.youId || null;
  },

  me(): any | null {
    if (!this.room) return null;
    return (this.room.members || []).find((m: any) => m.id === this.room.youId) || null;
  },

  isHost(): boolean {
    return !!this.me()?.isHost;
  },

  myTeamId(): string | null {
    return this.me()?.teamId || null;
  },

  owner(tid: string): any | null {
    if (!this.room) return null;
    return (this.room.members || []).find((m: any) => m.teamId === tid) || null;
  },

  isHumanTeam(tid: string): boolean {
    return !!this.owner(tid);
  },

  tag(tid: string): string {
    if (!this.room) return '';
    const ow = this.owner(tid);
    if (!ow) return '';
    const isMe = ow.id === this.room.youId;
    const micIco = (ow.voiceActive && ow.connected)
      ? `<span class="tag-mic ${ow.voiceMuted ? 'muted' : ''}">${uiIcon(ow.voiceMuted ? 'micOff' : 'mic', 9)}</span>`
      : '';
    return ` <span class="ol-user-tag ${isMe ? 'me' : ''} ${ow.connected ? '' : 'offline'}">@${escHtmlStr(ow.name)}${micIco}${ow.connected ? '' : '·OFF'}</span>`;
  },

  teamOptionSuffix(tid: string): string {
    if (!this.room) return '';
    const ow = this.owner(tid);
    if (!ow) return '';
    return ow.id === this.room.youId ? ` (@${ow.name} · YOU)` : ` (@${ow.name})`;
  },

  topCodePillHtml(): string {
    if (!this.room) return '';
    const code = escHtmlStr(this.room.code);
    const title = this.room.status === 'active' ? 'ROOM' : 'LOBBY';
    return `<button class="online-code-pill" data-multi-act="copy-code" title="Copy Room Code (${code})">${uiIcon('lock', 10)} ${title} <b>${code}</b></button>`;
  },

  syncChrome() {
    const hdrPill = document.getElementById('hdr-room-pill');
    if (hdrPill) {
      if (this.room) {
        hdrPill.style.display = 'inline-flex';
        hdrPill.innerHTML = `${uiIcon('lock', 10)} ROOM <b>${escHtmlStr(this.room.code)}</b>`;
      } else {
        hdrPill.style.display = 'none';
      }
    }
    const menuBar = document.getElementById('menu-room-bar');
    if (menuBar) {
      if (this.room) {
        const myT = this.myTeamId();
        const tLabel = myT ? getTeamMeta(myT).short : 'LOBBY';
        const statusTxt = this.room.status === 'active'
          ? (this.room.kind === 'cup' ? 'ONLINE CUP' : `ONLINE ${this.room.leagueId}`)
          : 'WAITING IN LOBBY';
        menuBar.style.display = 'inline-flex';
        menuBar.innerHTML = `
          <span class="menu-room-bar">
            ${uiIcon('lock', 11)} ROOM <b style="color:#fbbf24;">${escHtmlStr(this.room.code)}</b> · ${escHtmlStr(statusTxt)} (${escHtmlStr(tLabel)})
            <button class="btn btn-green btn-sm" style="padding:2px 7px;font-size:9px;" data-multi-act="open-active-view">OPEN</button>
            <button class="btn btn-dark btn-sm" style="padding:2px 7px;font-size:9px;" data-multi-act="save-room">SAVE</button>
          </span>
        `;
      } else {
        menuBar.style.display = 'none';
      }
    }
  },

  copyCode() {
    if (!this.room?.code) return;
    navigator.clipboard?.writeText(this.room.code)
      .then(() => showToast(`Copied room code ${this.room.code}`))
      .catch(() => showToast(`Room Code: ${this.room.code}`));
  },

  buildRoomSnapshot(roomArg?: any) {
    const r = roomArg || this.room;
    if (!r || !r.gameState) return null;
    return {
      code: r.code,
      kind: r.kind,
      leagueId: r.leagueId,
      cupMode: r.cupMode,
      mode: r.mode,
      guessOn: false,
      members: (r.members || []).map((m: any) => ({
        id: m.id,
        name: m.name,
        teamId: m.teamId,
        isHost: !!m.isHost
      })),
      gameState: JSON.parse(JSON.stringify(r.gameState)),
      lastCompletedMatchN: r.lastCompletedMatchN ?? null,
      createdAt: r.createdAt || Date.now(),
      savedAt: Date.now()
    };
  },

  autoSyncSavedRoom() {
    if (!this.isActive()) return;
    const idx = this.savedRooms.findIndex((s: any) => s.code === this.room.code);
    if (idx >= 0) {
      const snap = this.buildRoomSnapshot(this.room);
      if (snap) {
        this.savedRooms[idx] = snap;
        this.persistSaved();
      }
    }
  },

  saveCurrentRoom(downloadJson = false) {
    const snap = this.buildRoomSnapshot();
    if (!snap) return showToast('Start the tournament first before saving.');
    const idx = this.savedRooms.findIndex((s: any) => s.code === snap.code);
    if (idx >= 0) this.savedRooms[idx] = snap;
    else this.savedRooms.unshift(snap);
    this.savedRooms = this.savedRooms.slice(0, 15);
    this.persistSaved();
    if (downloadJson) {
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wc26-room-${snap.code}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`Exported room ${snap.code}.json`);
    } else {
      showToast(`Saved online room ${snap.code} (${new Date(snap.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`);
    }
    if (ActiveView === 'pvp') this.renderLobby();
  },

  exportSavedByCode(code: string) {
    const snap = this.savedRooms.find((s: any) => s.code === code);
    if (!snap) return;
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wc26-room-${snap.code}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${snap.code}.json`);
  },

  deleteSavedRoom(code: string) {
    this.savedRooms = this.savedRooms.filter((s: any) => s.code !== code);
    this.persistSaved();
    this.renderLobby();
    showToast(`Deleted saved room ${code}`);
  },

  restoreSavedRoom(snap: any) {
    const name = this.form.name.trim();
    if (name.length < 2) return showToast('Enter your name at the top first (2+ chars).');
    this.send({ type: 'restore_room', name, snapshot: snap });
  },

  handleImportFile(e: any) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const snap = JSON.parse(String(reader.result || ''));
        if (!snap || !snap.gameState || !Array.isArray(snap.members)) {
          showToast('Invalid multiplayer room JSON file.');
          return;
        }
        const code = String(snap.code || `IMP${Math.floor(Math.random() * 90 + 10)}`).toUpperCase();
        snap.code = code;
        snap.savedAt = Date.now();
        const idx = this.savedRooms.findIndex((s: any) => s.code === code);
        if (idx >= 0) this.savedRooms[idx] = snap;
        else this.savedRooms.unshift(snap);
        this.persistSaved();
        this.renderLobby();
        showToast(`Imported room ${code}! Click RESTORE to host.`);
      } catch {
        showToast('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    if (e.target) e.target.value = '';
  },

  createRoom() {
    const name = this.form.name.trim();
    if (name.length < 2) return showToast('Enter your name (2+ characters).');
    localStorage.setItem(this.NAME_KEY, name);
    this.send({
      type: 'create_room',
      name,
      kind: this.form.kind,
      leagueId: this.form.leagueId,
      cupMode: this.form.cupMode,
      mode: this.form.mode,
      guessOn: false
    });
  },

  joinRoom() {
    const name = this.form.name.trim();
    const code = this.joinCode.trim().toUpperCase();
    if (name.length < 2) return showToast('Enter your name (2+ characters).');
    if (code.length < 4) return showToast('Enter the room code.');
    localStorage.setItem(this.NAME_KEY, name);
    this.send({ type: 'join_room', code, name });
  },

  leaveRoom() {
    if (!this.room) return;
    this.setSession(null);
    const oldWsOpen = this.ws && this.ws.readyState === WebSocket.OPEN;
    this.room = null;
    if (oldWsOpen) this.ws!.send(JSON.stringify({ type: 'leave_room' }));
    this.syncChrome();
    this.renderLobby();
  },

  updateConfig(patch: Partial<{ kind: 'league' | 'cup'; leagueId: LeagueId; cupMode: CupMode; mode: 'real' | 'draft' }>) {
    if (!this.room || !this.isHost() || this.room.status !== 'lobby') return;
    this.send({ type: 'update_config', ...patch });
  },

  claimTeam(tid: string) {
    if (!this.room || this.room.status !== 'lobby') return;
    this.send({ type: 'claim_team', teamId: tid });
  },

  startTournament() {
    if (!this.room || !this.isHost() || this.room.status !== 'lobby') return;
    const pool = this.room.kind === 'cup'
      ? [...TEAM_IDS]
      : [...LEAGUES_BY_ID[this.room.leagueId as LeagueId].teamIds];
    const used = new Set<string>(this.room.members.map((m: any) => m.teamId).filter(Boolean));
    const autoAssignments: { memberId: string; teamId: string }[] = [];
    const avail = pool.filter(id => !used.has(id));
    for (const m of this.room.members) {
      if (!m.teamId) {
        const assign = avail.shift();
        if (!assign) return showToast('Not enough teams for all players.');
        autoAssignments.push({ memberId: m.id, teamId: assign });
      }
    }
    const hostTid = this.myTeamId() || autoAssignments.find(a => a.memberId === this.room.youId)?.teamId || pool[0];
    let gameState: any;
    if (this.room.kind === 'cup') {
      gameState = Cup.buildInitialState(hostTid, this.room.cupMode as CupMode);
    } else {
      gameState = League.buildInitialState(this.room.leagueId as LeagueId, hostTid, this.room.mode as 'real' | 'draft');
    }
    this.send({ type: 'start_tournament', autoAssignments, gameState });
  },

  openActiveView() {
    if (!this.isActive()) return;
    if (this.room.kind === 'cup') {
      Cup.stop(false);
      Cup.mode = this.room.cupMode as CupMode;
      Cup.tab = 'hub';
      Cup.squadTeam = this.myTeamId() || this.room.gameState.me;
      switchView('cup');
    } else {
      League.stop(false);
      League.activeLeague = this.room.leagueId as LeagueId;
      League.setupMode = false;
      League.scoutView = null;
      League.tab = 'hub';
      League.campTeam = this.myTeamId() || this.room.gameState.me;
      switchView('league');
    }
  },

  buildMatchSnapshot() {
    if (!Match) return null;
    return {
      p1: Match.p1,
      p2: Match.p2,
      fmt: Match.fmt,
      isTest: !!Match.isTest,
      isOdi: !!Match.isOdi,
      maxOvers: Match.maxOvers,
      aiOnly: !!Match.aiOnly,
      isCup: !!Match.isCup,
      isPvp: !!Match.isPvp,
      cupMatch: Match.cupMatch || null,
      isLeague: !!Match.isLeague,
      leagueMatch: Match.leagueMatch || null,
      innIdx: Match.innIdx,
      innings: Match.innings,
      brk: Match.brk || null,
      waitDecision: !!Match.waitDecision,
      hero: Match.hero,
      lastShot: Match.lastShot || null,
      done: !!Match.done,
      guessOn: !!Match.guessOn,
      commLog: (Match.commLog || []).slice(0, 45),
      pick: Match.pick || null,
      result: Match.result || null,
      online: !!Match.online,
      rngSeed: Match.rngSeed || null,
      rngCalls: Match.rngCalls || 0,
      roomMatchN: Match.roomMatchN,
      roomKind: Match.roomKind
    };
  },

  applyMatchSnapshot(snap: any, spectate = true) {
    if (!snap) return;
    const isTest = !!snap.isTest;
    SHOTS = isTest ? TEST_SHOTS : LIMITED_SHOTS;
    SHOT_MODEL = isTest ? TEST_SHOT_MODEL : (snap.isOdi ? ODI_SHOT_MODEL : LIMITED_SHOT_MODEL);
    const restored: any = {
      ...JSON.parse(JSON.stringify(snap)),
      onlineRoomMode: true,
      spectate
    };
    if (snap.rngSeed) {
      const fn = mulberry32(snap.rngSeed);
      const steps = snap.rngCalls || 0;
      for (let i = 0; i < steps; i++) fn();
      restored.rng = fn;
    }
    Match = restored;
    if (!spectate && snap.online) {
      ON.me = this.myTeamId();
      ON.opp = snap.p1 === ON.me ? snap.p2 : snap.p1;
      ON.host = snap.p1 === ON.me;
      ON.quick = false;
      ON.room = this.makeRoomBridge();
    }
  },

  syncLiveMatchSnapshot(immediate = false) {
    if (!Match || !Match.onlineRoomMode || Match.spectate || !this.isActive() || !Match.roomMatchN) return;
    const sendNow = () => {
      this.liveSyncTimer = null;
      if (!Match || !Match.onlineRoomMode || Match.spectate || !this.isActive()) return;
      const snapshot = this.buildMatchSnapshot();
      this.send({ type: 'live_snapshot_sync', matchN: Match.roomMatchN, snapshot });
    };
    if (immediate) {
      clearTimeout(this.liveSyncTimer);
      sendNow();
      return;
    }
    if (!this.liveSyncTimer) {
      this.liveSyncTimer = setTimeout(sendNow, 180);
    }
  },

  commitLiveMatchResult(kind: 'league' | 'cup', matchN: number, nextState: any, toast: string) {
    clearTimeout(this.liveSyncTimer);
    this.liveSyncTimer = null;
    if (this.room) {
      this.room.gameState = nextState;
      this.room.liveMatch = null;
      this.room.lastCompletedMatchN = matchN;
      if (kind === 'league') League.lastSimId = matchN;
      else Cup.lastSimId = matchN;
    }
    this.send({
      type: 'live_match_commit',
      matchN,
      nextState,
      toast
    });
  },

  makeRoomBridge() {
    const self = this;
    return {
      emit(ev: string, data: any) {
        const snapshot = self.buildMatchSnapshot();
        self.send({
          type: 'h2h_ball_ev',
          ev,
          data,
          snapshot
        });
        return Promise.resolve();
      }
    };
  },

  launchH2hMatchFromStartData(sd: any) {
    if (!sd || !this.isActive()) return;
    const myTid = this.myTeamId();
    const isMine = myTid && (sd.p1 === myTid || sd.p2 === myTid);
    if (!isMine) {
      this.syncChrome();
      if (ActiveView === 'cup') Cup.render();
      else if (ActiveView === 'league') League.render();
      showToast(`🔴 Live H2H Match #${sd.matchN}: ${getTeamMeta(sd.p1).short} vs ${getTeamMeta(sd.p2).short}`);
      return;
    }
    clearTimeout(Cup.tm); clearTimeout(League.tm);
    Cup.live = null; League.live = null;
    TacCtx = null;
    const isCup = this.room.kind === 'cup';
    const isLeague = this.room.kind === 'league';
    const fxList = [...(this.room.gameState.fx || []), ...(this.room.gameState.po || [])];
    const mObj = fxList.find((x: any) => x.n === sd.matchN) || { n: sd.matchN, a: sd.p1, b: sd.p2, stg: isCup ? 'CUP' : 'LEAGUE' };
    ON.me = myTid;
    ON.opp = sd.p1 === myTid ? sd.p2 : sd.p1;
    ON.host = sd.p1 === myTid;
    ON.quick = false;
    ON.seq = 0;
    ON.room = this.makeRoomBridge();
    ON.pending = {
      seed: sd.seed,
      involved: !!sd.involved,
      roomMatch: true,
      roomKind: this.room.kind,
      matchN: sd.matchN
    };
    startMatch(
      sd.p1,
      sd.p2,
      sd.fmt,
      false,
      isCup,
      false,
      sd.batFirst,
      isCup ? { ...mObj, cupMode: this.room.cupMode } : null,
      false,
      null,
      isLeague,
      isLeague ? { ...mObj } : null
    );
  },

  openH2hTossFromRoom() {
    if (!this.room?.liveMatch || this.room.liveMatch.mode !== 'h2h') return;
    const lm = this.room.liveMatch;
    const myTid = this.myTeamId();
    if (myTid !== lm.teamA && myTid !== lm.teamB) return;
    if (Match && Match.onlineRoomMode && Match.roomMatchN === lm.matchN && !Match.done) return;
    TacCtx = null;
    const isCup = this.room.kind === 'cup';
    const isLeague = this.room.kind === 'league';
    const fmt = (isCup && this.room.cupMode === 'WTC') || (isLeague && LEAGUES_BY_ID[this.room.leagueId as LeagueId]?.kind === 'FC') ? 'TEST' : (isCup && this.room.cupMode === 'ODI' ? 'ODI' : 'OV20');
    const fxList = [...(this.room.gameState?.fx || []), ...(this.room.gameState?.po || [])];
    const mObj = fxList.find((x: any) => x.n === lm.matchN) || { n: lm.matchN, a: lm.teamA, b: lm.teamB, stg: 'MATCH' };
    openToss(
      lm.teamA,
      lm.teamB,
      fmt,
      isCup,
      false,
      isCup ? { ...mObj, cupMode: this.room.cupMode } : null,
      false,
      null,
      isLeague,
      isLeague ? { ...mObj } : null
    );
  },

  spectateActiveMatch() {
    if (!this.room?.liveMatch) return;
    const lm = this.room.liveMatch;
    if (lm.mode === 'watch_ai') {
      this.syncWatchFromRoom(true);
      return;
    }
    if (lm.snapshot) {
      this.applyMatchSnapshot(lm.snapshot, true);
      const navMatch = document.getElementById('nav-match');
      if (navMatch) navMatch.style.display = 'inline-block';
      switchView('match');
      renderMatch();
      showToast(`Spectating Match #${lm.matchN}`);
    } else {
      showToast('Match is setting up — waiting for 1st ball snapshot…');
    }
  },

  rejoinActiveMatch() {
    if (!this.room?.liveMatch) return;
    const lm = this.room.liveMatch;
    const myTid = this.myTeamId();
    if (!myTid || (myTid !== lm.teamA && myTid !== lm.teamB)) {
      this.spectateActiveMatch();
      return;
    }
    if (lm.mode === 'h2h') {
      if (lm.status === 'tactics') {
        const isCup = this.room.kind === 'cup';
        const isLeague = this.room.kind === 'league';
        const fmt = (isCup && this.room.cupMode === 'WTC') || (isLeague && LEAGUES_BY_ID[this.room.leagueId as LeagueId]?.kind === 'FC') ? 'TEST' : (isCup && this.room.cupMode === 'ODI' ? 'ODI' : 'OV20');
        const fxList = [...(this.room.gameState?.fx || []), ...(this.room.gameState?.po || [])];
        const mObj = fxList.find((x: any) => x.n === lm.matchN) || { n: lm.matchN, a: lm.teamA, b: lm.teamB, stg: 'MATCH' };
        const opp = myTid === lm.teamA ? lm.teamB : lm.teamA;
        openPreMatchTactics({ p1: myTid, p2: opp, fmt, isCup, isPvp: false, cupMatch: isCup ? { ...mObj, cupMode: this.room.cupMode } : null, isLeague, leagueMatch: isLeague ? { ...mObj } : null });
      } else if (lm.status === 'toss') {
        this.openH2hTossFromRoom();
      } else if (lm.status === 'playing' && lm.snapshot) {
        this.applyMatchSnapshot(lm.snapshot, false);
        const navMatch = document.getElementById('nav-match');
        if (navMatch) navMatch.style.display = 'inline-block';
        switchView('match');
        renderMatch();
      }
    } else if (lm.mode === 'user_cpu' && lm.snapshot) {
      this.applyMatchSnapshot(lm.snapshot, false);
      if (Match) Match.online = false;
      const navMatch = document.getElementById('nav-match');
      if (navMatch) navMatch.style.display = 'inline-block';
      switchView('match');
      renderMatch();
    }
  },

  syncWatchFromRoom(forceOpen = false) {
    if (!this.isActive() || !this.room.liveMatch || this.room.liveMatch.mode !== 'watch_ai') return;
    const lm = this.room.liveMatch;
    const ws = lm.watchState;
    if (!ws || lm.controllerId === this.myId()) return;
    const S = this.room.gameState;
    const m = [...(S.fx || []), ...(S.po || [])].find((x: any) => x.n === lm.matchN) || { n: lm.matchN, a: lm.teamA, b: lm.teamB, stg: 'LIVE' };
    const liveObj = {
      m,
      r: ws.result,
      stream: ws.stream || [],
      i: ws.i || 0,
      speed: ws.speed ?? 240,
      balls: ws.balls || [],
      log: ws.log || [],
      breakCard: ws.breakCard || null,
      isRemoteWatch: true
    };
    if (this.room.kind === 'cup') {
      Cup.mode = this.room.cupMode as CupMode;
      Cup.live = liveObj;
      if (forceOpen || ActiveView === 'cup') {
        if (ActiveView !== 'cup') switchView('cup');
        else Cup.render();
      }
    } else {
      League.activeLeague = this.room.leagueId as LeagueId;
      League.live = liveObj;
      if (forceOpen || ActiveView === 'league') {
        if (ActiveView !== 'league') switchView('league');
        else League.render();
      }
    }
  },

  onMessage(msg: any) {
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'pong') return;

    if (msg.type === 'room_error') {
      const text = String(msg.message || 'Multiplayer error');
      if (/not connected to any room/i.test(text)) {
        const sess = this.getSession();
        if (sess) {
          this.send({ type: 'join_room', code: sess.code, name: sess.name, silent: true });
          return;
        }
      }
      showToast(text);
      if (/not found|expired/i.test(text)) {
        this.setSession(null);
      }
      return;
    }

    if (msg.type === 'room_left') {
      RoomVoice.stop(false);
      this.setSession(null);
      this.room = null;
      this.syncChrome();
      if (ActiveView === 'pvp') this.renderLobby();
      return;
    }

    if (msg.type === 'rtc_signal') {
      void RoomVoice.handleSignal(msg);
      return;
    }

    if (msg.type === 'room_joined') {
      const sameActiveRoom = !!(msg.silent && this.room && this.room.code === msg.room?.code);
      this.room = msg.room;
      RoomVoice.syncRoom(this.room);
      const myMem = this.me();
      if (myMem) this.setSession(this.room.code, myMem.name);
      this.syncChrome();

      if (sameActiveRoom) {
        // Silent background reconnect: refresh current view in place without kicking user out of live screen
        if (ActiveView === 'pvp') this.renderLobby();
        else if (ActiveView === 'cup' && this.room.kind === 'cup') Cup.render();
        else if (ActiveView === 'league' && this.room.kind === 'league') League.render();
        else if (ActiveView === 'tactics' && TacCtx) renderPreMatchTactics();
        else if (ActiveView === 'match' && Match) renderMatch();
        return;
      }

      if (msg.restored) showToast(`Restored room ${this.room.code}! Players can rejoin with this code.`);
      else if (msg.rejoined) showToast(`Rejoined room ${this.room.code} as ${myMem?.name || ''}!`);
      else showToast(`Joined room ${this.room.code}`);

      if (this.room.status === 'active') {
        this.autoSyncSavedRoom();
        this.openActiveView();
        // Resume live state if this player rejoined mid-match or mid-toss
        const lm = this.room.liveMatch;
        const myTid = this.myTeamId();
        if (lm && lm.mode === 'watch_ai') {
          this.syncWatchFromRoom(true);
        } else if (lm && lm.mode === 'h2h' && (myTid === lm.teamA || myTid === lm.teamB)) {
          if (lm.status === 'toss') {
            this.openH2hTossFromRoom();
          } else if (lm.status === 'playing' && lm.snapshot) {
            this.applyMatchSnapshot(lm.snapshot, false);
            const navMatch = document.getElementById('nav-match');
            if (navMatch) navMatch.style.display = 'inline-block';
            switchView('match');
            renderMatch();
          }
        } else if (lm && lm.mode === 'user_cpu' && myTid && (myTid === lm.teamA || myTid === lm.teamB) && lm.snapshot) {
          this.applyMatchSnapshot(lm.snapshot, false);
          if (Match) Match.online = false;
          const navMatch = document.getElementById('nav-match');
          if (navMatch) navMatch.style.display = 'inline-block';
          switchView('match');
          renderMatch();
        }
        if (this.room.kind === 'league' && this.room.gameState?.phase === 'draft' && this.isHost()) {
          League.scheduleOnlineAiDraft();
        }
      } else {
        this.renderLobby();
      }
      return;
    }

    if (msg.type === 'room_state') {
      const prevPhase = this.room?.gameState?.phase;
      const prevLmStatus = this.room?.liveMatch?.status;
      this.room = msg.room;
      RoomVoice.syncRoom(this.room);
      if (msg.voiceOnly) {
        RoomVoice.refreshUi();
        if (ActiveView === 'pvp') this.renderLobby();
        else if (ActiveView === 'league' && this.room.kind === 'league') League.render();
        else if (ActiveView === 'cup' && this.room.kind === 'cup') Cup.render();
        else if (ActiveView === 'match' && Match) renderMatch();
        return;
      }
      this.autoSyncSavedRoom();
      this.syncChrome();
      if (msg.toast) showToast(msg.toast);

      if (typeof msg.simMatchN === 'number' && !this.room.liveMatch) {
        if (this.room.kind === 'cup') Cup.lastSimId = msg.simMatchN;
        else League.lastSimId = msg.simMatchN;
      }

      if (msg.started) {
        this.openActiveView();
        if (this.room.kind === 'league' && this.room.gameState?.phase === 'draft' && this.isHost()) {
          League.scheduleOnlineAiDraft();
        }
        return;
      }

      if (msg.watchStopped || msg.watchFinished) {
        clearTimeout(Cup.tm); clearTimeout(League.tm);
        const wasWatching = !!(Cup.live || League.live);
        Cup.live = null;
        League.live = null;
        if (msg.watchFinished && typeof msg.simMatchN === 'number') {
          if (this.room.kind === 'cup') {
            Cup.lastSimId = msg.simMatchN;
            if (ActiveView === 'cup') {
              Cup.render();
              if (wasWatching) Cup.card(msg.simMatchN);
            }
          } else {
            League.lastSimId = msg.simMatchN;
            if (ActiveView === 'league') {
              League.render();
              if (wasWatching) League.card(msg.simMatchN);
            }
          }
          return;
        }
      }

      if (msg.watchStarted || (this.room.liveMatch?.mode === 'watch_ai' && !prevLmStatus)) {
        if (ActiveView === 'cup' || ActiveView === 'league') {
          this.syncWatchFromRoom(true);
          return;
        }
      }

      if (msg.matchCommitted && Match?.onlineRoomMode && Match?.spectate) {
        Match = null;
        const navMatch = document.getElementById('nav-match');
        if (navMatch) navMatch.style.display = 'none';
        if (this.room.kind === 'cup') {
          Cup.lastSimId = msg.simMatchN ?? Cup.lastSimId;
          switchView('cup');
        } else {
          League.lastSimId = msg.simMatchN ?? League.lastSimId;
          switchView('league');
        }
        return;
      }

      const lm = this.room.liveMatch;
      if (lm && lm.mode === 'h2h' && lm.status === 'toss') {
        const myTid = this.myTeamId();
        if (myTid === lm.teamA || myTid === lm.teamB) {
          if (msg.h2hTossReady || ActiveView === 'tactics' || ActiveView === 'toss' || ActiveView === 'cup' || ActiveView === 'league') {
            if (ActiveView === 'tactics' || msg.h2hTossReady) {
              this.openH2hTossFromRoom();
              return;
            }
            if (ActiveView === 'toss' && TossCtx) {
              openToss(
                TossCtx.p1, TossCtx.p2, TossCtx.fmt, TossCtx.isCup, false,
                TossCtx.cupMatch, false, null, !!TossCtx.isLeague, TossCtx.leagueMatch
              );
              return;
            }
          }
        }
      }

      if (ActiveView === 'tactics' && TacCtx && MultiRoom.isHumanTeam(TacCtx.p2)) {
        renderPreMatchTactics();
      }
      if (ActiveView === 'pvp') this.renderLobby();
      else if (ActiveView === 'cup' && this.room.kind === 'cup') Cup.render();
      else if (ActiveView === 'league' && this.room.kind === 'league') {
        if (prevPhase && this.room.gameState?.phase && prevPhase !== this.room.gameState.phase) {
          League.draftTab = 'pool';
        }
        if (prevPhase !== 'draft' && this.room.gameState?.phase === 'draft' && this.isHost()) {
          League.scheduleOnlineAiDraft();
        } else if (this.room.gameState?.phase === 'draft' && this.isHost()) {
          League.scheduleOnlineAiDraft();
        }
        League.render();
      }
      return;
    }

    if (msg.type === 'draft_preview') {
      if (this.room?.gameState) {
        this.room.gameState.livePreview = msg.livePreview || null;
        if (ActiveView === 'league' && this.room.kind === 'league') {
          League.render();
        }
      }
      return;
    }

    if (msg.type === 'watch_sync' && msg.watchState) {
      if (!this.isActive() || !this.room.liveMatch || this.room.liveMatch.mode !== 'watch_ai') return;
      if (this.room.liveMatch.controllerId === this.myId()) return;
      this.room.liveMatch.watchState = msg.watchState;
      const target = this.room.kind === 'cup' ? Cup : League;
      if (target.live && target.live.isRemoteWatch) {
        target.live.i = msg.watchState.i;
        target.live.speed = msg.watchState.speed;
        target.live.balls = msg.watchState.balls || [];
        target.live.log = msg.watchState.log || [];
        target.live.breakCard = msg.watchState.breakCard || null;
        if (ActiveView === 'cup' || ActiveView === 'league') target.renderLive();
      }
      return;
    }

    if (msg.type === 'h2h_match_start' && msg.room && msg.startData) {
      this.room = msg.room;
      this.syncChrome();
      this.launchH2hMatchFromStartData(msg.startData);
      return;
    }

    if (msg.type === 'h2h_ball_ev') {
      if (!Match || !Match.onlineRoomMode || Match.roomMatchN !== msg.matchN) return;
      if (Match.spectate) {
        if (msg.snapshot) {
          this.applyMatchSnapshot(msg.snapshot, true);
          if (ActiveView === 'match') renderMatch();
        }
        return;
      }
      if (msg.ev === 'bowl') {
        const pk = currentPick();
        pk.guess = msg.data?.guess || null;
        pk.bowled = true;
        renderMatch();
      } else if (msg.ev === 'shot') {
        const pk = currentPick();
        playBall(msg.data?.shot, Match.guessOn ? pk.guess : null);
      }
      return;
    }

    if (msg.type === 'live_spectate_sync') {
      if (Match && Match.onlineRoomMode && Match.spectate && Match.roomMatchN === msg.matchN && msg.snapshot) {
        this.applyMatchSnapshot(msg.snapshot, true);
        if (ActiveView === 'match') renderMatch();
      }
    }
  },

  renderLobby() {
    const el = document.getElementById('pvp-multi-pane');
    if (!el) return;
    if (!this.isHttpEnv()) {
      el.innerHTML = `
        <div class="multi-card" style="text-align:center;padding:18px;">
          <div style="font-family:var(--disp);font-size:20px;color:#fbbf24;">ONLINE MULTIPLAYER SERVER REQUIRED</div>
          <div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;">
            Offline HTML files support Single-Player Leagues, World Cup, World Journey &amp; Local Pass-and-Play.<br/>
            Open the web app URL to Host or Join live Multiplayer League/Tournament rooms with friends.
          </div>
        </div>
      `;
      return;
    }

    const connBadge = this.connected
      ? `<span class="badge b-opn ui-lbl">${uiIcon('globe', 10)} ONLINE READY</span>`
      : `<span class="badge b-stk ui-lbl">${uiIcon('refresh', 10)} CONNECTING…</span>`;

    const savedRowsHtml = this.savedRooms.length
      ? this.savedRooms.map((s: any) => {
          const doneM = s.gameState?.fx ? s.gameState.fx.filter((m: any) => m.res).length : 0;
          const totM = s.gameState?.fx?.length || 0;
          const title = s.kind === 'cup'
            ? (s.cupMode === 'WTC' ? 'WTC TEST CUP' : (s.cupMode === 'ODI' ? 'ODI WORLD CUP' : 'T20 WORLD CUP'))
            : `${s.leagueId} (${s.mode === 'draft' ? 'DRAFT' : 'REAL'})`;
          const prog = s.kind === 'league' && s.gameState?.phase !== 'season'
            ? `Phase: ${(s.gameState?.phase || 'draft').toUpperCase()}`
            : (s.gameState?.champ ? `Champ: ${s.gameState.champ}` : `${doneM}/${totM} Matches`);
          const humans = (s.members || []).filter((m: any) => m.teamId).map((m: any) => `${m.name}(${m.teamId})`).join(', ');
          return `
            <div class="multi-saved-row">
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="online-code-pill" style="cursor:default;"><b>${escHtmlStr(s.code)}</b></span>
                  <b style="color:#fff;">${escHtmlStr(title)}</b>
                  <span style="color:#34d399;font-weight:800;">${escHtmlStr(prog)}</span>
                </div>
                <div style="font-size:9.5px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  Players: ${escHtmlStr(humans || 'None')} · Saved ${new Date(s.savedAt || Date.now()).toLocaleDateString()}
                </div>
              </div>
              <div style="display:flex;gap:4px;flex-shrink:0;">
                <button class="btn btn-green btn-sm" data-multi-restore="${escHtmlStr(s.code)}">RESTORE</button>
                <button class="btn btn-blue btn-sm" data-multi-export="${escHtmlStr(s.code)}">.JSON</button>
                <button class="btn btn-red btn-sm" data-multi-del="${escHtmlStr(s.code)}">${uiIcon('trash', 10)}</button>
              </div>
            </div>
          `;
        }).join('')
      : '<div style="font-size:10.5px;color:#64748b;">No saved multiplayer rooms yet. Once started, click SAVE in any online room to continue later.</div>';

    if (!this.room) {
      const f = this.form;
      el.innerHTML = `
        <div class="multi-top-bar">
          <div class="multi-name-wrap">
            <label for="multi-name-inp">YOUR NAME</label>
            <input class="multi-inp" id="multi-name-inp" maxLength="18" placeholder="Enter your name (needed to rejoin)" value="${escHtmlStr(f.name)}" style="flex:1;" />
          </div>
          ${connBadge}
        </div>

        <div class="multi-grid-2">
          <div class="multi-card">
            <div class="multi-card-hdr">
              <span>${uiIcon('lock', 11)} JOIN / REJOIN BY CODE</span>
              <span style="color:#64748b;">SAME CODE + NAME</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <input class="multi-inp code" id="multi-join-code" maxLength="6" placeholder="CODE" value="${escHtmlStr(this.joinCode)}" />
              <button class="btn btn-blue" style="flex:1;" data-multi-act="join">${uiIcon('play', 11)} JOIN ROOM</button>
            </div>
            <div style="font-size:10px;color:#94a3b8;line-height:1.4;">
              Left or disconnected? Enter the <b>Room Code</b> &amp; exact <b>Name</b> you used earlier to jump straight back into your seat — even mid-draft or mid-match!
            </div>
          </div>

          <div class="multi-card">
            <div class="multi-card-hdr">
              <span>${uiIcon('trophy', 11)} HOST NEW PRIVATE TOURNAMENT</span>
              <span style="color:#34d399;">PC UI + SYNC</span>
            </div>
            <div class="multi-seg-row">
              <button class="multi-pill-btn ${f.kind === 'league' ? 'on' : ''}" data-multi-cfg="kind:league">FRANCHISE LEAGUE</button>
              <button class="multi-pill-btn ${f.kind === 'cup' ? 'on' : ''}" data-multi-cfg="kind:cup">WORLD TOURNAMENT</button>
            </div>
            ${f.kind === 'league' ? `
              <div class="multi-seg-row">
                <button class="multi-pill-btn ${f.leagueId === 'IPL' ? 'on' : ''}" data-multi-cfg="leagueId:IPL">IPL 2026</button>
                <button class="multi-pill-btn ${f.leagueId === 'PSL' ? 'on' : ''}" data-multi-cfg="leagueId:PSL">PSL 11</button>
                <button class="multi-pill-btn ${f.leagueId === 'BBL' ? 'on' : ''}" data-multi-cfg="leagueId:BBL">BBL 15</button>
              </div>
              <div class="multi-seg-row">
                <button class="multi-pill-btn ${f.mode === 'real' ? 'on' : ''}" data-multi-cfg="mode:real">OFFICIAL REAL SQUADS</button>
                <button class="multi-pill-btn ${f.mode === 'draft' ? 'on' : ''}" data-multi-cfg="mode:draft">MEGA DRAFT &amp; RETENTION</button>
              </div>
            ` : `
              <div class="multi-seg-row">
                <button class="multi-pill-btn ${f.cupMode === 'T20' ? 'on' : ''}" data-multi-cfg="cupMode:T20">T20 WORLD CUP</button>
                <button class="multi-pill-btn ${f.cupMode === 'ODI' ? 'on' : ''}" data-multi-cfg="cupMode:ODI">ODI WORLD CUP</button>
                <button class="multi-pill-btn ${f.cupMode === 'WTC' ? 'on' : ''}" data-multi-cfg="cupMode:WTC">WTC TEST CUP</button>
              </div>
            `}
            <button class="btn btn-green" data-multi-act="create">${uiIcon('sparkles', 11)} + CREATE PRIVATE ROOM</button>
          </div>
        </div>

        <div class="multi-card">
          <div class="multi-card-hdr">
            <span>${uiIcon('save', 11)} SAVED PRIVATE TOURNAMENTS (${this.savedRooms.length})</span>
            <label class="btn btn-amber btn-sm" style="cursor:pointer;">
              ${uiIcon('upload', 10)} IMPORT .JSON
              <input type="file" id="multi-import-file" accept=".json" style="display:none;" />
            </label>
          </div>
          <div class="multi-saved-list">${savedRowsHtml}</div>
        </div>
      `;
      return;
    }

    // INSIDE ROOM (LOBBY OR ACTIVE)
    const r = this.room;
    const isHost = this.isHost();
    const myId = this.myId();
    const myTid = this.myTeamId();
    const isLobby = r.status === 'lobby';
    const teamIds = r.kind === 'cup' ? TEAM_IDS : LEAGUES_BY_ID[r.leagueId as LeagueId].teamIds;
    const ownerByTeam = new Map<string, any>();
    (r.members || []).forEach((m: any) => { if (m.teamId) ownerByTeam.set(m.teamId, m); });

    const fmtSummary = r.kind === 'cup'
      ? (r.cupMode === 'WTC' ? 'WTC Test Cup • Real Squads' : (r.cupMode === 'ODI' ? 'ODI World Cup • 50 Overs' : 'T20 World Cup • Real Squads'))
      : `${LEAGUES_BY_ID[r.leagueId as LeagueId].shortTitle} • ${r.mode === 'draft' ? 'Mega Draft & Retention' : 'Official Real Squads'}`;

    el.innerHTML = `
      <div class="multi-top-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button class="online-code-pill" data-multi-act="copy-code" style="padding:4px 10px;">
            ${uiIcon('copy', 11)} ROOM CODE <b>${escHtmlStr(r.code)}</b>
          </button>
          <span style="font-size:11px;font-weight:900;color:#e2e8f0;">${escHtmlStr(fmtSummary)}</span>
        </div>
        <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
          ${RoomVoice.iconBtnsHtml(false)}
          ${connBadge}
          ${!isLobby ? `<button class="btn btn-green btn-sm" data-multi-act="open-active-view">${uiIcon('play', 11)} OPEN ${r.kind === 'cup' ? 'TOURNAMENT' : 'LEAGUE'}</button>` : ''}
          ${!isLobby ? `<button class="btn btn-blue btn-sm" data-multi-act="save-room">${uiIcon('save', 11)} SAVE</button>` : ''}
          <button class="btn btn-dark btn-sm" data-multi-act="leave">${isLobby ? 'LEAVE ROOM' : 'DISCONNECT VIEW'}</button>
        </div>
      </div>

      ${isLobby && isHost ? `
        <div class="multi-card" style="padding:7px 10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:10px;font-weight:900;color:#7dd3fc;">HOST SETTINGS</span>
            <div class="multi-seg-row">
              <button class="multi-pill-btn ${r.kind === 'league' ? 'on' : ''}" data-multi-cfg="kind:league">LEAGUE</button>
              <button class="multi-pill-btn ${r.kind === 'cup' ? 'on' : ''}" data-multi-cfg="kind:cup">WORLD CUP</button>
              ${r.kind === 'league' ? `
                <button class="multi-pill-btn ${r.leagueId === 'IPL' ? 'on' : ''}" data-multi-cfg="leagueId:IPL">IPL</button>
                <button class="multi-pill-btn ${r.leagueId === 'PSL' ? 'on' : ''}" data-multi-cfg="leagueId:PSL">PSL</button>
                <button class="multi-pill-btn ${r.leagueId === 'BBL' ? 'on' : ''}" data-multi-cfg="leagueId:BBL">BBL</button>
                <button class="multi-pill-btn ${r.mode === 'real' ? 'on' : ''}" data-multi-cfg="mode:real">REAL</button>
                <button class="multi-pill-btn ${r.mode === 'draft' ? 'on' : ''}" data-multi-cfg="mode:draft">DRAFT</button>
              ` : `
                <button class="multi-pill-btn ${r.cupMode === 'T20' ? 'on' : ''}" data-multi-cfg="cupMode:T20">T20</button>
                <button class="multi-pill-btn ${r.cupMode === 'ODI' ? 'on' : ''}" data-multi-cfg="cupMode:ODI">ODI</button>
                <button class="multi-pill-btn ${r.cupMode === 'WTC' ? 'on' : ''}" data-multi-cfg="cupMode:WTC">WTC</button>
              `}
            </div>
          </div>
        </div>
      ` : ''}

      <div class="multi-card">
        <div class="multi-card-hdr">
          <span>${uiIcon('users', 11)} ROOM PLAYERS (${(r.members || []).length})</span>
          <span style="color:#94a3b8;">${myTid ? `YOUR TEAM: ${getTeamMeta(myTid).name}` : 'PICK A TEAM BELOW'}</span>
        </div>
        <div class="multi-members-row">
          ${(r.members || []).map((m: any) => {
            const isMe = m.id === myId;
            const micChip = (m.connected && m.voiceActive)
              ? `<span class="chip-mic ${m.voiceMuted ? 'muted' : ''}">${uiIcon(m.voiceMuted ? 'micOff' : 'mic', 10)}</span>`
              : '';
            return `
              <div class="multi-member-chip ${isMe ? 'me' : ''} ${m.connected ? '' : 'offline'}">
                <span class="multi-dot ${m.connected ? '' : 'off'}"></span>
                ${m.teamId ? shieldSVG(m.teamId, 16) : ''}
                <b>${escHtmlStr(m.name)}</b>
                ${micChip}
                ${m.isHost ? '<span class="badge b-opn" style="font-size:8px;padding:1px 4px;">HOST</span>' : ''}
                <span style="color:${m.teamId ? '#34d399' : '#fbbf24'};font-size:9.5px;">${m.teamId ? getTeamMeta(m.teamId).short : 'Choosing…'}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="multi-card">
        <div class="multi-card-hdr">
          <span>${uiIcon('shield', 11)} ${isLobby ? 'PICK YOUR FRANCHISE / NATION (REMAINING TEAMS = CPU)' : 'HUMAN & CPU TEAMS'}</span>
          <span style="color:#94a3b8;">${teamIds.length} TEAMS</span>
        </div>
        <div class="multi-team-grid ${teamIds.length >= 10 ? 'cols-5' : ''}">
          ${teamIds.map(tid => {
            const m = getTeamMeta(tid);
            const ow = ownerByTeam.get(tid);
            const isMine = ow && ow.id === myId;
            const takenOther = ow && ow.id !== myId;
            return `
              <button class="multi-team-btn ${isMine ? 'mine' : (takenOther ? 'taken' : '')}" ${isLobby && !takenOther ? `data-multi-team="${tid}"` : 'disabled'}>
                ${shieldSVG(tid, 24)}
                <b>${m.short}</b>
                <small style="color:${isMine ? '#34d399' : (takenOther ? '#7dd3fc' : '#64748b')};font-weight:800;">
                  ${ow ? `@${escHtmlStr(ow.name)}` : 'CPU'}
                </small>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${isLobby ? `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:10px;color:#94a3b8;font-weight:700;">
            ${isHost
              ? 'Host controls CPU matches & starts tournament. Unclaimed teams are controlled by synchronized CPU.'
              : `Waiting for Host (${escHtmlStr((r.members || []).find((x: any) => x.isHost)?.name || 'Host')}) to start…`}
          </span>
          ${isHost
            ? `<button class="btn btn-green big" style="padding:7px 16px;" data-multi-act="start">${uiIcon('play', 12)} START MULTIPLAYER ${r.kind === 'league' && r.mode === 'draft' ? 'DRAFT' : 'SEASON'}</button>`
            : ''}
        </div>
      ` : ''}
    `;
  }
};


/* ==========================================================================
   TOURNAMENTS: T20 WORLD CUP · ODI WORLD CUP (50 OV) · WTC TEST CUP
   ========================================================================== */
type CupMode = 'T20' | 'ODI' | 'WTC';

const Cup = {
  mode: 'T20' as CupMode,
  keys: { T20: 'wc26_cup_t20', ODI: 'wc26_cup_odi', WTC: 'wc26_cup_wtc' },
  data: { T20: null as any, ODI: null as any, WTC: null as any },
  tab: 'hub',
  squadTeam: 'PAK',
  squadSel: null as number | null,
  lastSimId: null as number | null,
  live: null as any,
  tm: null as any,
  simTm: null as any,

  s(targetMode?: CupMode) {
    const m = targetMode || this.mode;
    if (MultiRoom.isCupActive() && m === MultiRoom.room.cupMode) {
      return MultiRoom.room.gameState;
    }
    return this.data[m];
  },
  setS(val: any, targetMode?: CupMode) {
    const m = targetMode || this.mode;
    if (MultiRoom.isCupActive() && m === MultiRoom.room.cupMode) {
      MultiRoom.room.gameState = val;
      return;
    }
    this.data[m] = val;
  },

  ensureState(S: any) {
    return TrainingCamp.ensureState(S);
  },

  getPState(S: any, pid: string): CupPlayerState {
    return TrainingCamp.getPState(S, pid);
  },

  getPlayerEffective(p: Player, _mode: CupMode, S: any) {
    return TrainingCamp.getPlayerEffective(p, S, 0.75);
  },

  getMatchXI(tid: string, mode: CupMode, autoSubInj = true, SArg?: any) {
    const S = SArg || this.s(mode);
    const fmtKey: 'T20' | 'TEST' = mode === 'WTC' ? 'TEST' : 'T20';
    return TrainingCamp.getMatchXI(S, tid, fmtKey, 0.75, autoSubInj);
  },

  load() {
    try {
      const rT20 = localStorage.getItem(this.keys.T20);
      if (rT20) this.data.T20 = this.ensureState(JSON.parse(rT20));
    } catch { /* ignore */ }
    try {
      const rOdi = localStorage.getItem(this.keys.ODI);
      if (rOdi) this.data.ODI = this.ensureState(JSON.parse(rOdi));
    } catch { /* ignore */ }
    try {
      const rWtc = localStorage.getItem(this.keys.WTC);
      if (rWtc) this.data.WTC = this.ensureState(JSON.parse(rWtc));
    } catch { /* ignore */ }

    const wn = OfflineStore.readWindowName();
    if (!this.data.T20 && wn && wn.cup) this.data.T20 = this.ensureState(wn.cup);
    if (!this.data.ODI && wn && wn.odi) this.data.ODI = this.ensureState(wn.odi);
    if (!this.data.WTC && wn && wn.wtc) this.data.WTC = this.ensureState(wn.wtc);
    if (!this.data.T20 && window.__BAKED_SAVE__ && window.__BAKED_SAVE__.cup) this.data.T20 = this.ensureState(window.__BAKED_SAVE__.cup);
    if (!this.data.ODI && window.__BAKED_SAVE__ && window.__BAKED_SAVE__.odi) this.data.ODI = this.ensureState(window.__BAKED_SAVE__.odi);
    if (!this.data.WTC && window.__BAKED_SAVE__ && window.__BAKED_SAVE__.wtc) this.data.WTC = this.ensureState(window.__BAKED_SAVE__.wtc);
  },

  save(targetMode?: CupMode) {
    const m = targetMode || this.mode;
    if (MultiRoom.isCupActive() && m === MultiRoom.room.cupMode) {
      MultiRoom.autoSyncSavedRoom();
      return;
    }
    const S = this.data[m];
    try {
      if (S) localStorage.setItem(this.keys[m], JSON.stringify(S));
      else localStorage.removeItem(this.keys[m]);
    } catch { /* ignore */ }
    saveState(true);
  },

  setMode(m: CupMode) {
    if (MultiRoom.isCupActive() && m !== MultiRoom.room.cupMode) {
      const rmLbl = MultiRoom.room.cupMode === 'WTC' ? 'WTC Test Cup' : (MultiRoom.room.cupMode === 'ODI' ? 'ODI World Cup' : 'T20 World Cup');
      showToast(`Locked to online room (${rmLbl}). Leave room in Multiplayer to switch offline modes.`);
      return;
    }
    this.stop();
    this.mode = m;
    this.tab = 'hub';
    this.lastSimId = null;
    const S = this.s(m);
    this.squadTeam = MultiRoom.isCupActive() ? (MultiRoom.myTeamId() || S?.me || AppState.p1Team) : (S?.me || AppState.p1Team);
    this.squadSel = null;
    this.render();
  },

  buildInitialState(me: string, modeArg?: CupMode) {
    const m = modeArg || this.mode;
    const teams = [...TEAM_IDS];
    const tb: Record<string, any> = {};
    teams.forEach(id => {
      tb[id] = { p: 0, w: 0, l: 0, t: 0, d: 0, pts: 0, rf: 0, of: 0, ra: 0, oa: 0, wf: 0, wl: 0, f: [] };
    });

    const fx: any[] = [];
    if (m === 'T20' || m === 'ODI') {
      const pairs: [string, string][] = [];
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) pairs.push([teams[i], teams[j]]);
      }
      for (let i = pairs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
      }
      pairs.forEach(([a, b], idx) => {
        fx.push({ n: idx + 1, a, b, stg: 'LEAGUE' });
      });
    } else {
      const list = [...teams];
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      const pairs: [string, string][] = [];
      [1, 2, 3].forEach(off => {
        for (let i = 0; i < list.length; i++) {
          const a = list[i], b = list[(i + off) % list.length];
          if (i < (i + off) % list.length || off === 6) pairs.push([a, b]);
          else pairs.push([b, a]);
        }
      });
      const seen = new Set<string>();
      const uniq: [string, string][] = [];
      pairs.forEach(([a, b]) => {
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!seen.has(key)) { seen.add(key); uniq.push([a, b]); }
      });
      for (let i = uniq.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [uniq[i], uniq[j]] = [uniq[j], uniq[i]];
      }
      uniq.forEach(([a, b], idx) => {
        fx.push({ n: idx + 1, a, b, stg: 'TEST CYCLE' });
      });
    }

    return TrainingCamp.ensureState({
      mode: m,
      me,
      tb,
      fx,
      po: [] as any[],
      bat: {} as Record<string, any>,
      bowl: {} as Record<string, any>,
      log: [] as any[],
      champ: null as string | null,
      pState: {} as Record<string, CupPlayerState>
    });
  },

  start(me: string, modeArg?: CupMode) {
    const m = modeArg || this.mode;
    this.stop();
    this.lastSimId = null;
    this.squadTeam = me;
    this.squadSel = null;
    const S = this.buildInitialState(me, m);
    this.setS(S, m);
    this.tab = 'hub';
    this.save(m);
    this.render();
  },

  cur() {
    const S = this.s();
    if (!S || S.champ) return null;
    return S.fx.find((m: any) => !m.res) || S.po.find((m: any) => !m.res) || null;
  },

  rows(targetMode?: CupMode) {
    const m = targetMode || this.mode;
    const S = this.s(m);
    if (!S) return [];
    if (m === 'WTC') {
      return Object.entries(S.tb).map(([id, r]: [string, any]) => {
        const pct = r.p > 0 ? (r.pts / (r.p * 12)) * 100 : 0;
        const batAvg = r.rf / Math.max(1, r.wl);
        const bowlAvg = r.ra / Math.max(1, r.wf);
        const rq = bowlAvg > 0 ? batAvg / bowlAvg : batAvg;
        return { id, ...r, pct, rq };
      }).sort((a, b) => (b.pct - a.pct) || (b.pts - a.pts) || (b.w - a.w) || (b.rq - a.rq));
    }
    return Object.entries(S.tb).map(([id, r]: [string, any]) => ({
      id, ...r,
      nrr: (r.of ? r.rf / (r.of / 6) : 0) - (r.oa ? r.ra / (r.oa / 6) : 0)
    })).sort((a, b) => (b.pts - a.pts) || (b.nrr - a.nrr) || (b.w - a.w));
  },

  /* ---------- T20 BALL-BY-BALL TOURNAMENT SIM ---------- */
  simT20Inn(batId: string, bowlId: string, target: number | null, customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[]) {
    const prevSHOTS = SHOTS, prevMODEL = SHOT_MODEL;
    SHOTS = LIMITED_SHOTS; SHOT_MODEL = LIMITED_SHOT_MODEL;
    try {
      const S = this.s('T20');
      const resolveXI = customGetXI || ((tid: string) => this.getMatchXI(tid, 'T20', true, S));
      const batXI = resolveXI(batId, 'T20').map((p: any) => ({ ...p, r: 0, b: 0, f: 0, s: 0, out: 'not out', eye: 10 }));
      const bowlXI = extractBowlersFromXI(resolveXI(bowlId, 'T20')).map((p: any) => ({ ...p, b: 0, m: 0, overR: 0, r: 0, w: 0, dots: 0 }));
      const recentShots: string[] = [];
      let runs = 0, wk = 0, balls = 0, str = 0, nst = 1, nextB = 2;
      let bi = pickNextBowlerIdx(bowlXI, -1, 4);
      const fow: string[] = [];
      const ev: any[] = [];
      const maxB = 120;
      while (balls < maxB && wk < 10 && (target === null || runs < target)) {
        const btr = batXI[str], bwl = bowlXI[bi];
        const rem = maxB - balls;
        const req = target !== null ? ((target - runs) / Math.max(1, rem / 6)) : 8.5;
        const isTail = (btr?.bat ?? 50) < 48;
        let shot = 'PUSH';
        const rnd = Math.random();
        if (isTail && rem > 6 && req < 14) shot = rnd < 0.6 ? 'PUSH' : (rnd < 0.85 ? 'STOP' : 'SMASH');
        else if (wk >= 8 && req < 9) shot = rnd < 0.65 ? 'PUSH' : 'STOP';
        else if (req > 11 || balls >= 96) shot = isTail ? (rnd < 0.35 ? 'LOFT' : (rnd < 0.72 ? 'SMASH' : 'PUSH')) : (rnd < 0.45 ? 'LOFT' : (rnd < 0.85 ? 'SMASH' : 'PUSH'));
        else shot = rnd < 0.45 ? 'PUSH' : (rnd < 0.74 ? 'SMASH' : (rnd < 0.90 ? 'LOFT' : 'STOP'));

        const pr = calcShotProbs(shot, { ...btr, eyeIn: btr.eye }, bwl, LIMITED_SHOT_MODEL, recentShots);
        recentShots.push(shot);
        if (recentShots.length > 4) recentShots.shift();
        const ranges = rollRanges(pr);
      const roll = Math.floor(Math.random() * 10000) + 1;
      const hit = ranges.find(x => roll >= x.lo && roll <= x.hi)!;
      balls++; btr.b++; bwl.b++;
      const snap = {
        batId, bowlId, tgt: target,
        crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
        bat1: `${batXI[str]?.name || ''} ${batXI[str]?.r ?? 0}(${batXI[str]?.b ?? 0})*`,
        bat2: `${batXI[nst]?.name || ''} ${batXI[nst]?.r ?? 0}(${batXI[nst]?.b ?? 0})`,
        bwl: `${bwl.name} ${bwl.w}-${bwl.r} (${fmtOv(bwl.b)})`
      };
      if (hit.k === 'W') {
        wk++; bwl.w++; bwl.dots++;
        btr.out = `b ${bwl.name.split(' ').pop()}`;
        fow.push(`${runs}-${wk} (${btr.name})`);
        const remB = maxB - balls;
        const needR = target !== null ? Math.max(0, target - runs) : null;
        const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
        ev.push({
          ...snap,
          crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
          runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
          o: fmtOv(balls), k: 'W', tx: `<b>${btr.name}</b> OUT (${btr.r} off ${btr.b}) — b ${bwl.name}`, sc: `${runs}/${wk}`
        });
        if (wk < 10 && nextB < 11) str = nextB++;
      } else {
        const r = hit.k as number;
        runs += r; btr.r += r; bwl.r += r; bwl.overR += r;
        if (r === 4) btr.f++;
        if (r === 6) btr.s++;
        if (r === 0) bwl.dots++;
        btr.eye = Math.max(0, Math.min(100, btr.eye + LIMITED_SHOTS[shot].eye));
        const remB = maxB - balls;
        const needR = target !== null ? Math.max(0, target - runs) : null;
        const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
        const tx = (r === 4 || r === 6)
          ? `<b>${btr.name}</b> ${r === 6 ? 'SIX!' : 'FOUR!'} off ${bwl.name}`
          : `${btr.name} ${r === 0 ? 'dot ball' : r + ' run(s)'}`;
        ev.push({
          ...snap,
          crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
          runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
          bat1: `${btr.name} ${btr.r}(${btr.b})*`, o: fmtOv(balls), k: String(r), tx, sc: `${runs}/${wk}`
        });
        if (r % 2 === 1) { const tmp = str; str = nst; nst = tmp; }
      }
      if (balls % 6 === 0) {
        if (bwl.overR === 0) bwl.m++;
        bwl.overR = 0;
        const tmp = str; str = nst; nst = tmp;
        bi = pickNextBowlerIdx(bowlXI, bi, 4);
      }
    }
      return {
        id: batId, runs, wk, balls,
        bat: batXI.map(b => ({ id: b.id, name: b.name, r: b.r, b: b.b, f: b.f, s: b.s, out: b.out })),
        bowl: bowlXI.filter(bw => bw.b > 0).map(bw => ({ id: bw.id, name: bw.name, b: bw.b, m: bw.m, r: bw.r, w: bw.w, dots: bw.dots })),
        fow, ev
      };
    } finally {
      SHOTS = prevSHOTS; SHOT_MODEL = prevMODEL;
    }
  },

  simSuperOverInn(batId: string, bowlId: string, target: number | null, customGetXI: ((tid: string, fmt: 'T20' | 'TEST') => any[]) | undefined, soRound: number, cupMode: CupMode = 'T20') {
    const prevSHOTS = SHOTS, prevMODEL = SHOT_MODEL;
    SHOTS = LIMITED_SHOTS; SHOT_MODEL = LIMITED_SHOT_MODEL;
    try {
      const S = this.s(cupMode);
      const resolveXI = customGetXI || ((tid: string) => this.getMatchXI(tid, cupMode, true, S));
      const rawBatXI = resolveXI(batId, 'T20');
      const rawBowlXI = resolveXI(bowlId, 'T20');
      const { batters, bestBwl } = pickSuperOverSquad(rawBatXI, rawBowlXI);
      const batXI = batters.map((p: any) => ({ ...p, r: 0, b: 0, f: 0, s: 0, out: 'not out', eye: 15 }));
      const bowlXI = [{ ...bestBwl, b: 0, m: 0, overR: 0, r: 0, w: 0, dots: 0 }];
      let runs = 0, wk = 0, balls = 0, str = 0, nst = 1, nextB = 2;
      const fow: string[] = [];
      const ev: any[] = [];
      const maxB = 6, maxWk = 2;
      while (balls < maxB && wk < maxWk && (target === null || runs < target)) {
        const btr = batXI[str], bwl = bowlXI[0];
        const rnd = Math.random();
        let shot = rnd < 0.48 ? 'LOFT' : (rnd < 0.86 ? 'SMASH' : 'PUSH');
        if (target !== null && (target - runs) <= 1) shot = rnd < 0.72 ? 'PUSH' : 'SMASH';
        else if (wk >= 1 && (maxB - balls) > 2 && (target === null || (target - runs) <= (maxB - balls) * 1.4)) {
          shot = rnd < 0.42 ? 'SMASH' : (rnd < 0.76 ? 'LOFT' : 'PUSH');
        }
        const pr = calcShotProbs(shot, { ...btr, eyeIn: btr.eye }, bwl, LIMITED_SHOT_MODEL, []);
        const ranges = rollRanges(pr);
        const roll = Math.floor(Math.random() * 10000) + 1;
        const hit = ranges.find(x => roll >= x.lo && roll <= x.hi)!;
        balls++; btr.b++; bwl.b++;
        const snap = {
          batId, bowlId, tgt: target,
          crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
          bat1: `${batXI[str]?.name || ''} ${batXI[str]?.r ?? 0}(${batXI[str]?.b ?? 0})*`,
          bat2: `${batXI[nst]?.name || ''} ${batXI[nst]?.r ?? 0}(${batXI[nst]?.b ?? 0})`,
          bwl: `${bwl.name} ${bwl.w}-${bwl.r} (${fmtOv(bwl.b)})`
        };
        if (hit.k === 'W') {
          wk++; bwl.w++; bwl.dots++;
          btr.out = `b ${bwl.name.split(' ').pop()}`;
          fow.push(`${runs}-${wk} (${btr.name})`);
          const remB = maxB - balls;
          const needR = target !== null ? Math.max(0, target - runs) : null;
          const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
          ev.push({
            ...snap,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
            o: fmtOv(balls), k: 'W', tx: `<b>${btr.name}</b> OUT (${btr.r} off ${btr.b}) — b ${bwl.name}`, sc: `${runs}/${wk}`
          });
          if (wk < maxWk && nextB < batXI.length) str = nextB++;
        } else {
          const r = hit.k as number;
          runs += r; btr.r += r; bwl.r += r; bwl.overR += r;
          if (r === 4) btr.f++;
          if (r === 6) btr.s++;
          if (r === 0) bwl.dots++;
          btr.eye = Math.max(0, Math.min(100, btr.eye + LIMITED_SHOTS[shot].eye));
          const remB = maxB - balls;
          const needR = target !== null ? Math.max(0, target - runs) : null;
          const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
          const tx = (r === 4 || r === 6)
            ? `<b>${btr.name}</b> ${r === 6 ? 'SIX!' : 'FOUR!'} off ${bwl.name}`
            : `${btr.name} ${r === 0 ? 'dot ball' : r + ' run(s)'}`;
          ev.push({
            ...snap,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
            bat1: `${btr.name} ${btr.r}(${btr.b})*`, o: fmtOv(balls), k: String(r), tx, sc: `${runs}/${wk}`
          });
          if (r % 2 === 1) { const tmp = str; str = nst; nst = tmp; }
        }
      }
      return {
        id: batId, runs, wk, balls, isSuperOver: true, soRound,
        bat: batXI.map(b => ({ id: b.id, name: b.name, r: b.r, b: b.b, f: b.f, s: b.s, out: b.out })),
        bowl: bowlXI.filter(bw => bw.b > 0).map(bw => ({ id: bw.id, name: bw.name, b: bw.b, m: bw.m, r: bw.r, w: bw.w, dots: bw.dots })),
        fow, ev
      };
    } finally {
      SHOTS = prevSHOTS; SHOT_MODEL = prevMODEL;
    }
  },

  simT20(m: any, customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[]) {
    const batFirst = Math.random() < 0.5 ? m.a : m.b;
    const bowlFirst = batFirst === m.a ? m.b : m.a;
    const i1 = this.simT20Inn(batFirst, bowlFirst, null, customGetXI);
    const i2 = this.simT20Inn(bowlFirst, batFirst, i1.runs + 1, customGetXI);
    const inns: any[] = [i1, i2];
    let w: string | null = null;
    let txt = 'Match Tied';
    if (i2.runs > i1.runs) {
      w = bowlFirst;
      const wl = 10 - i2.wk;
      txt = `${getTeamMeta(bowlFirst).short} won by ${wl} wkt${wl === 1 ? '' : 's'}`;
    } else if (i1.runs > i2.runs) {
      w = batFirst;
      const rm = i1.runs - i2.runs;
      txt = `${getTeamMeta(batFirst).short} won by ${rm} run${rm === 1 ? '' : 's'}`;
    } else {
      let soRound = 1;
      let curBatFirst = bowlFirst;
      let curBowlFirst = batFirst;
      while (!w && soRound <= 5) {
        const so1 = this.simSuperOverInn(curBatFirst, curBowlFirst, null, customGetXI, soRound, 'T20');
        const so2 = this.simSuperOverInn(curBowlFirst, curBatFirst, so1.runs + 1, customGetXI, soRound, 'T20');
        inns.push(so1, so2);
        const soLbl = soRound > 1 ? `Super Over #${soRound}` : 'Super Over';
        if (so2.runs > so1.runs) {
          w = curBowlFirst;
          txt = `${getTeamMeta(curBowlFirst).short} won ${soLbl} (${so2.runs}/${so2.wk} vs ${so1.runs}/${so1.wk})`;
        } else if (so1.runs > so2.runs) {
          w = curBatFirst;
          txt = `${getTeamMeta(curBatFirst).short} won ${soLbl} (${so1.runs}/${so1.wk} vs ${so2.runs}/${so2.wk})`;
        } else {
          const tmp = curBatFirst;
          curBatFirst = curBowlFirst;
          curBowlFirst = tmp;
          soRound++;
        }
      }
      if (!w) {
        const tieWinner: string = Math.random() < 0.5 ? batFirst : bowlFirst;
        w = tieWinner;
        txt = `${getTeamMeta(tieWinner).short} won Super Over`;
      }
    }
    let potm = 'Team Effort', best = -1;
    inns.forEach(inn => {
      inn.bat.forEach((b: any) => { const p = b.r * 1.2 + b.s * 3 + b.f * 1.5; if (p > best) { best = p; potm = `${b.name} (${b.r})`; } });
      inn.bowl.forEach((bw: any) => { const p = bw.w * 26 - bw.r * 0.4; if (p > best) { best = p; potm = `${bw.name} (${bw.w}/${bw.r})`; } });
    });
    return { w, txt, potm, inn: inns };
  },

  /* ---------- ODI 50-OVER BALL-BY-BALL TOURNAMENT / JOURNEY SIM ---------- */
  simOdiInn(batId: string, bowlId: string, target: number | null, customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[]) {
    const prevSHOTS = SHOTS, prevMODEL = SHOT_MODEL;
    SHOTS = LIMITED_SHOTS; SHOT_MODEL = ODI_SHOT_MODEL;
    try {
      const cMode: CupMode = customGetXI ? 'T20' : (this.mode === 'ODI' ? 'ODI' : 'T20');
      const S = this.s(cMode);
      const resolveXI = customGetXI || ((tid: string) => this.getMatchXI(tid, cMode, true, S));
      const batXI = resolveXI(batId, 'T20').map((p: any) => ({ ...p, r: 0, b: 0, f: 0, s: 0, out: 'not out', eye: 10 }));
      const bowlXI = extractBowlersFromXI(resolveXI(bowlId, 'T20')).map((p: any) => ({ ...p, b: 0, m: 0, overR: 0, r: 0, w: 0, dots: 0 }));
      const recentShots: string[] = [];
      let runs = 0, wk = 0, balls = 0, str = 0, nst = 1, nextB = 2;
      let bi = pickNextBowlerIdx(bowlXI, -1, 10);
      const fow: string[] = [];
      const ev: any[] = [];
      const maxB = 300;
      while (balls < maxB && wk < 10 && (target === null || runs < target)) {
        const btr = batXI[str], bwl = bowlXI[bi];
        const rem = maxB - balls;
        const ov = Math.floor(balls / 6);
        const req = target !== null ? ((target - runs) / Math.max(1, rem / 6)) : 5.8;
        const isTail = (btr?.bat ?? 50) < 48;
        let shot = 'PUSH';
        const rnd = Math.random();
        if (isTail && rem > 18 && req < 9.5) shot = rnd < 0.56 ? 'PUSH' : (rnd < 0.88 ? 'STOP' : 'SMASH');
        else if (wk >= 7 && ov < 40 && req < 7.5) shot = rnd < 0.54 ? 'PUSH' : (rnd < 0.86 ? 'STOP' : 'SMASH');
        else if (req > 9.0 || ov >= 40) shot = isTail ? (rnd < 0.25 ? 'LOFT' : rnd < 0.65 ? 'SMASH' : 'PUSH') : (rnd < 0.34 ? 'LOFT' : rnd < 0.72 ? 'SMASH' : 'PUSH');
        else if (ov < 10) shot = rnd < 0.45 ? 'PUSH' : (rnd < 0.73 ? 'SMASH' : (rnd < 0.88 ? 'STOP' : 'LOFT'));
        else shot = rnd < 0.54 ? 'PUSH' : (rnd < 0.75 ? 'SMASH' : (rnd < 0.93 ? 'STOP' : 'LOFT'));

        const pr = calcShotProbs(shot, { ...btr, eyeIn: btr.eye }, bwl, ODI_SHOT_MODEL, recentShots);
        recentShots.push(shot);
        if (recentShots.length > 4) recentShots.shift();
        const ranges = rollRanges(pr);
        const roll = Math.floor(Math.random() * 10000) + 1;
        const hit = ranges.find(x => roll >= x.lo && roll <= x.hi)!;
        balls++; btr.b++; bwl.b++;
        const snap = {
          batId, bowlId, tgt: target,
          crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
          bat1: `${batXI[str]?.name || ''} ${batXI[str]?.r ?? 0}(${batXI[str]?.b ?? 0})*`,
          bat2: `${batXI[nst]?.name || ''} ${batXI[nst]?.r ?? 0}(${batXI[nst]?.b ?? 0})`,
          bwl: `${bwl.name} ${bwl.w}-${bwl.r} (${fmtOv(bwl.b)})`
        };
        if (hit.k === 'W') {
          wk++; bwl.w++; bwl.dots++;
          btr.out = `b ${bwl.name.split(' ').pop()}`;
          fow.push(`${runs}-${wk} (${btr.name})`);
          const remB = maxB - balls;
          const needR = target !== null ? Math.max(0, target - runs) : null;
          const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
          ev.push({
            ...snap,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
            o: fmtOv(balls), k: 'W', tx: `<b>${btr.name}</b> OUT (${btr.r} off ${btr.b}) — b ${bwl.name}`, sc: `${runs}/${wk}`
          });
          if (wk < 10 && nextB < 11) str = nextB++;
        } else {
          const r = hit.k as number;
          runs += r; btr.r += r; bwl.r += r; bwl.overR += r;
          if (r === 4) btr.f++;
          if (r === 6) btr.s++;
          if (r === 0) bwl.dots++;
          btr.eye = Math.max(0, Math.min(100, btr.eye + LIMITED_SHOTS[shot].eye));
          const remB = maxB - balls;
          const needR = target !== null ? Math.max(0, target - runs) : null;
          const rrrStr = (needR !== null && remB > 0) ? (needR / (remB / 6)).toFixed(2) : null;
          const tx = (r === 4 || r === 6)
            ? `<b>${btr.name}</b> ${r === 6 ? 'SIX!' : 'FOUR!'} off ${bwl.name}`
            : `${btr.name} ${r === 0 ? 'dot ball' : r + ' run(s)'}`;
          ev.push({
            ...snap,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls, remBalls: remB, need: needR, rrr: rrrStr,
            bat1: `${btr.name} ${btr.r}(${btr.b})*`, o: fmtOv(balls), k: String(r), tx, sc: `${runs}/${wk}`
          });
          if (r % 2 === 1) { const tmp = str; str = nst; nst = tmp; }
        }
        if (balls % 6 === 0) {
          if (bwl.overR === 0) bwl.m++;
          bwl.overR = 0;
          const tmp = str; str = nst; nst = tmp;
          bi = pickNextBowlerIdx(bowlXI, bi, 10);
        }
      }
      return {
        id: batId, runs, wk, balls,
        bat: batXI.map(b => ({ id: b.id, name: b.name, r: b.r, b: b.b, f: b.f, s: b.s, out: b.out })),
        bowl: bowlXI.filter(bw => bw.b > 0).map(bw => ({ id: bw.id, name: bw.name, b: bw.b, m: bw.m, r: bw.r, w: bw.w, dots: bw.dots })),
        fow, ev
      };
    } finally {
      SHOTS = prevSHOTS; SHOT_MODEL = prevMODEL;
    }
  },

  simOdi(m: any, customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[], allowSuperOver = false) {
    const batFirst = Math.random() < 0.5 ? m.a : m.b;
    const bowlFirst = batFirst === m.a ? m.b : m.a;
    const i1 = this.simOdiInn(batFirst, bowlFirst, null, customGetXI);
    const i2 = this.simOdiInn(bowlFirst, batFirst, i1.runs + 1, customGetXI);
    const inns: any[] = [i1, i2];
    let w: string | null = null;
    let txt = 'Match Tied';
    if (i2.runs > i1.runs) {
      w = bowlFirst;
      const wl = 10 - i2.wk;
      txt = `${getTeamMeta(bowlFirst).short} won by ${wl} wkt${wl === 1 ? '' : 's'}`;
    } else if (i1.runs > i2.runs) {
      w = batFirst;
      const rm = i1.runs - i2.runs;
      txt = `${getTeamMeta(batFirst).short} won by ${rm} run${rm === 1 ? '' : 's'}`;
    } else if (allowSuperOver) {
      let soRound = 1;
      let curBatFirst = bowlFirst;
      let curBowlFirst = batFirst;
      while (!w && soRound <= 5) {
        const so1 = this.simSuperOverInn(curBatFirst, curBowlFirst, null, customGetXI, soRound, 'ODI');
        const so2 = this.simSuperOverInn(curBowlFirst, curBatFirst, so1.runs + 1, customGetXI, soRound, 'ODI');
        inns.push(so1, so2);
        const soLbl = soRound > 1 ? `Super Over #${soRound}` : 'Super Over';
        if (so2.runs > so1.runs) {
          w = curBowlFirst;
          txt = `${getTeamMeta(curBowlFirst).short} won ${soLbl} (${so2.runs}/${so2.wk} vs ${so1.runs}/${so1.wk})`;
        } else if (so1.runs > so2.runs) {
          w = curBatFirst;
          txt = `${getTeamMeta(curBatFirst).short} won ${soLbl} (${so1.runs}/${so1.wk} vs ${so2.runs}/${so2.wk})`;
        } else {
          const tmp = curBatFirst;
          curBatFirst = curBowlFirst;
          curBowlFirst = tmp;
          soRound++;
        }
      }
      if (!w) {
        const tieWinner: string = Math.random() < 0.5 ? batFirst : bowlFirst;
        w = tieWinner;
        txt = `${getTeamMeta(tieWinner).short} won Super Over`;
      }
    }
    let potm = 'Team Effort', best = -1;
    inns.forEach(inn => {
      inn.bat.forEach((b: any) => { const p = b.r * 1.0 + b.s * 2.5 + b.f * 1.2 + (b.r >= 100 ? 22 : b.r >= 50 ? 10 : 0); if (p > best) { best = p; potm = `${b.name} (${b.r})`; } });
      inn.bowl.forEach((bw: any) => { const p = bw.w * 24 - bw.r * 0.25 + (bw.w >= 5 ? 18 : 0); if (p > best) { best = p; potm = `${bw.name} (${bw.w}/${bw.r})`; } });
    });
    return { w, txt, potm, inn: inns };
  },

  /* ---------- WTC 5-DAY TEST BALL-BY-BALL TOURNAMENT SIM ---------- */
  simTestInn(
    batId: string,
    bowlId: string,
    target: number | null,
    maxMatchBallsLeft: number,
    decLeadTarget: number | null,
    customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[],
    skipEvents = false
  ) {
    const prevSHOTS = SHOTS, prevMODEL = SHOT_MODEL;
    SHOTS = TEST_SHOTS; SHOT_MODEL = TEST_SHOT_MODEL;
    const S = this.s('WTC');
    const resolveXI = customGetXI || ((tid: string) => this.getMatchXI(tid, 'WTC', true, S));
    const batXI = resolveXI(batId, 'TEST').map((p: any) => ({ ...p, r: 0, b: 0, f: 0, s: 0, out: 'not out', eye: 10 }));
    const bowlXI = extractBowlersFromXI(resolveXI(bowlId, 'TEST')).map((p: any) => ({ ...p, b: 0, m: 0, overR: 0, r: 0, w: 0, dots: 0 }));
    let runs = 0, wk = 0, balls = 0, str = 0, nst = 1, nextB = 2, declared = false;
    let bi = pickNextBowlerIdx(bowlXI, -1, 9999);
    const fow: string[] = [];
    const ev: any[] = [];
    while (balls < maxMatchBallsLeft && wk < 10 && (target === null || runs < target)) {
      if (decLeadTarget !== null && balls % 6 === 0 && (maxMatchBallsLeft - balls) >= 210 && runs >= decLeadTarget && Math.random() < 0.35) {
        declared = true;
        if (!skipEvents) {
          ev.push({ batId, bowlId, tgt: target, o: fmtOv(balls), k: 'B', tx: `<b>${getTeamMeta(batId).short} DECLARED</b> at ${runs}/${wk}`, sc: `${runs}/${wk}d` });
        }
        break;
      }
      const btr = batXI[str], bwl = bowlXI[bi];
      const isTail = (btr?.bat ?? 50) < 50;
      const settleBonus = Math.min(0.14, Math.max(0, ((btr?.eye ?? 10) - 10) * 0.002));
      const rnd = Math.random();
      let shot = 'PUSH';
      if (target !== null) {
        const rrr = (target - runs) / Math.max(1, (maxMatchBallsLeft - balls) / 6);
        shot = rrr > 2.6 && wk < 7 && !isTail
          ? (rnd < 0.72 ? 'PUSH' : 'STOP')
          : (rnd < (isTail ? 0.30 : 0.56) ? 'PUSH' : 'STOP');
      } else if (isTail) {
        shot = rnd < 0.72 ? 'STOP' : 'PUSH';
      } else {
        shot = rnd < (0.48 + settleBonus) ? 'PUSH' : 'STOP';
      }
      const pr = calcShotProbs(shot, { ...btr, eyeIn: btr.eye }, bwl, TEST_SHOT_MODEL, []);
      const ranges = rollRanges(pr);
      const roll = Math.floor(Math.random() * 10000) + 1;
      const hit = ranges.find(x => roll >= x.lo && roll <= x.hi)!;
      balls++; btr.b++; bwl.b++;
      if (hit.k === 'W') {
        wk++; bwl.w++; bwl.dots++;
        btr.out = `b ${bwl.name.split(' ').pop()}`;
        fow.push(`${runs}-${wk} (${btr.name})`);
        if (!skipEvents) {
          ev.push({
            batId, bowlId, tgt: target,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls,
            need: target !== null ? Math.max(0, target - runs) : null,
            leftOv: Math.max(0, Math.round((maxMatchBallsLeft - balls) / 6)),
            bat1: `${btr.name} ${btr.r}(${btr.b})*`,
            bat2: `${batXI[nst]?.name || ''} ${batXI[nst]?.r ?? 0}(${batXI[nst]?.b ?? 0})`,
            bwl: `${bwl.name} ${bwl.w}-${bwl.r} (${fmtOv(bwl.b)})`,
            o: fmtOv(balls), k: 'W', tx: `<b>${btr.name}</b> OUT (${btr.r} off ${btr.b}) — b ${bwl.name}`, sc: `${runs}/${wk}`
          });
        }
        if (wk < 10 && nextB < 11) str = nextB++;
      } else {
        const r = hit.k as number;
        runs += r; btr.r += r; bwl.r += r; bwl.overR += r;
        if (r === 4) btr.f++;
        if (r === 6) btr.s++;
        if (r === 0) bwl.dots++;
        btr.eye = Math.max(0, Math.min(100, btr.eye + TEST_SHOTS[shot].eye));
        if (!skipEvents) {
          const tx = (r === 4 || r === 6)
            ? `<b>${btr.name}</b> ${r === 6 ? 'SIX!' : 'FOUR!'} off ${bwl.name}`
            : `${btr.name} ${r === 0 ? 'defends solidly' : r + ' run(s)'}`;
          ev.push({
            batId, bowlId, tgt: target,
            crr: balls > 0 ? (runs / (balls / 6)).toFixed(2) : '0.00',
            runs, wk, balls,
            need: target !== null ? Math.max(0, target - runs) : null,
            leftOv: Math.max(0, Math.round((maxMatchBallsLeft - balls) / 6)),
            bat1: `${btr.name} ${btr.r}(${btr.b})*`,
            bat2: `${batXI[nst]?.name || ''} ${batXI[nst]?.r ?? 0}(${batXI[nst]?.b ?? 0})`,
            bwl: `${bwl.name} ${bwl.w}-${bwl.r} (${fmtOv(bwl.b)})`,
            o: fmtOv(balls), k: String(r), tx, sc: `${runs}/${wk}`
          });
        }
        if (r % 2 === 1) { const tmp = str; str = nst; nst = tmp; }
      }
      if (balls % 6 === 0) {
        if (bwl.overR === 0) bwl.m++;
        bwl.overR = 0;
        const tmp = str; str = nst; nst = tmp;
        bi = pickNextBowlerIdx(bowlXI, bi, 9999);
      }
    }
    SHOTS = prevSHOTS; SHOT_MODEL = prevMODEL;
    return {
      id: batId, runs, wk, balls, declared,
      bat: batXI.map(b => ({ id: b.id, name: b.name, r: b.r, b: b.b, f: b.f, s: b.s, out: b.out })),
      bowl: bowlXI.filter(bw => bw.b > 0).map(bw => ({ id: bw.id, name: bw.name, b: bw.b, m: bw.m, r: bw.r, w: bw.w, dots: bw.dots })),
      fow, ev
    };
  },

  simTest(
    m: any,
    customGetXI?: (tid: string, fmt: 'T20' | 'TEST') => any[],
    opts?: { days?: number; followOnLead?: number; skipEvents?: boolean }
  ) {
    const batA = Math.random() < 0.5 ? m.a : m.b;
    const batB = batA === m.a ? m.b : m.a;
    const days = opts?.days || TEST_DAYS;
    const followLead = opts?.followOnLead ?? FOLLOW_ON_LEAD;
    const skipEv = !!opts?.skipEvents;
    let left = days * DAY_BALLS;
    const inns: any[] = [];

    const i1 = this.simTestInn(batA, batB, null, left, days === 4 ? 390 : 435, customGetXI, skipEv);
    inns.push(i1); left -= i1.balls;
    if (left <= 0) return this._finishSimTest(inns, batA, batB);

    const i2 = this.simTestInn(batB, batA, null, left, i1.runs + (days === 4 ? 175 : 210), customGetXI, skipEv);
    inns.push(i2); left -= i2.balls;
    if (left <= 0) return this._finishSimTest(inns, batA, batB);

    const followOn = (i1.runs - i2.runs >= followLead) && left >= (days === 4 ? 540 : 720) && Math.random() < 0.68;
    const bat3 = followOn ? batB : batA;
    const bowl3 = followOn ? batA : batB;
    const oppTotAfter2 = followOn ? i1.runs : i2.runs;
    const ownTotAfter2 = followOn ? i2.runs : i1.runs;
    const estLeftOv3 = Math.max(30, (left - (days === 4 ? 220 : 300)) / 6);
    const cushion3 = Math.max(days === 4 ? 225 : 265, Math.min(days === 4 ? 345 : 390, Math.round(estLeftOv3 * 3.6 + 55)));
    const decTarget3 = Math.max(days === 4 ? 205 : 240, (oppTotAfter2 - ownTotAfter2) + cushion3);

    const i3 = this.simTestInn(bat3, bowl3, null, left, decTarget3, customGetXI, skipEv);
    inns.push(i3); left -= i3.balls;

    const tot3A = inns.filter(x => x.id === batA).reduce((s, x) => s + x.runs, 0);
    const tot3B = inns.filter(x => x.id === batB).reduce((s, x) => s + x.runs, 0);
    if (followOn && tot3B < tot3A) {
      return this._finishSimTest(inns, batA, batB, `${getTeamMeta(batA).short} won by an innings & ${tot3A - tot3B} runs`, batA);
    }
    if (!followOn && tot3A < tot3B) {
      return this._finishSimTest(inns, batA, batB, `${getTeamMeta(batB).short} won by an innings & ${tot3B - tot3A} runs`, batB);
    }
    if (left <= 0) return this._finishSimTest(inns, batA, batB);

    const bat4 = bowl3, bowl4 = bat3;
    const target4 = (bat4 === batA ? (tot3B - tot3A) : (tot3A - tot3B)) + 1;
    const i4 = this.simTestInn(bat4, bowl4, target4, left, null, customGetXI, skipEv);
    inns.push(i4);

    if (i4.runs >= target4) {
      const wl = 10 - i4.wk;
      return this._finishSimTest(inns, batA, batB, `${getTeamMeta(bat4).short} won by ${wl} wkt${wl === 1 ? '' : 's'}`, bat4);
    }
    if (i4.wk >= 10) {
      if (i4.runs === target4 - 1) return this._finishSimTest(inns, batA, batB, 'Test Tied!', null);
      const rm = target4 - 1 - i4.runs;
      return this._finishSimTest(inns, batA, batB, `${getTeamMeta(bowl4).short} won by ${rm} run${rm === 1 ? '' : 's'}`, bowl4);
    }
    return this._finishSimTest(inns, batA, batB, 'Match Drawn', null);
  },

  _finishSimTest(inns: any[], _a: string, _b: string, forcedTxt?: string, forcedWin?: string | null) {
    let potm = 'Team Effort', best = -1;
    inns.forEach(inn => {
      inn.bat.forEach((b: any) => { const p = b.r * 1.1 + b.s * 2 + b.f; if (p > best) { best = p; potm = `${b.name} (${b.r})`; } });
      inn.bowl.forEach((bw: any) => { const p = bw.w * 24 - bw.r * 0.25; if (p > best) { best = p; potm = `${bw.name} (${bw.w}/${bw.r})`; } });
    });
    return {
      w: forcedWin === undefined ? null : forcedWin,
      txt: forcedTxt || 'Match Drawn',
      potm,
      inn: inns
    };
  },

  sim(m: any, targetMode?: CupMode) {
    const mode = targetMode || this.mode;
    if (mode === 'WTC') return this.simTest(m);
    if (mode === 'ODI') return this.simOdi(m, undefined, !!(m?.stg && m.stg !== 'LEAGUE'));
    return this.simT20(m);
  },

  apply(m: any, r: any, targetMode?: CupMode) {
    const mode = targetMode || this.mode;
    const S = this.s(mode);
    if (!S) return;
    // Strip heavy ball-by-ball commentary stream before persisting to localStorage
    const cleanRes = {
      ...r,
      inn: (r.inn || []).map((inn: any) => {
        const { ev: _ev, ...rest } = inn;
        return rest;
      })
    };
    m.res = cleanRes;

    const isLeague = (m.stg === 'LEAGUE' || m.stg === 'TEST CYCLE');
    if (isLeague) {
      const ta = S.tb[m.a], tb = S.tb[m.b];
      ta.p++; tb.p++;
      if (mode === 'WTC') {
        if (!r.w) {
          if (r.txt.includes('Tied')) {
            ta.t++; tb.t++; ta.pts += 6; tb.pts += 6; ta.f.push('D'); tb.f.push('D');
          } else {
            ta.d++; tb.d++; ta.pts += 4; tb.pts += 4; ta.f.push('D'); tb.f.push('D');
          }
        } else {
          const wObj = S.tb[r.w], lObj = S.tb[r.w === m.a ? m.b : m.a];
          wObj.w++; wObj.pts += 12; wObj.f.push('W');
          lObj.l++; lObj.f.push('L');
        }
        r.inn.forEach((inn: any) => {
          const batT = S.tb[inn.id];
          const bowlId = inn.id === m.a ? m.b : m.a;
          const bowlT = S.tb[bowlId];
          batT.rf += inn.runs; batT.wl += inn.wk;
          bowlT.ra += inn.runs; bowlT.wf += inn.wk;
        });
      } else {
        if (!r.w) {
          ta.t++; tb.t++; ta.pts += 1; tb.pts += 1; ta.f.push('D'); tb.f.push('D');
        } else {
          const wObj = S.tb[r.w], lObj = S.tb[r.w === m.a ? m.b : m.a];
          wObj.w++; wObj.pts += 2; wObj.f.push('W');
          lObj.l++; lObj.f.push('L');
        }
        const iA = r.inn.find((x: any) => x.id === m.a) || r.inn[0];
        const iB = r.inn.find((x: any) => x.id === m.b) || r.inn[1];
        const maxInnB = mode === 'ODI' ? 300 : 120;
        const oA = iA.wk >= 10 ? maxInnB : iA.balls;
        const oB = iB.wk >= 10 ? maxInnB : iB.balls;
        ta.rf += iA.runs; ta.of += oA; ta.ra += iB.runs; ta.oa += oB;
        tb.rf += iB.runs; tb.of += oB; tb.ra += iA.runs; tb.oa += oA;
      }
      if (ta.f.length > 5) ta.f.shift();
      if (tb.f.length > 5) tb.f.shift();
    }

    // Tournament player leaders + Training Camp (bench +1, boosts, rare tiered injuries & auto-promote)
    this.ensureState(S);
    const fmtKey: 'T20' | 'TEST' = mode === 'WTC' ? 'TEST' : 'T20';
    const matchBat: Record<string, { id: string; name: string; team: string; r: number; b: number; role?: PlayerRole }> = {};
    const matchBowl: Record<string, { id: string; name: string; team: string; w: number; r: number; b: number }> = {};
    const xiIds = new Set<string>();

    r.inn.forEach((inn: any) => {
      if (inn.isSuperOver) return;
      const bowlTeamId = inn.id === m.a ? m.b : m.a;
      inn.bat.forEach((b: any) => {
        if (b.id) xiIds.add(b.id);
        if (b.b > 0 || b.r > 0) {
          if (!S.bat[b.id]) S.bat[b.id] = { name: b.name, t: inn.id, r: 0, b: 0, s: 0, f: 0 };
          S.bat[b.id].r += b.r; S.bat[b.id].b += b.b; S.bat[b.id].s += b.s; S.bat[b.id].f += b.f;
          if (!matchBat[b.id]) matchBat[b.id] = { id: b.id, name: b.name, team: inn.id, r: 0, b: 0 };
          matchBat[b.id].r += b.r;
          matchBat[b.id].b += b.b;
        }
      });
      inn.bowl.forEach((bw: any) => {
        if (bw.id) xiIds.add(bw.id);
        if (bw.b > 0) {
          if (!S.bowl[bw.id]) S.bowl[bw.id] = { name: bw.name, t: bowlTeamId, w: 0, r: 0, b: 0 };
          S.bowl[bw.id].w += bw.w; S.bowl[bw.id].r += bw.r; S.bowl[bw.id].b += bw.b;
          if (!matchBowl[bw.id]) matchBowl[bw.id] = { id: bw.id, name: bw.name, team: bowlTeamId, w: 0, r: 0, b: 0 };
          matchBowl[bw.id].w += bw.w;
          matchBowl[bw.id].r += bw.r;
          matchBowl[bw.id].b += bw.b;
        }
      });
    });

    const potmName = (r.potm || '').split(' (')[0];
    TrainingCamp.processPostMatch(S, {
      teamA: m.a,
      teamB: m.b,
      fmtKey,
      scale: 0.75,
      xiIds,
      matchBat,
      matchBowl,
      potmName,
      myTeamId: S.me,
      notifyToast: m.a === S.me || m.b === S.me,
      stamp: `#${m.n} ${m.stg}`
    });

    S.log.unshift({ n: m.n, stg: m.stg, a: m.a, b: m.b, txt: r.txt, me: (m.a === S.me || m.b === S.me) });
    this.advance(mode);
    this.save(mode);
  },

  advance(targetMode?: CupMode) {
    const mode = targetMode || this.mode;
    const S = this.s(mode);
    if (!S) return;
    if (S.fx.some((m: any) => !m.res)) return;

    if (mode === 'WTC') {
      if (!S.po.length) {
        const rows = this.rows('WTC');
        S.po.push({ n: 37, stg: 'WTC FINAL', a: rows[0].id, b: rows[1].id });
        return;
      }
      const fin = S.po[0];
      if (fin && fin.res) {
        if (fin.res.w) S.champ = fin.res.w;
        else {
          // Drawn/Tied WTC Final: Top Seed retains/wins Mace
          S.champ = fin.a;
          fin.res.txt = `${fin.res.txt} — ${getTeamMeta(fin.a).short} win Mace (Top Seed)`;
        }
      }
      return;
    }

    if (mode === 'ODI') {
      // ODI World Cup Knockouts: Semi-Final 1 (#1 vs #4), Semi-Final 2 (#2 vs #3), Final
      if (!S.po.length) {
        const rows = this.rows('ODI');
        S.po.push(
          { n: 67, stg: 'SEMI-FINAL 1', a: rows[0].id, b: rows[3].id },
          { n: 68, stg: 'SEMI-FINAL 2', a: rows[1].id, b: rows[2].id }
        );
        return;
      }
      const sf1 = S.po[0], sf2 = S.po[1];
      if (sf1?.res && sf2?.res && S.po.length === 2) {
        S.po.push({ n: 69, stg: 'ODI WC FINAL', a: sf1.res.w, b: sf2.res.w });
        return;
      }
      const fin = S.po[2];
      if (fin && fin.res) S.champ = fin.res.w;
      return;
    }

    // T20 Playoffs (Qualifier 1, Eliminator, Qualifier 2, Final)
    if (!S.po.length) {
      const rows = this.rows('T20');
      S.po.push(
        { n: 67, stg: 'QUALIFIER 1', a: rows[0].id, b: rows[1].id },
        { n: 68, stg: 'ELIMINATOR',  a: rows[2].id, b: rows[3].id }
      );
      return;
    }
    const q1 = S.po[0], el = S.po[1];
    if (q1.res && el.res && S.po.length === 2) {
      const q1L = q1.res.w === q1.a ? q1.b : q1.a;
      S.po.push({ n: 69, stg: 'QUALIFIER 2', a: q1L, b: el.res.w });
      return;
    }
    const q2 = S.po[2];
    if (q2 && q2.res && S.po.length === 3) {
      S.po.push({ n: 70, stg: 'FINAL', a: q1.res.w, b: q2.res.w });
      return;
    }
    const fin = S.po[3];
    if (fin && fin.res) S.champ = fin.res.w;
  },

  watch(m: any) {
    if (MultiRoom.isCupActive()) {
      if (MultiRoom.room.liveMatch) {
        if (MultiRoom.room.liveMatch.mode === 'watch_ai') MultiRoom.syncWatchFromRoom(true);
        else MultiRoom.spectateActiveMatch();
        return;
      }
      const hA = MultiRoom.isHumanTeam(m.a);
      const hB = MultiRoom.isHumanTeam(m.b);
      if (!hA && !hB && !MultiRoom.isHost()) {
        showToast('Only Host can start Watch Live for CPU matches.');
        return;
      }
      if ((hA || hB) && m.a !== MultiRoom.myTeamId() && m.b !== MultiRoom.myTeamId()) {
        showToast('Cannot start another player’s match — user matches cannot be skipped.');
        return;
      }
    }
    this.stop();
    const mode = this.mode;
    const r = this.sim(m, mode);
    const stream: any[] = [];
    const completedInns: { batId: string; runs: number; wk: number; balls: number; declared?: boolean }[] = [];
    r.inn.forEach((inn: any, idx: number) => {
      const bowlId = inn.id === m.a ? m.b : m.a;
      let chaseTgt: number | null = null;
      if ((mode === 'T20' || mode === 'ODI') && idx % 2 === 1) {
        chaseTgt = r.inn[idx - 1].runs + 1;
      } else if (mode === 'WTC' && idx === 3) {
        const bat4Sum = r.inn.slice(0, 3).filter((x: any) => x.id === inn.id).reduce((s: number, x: any) => s + x.runs, 0);
        const otherSum = r.inn.slice(0, 3).filter((x: any) => x.id !== inn.id).reduce((s: number, x: any) => s + x.runs, 0);
        chaseTgt = (otherSum - bat4Sum) + 1;
      }
      const prevSnapshot = completedInns.map(x => ({ ...x }));
      const innTag = innOrdLabel(inn, idx);
      const baseSummary = { innIdx: idx, prevInns: prevSnapshot, tgt: chaseTgt, isSO: !!inn.isSuperOver, soRound: inn.soRound || 0 };
      stream.push({
        ...baseSummary,
        batId: inn.id, bowlId, k: 'B', o: innTag,
        runs: 0, wk: 0, balls: 0,
        tx: inn.isSuperOver
          ? `<b>⚡ ${getTeamMeta(inn.id).name}</b> Super Over innings begins`
          : `<b>${getTeamMeta(inn.id).name}</b> innings begins`,
        sc: '0/0'
      });
      (inn.ev || []).forEach((e: any) => {
        const curTgt = e.tgt ?? chaseTgt;
        let leadNote = '';
        if (mode === 'WTC' && idx > 0 && idx < 3) {
          const prevBatRuns = prevSnapshot.filter(x => x.batId === inn.id).reduce((s, x) => s + x.runs, 0);
          const prevBowlRuns = prevSnapshot.filter(x => x.batId === bowlId).reduce((s, x) => s + x.runs, 0);
          const diff = (prevBatRuns + (e.runs || 0)) - prevBowlRuns;
          leadNote = diff > 0 ? `${getTeamMeta(inn.id).short} lead by ${diff}` : diff < 0 ? `${getTeamMeta(inn.id).short} trail by ${-diff}` : 'Scores level';
        }
        stream.push({ ...baseSummary, ...e, tgt: curTgt, leadNote });
      });
      const hasNext = idx < r.inn.length - 1;
      let brkInfo: any = null;
      if (hasNext) {
        const nextInn = r.inn[idx + 1];
        const topBat = [...(inn.bat || [])].sort((a: any, b: any) => b.r - a.r)[0];
        const topBowl = [...(inn.bowl || [])].sort((a: any, b: any) => b.w - a.w || a.r - b.r)[0];
        let brkTitle = `🏏 END OF ${innTag} INNINGS`;
        let nextNote = `NEXT: ${innOrdLabel(nextInn, idx + 1)} INNINGS • ${getTeamMeta(nextInn.id).name.toUpperCase()}`;
        if (nextInn.isSuperOver && !inn.isSuperOver) {
          brkTitle = '⚡ MATCH TIED • SUPER OVER!';
          nextNote = `1 OVER • 2 WKTS • ${getTeamMeta(nextInn.id).name.toUpperCase()} BAT FIRST`;
        } else if (nextInn.isSuperOver && inn.isSuperOver && idx % 2 === 1) {
          brkTitle = `⚡ SUPER OVER TIED • SUPER OVER #${nextInn.soRound}!`;
          nextNote = `1 OVER • 2 WKTS • ${getTeamMeta(nextInn.id).name.toUpperCase()} BAT FIRST`;
        } else if (mode === 'T20' || mode === 'ODI') {
          if (inn.isSuperOver) brkTitle = `⚡ END OF SUPER OVER${inn.soRound > 1 ? ` #${inn.soRound}` : ''} • 1ST`;
          nextNote = `TARGET ${inn.runs + 1} FOR ${getTeamMeta(nextInn.id).name.toUpperCase()}`;
        } else if (idx === 2) {
          const bat4Sum = r.inn.slice(0, 3).filter((x: any) => x.id === nextInn.id).reduce((s: number, x: any) => s + x.runs, 0);
          const otherSum = r.inn.slice(0, 3).filter((x: any) => x.id !== nextInn.id).reduce((s: number, x: any) => s + x.runs, 0);
          nextNote = `TARGET ${(otherSum - bat4Sum) + 1} FOR ${getTeamMeta(nextInn.id).name.toUpperCase()}`;
        }
        const metaParts: string[] = [];
        if (topBat && topBat.r > 0) metaParts.push(`🏏 ${topBat.name} ${topBat.r}(${topBat.b})`);
        if (topBowl && topBowl.w > 0) metaParts.push(`🎳 ${topBowl.name} ${topBowl.w}/${topBowl.r}`);
        brkInfo = {
          title: brkTitle,
          team: getTeamMeta(inn.id).name.toUpperCase(),
          score: `${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''} (${fmtOv(inn.balls)} ov)`,
          meta: metaParts.join(' • ') || `${getTeamMeta(inn.id).short} completed innings`,
          nextNote
        };
      }
      stream.push({
        ...baseSummary,
        batId: inn.id, bowlId, k: 'B', o: 'END',
        runs: inn.runs, wk: inn.wk, balls: inn.balls,
        tx: `<b>${getTeamMeta(inn.id).short}</b> finished ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''} (${fmtOv(inn.balls)} ov)`,
        sc: `${inn.runs}/${inn.wk}`,
        brkInfo
      });
      completedInns.push({ batId: inn.id, runs: inn.runs, wk: inn.wk, balls: inn.balls, declared: !!inn.declared });
    });
    this.live = { m, r, stream, i: 0, speed: 240, balls: [] as string[], log: [] as any[], breakCard: null as any, isRemoteWatch: false };
    if (MultiRoom.isCupActive()) {
      const cleanR = {
        ...r,
        inn: (r.inn || []).map((inn: any) => { const { ev: _ev, ...rest } = inn; return rest; })
      };
      MultiRoom.send({ type: 'watch_start', matchN: m.n, result: cleanR, stream, speed: 240 });
    }
    this.render();
    this.tick();
  },

  pushOnlineWatchState(force = false) {
    if (!this.live || this.live.isRemoteWatch || !MultiRoom.isCupActive()) return;
    const now = Date.now();
    if (!force && now - MultiRoom.lastWatchPushMs < 240) return;
    MultiRoom.lastWatchPushMs = now;
    const L = this.live;
    MultiRoom.send({
      type: 'watch_ctrl',
      action: 'tick',
      watchState: {
        i: L.i,
        speed: L.speed,
        balls: L.balls,
        log: L.log.slice(0, 45),
        breakCard: L.breakCard
      }
    });
  },

  tick() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const L = this.live;
    L.breakCard = null;
    if (L.speed === 0) {
      this.pushOnlineWatchState(true);
      this.renderLive();
      return;
    }
    if (L.i >= L.stream.length) {
      const m = L.m, r = L.r;
      this.live = null;
      this.apply(m, r);
      const S = this.s();
      const myT = MultiRoom.isCupActive() ? MultiRoom.myTeamId() : S?.me;
      if (S && S.champ && S.champ === myT) {
        AppState.lifetime.trophies++;
        saveState(true);
      }
      if (MultiRoom.isCupActive() && S) {
        this.lastSimId = m.n;
        MultiRoom.send({ type: 'watch_ctrl', action: 'finish', nextState: S });
      }
      this.render();
      this.card(m.n);
      return;
    }
    const ev = L.stream[L.i++];
    L.log.unshift(ev);
    if (ev.k !== 'B') {
      L.balls.push(ev.k);
      if (L.balls.length > 6) L.balls.shift();
    }
    if (ev.brkInfo && L.i < L.stream.length) {
      L.breakCard = ev.brkInfo;
      this.pushOnlineWatchState(true);
      this.renderLive();
      this.tm = setTimeout(() => {
        if (!this.live || this.live.isRemoteWatch) return;
        this.live.breakCard = null;
        this.tick();
      }, 2500);
      return;
    }
    this.pushOnlineWatchState(false);
    this.renderLive();
    this.tm = setTimeout(() => this.tick(), L.speed);
  },

  skipOver() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const L = this.live;
    L.breakCard = null;
    for (let s = 0; s < 6 && L.i < L.stream.length; s++) {
      const ev = L.stream[L.i++];
      L.log.unshift(ev);
      if (ev.k !== 'B') {
        L.balls.push(ev.k);
        if (L.balls.length > 6) L.balls.shift();
      }
      if (ev.brkInfo && L.i < L.stream.length) {
        L.breakCard = ev.brkInfo;
        this.pushOnlineWatchState(true);
        this.renderLive();
        if (L.speed > 0) {
          this.tm = setTimeout(() => {
            if (!this.live || this.live.isRemoteWatch) return;
            this.live.breakCard = null;
            this.tick();
          }, 2500);
        }
        return;
      }
      if (ev.k === 'B' && s > 0) break;
    }
    this.pushOnlineWatchState(true);
    this.renderLive();
    if (L.speed > 0) this.tm = setTimeout(() => this.tick(), L.speed);
  },

  skipLive() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const { m, r } = this.live;
    this.live = null;
    this.apply(m, r);
    const S = this.s();
    const myT = MultiRoom.isCupActive() ? MultiRoom.myTeamId() : S?.me;
    if (S && S.champ && S.champ === myT) {
      AppState.lifetime.trophies++;
      saveState(true);
    }
    if (MultiRoom.isCupActive() && S) {
      this.lastSimId = m.n;
      MultiRoom.send({ type: 'watch_ctrl', action: 'finish', nextState: S });
    }
    this.render();
    this.card(m.n);
  },

  stop(notifyServer = true) {
    clearTimeout(this.tm);
    clearTimeout(this.simTm);
    const wasCtrl = !!(this.live && !this.live.isRemoteWatch && MultiRoom.isCupActive() && MultiRoom.room?.liveMatch?.mode === 'watch_ai' && MultiRoom.room.liveMatch.controllerId === MultiRoom.myId());
    this.live = null;
    if (notifyServer && wasCtrl) {
      MultiRoom.send({ type: 'watch_ctrl', action: 'stop' });
    }
  },

  simToMine() {
    if (MultiRoom.isCupActive()) {
      if (!MultiRoom.isHost()) return showToast('Only Host can simulate CPU matches.');
      if (MultiRoom.room.liveMatch) return showToast('A live match is currently active.');
      const S = this.s();
      if (!S) return;
      let count = 0;
      let lastN: number | null = null;
      while (true) {
        const m = this.cur();
        if (!m || MultiRoom.isHumanTeam(m.a) || MultiRoom.isHumanTeam(m.b)) break;
        const r = this.sim(m);
        this.apply(m, r);
        lastN = m.n;
        count++;
        if (count > 80) break;
      }
      if (!count) {
        showToast('Next fixture involves a room player — cannot skip!');
        return;
      }
      this.lastSimId = lastN;
      if (S.champ && S.champ === MultiRoom.myTeamId()) {
        AppState.lifetime.trophies++;
        saveState(true);
      }
      MultiRoom.send({ type: 'season_sim', op: 'sim_ai', nextState: S, lastSimMatchN: lastN });
      this.render();
      return;
    }

    this.stop();
    this.lastSimId = null;
    const step = () => {
      const S = this.s(), m = this.cur();
      if (!S || !m || m.a === S.me || m.b === S.me) {
        this.render();
        return;
      }
      const r = this.sim(m);
      this.apply(m, r);
      if (S.champ === S.me) {
        AppState.lifetime.trophies++;
        saveState(true);
      }
      this.render();
      this.simTm = setTimeout(step, 90);
    };
    step();
  },

  renderLive() {
    const body = document.getElementById('cup-body');
    if (!body || !this.live) return;
    const L = this.live;
    const isRemote = !!L.isRemoteWatch;
    const curEv = L.log[0] || { sc: '0/0', o: '0.0', batId: L.m.a, bowlId: L.m.b, prevInns: [], innIdx: 0 };
    const batId = curEv.batId || L.m.a;
    const bowlId = curEv.bowlId || L.m.b;
    const prevInns = curEv.prevInns || [];
    const innIdx = curEv.innIdx ?? prevInns.length;
    const curInnObj = L.r.inn[innIdx];
    const innTag = innOrdLabel(curInnObj, innIdx);
    const tgtText = curEv.tgt ? `${curInnObj?.isSuperOver ? 'SO • ' : ''}TARGET ${curEv.tgt}` : `${L.m.stg} · ${innTag} INN`;
    const crrText = curEv.crr ? ` • CRR ${curEv.crr}` : '';
    let chaseCallout = `${L.m.stg} • ${innTag} INNINGS`;
    if (curEv.tgt) {
      const needRuns = curEv.need ?? Math.max(0, curEv.tgt - (curEv.runs || 0));
      if (this.mode === 'T20' || this.mode === 'ODI') {
        const innMaxB = this.mode === 'ODI' ? 300 : 120;
        const remB = curEv.remBalls ?? Math.max(0, (curInnObj?.isSuperOver ? 6 : innMaxB) - (curEv.balls || 0));
        const rrrVal = curEv.rrr || (remB > 0 ? (needRuns / (remB / 6)).toFixed(2) : '0.00');
        chaseCallout = `${curInnObj?.isSuperOver ? uiIcon('bolt', 11) + ' SUPER OVER • ' : uiIcon('target', 11)} TARGET ${curEv.tgt} • ${getTeamMeta(batId).short} NEED ${needRuns} OFF ${remB}b • RRR ${rrrVal}`;
      } else {
        chaseCallout = `${uiIcon('target', 11)} TARGET ${curEv.tgt} • ${getTeamMeta(batId).short} NEED ${needRuns} RUNS (${curEv.leftOv ?? ''} OV LEFT)`;
      }
    } else if (curEv.leadNote) {
      chaseCallout = `${uiIcon('cap', 11)} ${curEv.leadNote} • ${curEv.leftOv ?? ''} OV LEFT`;
    } else if ((this.mode === 'T20' || this.mode === 'ODI') && curEv.balls > 0) {
      const innMaxB = this.mode === 'ODI' ? 300 : 120;
      chaseCallout = curInnObj?.isSuperOver
        ? `${uiIcon('bolt', 11)} SUPER OVER • 1 OVER / 2 WKTS • CRR ${curEv.crr || '0.00'}`
        : `${uiIcon('bat', 11)} 1ST INNINGS • PROJ ${Math.round((curEv.runs / curEv.balls) * innMaxB)}`;
    }
    const innBadges = [
      ...prevInns.map((x: any, i: number) => `<span class="live-inn-badge">${innOrdLabel(L.r.inn[i], i)} ${getTeamMeta(x.batId).short} ${x.runs}/${x.wk}${x.declared ? 'd' : ''} (${fmtOv(x.balls)})</span>`),
      `<span class="live-inn-badge cur">${innTag} ${getTeamMeta(batId).short} ${curEv.sc} (${curEv.o})*</span>`
    ].join('');
    const brkHtml = L.breakCard ? `
      <div class="cup-live-brk">
        <div class="cup-brk-card">
          <div class="cup-brk-title">${L.breakCard.title}</div>
          <div class="cup-brk-score">${L.breakCard.team} • ${L.breakCard.score}</div>
          <div class="cup-brk-meta">${L.breakCard.meta}</div>
          <div class="cup-brk-next">${L.breakCard.nextNote}</div>
          ${!isRemote ? `<button class="btn btn-amber btn-sm" data-cont-brk="1">${uiIcon('play', 11)} CONTINUE NOW</button>` : '<div style="font-size:10px;color:#7dd3fc;font-weight:800;">SYNCING WITH HOST…</div>'}
        </div>
      </div>` : '';
    body.innerHTML = `
      <div class="live">
        ${brkHtml}
        <div class="live-top-board">
          <div class="live-team-col">
            ${shieldSVG(batId, 32)}
            <div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="lv" style="color:#ef4444;font-weight:900;font-size:10px;letter-spacing:0.6px;">● ${L.speed === 0 ? 'PAUSED' : 'LIVE'}</span>
                <b style="font-family:var(--disp);font-size:15px;color:#fff;letter-spacing:0.5px;">${getTeamMeta(batId).name.toUpperCase()}${MultiRoom.isCupActive() ? MultiRoom.tag(batId) : ''}</b>
              </div>
              <div class="live-sub-line">${tgtText}${crrText} • vs ${getTeamMeta(bowlId).short}${MultiRoom.isCupActive() ? MultiRoom.tag(bowlId) : ''} ${shieldSVG(bowlId, 16)}</div>
            </div>
          </div>
          <div style="text-align:center;">
            <div class="live-score-main">${curEv.sc} <span style="font-size:13px;color:#94a3b8;">(${curEv.o} ov)</span></div>
          </div>
          <div class="spd">
            ${isRemote ? `<span class="badge b-mid ui-lbl" style="padding:4px 8px;">${uiIcon('tv', 10)} SYNCED STREAM</span>` : `
              <button data-spd="0" class="${L.speed === 0 ? 'on' : ''}">PAUSE</button>
              <button data-spd="240" class="${L.speed === 240 ? 'on' : ''}">1X</button>
              <button data-spd="85" class="${L.speed === 85 ? 'on' : ''}">3X</button>
              <button data-spd="18" class="${L.speed === 18 ? 'on' : ''}">MAX</button>
              <button data-skip-over="1">+1 OV</button>
              <button data-skip="1">FINISH</button>
            `}
          </div>
        </div>
        <div class="live-chase-banner">
          <div class="live-chase-pills">${innBadges}</div>
          <div class="live-tgt-callout ui-lbl">${chaseCallout}</div>
        </div>
        <div class="live-crease-grid">
          <div class="live-crease-cell"><span class="ui-lbl">${uiIcon('bat', 11)} ${curEv.bat1 || 'Crease'}</span><span>${curEv.bat2 || ''}</span></div>
          <div class="live-crease-cell"><span class="ui-lbl">${uiIcon('bowl', 11)} ${curEv.bwl || 'Bowling'}</span></div>
          <div class="balls">${L.balls.map((b: string) => `<i class="r${b}">${b}</i>`).join('')}</div>
        </div>
        <div class="comm">
          ${L.log.slice(0, 45).map((e: any) => `<div class="r${e.k}"><span><span class="live-k-pill">${e.k === 'B' ? '•' : e.k}</span><b>${e.o}</b> ${e.tx}</span><span style="color:#94a3b8;font-weight:800;">${e.sc}</span></div>`).join('')}
        </div>
      </div>
    `;
  },

  card(n: number) {
    const S = this.s();
    if (!S) return;
    const myTeam = MultiRoom.isCupActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
    const m = [...S.fx, ...S.po].find((x: any) => x.n === n);
    if (!m || !m.res) return;
    const r = m.res;
    const isMeWin = !!(r.w && r.w === myTeam);
    const isMeLose = !!(r.w && r.w !== myTeam && (m.a === myTeam || m.b === myTeam));
    const endStatus = !r.w ? 'neutral' : (isMeWin ? 'win' : isMeLose ? 'lose' : 'neutral');
    const rec = {
      p1: m.a,
      p2: m.b,
      t1Short: getTeamMeta(m.a).short,
      t2Short: getTeamMeta(m.b).short,
      format: this.mode === 'WTC' ? 'TEST' : (this.mode === 'ODI' ? '50 OV' : '20 OV'),
      winnerId: r.w,
      isLive: false,
      isCup: true,
      resultText: r.txt,
      fullResultText: `${m.stg} • ${r.txt.toUpperCase()}`,
      endStatus,
      potm: r.potm || 'Team Effort',
      innings: (r.inn || []).map((inn: any) => ({
        batId: inn.id,
        bowlId: inn.id === m.a ? m.b : m.a,
        runs: inn.runs,
        wkts: inn.wk,
        balls: inn.balls,
        declared: !!inn.declared,
        isSuperOver: !!inn.isSuperOver,
        soRound: inn.soRound || 0,
        fow: inn.fow || [],
        batting: (inn.bat || []).map((b: any) => ({
          id: b.id,
          name: b.name,
          runs: b.r,
          balls: b.b,
          fours: b.f,
          sixes: b.s,
          out: b.out !== 'not out',
          status: b.out || 'not out'
        })),
        bowlers: (inn.bowl || []).map((bw: any) => ({
          id: bw.id,
          name: bw.name,
          balls: bw.b,
          maidens: bw.m ?? 0,
          runs: bw.r,
          wkts: bw.w,
          dotBalls: bw.dots ?? 0
        }))
      }))
    };
    openScorecard(rec, false);
  },

  render() {
    const root = document.getElementById('cup-root');
    if (!root) return;
    const isOnline = MultiRoom.isCupActive();
    const mode = isOnline ? (MultiRoom.room.cupMode as CupMode) : this.mode;
    if (isOnline) this.mode = mode;
    const S = this.s(mode);
    if (S && this.tab === 'menu') this.tab = 'hub';
    const ctxKey = !S ? `pick:${mode}` : (this.live ? `live:${mode}:${this.live.m?.n || ''}` : `season:${mode}:${this.tab}`);
    renderWithScrollPreserve(root, ctxKey, () => {
    const modeSwitchHtml = isOnline ? MultiRoom.topCodePillHtml() : `
      <div class="tb-mode-pill" id="cup-mode-switch">
        <button class="tb-mode ${mode === 'T20' ? 'on-t20' : ''} ui-lbl" data-cup-mode="T20">T20 WORLD CUP</button>
        <button class="tb-mode ${mode === 'ODI' ? 'on-odi' : ''} ui-lbl" data-cup-mode="ODI">ODI WORLD CUP</button>
        <button class="tb-mode ${mode === 'WTC' ? 'on-wtc' : ''} ui-lbl" data-cup-mode="WTC">WTC TEST CUP</button>
      </div>
    `;
    const cupTitle = mode === 'ODI' ? 'ODI WORLD CUP (50 OV)' : (mode === 'WTC' ? 'WTC TEST CUP' : 'T20 WORLD CUP');

    if (!S) {
      const fmtKeyPick: 'T20' | 'TEST' = mode === 'WTC' ? 'TEST' : 'T20';
      root.innerHTML = `
        <div class="lg-fs-wrap">
          <div class="fs-topbar">
            <div class="fs-top-left">
              <button class="btn btn-dark btn-sm" data-go="menu">${uiIcon('back', 11)} BACK</button>
              <span class="fs-title ui-lbl">${cupTitle}</span>
              <span class="pc-card-note">ONE-CLICK NATION LIST · 12 NATIONS</span>
            </div>
            <div class="fs-top-actions">${modeSwitchHtml}${modeUtilBtnsHtml()}</div>
          </div>
          <div id="cup-body" class="fs-body">
            <div class="wc-list scroll">
              <div class="home-sec-hdr">
                <span>SELECT NATION TO START ${cupTitle}</span>
                <span>12 NATIONS · -25% CUP SCALING</span>
              </div>
              ${TEAM_IDS.map(tid => {
                const t = getTeamMeta(tid);
                const r = teamRatings(tid, fmtKeyPick);
                const cBat = Math.round(r.bat * 0.75);
                const cBwl = Math.round(r.bwl * 0.75);
                return `
                  <button class="wc-row" style="--c:${t.c1}" data-pick="${tid}">
                    <div class="wc-row-left">
                      ${shieldSVG(tid, 24)}
                      <div class="wc-row-txt">
                        <div class="wc-row-title">${t.name} <small style="color:#94a3b8;font-weight:800;">(${t.short})</small></div>
                        <div class="wc-row-sub">${mode === 'ODI' ? '50 Overs · Round-Robin + Semi-Finals + Final' : (mode === 'WTC' ? '5-Day Test Cycle · Top 2 Reach Final' : '20 Overs · Round-Robin + Playoffs')}</div>
                      </div>
                    </div>
                    <div class="wc-row-right">
                      <span class="wc-row-stats">BAT ${cBat} · BWL ${cBwl}</span>
                      <span class="wc-row-act">START &rsaquo;</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      return;
    }

    const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    this.ensureState(S);
    if (!this.squadTeam || !TEAMS[this.squadTeam]) this.squadTeam = myTeam;
    if (this.tab === 'menu') this.tab = 'hub';

    if (this.live) {
      root.innerHTML = `
        <div class="lg-fs-wrap">
          <div class="fs-topbar">
            <div class="fs-top-left">
              <button class="btn btn-dark btn-sm" data-tab="hub">${uiIcon('back', 11)} BACK</button>
              <span class="fs-title ui-lbl">${uiIcon('tv', 12)} LIVE • ${this.live.m.stg}</span>
            </div>
            <div class="fs-top-actions">
              ${!this.live.isRemoteWatch ? `<button class="btn btn-red btn-sm" id="cup-stop-watch">${uiIcon('close', 11)} STOP</button>` : ''}
              ${modeUtilBtnsHtml()}
            </div>
          </div>
          <div id="cup-body" class="fs-body"></div>
        </div>
      `;
      this.renderLive();
      return;
    }

    const cur = this.cur();
    const isMyTurn = cur && (cur.a === myTeam || cur.b === myTeam);
    const simM = this.lastSimId !== null ? [...S.fx, ...S.po].find((x: any) => x.n === this.lastSimId && x.res) : null;
    const rows = this.rows(mode);
    const myRank = rows.findIndex(r => r.id === myTeam) + 1;
    const myRow = rows[myRank - 1] || rows[0];
    const doneCount = S.fx.filter((x: any) => x.res).length;
    const myFmtKey: 'T20' | 'TEST' = mode === 'WTC' ? 'TEST' : 'T20';
    const qCount = mode === 'WTC' ? 2 : 4;
    const lm = isOnline ? MultiRoom.room?.liveMatch : null;
    const isHost = isOnline && MultiRoom.isHost();

    const standingsTitle = mode === 'WTC'
      ? 'WORLD TEST CHAMPIONSHIP TABLE'
      : (mode === 'ODI' ? 'ODI WORLD CUP TABLE' : 'T20 WORLD CUP TABLE');
    const qualNote = mode === 'WTC'
      ? "TOP 2 REACH LORD'S FINAL"
      : (mode === 'ODI' ? 'TOP 4 REACH SEMI-FINALS' : 'TOP 4 REACH PLAYOFFS');

    const standingsTableHtml = (noteTxt: string) => `
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title">${standingsTitle}</span>
          <span class="pc-card-note">${noteTxt}</span>
        </div>
        <table class="pc-tbl">
          <thead>
            <tr>
              <th>#</th><th>TEAM</th><th class="num">P</th><th class="num">W</th><th class="num">L</th>
              <th class="num">${mode === 'WTC' ? 'D' : 'T'}</th>
              <th class="num">PTS</th><th class="num">${mode === 'WTC' ? 'PCT%' : 'NRR'}</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr class="${i === qCount - 1 ? 'q-cut' : ''} ${r.id === myTeam ? 'mine' : ''}">
                <td style="color:${i < qCount ? '#34d399' : '#94a3b8'};font-weight:900;">${i + 1}</td>
                <td><span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;"><b style="color:#fff;">${getTeamMeta(r.id).short}</b><span style="color:#94a3b8;">${getTeamMeta(r.id).name}</span>${isOnline ? MultiRoom.tag(r.id) : ''}</span></td>
                <td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td>
                <td class="num">${mode === 'WTC' ? r.d : r.t}</td>
                <td class="num"><b>${r.pts}</b></td>
                <td class="num">${mode === 'WTC' ? `${r.pct.toFixed(1)}%` : `${r.nrr >= 0 ? '+' : ''}${r.nrr.toFixed(2)}`}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const buildMatchActionBtns = (m: any, compact = false) => {
      if (!isOnline) {
        const myTurn = m.a === myTeam || m.b === myTeam;
        if (compact) {
          return `
            <span style="display:flex;gap:4px;align-items:center;">
              ${myTurn ? `<button class="car-btn-xs play ui-lbl" data-cup-fx-play="1">${uiIcon('play', 10)} PLAY</button>` : ''}
              <button class="car-btn-xs watch ui-lbl" data-cup-fx-watch="1">${uiIcon('tv', 10)} WATCH</button>
              <button class="car-btn-xs sim ui-lbl" data-cup-fx-sim="1">${uiIcon('bolt', 10)} SIM</button>
            </span>
          `;
        }
        return {
          btns: myTurn
            ? `<button class="btn btn-green btn-sm" data-act="play">${uiIcon('play', 11)} PLAY MATCH</button><button class="btn btn-amber btn-sm" data-act="sim">${uiIcon('bolt', 11)} SIM MATCH</button>`
            : `<button class="btn btn-green btn-sm" data-act="toMe">${uiIcon('bolt', 11)} GO TO MY NEXT MATCH</button><button class="btn btn-dark btn-sm" data-act="sim">SIM NEXT</button><button class="btn btn-dark btn-sm" data-act="watch">WATCH</button>`,
          note: !myTurn ? 'This fixture is between other nations. Press GO TO MY NEXT MATCH to skip ahead, then PLAY.' : ''
        };
      }
      if (lm && lm.matchN === m.n) {
        const isParticipant = m.a === myTeam || m.b === myTeam;
        if (lm.mode === 'watch_ai') {
          return compact
            ? `<button class="car-btn-xs watch ui-lbl" data-multi-spectate="1">${uiIcon('tv', 10)} WATCH LIVE</button>`
            : { btns: `<button class="btn btn-blue btn-sm" data-multi-spectate="1">${uiIcon('tv', 11)} WATCH LIVE STREAM</button>`, note: 'CPU Broadcast is currently live in this room.' };
        }
        if (isParticipant) {
          return compact
            ? `<button class="car-btn-xs play ui-lbl" data-multi-rejoin="1">${uiIcon('play', 10)} RESUME</button>`
            : { btns: `<button class="btn btn-green btn-sm" data-multi-rejoin="1">${uiIcon('play', 11)} RESUME YOUR LIVE MATCH</button>`, note: 'Your match is currently live. Tap RESUME to jump right back in.' };
        }
        return compact
          ? `<button class="car-btn-xs watch ui-lbl" data-multi-spectate="1">${uiIcon('tv', 10)} SPECTATE</button>`
          : { btns: `<button class="btn btn-blue btn-sm" data-multi-spectate="1">${uiIcon('tv', 11)} SPECTATE LIVE</button>`, note: 'Room players are currently playing this match live.' };
      }
      const hA = MultiRoom.isHumanTeam(m.a);
      const hB = MultiRoom.isHumanTeam(m.b);
      const myTurn = m.a === myTeam || m.b === myTeam;
      if (hA && hB) {
        if (myTurn) {
          return compact
            ? `<button class="car-btn-xs play ui-lbl" data-cup-fx-play="1">${uiIcon('play', 10)} PLAY H2H</button>`
            : { btns: `<button class="btn btn-green btn-sm" data-act="play">${uiIcon('play', 11)} PLAY LIVE H2H</button>`, note: 'Human vs Human fixture — both captains ready up & toss live. Cannot be skipped by Host.' };
        }
        return compact
          ? `<span class="fr" style="color:#7dd3fc;">Waiting H2H</span>`
          : { btns: `<span class="badge b-mid ui-lbl">${uiIcon('users', 11)} H2H MATCH PENDING</span>`, note: `Waiting for ${getTeamMeta(m.a).short} & ${getTeamMeta(m.b).short} captains to start Live H2H.` };
      }
      if (hA || hB) {
        if (myTurn) {
          return compact
            ? `<span style="display:flex;gap:4px;"><button class="car-btn-xs play ui-lbl" data-cup-fx-play="1">${uiIcon('play', 10)} PLAY</button><button class="car-btn-xs sim ui-lbl" data-cup-fx-sim="1">${uiIcon('bolt', 10)} SIM</button></span>`
            : { btns: `<button class="btn btn-green btn-sm" data-act="play">${uiIcon('play', 11)} PLAY MATCH</button><button class="btn btn-amber btn-sm" data-act="sim">${uiIcon('bolt', 11)} SIM MY MATCH</button><button class="btn btn-dark btn-sm" data-act="watch">${uiIcon('tv', 11)} WATCH</button>`, note: 'Your fixture vs CPU — play it live or choose Sim Match yourself.' };
        }
        const ow = MultiRoom.owner(hA ? m.a : m.b);
        return compact
          ? `<span class="fr" style="color:#fbbf24;">@${escHtmlStr(ow?.name || 'User')}</span>`
          : { btns: `<span class="badge b-ar ui-lbl">${uiIcon('lock', 11)} USER MATCH (${escHtmlStr(ow?.name || 'PLAYER')})</span>`, note: `Only ${ow?.name || 'this player'} can play or simulate their own match.` };
      }
      if (isHost) {
        return compact
          ? `<span style="display:flex;gap:4px;"><button class="car-btn-xs watch ui-lbl" data-cup-fx-watch="1">${uiIcon('tv', 10)} WATCH</button><button class="car-btn-xs sim ui-lbl" data-cup-fx-sim="1">${uiIcon('bolt', 10)} SIM</button></span>`
          : { btns: `<button class="btn btn-green btn-sm" data-act="toMe">${uiIcon('bolt', 11)} SIM CPU UNTIL USER MATCH</button><button class="btn btn-dark btn-sm" data-act="sim">SIM NEXT</button><button class="btn btn-dark btn-sm" data-act="watch">WATCH</button>`, note: 'Host controls synchronized CPU matches. Stops automatically at every human fixture.' };
      }
      return compact
        ? `<span class="fr" style="color:#64748b;">Host CPU</span>`
        : { btns: `<span class="badge b-stk ui-lbl">${uiIcon('tv', 11)} HOST SIMULATING CPU…</span>`, note: 'Only Room Host can simulate or watch CPU vs CPU fixtures.' };
    };

    let mainBodyHtml = '';
    if (this.tab === 'hub') {
      let spotlightHtml = '';
      if (simM) {
        spotlightHtml = renderSimResultCardHtml({
          a: simM.a, b: simM.b, myTeam, stage: `${simM.stg} · MATCH #${simM.n}`, res: simM.res,
          cardAttr: `data-card="${simM.n}"`, nextAttr: 'data-cup-next="1"',
          nextLabel: cur ? `${uiIcon('play', 11)} NEXT MATCH` : `${uiIcon('trophy', 11)} VIEW CHAMPION`
        });
      } else if (S.champ) {
        const champTxt = mode === 'WTC' ? 'TEST CHAMPIONS!' : (mode === 'ODI' ? 'ODI WORLD CHAMPIONS!' : 'T20 WORLD CHAMPIONS!');
        spotlightHtml = `
          <div class="champ">
            ${uiIcon('trophy', 16)}
            <b>${getTeamMeta(S.champ).name.toUpperCase()}${isOnline ? MultiRoom.tag(S.champ) : ''} ARE ${champTxt}</b>
            <span>${S.champ === myTeam ? 'YOU LIFTED THE TROPHY!' : `YOUR TEAM FINISHED #${myRank}`}</span>
          </div>
        `;
      } else if (cur) {
        const actObj = buildMatchActionBtns(cur, false) as { btns: string; note: string };
        spotlightHtml = `
          <div class="vs ${isMyTurn ? 'mine' : ''}">
            <div class="vs-row">
              <div>${shieldSVG(cur.a, 34)}<b>${getTeamMeta(cur.a).name}${isOnline ? MultiRoom.tag(cur.a) : ''}</b></div>
              <i>VS</i>
              <div>${shieldSVG(cur.b, 34)}<b>${getTeamMeta(cur.b).name}${isOnline ? MultiRoom.tag(cur.b) : ''}</b></div>
            </div>
            <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px;">${actObj.btns}</div>
            ${actObj.note ? `<small style="margin-top:6px;">${actObj.note}</small>` : ''}
          </div>
        `;
      }

      mainBodyHtml = `
        ${spotlightHtml}
        ${standingsTableHtml(qualNote)}
      `;
    } else if (this.tab === 'standings') {
      mainBodyHtml = standingsTableHtml(qualNote);
    } else if (this.tab === 'fixtures') {
      const all = [...S.po, ...S.fx];
      mainBodyHtml = `
        <div class="pc-card">
          <div class="pc-card-head">
            <span class="pc-card-title">${mode === 'WTC' ? 'WTC SCHEDULE & FINAL' : (mode === 'ODI' ? 'ODI SCHEDULE & KNOCKOUTS' : 'T20 SCHEDULE & PLAYOFFS')}</span>
            <span class="pc-card-note">${doneCount}/${S.fx.length} PLAYED</span>
          </div>
          <div class="cup-fix">
            ${all.map((m: any) => {
              const isNow = cur && cur.n === m.n;
              const isMe = m.a === myTeam || m.b === myTeam;
              const innSum = m.res?.inn
                ? m.res.inn.map((inn: any) => `${inn.isSuperOver ? `SO${inn.soRound > 1 ? inn.soRound : ''} ` : ''}${getTeamMeta(inn.id).short} ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''}`).join(' · ')
                : '';
              return `
                <div class="fx ${isMe ? 'me' : ''} ${m.res ? 'done' : ''} ${isNow ? 'now' : ''}" ${m.res ? `data-card="${m.n}"` : ''}>
                  <span class="fn">#${m.n} · ${m.stg}</span>
                  <span style="display:inline-flex;align-items:center;gap:5px;flex:1;min-width:170px;flex-wrap:wrap;">
                    ${shieldSVG(m.a, 18)} <b>${getTeamMeta(m.a).short}${isOnline ? MultiRoom.tag(m.a) : ''}</b> <i>vs</i> <b>${getTeamMeta(m.b).short}${isOnline ? MultiRoom.tag(m.b) : ''}</b> ${shieldSVG(m.b, 18)}
                    ${innSum ? `<small class="car-match-mini">(${innSum})</small>` : ''}
                  </span>
                  ${m.res ? `
                    <span class="fr">${m.res.txt} <span class="car-btn-xs ui-lbl">${uiIcon('chart', 10)} CARD</span></span>
                  ` : isNow ? (buildMatchActionBtns(m, true) as string) : `<span class="fr" style="color:#64748b;">Scheduled</span>`}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (this.tab === 'leaders') {
      const topBat = Object.values(S.bat).sort((a: any, b: any) => b.r - a.r).slice(0, 12);
      const topBowl = Object.values(S.bowl).sort((a: any, b: any) => (b.w - a.w) || (a.r - b.r)).slice(0, 12);
      mainBodyHtml = `
        <div class="cup-grid">
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('bat', 12)} MOST RUNS (${mode})</span></div>
            <table class="pc-tbl">
              <thead><tr><th>#</th><th>PLAYER</th><th class="num">RUNS</th><th class="num">B</th><th class="num">4/6</th><th class="num">SR</th></tr></thead>
              <tbody>${topBat.length ? topBat.map((b: any, i: number) => {
                const sr = b.b > 0 ? Math.round((b.r / b.b) * 100) : 0;
                return `<tr><td>${i + 1}</td><td>${b.name} <small style="color:#64748b;">${getTeamMeta(b.t).short}</small></td><td class="num"><b>${b.r}</b></td><td class="num">${b.b}</td><td class="num">${b.f || 0}/${b.s || 0}</td><td class="num">${sr}</td></tr>`;
              }).join('') : '<tr><td colspan="6" style="color:#64748b;">Play matches to record stats</td></tr>'}</tbody>
            </table>
          </div>
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('bowl', 12)} MOST WICKETS (${mode})</span></div>
            <table class="pc-tbl">
              <thead><tr><th>#</th><th>PLAYER</th><th class="num">WKTS</th><th class="num">OV</th><th class="num">RUNS</th><th class="num">ECON</th></tr></thead>
              <tbody>${topBowl.length ? topBowl.map((bw: any, i: number) => {
                const econ = bw.b > 0 ? (bw.r / (bw.b / 6)).toFixed(2) : '0.00';
                return `<tr><td>${i + 1}</td><td>${bw.name} <small style="color:#64748b;">${getTeamMeta(bw.t).short}</small></td><td class="num"><b>${bw.w}</b></td><td class="num">${fmtOv(bw.b || 0)}</td><td class="num">${bw.r}</td><td class="num">${econ}</td></tr>`;
              }).join('') : '<tr><td colspan="6" style="color:#64748b;">Play matches to record stats</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      `;
    } else if (this.tab === 'squad') {
      const viewTid = this.squadTeam || myTeam;
      const isMine = viewTid === myTeam;
      const toolbarHtml = `
        <div class="inline-flt-bar">
          <div class="inline-flt-group">
            <span class="pc-card-note">SQUAD</span>
            <select class="inline-sel" data-cup-sel="team">
              ${TEAM_IDS.map(tid => `<option value="${tid}" ${viewTid === tid ? 'selected' : ''}>${getTeamMeta(tid).name}${isOnline ? MultiRoom.teamOptionSuffix(tid) : (tid === myTeam ? ' (YOU)' : '')}</option>`).join('')}
            </select>
          </div>
          <span class="pc-card-note">${isMine ? 'TAP TWO SLOTS TO SWAP' : `VIEWING ${getTeamMeta(viewTid).short}`}</span>
        </div>
      `;
      mainBodyHtml = TrainingCamp.renderCricketOrderCampHtml({
        S,
        tid: viewTid,
        fmtKey: myFmtKey,
        scale: 0.75,
        isMine,
        selIdx: this.squadSel,
        toolbarHtml,
        swapAttr: 'data-cup-swap',
        orderAttr: 'data-cup-camp-order',
        bestAttr: 'data-cup-camp-best'
      });
    } else if (this.tab === 'log') {
      mainBodyHtml = `
        <div class="pc-card">
          <div class="pc-card-head">
            <span class="pc-card-title">COMPLETED MATCHES</span>
            <span class="pc-card-note">${S.log.length} RESULTS</span>
          </div>
          <div class="cup-log">
            ${S.log.length ? S.log.map((l: any) => `
              <div class="${(l.a === myTeam || l.b === myTeam) ? 'me' : ''}" data-card="${l.n}">
                <b>#${l.n} ${l.stg}</b> ${getTeamMeta(l.a).short}${isOnline ? MultiRoom.tag(l.a) : ''} vs ${getTeamMeta(l.b).short}${isOnline ? MultiRoom.tag(l.b) : ''} — ${l.txt}
              </div>
            `).join('') : '<div style="color:#64748b;">No matches completed yet.</div>'}
          </div>
        </div>
      `;
    }

    const otherCupsHtml = (['T20', 'ODI', 'WTC'] as CupMode[])
      .filter(m => m !== mode)
      .map(m => `<button data-cup-mode="${m}">${m === 'ODI' ? 'ODI WC' : (m === 'WTC' ? 'WTC CUP' : 'T20 WC')}</button>`)
      .join('');
    const kickerSeason = mode === 'ODI' ? 'ODI WORLD CUP 2026' : (mode === 'WTC' ? 'WTC TEST CUP 2026' : 'T20 WORLD CUP 2026');
    const mainTitlePrefix = mode === 'ODI' ? 'ODI WORLD CUP' : (mode === 'WTC' ? 'WTC TEST CUP' : 'T20 WORLD CUP');

    root.innerHTML = renderPcShellHtml({
      teamId: myTeam,
      title: `${getTeamMeta(myTeam).name.toUpperCase()}${isOnline ? MultiRoom.tag(myTeam) : ''}`,
      kicker: `${isOnline ? `ONLINE ROOM ${MultiRoom.room.code} · ` : ''}${kickerSeason}`,
      kpis: [
        { label: 'RANK', val: `#${myRank}/12`, cls: myRank <= qCount ? 'green' : 'gold' },
        { label: mode === 'WTC' ? 'PCT%' : 'PTS', val: mode === 'WTC' ? `${myRow.pct.toFixed(1)}%` : String(myRow.pts) },
        { label: mode === 'WTC' ? 'W-L-D' : 'NRR', val: mode === 'WTC' ? `${myRow.w}-${myRow.l}-${myRow.d}` : `${myRow.nrr >= 0 ? '+' : ''}${myRow.nrr.toFixed(2)}` },
        { label: 'PLAYED', val: `${doneCount}/${S.fx.length}` }
      ],
      form: myRow.f,
      navItems: [
        { id: 'hub', label: 'HUB', attr: 'data-tab' },
        { id: 'fixtures', label: 'FIXTURES', count: `${doneCount}/${S.fx.length}`, attr: 'data-tab' },
        { id: 'squad', label: 'TRAINING CAMP', attr: 'data-tab' },
        { id: 'standings', label: 'TABLE', count: `#${myRank}`, attr: 'data-tab' },
        { id: 'leaders', label: 'STAT LEADERS', attr: 'data-tab' },
        { id: 'log', label: 'MATCH LOG', count: String(S.log.length), attr: 'data-tab' }
      ],
      activeTab: this.tab,
      footHtml: isOnline
        ? `<button data-go="menu">MENU</button><button data-multi-act="save-room">SAVE</button><button data-act="lobby-exit">LOBBY</button>`
        : `<button data-go="menu">MENU</button>${otherCupsHtml}<button class="danger" data-act="reset">NEW</button>`,
      mainKicker: `${isOnline ? `[${MultiRoom.room.code}] ` : ''}${cur ? `${mainTitlePrefix} · MATCH #${cur.n} · ${cur.stg}` : kickerSeason}`,
      mainBodyHtml
    });
    });
  }
};

/* ==========================================================================
   FRANCHISE LEAGUES: IPL 2026 · PSL 11 · BBL 15
   ========================================================================== */
const League = {
  key: 'wc26_leagues_v2',
  legacyKey: 'wc26_league_psl_v1',
  activeLeague: null as LeagueId | null,
  hubCat: 'ALL' as 'ALL' | 'FC' | 'T20',
  standingsGrp: 'ALL' as string,
  setupGrp: 'ALL' as string,
  saves: Object.fromEntries(LEAGUE_ORDER.map(id => [id, null])) as Record<LeagueId, any>,
  setupState: {
    leagueId: 'IPL' as LeagueId,
    team: 'CSK',
    mode: 'real' as 'real' | 'draft'
  },
  setupMode: false,
  scoutView: null as string | null,
  fxFlt: 'ALL' as 'ALL' | 'MINE' | 'PO',
  tab: 'hub' as 'hub' | 'fixtures' | 'squad' | 'standings' | 'leaders' | 'log',
  draftTab: 'pool' as 'pool' | 'squad' | 'log',
  campTeam: '',
  campSel: null as number | null,
  fltTier: 'ALL',
  fltRole: 'ALL',
  fltOrigin: 'ALL',
  fltAff: 'AFFORD' as 'AFFORD' | 'ALL',
  scoutTeam: '',
  draftSelId: '',
  lastSimId: null as number | null,
  live: null as any,
  tm: null as any,
  simTm: null as any,
  aiTimer: null as any,

  get data(): any {
    if (MultiRoom.isLeagueActive()) return MultiRoom.room.gameState;
    return this.activeLeague ? this.saves[this.activeLeague] : null;
  },
  set data(val: any) {
    if (MultiRoom.isLeagueActive()) {
      MultiRoom.room.gameState = val;
      return;
    }
    if (this.activeLeague) this.saves[this.activeLeague] = val;
  },

  curCfg(lid?: LeagueId | null): LeagueConfig {
    const id = lid || (this.data?.leagueId as LeagueId) || this.activeLeague || 'PSL';
    return LEAGUES_BY_ID[id] || LEAGUES_BY_ID.PSL;
  },

  isFC(cfg?: LeagueConfig | null): boolean {
    return (cfg || this.curCfg()).kind === 'FC';
  },

  fmtKey(cfg?: LeagueConfig | null): 'T20' | 'TEST' {
    return this.isFC(cfg) ? 'TEST' : 'T20';
  },

  formatPts(pts: number, cfg?: LeagueConfig | null): string {
    const L = cfg || this.curCfg();
    return L.fcRules?.decimalPts ? Number(pts || 0).toFixed(2) : String(pts || 0);
  },

  normalizeSave(lid: LeagueId, raw: any) {
    if (!raw) return null;
    const st = TrainingCamp.ensureState(raw);
    if (!st.leagueId) st.leagueId = lid;
    if (!st.league) st.league = LEAGUES_BY_ID[lid]?.shortTitle || lid;
    if (!st.mode) st.mode = 'draft';
    return st;
  },

  load() {
    try {
      const rawV2 = localStorage.getItem(this.key);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const src = parsed?.saves || parsed;
        LEAGUE_ORDER.forEach(lid => {
          if (src && src[lid]) this.saves[lid] = this.normalizeSave(lid, src[lid]);
        });
      }
    } catch { /* ignore */ }

    // Legacy PSL v1 migration
    if (!this.saves.PSL) {
      try {
        const leg = localStorage.getItem(this.legacyKey);
        if (leg) this.saves.PSL = this.normalizeSave('PSL', JSON.parse(leg));
      } catch { /* ignore */ }
    }

    const wn = OfflineStore.readWindowName();
    if (wn) {
      if (wn.leagues) {
        LEAGUE_ORDER.forEach(lid => {
          if (!this.saves[lid] && wn.leagues[lid]) this.saves[lid] = this.normalizeSave(lid, wn.leagues[lid]);
        });
      } else if (!this.saves.PSL && wn.league) {
        const lid = (wn.league.leagueId as LeagueId) || 'PSL';
        if (!this.saves[lid]) this.saves[lid] = this.normalizeSave(lid, wn.league);
      }
    }

    const baked = window.__BAKED_SAVE__;
    if (baked) {
      if (baked.leagues) {
        LEAGUE_ORDER.forEach(lid => {
          if (!this.saves[lid] && baked.leagues[lid]) this.saves[lid] = this.normalizeSave(lid, baked.leagues[lid]);
        });
      } else if (baked.league) {
        const lid = (baked.league.leagueId as LeagueId) || 'PSL';
        if (!this.saves[lid]) this.saves[lid] = this.normalizeSave(lid, baked.league);
      }
    }

    const mergeMoreAdvanced = (lid: LeagueId, cand: any) => {
      if (!cand) return false;
      const curDone = this.saves[lid]?.fx?.filter((m: any) => m.res).length || 0;
      const candDone = cand.fx?.filter((m: any) => m.res).length || 0;
      if (!this.saves[lid] || candDone > curDone) {
        this.saves[lid] = this.normalizeSave(lid, cand);
        return true;
      }
      return false;
    };

    OfflineStore.getIDB(this.key).then(idbData => {
      if (!idbData) return;
      const src = idbData.saves || idbData;
      let changed = false;
      LEAGUE_ORDER.forEach(lid => {
        if (src[lid] && mergeMoreAdvanced(lid, src[lid])) changed = true;
      });
      if (changed && document.getElementById('view-league')?.classList.contains('active')) this.render();
    });

    OfflineStore.getIDB(this.legacyKey).then(legData => {
      if (legData && mergeMoreAdvanced('PSL', legData)) {
        if (document.getElementById('view-league')?.classList.contains('active')) this.render();
      }
    });
  },

  save() {
    if (MultiRoom.isLeagueActive()) {
      MultiRoom.autoSyncSavedRoom();
      return;
    }
    try {
      const compactSaves: Record<string, any> = {};
      LEAGUE_ORDER.forEach(lid => {
        if (this.saves[lid]) compactSaves[lid] = this.saves[lid];
      });
      const payload = { saves: compactSaves, activeLeague: this.activeLeague };
      const hasAny = Object.keys(compactSaves).length > 0;
      if (hasAny) {
        try { localStorage.setItem(this.key, JSON.stringify(payload)); } catch { /* ignore quota */ }
        OfflineStore.putIDB(this.key, payload);
      } else {
        try { localStorage.removeItem(this.key); } catch { /* ignore */ }
        OfflineStore.putIDB(this.key, null);
      }
    } catch { /* ignore */ }
    saveState(true);
  },

  stop(notifyServer = true) {
    clearTimeout(this.tm);
    clearTimeout(this.simTm);
    clearTimeout(this.aiTimer);
    const wasCtrl = !!(this.live && !this.live.isRemoteWatch && MultiRoom.isLeagueActive() && MultiRoom.room?.liveMatch?.mode === 'watch_ai' && MultiRoom.room.liveMatch.controllerId === MultiRoom.myId());
    this.live = null;
    if (notifyServer && wasCtrl) {
      MultiRoom.send({ type: 'watch_ctrl', action: 'stop' });
    }
  },

  spentCr(S: any, tid: string): number {
    const L = this.curCfg(S?.leagueId);
    const ids: string[] = S?.squads?.[tid] || [];
    const sum = ids.reduce((s, id) => s + (L.playersById[id]?.priceCr || 0), 0);
    return L.unitMode === 'AUD_K' ? Math.round(sum) : Math.round(sum * 10) / 10;
  },

  remCr(S: any, tid: string): number {
    const L = this.curCfg(S?.leagueId);
    const rem = L.purse - this.spentCr(S, tid);
    return Math.max(0, L.unitMode === 'AUD_K' ? Math.round(rem) : Math.round(rem * 10) / 10);
  },

  maxBidCr(S: any, tid: string): number {
    const L = this.curCfg(S?.leagueId);
    const curLen = (S?.squads?.[tid] || []).length;
    if (curLen >= L.squadTarget) return 0;
    const reserve = Math.max(0, L.squadTarget - curLen - 1) * L.minReserve;
    const mx = this.remCr(S, tid) - reserve;
    return Math.max(0, L.unitMode === 'AUD_K' ? Math.round(mx) : Math.round(mx * 10) / 10);
  },

  playerVal(p: LeaguePlayerDef): number {
    return p.role === 'AR' ? (p.bat * 0.45 + p.bowl * 0.45 + p.pwr * 0.25)
      : (p.role === 'BWL' || p.role === 'STK') ? (p.bowl * 0.92 + p.bat * 0.12)
      : (p.bat * 0.65 + p.pwr * 0.35);
  },

  openSavedLeague(lid: LeagueId) {
    this.stop();
    if (!this.saves[lid]) {
      this.openSetupModal(lid);
      return;
    }
    const L = LEAGUES_BY_ID[lid];
    this.activeLeague = lid;
    this.setupMode = false;
    this.scoutView = null;
    this.tab = 'hub';
    this.draftTab = 'pool';
    this.fxFlt = 'ALL';
    this.lastSimId = null;
    this.campTeam = this.saves[lid].me || L.teamIds[0];
    this.campSel = null;
    this.scoutTeam = this.campTeam;
    this.standingsGrp = (L.fcRules?.groups && L.fcRules.groups.length > 1)
      ? (L.teams[this.campTeam]?.group || L.fcRules.groups[0].label)
      : 'ALL';
    this.render();
  },

  openSetupModal(lid: LeagueId, teamId?: string) {
    const L = LEAGUES_BY_ID[lid] || LEAGUES_BY_ID.IPL;
    const saved = this.saves[L.id];
    const pickedTeam = (teamId && L.teams[teamId])
      ? teamId
      : (saved?.me && L.teams[saved.me] ? saved.me : L.teamIds[0]);
    this.setupState = {
      leagueId: L.id,
      team: pickedTeam,
      mode: 'real'
    };
    this.setupGrp = 'ALL';
    this.setupMode = true;
    this.scoutView = null;
    this.render();
  },

  renderSetupPage(root: HTMLElement) {
    const { leagueId, team, mode } = this.setupState;
    const L = LEAGUES_BY_ID[leagueId] || LEAGUES_BY_ID.IPL;
    const selTeam = L.teams[team] ? team : L.teamIds[0];
    this.setupState.team = selTeam;
    const existing = this.saves[L.id];
    const isFC = L.kind === 'FC';
    const groups = L.fcRules?.groups;
    const activeGrp = (groups && groups.length > 1 && (this.setupGrp === 'ALL' || groups.some(g => g.label === this.setupGrp)))
      ? this.setupGrp
      : 'ALL';
    const shownTeams = (groups && groups.length > 1 && activeGrp !== 'ALL')
      ? (groups.find(g => g.label === activeGrp)?.teamIds || L.teamIds)
      : L.teamIds;

    const grpTabsHtml = (groups && groups.length > 1)
      ? `
        <div class="lg-grp-tabs">
          <button class="car-tb ${activeGrp === 'ALL' ? 'on' : ''}" data-lg-setup-grp="ALL">ALL (${L.teamIds.length})</button>
          ${groups.map(g => `<button class="car-tb ${activeGrp === g.label ? 'on' : ''}" data-lg-setup-grp="${g.label}">${g.label} (${g.teamIds.length})</button>`).join('')}
        </div>
      `
      : '';

    root.innerHTML = `
      <div class="lg-fs-wrap">
        <div class="fs-topbar">
          <div class="fs-top-left">
            <button class="btn btn-dark btn-sm" data-lg-setup-back="1">${uiIcon('back', 11)} BACK</button>
            <span class="fs-title ui-lbl">${L.shortTitle} · ${L.name.toUpperCase()}</span>
            <span class="pc-card-note">${isFC ? '4-DAY FIRST-CLASS · 90 OV/DAY · 150 FOLLOW-ON' : `${L.tagline} · Cap ${formatLeaguePurseFull(L, L.purse)}`}</span>
          </div>
          <div class="fs-top-actions">${modeUtilBtnsHtml()}</div>
        </div>
        <div class="lg-fs-body lg-setup-body">
          ${isFC && L.fcRules ? `
            <div class="lg-rules-strip">
              <div class="lg-rules-strip-hdr">
                <span>OFFICIAL ${L.shortTitle} MECHANICS</span>
                <span class="lg-fc-div-tag">4-DAY FC · 90 OV/DAY · 150 FOLLOW-ON</span>
              </div>
              <div class="lg-rules-strip-items">${L.fcRules.rulesSummary.join(' · ')}</div>
            </div>
          ` : ''}

          <div class="lg-setup-mode-bar">
            <button class="lg-setup-mode-btn ${mode === 'real' ? 'on' : ''}" data-lg-setup-mode="real">
              <div>
                <b>OFFICIAL REAL SQUADS</b>
                <small>All ${L.teamIds.length} ${isFC ? 'domestic red-ball teams' : '2026 franchise squads'} · Instant play</small>
              </div>
              <span>${mode === 'real' ? 'SELECTED ✓' : 'USE'}</span>
            </button>
            <button class="lg-setup-mode-btn ${mode === 'draft' ? 'on' : ''}" data-lg-setup-mode="draft">
              <div>
                <b>${isFC ? 'DOMESTIC DRAFT & RETENTION' : 'MEGA DRAFT & RETENTION'}</b>
                <small>Retain core stars &amp; draft (${formatLeaguePurseFull(L, L.purse)})</small>
              </div>
              <span>${mode === 'draft' ? 'SELECTED ✓' : 'USE'}</span>
            </button>
          </div>

          ${grpTabsHtml}

          <div class="wc-list scroll lg-setup-teamlist">
            <div class="home-sec-hdr">
              <span>TEAM LIST — CLICK TO SELECT OR PRESS START FOR 1-CLICK LAUNCH</span>
              <span>${shownTeams.length} OF ${L.teamIds.length} TEAMS</span>
            </div>
            ${shownTeams.map(tid => {
              const t = L.teams[tid];
              const stars = (t.officialSquad || t.retainPool).slice(0, 3)
                .map(id => L.playersById[id]?.name.split(' ').pop())
                .filter(Boolean).join(', ');
              const isSel = selTeam === tid;
              return `
                <div class="wc-row ${isSel ? 'on' : ''}" style="--c:${t.c1}" data-lg-setup-team="${tid}">
                  <div class="wc-row-left">
                    ${shieldSVG(tid, 24)}
                    <div class="wc-row-txt">
                      <div class="wc-row-title">${t.name} <small style="color:#94a3b8;font-weight:800;">(${t.short})${t.group ? ` · ${t.group}` : ''}</small></div>
                      <div class="wc-row-sub">${stars || `${L.leagueMatches} matches`}</div>
                    </div>
                  </div>
                  <div class="wc-row-right">
                    <span class="wc-row-act">${isSel ? 'SELECTED ✓' : 'SELECT'}</span>
                    <button class="btn ${isSel ? 'btn-green' : 'btn-dark'} btn-sm" data-lg-quick-start="${tid}">${mode === 'real' ? 'START &rsaquo;' : 'DRAFT &rsaquo;'}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="lg-setup-footer">
          <div style="display:flex;align-items:center;gap:8px;">
            ${shieldSVG(selTeam, 26)}
            <div>
              <div style="font-family:var(--disp);font-size:14px;color:#fff;">${L.teams[selTeam].name.toUpperCase()}${L.teams[selTeam].group ? ` <span class="lg-fc-div-tag">${L.teams[selTeam].group}</span>` : ''}</div>
              <div style="font-size:10px;color:${existing ? '#fbbf24' : '#94a3b8'};font-weight:800;">
                ${existing ? `Replaces saved ${L.shortTitle} (${ALL_LEAGUE_TEAMS[existing.me]?.short || existing.me}) season` : `${L.leagueMatches} ${isFC ? 'First-Class Matches' : 'League Matches'}`}
              </div>
            </div>
          </div>
          <button class="btn btn-green" data-lg-setup-launch="1">
            ${mode === 'real' ? `START ${L.shortTitle} (REAL SQUADS) &rsaquo;` : `ENTER ${L.shortTitle} DRAFT &rsaquo;`}
          </button>
        </div>
      </div>
    `;
  },

  renderScoutPage(root: HTMLElement, S: any, L: LeagueConfig) {
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const targetTid = (this.scoutView && L.teams[this.scoutView]) ? this.scoutView : myTid;
    this.scoutTeam = targetTid;
    const sq: LeaguePlayerDef[] = (S.squads[targetTid] || []).map((id: string) => L.playersById[id]).filter(Boolean);

    root.innerHTML = `
      <div class="lg-fs-wrap">
        <div class="fs-topbar">
          <div class="fs-top-left">
            <button class="btn btn-dark btn-sm" data-lg-scout-back="1">${uiIcon('back', 11)} BACK</button>
            <span class="fs-title ui-lbl">${uiIcon('search', 13)} SCOUT · ${L.teams[targetTid].name.toUpperCase()}${isOnline ? MultiRoom.tag(targetTid) : ''}</span>
            <span class="pc-card-note">${sq.length}/${L.squadTarget} Signed · Spent ${formatLeaguePurseFull(L, this.spentCr(S, targetTid))} · Rem ${formatLeaguePurseFull(L, this.remCr(S, targetTid))}</span>
          </div>
          <div class="fs-top-actions">${modeUtilBtnsHtml()}</div>
        </div>
        <div class="lg-fs-body">
          <div class="car-fopt-4col">
            ${L.teamIds.map(tid => `
              <button class="car-fopt-card center ${targetTid === tid ? 'on' : ''}" data-lg-scout="${tid}">
                ${shieldSVG(tid, 22)}
                <div><b>${L.teams[tid].short}${isOnline ? MultiRoom.tag(tid) : (tid === myTid ? ' ★' : '')}</b><small>${(S.squads[tid] || []).length}/${L.squadTarget} · ${formatLeagueMoney(L, this.remCr(S, tid))}</small></div>
              </button>
            `).join('')}
          </div>
          <div class="pc-card">
            <div class="pc-card-head">
              <span class="pc-card-title">${L.teams[targetTid].name.toUpperCase()} ROSTER</span>
              <span class="pc-card-note">${sq.length} PLAYERS</span>
            </div>
            <table class="pc-tbl">
              <thead><tr><th>#</th><th>PLAYER</th><th>ROLE</th><th>TIER</th><th>NAT</th><th class="num">BAT</th><th class="num">BWL</th><th class="num">PWR</th><th class="num">PRICE</th></tr></thead>
              <tbody>
                ${sq.length ? sq.map((pl, idx) => {
                  const rc = pl.role === 'OPN' ? 'b-opn' : pl.role === 'MID' ? 'b-mid' : pl.role === 'AR' ? 'b-ar' : pl.role === 'BWL' ? 'b-bwl' : 'b-stk';
                  return `
                    <tr>
                      <td>${idx + 1}</td>
                      <td><b>${pl.name}</b></td>
                      <td><span class="badge ${rc}">${pl.role}</span></td>
                      <td>${pl.tier}</td>
                      <td>${pl.natCode}</td>
                      <td class="num">${pl.bat}</td>
                      <td class="num">${pl.bowl}</td>
                      <td class="num">${pl.pwr}</td>
                      <td class="num" style="color:#fbbf24;">${formatLeagueMoney(L, pl.priceCr)}</td>
                    </tr>
                  `;
                }).join('') : '<tr><td colspan="9" style="color:#64748b;">No players signed yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  buildInitialState(lid: LeagueId, me: string, mode: 'real' | 'draft' = 'real') {
    const L = LEAGUES_BY_ID[lid] || LEAGUES_BY_ID.PSL;
    const squads: Record<string, string[]> = {};
    const directDone: Record<string, boolean> = {};
    const directPick: Record<string, string | null> = {};
    const tb: Record<string, any> = {};
    L.teamIds.forEach(tid => {
      squads[tid] = mode === 'real' ? [...L.teams[tid].officialSquad] : [];
      directDone[tid] = false;
      directPick[tid] = null;
      tb[tid] = {
        p: 0, w: 0, l: 0, d: 0, t: 0, pts: 0, bon: 0, lead1: 0,
        rf: 0, of: 0, wl: 0, ra: 0, oa: 0, wf: 0, f: [],
        grp: L.teams[tid]?.group || 'LEAGUE'
      };
    });

    const st = TrainingCamp.ensureState({
      leagueId: L.id,
      league: L.shortTitle,
      mode,
      me,
      draftSquadTarget: L.squadTarget,
      phase: mode === 'real' ? 'season' : 'retain',
      aiRetained: false,
      retainReady: {} as Record<string, boolean>,
      squads,
      directDone,
      directPick,
      directAvail: L.directPool.map(p => p.id),
      draftPool: [] as string[],
      draftTeamOrder: [] as string[],
      draftRound: 1,
      draftSlot: 0,
      draftSelId: '',
      pickLog: [] as any[],
      livePreview: null as any,
      feed: [
        mode === 'real'
          ? `🏟️ ${L.shortTitle} Official 2026 Real Squads loaded!`
          : `🏟️ Welcome to ${L.shortTitle}! Retain up to ${L.teams[me]?.maxRetain || 4} stars before Direct Signing & Draft.`
      ],
      customTeams: {} as Record<string, string[]>,
      tb,
      fx: [] as any[],
      po: [] as any[],
      bat: {} as Record<string, any>,
      bowl: {} as Record<string, any>,
      log: [] as any[],
      champ: null as string | null,
      plateChamp: null as string | null
    });

    if (mode === 'real') {
      this.finalizeDraft(true, st);
    }
    return st;
  },

  start(lid: LeagueId, me: string, mode: 'real' | 'draft' = 'real') {
    this.stop();
    this.lastSimId = null;
    this.setupMode = false;
    this.scoutView = null;
    const L = LEAGUES_BY_ID[lid] || LEAGUES_BY_ID.PSL;
    this.activeLeague = L.id;

    const st = this.buildInitialState(L.id, me, mode);
    this.data = st;
    this.tab = 'hub';
    this.draftTab = 'pool';
    this.fxFlt = 'ALL';
    this.campTeam = me;
    this.campSel = null;
    this.scoutTeam = me;
    this.standingsGrp = (L.fcRules?.groups && L.fcRules.groups.length > 1)
      ? (L.teams[me]?.group || L.fcRules.groups[0].label)
      : 'ALL';
    this.draftSelId = '';
    this.fltTier = 'ALL';
    this.fltRole = 'ALL';
    this.fltOrigin = 'ALL';
    this.fltAff = 'AFFORD';

    this.save();
    if (mode === 'real') {
      showToast(`🏟️ ${L.shortTitle} Official Squads Locked! ${st.fx.length}-Match Season Ready!`);
    }
    this.render();
  },

  /* ---------- PHASE 1: RETENTION ---------- */
  toggleRetain(pid: string) {
    const S = this.data;
    if (!S || S.phase !== 'retain') return;
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const L = this.curCfg(S.leagueId);
    const team = L.teams[myTid];
    const sq: string[] = isOnline ? [...(S.squads[myTid] || [])] : S.squads[myTid];
    const idx = sq.indexOf(pid);
    if (idx >= 0) {
      sq.splice(idx, 1);
    } else {
      if (sq.length >= team.maxRetain) {
        showToast(`Max ${team.maxRetain} retentions allowed for ${team.short}`);
        return;
      }
      const pl = L.playersById[pid];
      if (!pl || pl.priceCr > this.maxBidCr(S, myTid)) {
        showToast('Insufficient purse to retain this player');
        return;
      }
      sq.push(pid);
    }
    if (isOnline) {
      S.squads[myTid] = sq;
      if (!S.retainReady) S.retainReady = {};
      S.retainReady[myTid] = false;
      MultiRoom.send({ type: 'draft_action', op: 'retain_update', teamId: myTid, squadIds: sq, ready: false });
      this.render();
      return;
    }
    this.save();
    this.render();
  },

  lockRetainMe() {
    const S = this.data;
    if (!S || S.phase !== 'retain' || !MultiRoom.isLeagueActive()) return;
    const L = this.curCfg(S.leagueId);
    const myTid = MultiRoom.myTeamId() || S.me;
    const ready = !S.retainReady?.[myTid];
    if (!S.retainReady) S.retainReady = {};
    S.retainReady[myTid] = ready;
    MultiRoom.send({
      type: 'draft_action',
      op: 'retain_update',
      teamId: myTid,
      squadIds: S.squads[myTid] || [],
      ready,
      feedMsg: ready ? `🔒 <b>${L.teams[myTid].short}</b> (${MultiRoom.me()?.name || ''}) locked ${(S.squads[myTid] || []).length} retentions` : undefined
    });
    this.render();
  },

  autoRetainTeam(tid: string, targetState?: any) {
    const S = targetState || this.data;
    if (!S) return;
    const L = this.curCfg(S.leagueId);
    const team = L.teams[tid];
    const sq: string[] = S.squads[tid];
    const cands = team.retainPool
      .map(id => L.playersById[id])
      .filter(Boolean)
      .sort((a, b) => this.playerVal(b) - this.playerVal(a));
    for (const pl of cands) {
      if (sq.length >= team.maxRetain) break;
      if (sq.includes(pl.id)) continue;
      if (pl.priceCr <= this.maxBidCr(S, tid)) sq.push(pl.id);
    }
  },

  autoRetainMe() {
    const S = this.data;
    if (!S || S.phase !== 'retain') return;
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    if (isOnline) {
      const S2 = JSON.parse(JSON.stringify(S));
      S2.squads[myTid] = [];
      this.autoRetainTeam(myTid, S2);
      MultiRoom.send({ type: 'draft_action', op: 'retain_update', teamId: myTid, squadIds: S2.squads[myTid], ready: false });
      showToast(`✨ Auto-retained ${S2.squads[myTid].length} stars for ${L.teams[myTid].short}`);
      return;
    }
    S.squads[myTid] = [];
    this.autoRetainTeam(myTid);
    this.save();
    this.render();
    showToast(`✨ Auto-retained ${S.squads[myTid].length} stars for ${L.teams[myTid].short}`);
  },

  simAiRetentions(renderAfter = true) {
    const S = this.data;
    if (!S || S.phase !== 'retain') return;
    const L = this.curCfg(S.leagueId);
    if (MultiRoom.isLeagueActive()) {
      if (!MultiRoom.isHost()) {
        showToast('Only Host fills CPU retentions.');
        return;
      }
      const S2 = JSON.parse(JSON.stringify(S));
      const aiSquads: Record<string, string[]> = {};
      L.teamIds.forEach(tid => {
        if (MultiRoom.isHumanTeam(tid)) return;
        if (!S2.squads[tid].length) this.autoRetainTeam(tid, S2);
        aiSquads[tid] = S2.squads[tid];
      });
      const cpuCnt = L.teamIds.filter(tid => !MultiRoom.isHumanTeam(tid)).length;
      MultiRoom.send({
        type: 'draft_action',
        op: 'ai_retain_fill',
        aiSquads,
        feedMsg: !S.aiRetained ? `🔒 All ${cpuCnt} CPU ${L.shortTitle} franchises locked retentions.` : undefined
      });
      return;
    }
    L.teamIds.forEach(tid => {
      if (tid === S.me) return;
      if (!S.squads[tid].length) this.autoRetainTeam(tid);
    });
    if (!S.aiRetained) {
      S.aiRetained = true;
      S.feed.unshift(`🔒 All ${L.teamIds.length - 1} rival ${L.shortTitle} franchises locked in their retentions.`);
    }
    this.save();
    if (renderAfter) this.render();
  },

  confirmRetentions() {
    const S = this.data;
    if (!S || S.phase !== 'retain') return;
    const L = this.curCfg(S.leagueId);
    if (MultiRoom.isLeagueActive()) {
      if (!MultiRoom.isHost()) {
        showToast('Only Host can advance to Direct Signing.');
        return;
      }
      const notReady = (MultiRoom.room.members || []).find((m: any) => m.connected && m.teamId && !S.retainReady?.[m.teamId]);
      if (notReady) {
        showToast(`Waiting for ${notReady.name} (${notReady.teamId}) to click LOCK READY.`);
        return;
      }
      const S2 = JSON.parse(JSON.stringify(S));
      const aiSquads: Record<string, string[]> = {};
      L.teamIds.forEach(tid => {
        if (MultiRoom.isHumanTeam(tid)) return;
        if (!S2.squads[tid].length) this.autoRetainTeam(tid, S2);
        aiSquads[tid] = S2.squads[tid];
      });
      MultiRoom.send({
        type: 'draft_action',
        op: 'advance_to_direct',
        aiSquads,
        feedMsg: `🌟 Direct Signing Window open! Pick 1 Marquee star before the ${L.shortTitle} Draft.`
      });
      return;
    }
    this.simAiRetentions(false);
    S.phase = 'direct';
    this.draftTab = 'pool';
    S.feed.unshift(`🌟 Direct Signing Window open! Pick 1 Marquee star before the ${L.shortTitle} Draft.`);
    this.save();
    this.render();
  },

  /* ---------- PHASE 2: DIRECT MARQUEE SIGNING ---------- */
  pickDirect(pid: string) {
    const S = this.data;
    if (!S || S.phase !== 'direct') return;
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const prev = S.directPick[myTid];
    if (isOnline) {
      let feedMsg: string | undefined;
      if (prev !== pid) {
        const pl = L.playersById[pid];
        if (!pl || !S.directAvail.includes(pid)) return;
        if (pl.priceCr > this.maxBidCr(S, myTid)) {
          showToast(`Exceeds max bid (${formatLeaguePurseFull(L, this.maxBidCr(S, myTid))})`);
          return;
        }
        const ow = MultiRoom.me()?.name;
        const owTag = ow ? ` <span class="lg-draft-user">@${escHtmlStr(ow)}</span>` : '';
        feedMsg = `DIRECT · <b class="lg-pick-tm">${L.teams[myTid].short}</b>${owTag} signed <b class="lg-pick-pl">${escHtmlStr(pl.name)}</b> <small>(${pl.role}, ${formatLeagueMoney(L, pl.priceCr)})</small>`;
      }
      MultiRoom.send({ type: 'draft_action', op: 'direct_pick', teamId: myTid, pid, lock: false, feedMsg });
      return;
    }
    if (prev === pid) {
      S.directPick[myTid] = null;
      S.squads[myTid] = S.squads[myTid].filter((x: string) => x !== pid);
      if (!S.directAvail.includes(pid)) S.directAvail.unshift(pid);
      this.save();
      this.render();
      return;
    }
    if (prev) {
      S.squads[myTid] = S.squads[myTid].filter((x: string) => x !== prev);
      if (!S.directAvail.includes(prev)) S.directAvail.unshift(prev);
      S.directPick[myTid] = null;
    }
    const pl = L.playersById[pid];
    if (!pl || !S.directAvail.includes(pid)) return;
    if (pl.priceCr > this.maxBidCr(S, myTid)) {
      showToast(`Exceeds max bid (${formatLeaguePurseFull(L, this.maxBidCr(S, myTid))})`);
      return;
    }
    S.directPick[myTid] = pid;
    S.directAvail = S.directAvail.filter((x: string) => x !== pid);
    S.squads[myTid].push(pid);
    S.feed.unshift(`DIRECT · <b class="lg-pick-tm">${L.teams[myTid].short}</b> signed <b class="lg-pick-pl">${escHtmlStr(pl.name)}</b> <small>(${pl.role}, ${formatLeagueMoney(L, pl.priceCr)})</small>`);
    if (S.feed.length > 35) S.feed.length = 35;
    this.save();
    this.render();
  },

  suggestDirect() {
    const S = this.data;
    if (!S || S.phase !== 'direct') return;
    const L = this.curCfg(S.leagueId);
    const myTid = MultiRoom.isLeagueActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
    const sugId = L.teams[myTid].directSuggestedId;
    const maxB = this.maxBidCr(S, myTid);
    let pick = S.directAvail.includes(sugId) && (L.playersById[sugId]?.priceCr || Infinity) <= maxB ? sugId : '';
    if (!pick) {
      const avail = S.directAvail
        .map((id: string) => L.playersById[id])
        .filter((pl: LeaguePlayerDef) => pl && pl.priceCr <= maxB)
        .sort((a: LeaguePlayerDef, b: LeaguePlayerDef) => this.playerVal(b) - this.playerVal(a));
      if (avail[0]) pick = avail[0].id;
    }
    if (!pick) return showToast('No affordable marquee players left');
    this.pickDirect(pick);
    showToast(`✨ Selected ${L.playersById[pick].name} (${formatLeagueMoney(L, L.playersById[pick].priceCr)})`);
  },

  lockDirectOnline(skip = false) {
    const S = this.data;
    if (!S || S.phase !== 'direct' || !MultiRoom.isLeagueActive()) return;
    const L = this.curCfg(S.leagueId);
    const myTid = MultiRoom.myTeamId() || S.me;
    const ow = MultiRoom.me()?.name;
    const owTag = ow ? ` <span class="lg-draft-user">@${escHtmlStr(ow)}</span>` : '';
    const pickId = !skip ? S.directPick?.[myTid] : null;
    const pickPl = pickId ? L.playersById[pickId] : null;
    const feedMsg = skip
      ? `DIRECT · <b class="lg-pick-tm">${L.teams[myTid].short}</b>${owTag} skipped direct marquee slot`
      : (pickPl ? `DIRECT LOCKED · <b class="lg-pick-tm">${L.teams[myTid].short}</b>${owTag} locked <b class="lg-pick-pl">${escHtmlStr(pickPl.name)}</b>` : undefined);
    MultiRoom.send({ type: 'draft_action', op: 'direct_lock', skip, feedMsg });
  },

  simAiDirect(renderAfter = true, targetState?: any) {
    const S = targetState || this.data;
    if (!S || S.phase !== 'direct') return;
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    if (isOnline && !targetState) {
      if (!MultiRoom.isHost()) {
        showToast('Only Host can run AI Direct Signing.');
        return;
      }
      const S2 = JSON.parse(JSON.stringify(S));
      this.simAiDirect(false, S2);
      MultiRoom.send({ type: 'draft_action', op: 'ai_direct_fill', nextState: S2 });
      return;
    }
    L.teamIds.forEach(tid => {
      if (isOnline ? MultiRoom.isHumanTeam(tid) : (tid === S.me)) return;
      if (S.directDone[tid]) return;
      S.directDone[tid] = true;
      const maxB = this.maxBidCr(S, tid);
      const sugId = L.teams[tid].directSuggestedId;
      let chosen = S.directAvail.includes(sugId) && (L.playersById[sugId]?.priceCr || Infinity) <= maxB ? sugId : '';
      if (!chosen) {
        const list = S.directAvail
          .map((id: string) => L.playersById[id])
          .filter((pl: LeaguePlayerDef) => pl && pl.priceCr <= maxB)
          .sort((a: LeaguePlayerDef, b: LeaguePlayerDef) => this.playerVal(b) - this.playerVal(a));
        if (list[0]) chosen = list[0].id;
      }
      if (chosen) {
        S.directPick[tid] = chosen;
        S.directAvail = S.directAvail.filter((x: string) => x !== chosen);
        S.squads[tid].push(chosen);
        const pl = L.playersById[chosen];
        S.feed.unshift(`✍️ ${L.teams[tid].short} direct-signed <b>${pl.name}</b> (${formatLeagueMoney(L, pl.priceCr)})`);
      }
    });
    if (!targetState && !isOnline) {
      this.save();
      if (renderAfter) this.render();
    }
  },

  confirmDirect(skip = false) {
    const S = this.data;
    if (!S || S.phase !== 'direct') return;
    const L = this.curCfg(S.leagueId);
    if (MultiRoom.isLeagueActive()) {
      if (!MultiRoom.isHost()) {
        showToast('Only Host can start the Snake Draft.');
        return;
      }
      const notReady = (MultiRoom.room.members || []).find((m: any) => m.connected && m.teamId && !S.directDone?.[m.teamId]);
      if (notReady) {
        showToast(`Waiting for ${notReady.name} (${notReady.teamId}) to Lock or Skip Direct Signing.`);
        return;
      }
      const S2 = JSON.parse(JSON.stringify(S));
      this.simAiDirect(false, S2);
      const picked = new Set<string>();
      L.teamIds.forEach(tid => (S2.squads[tid] || []).forEach((id: string) => picked.add(id)));
      const poolIds = L.allPlayers.map(p => p.id).filter(id => !picked.has(id));
      poolIds.sort((a, b) => (L.playersById[b].priceCr - L.playersById[a].priceCr) || (this.playerVal(L.playersById[b]) - this.playerVal(L.playersById[a])));

      const exp = L.teamIds.filter(id => L.teams[id].isNew);
      const est = L.teamIds.filter(id => !L.teams[id].isNew);
      for (let i = est.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [est[i], est[j]] = [est[j], est[i]];
      }
      S2.draftTeamOrder = [...exp, ...est];
      S2.draftPool = poolIds;
      S2.draftRound = 1;
      S2.draftSlot = 0;
      S2.phase = 'draft';
      S2.feed.unshift(`🎙️ ${L.shortTitle} Draft underway! ${poolIds.length} players in pool.`);
      this.draftSelId = '';
      MultiRoom.send({ type: 'draft_action', op: 'advance_to_draft', nextState: S2 });
      return;
    }

    if (skip && S.directPick[S.me]) {
      const prev = S.directPick[S.me];
      S.squads[S.me] = S.squads[S.me].filter((x: string) => x !== prev);
      if (!S.directAvail.includes(prev)) S.directAvail.unshift(prev);
      S.directPick[S.me] = null;
    }
    S.directDone[S.me] = true;
    this.simAiDirect(false);

    const picked = new Set<string>();
    L.teamIds.forEach(tid => (S.squads[tid] || []).forEach((id: string) => picked.add(id)));
    const poolIds = L.allPlayers
      .map(p => p.id)
      .filter(id => !picked.has(id));
    poolIds.sort((a, b) => (L.playersById[b].priceCr - L.playersById[a].priceCr) || (this.playerVal(L.playersById[b]) - this.playerVal(L.playersById[a])));

    const exp = L.teamIds.filter(id => L.teams[id].isNew);
    const est = L.teamIds.filter(id => !L.teams[id].isNew);
    for (let i = est.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [est[i], est[j]] = [est[j], est[i]];
    }
    S.draftTeamOrder = [...exp, ...est];
    S.draftPool = poolIds;
    S.draftRound = 1;
    S.draftSlot = 0;
    S.phase = 'draft';
    this.draftTab = 'pool';
    this.draftSelId = '';
    S.feed.unshift(`🎙️ ${L.shortTitle} Draft underway! ${poolIds.length} players in pool.`);
    this.save();
    this.render();
    this.scheduleAiDraft();
  },

  /* ---------- PHASE 3: BUDGET SNAKE DRAFT ---------- */
  getDraftTurn(S: any): string | null {
    if (!S || S.phase !== 'draft') return null;
    const L = this.curCfg(S.leagueId);
    const order: string[] = S.draftTeamOrder || L.teamIds;
    const n = order.length;
    for (let safety = 0; safety < n * 24; safety++) {
      if (L.teamIds.every(tid => (S.squads[tid]?.length || 0) >= L.squadTarget)) return null;
      if (S.draftSlot >= n) {
        S.draftRound++;
        S.draftSlot = 0;
      }
      const seq = (S.draftRound % 2 === 1) ? order : [...order].reverse();
      const tid = seq[S.draftSlot];
      if ((S.squads[tid]?.length || 0) < L.squadTarget) return tid;
      S.draftSlot++;
    }
    return null;
  },

  scoreCandidateForTeam(S: any, tid: string, p: LeaguePlayerDef): number {
    const L = this.curCfg(S.leagueId);
    const sq: LeaguePlayerDef[] = (S.squads[tid] || []).map((id: string) => L.playersById[id]).filter(Boolean);
    const opns = sq.filter(x => x.role === 'OPN').length;
    const mids = sq.filter(x => x.role === 'MID').length;
    const ars = sq.filter(x => x.role === 'AR').length;
    const bwls = sq.filter(x => x.role === 'BWL' || x.role === 'STK').length;
    const osCnt = sq.filter(x => x.country === 'OS').length;

    let needBonus = 0;
    if (p.role === 'OPN' && opns < 3) needBonus += 16;
    if (p.role === 'MID' && mids < 4) needBonus += 15;
    if (p.role === 'AR' && ars < 3) needBonus += 17;
    if ((p.role === 'BWL' || p.role === 'STK') && bwls < 6) needBonus += 18;
    if (p.country === 'OS' && osCnt >= 5) needBonus -= 18;
    return this.playerVal(p) + needBonus;
  },

  commitDraftPick(tid: string, pid: string, targetState?: any) {
    const S = targetState || this.data;
    if (!S || S.phase !== 'draft') return false;
    const L = this.curCfg(S.leagueId);
    const pl = L.playersById[pid];
    const poolIdx = S.draftPool.indexOf(pid);
    if (!pl || poolIdx < 0) return false;
    S.draftPool.splice(poolIdx, 1);
    S.squads[tid].push(pid);
    const isOnline = MultiRoom.isLeagueActive();
    const ow = isOnline ? MultiRoom.owner(tid) : null;
    const owName = ow ? ow.name : null;
    const owTag = owName ? ` <span class="lg-draft-user">@${escHtmlStr(owName)}</span>` : '';
    const pickRec = {
      tid,
      teamShort: L.teams[tid].short,
      ownerName: owName,
      pid,
      playerName: pl.name,
      role: pl.role,
      tier: pl.tier,
      priceCr: pl.priceCr,
      round: S.draftRound
    };
    S.livePreview = null;
    S.lastDraftPick = pickRec;
    if (!S.teamLastPick) S.teamLastPick = {};
    S.teamLastPick[tid] = pickRec;
    if (!Array.isArray(S.pickLog)) S.pickLog = [];
    S.pickLog.unshift({ ...pickRec, pickNo: S.pickLog.length + 1 });
    if (S.pickLog.length > 180) S.pickLog.length = 180;
    S.feed.unshift(`R${S.draftRound} · <b class="lg-pick-tm">${L.teams[tid].short}</b>${owTag} picked <b class="lg-pick-pl">${escHtmlStr(pl.name)}</b> <small>(${pl.role}, ${formatLeagueMoney(L, pl.priceCr)})</small>`);
    if (S.feed.length > 35) S.feed.length = 35;
    S.draftSlot++;
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    if (!targetState && tid === myTid) this.draftSelId = '';
    const nextTid = this.getDraftTurn(S);
    if (!nextTid) {
      this.finalizeDraft(false, targetState);
      return true;
    }
    return false;
  },

  pickDraftPlayer(pid: string) {
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const turn = this.getDraftTurn(S);
    if (turn !== myTid) return;
    const pl = L.playersById[pid];
    if (!pl || !S.draftPool.includes(pid)) return;
    if (pl.priceCr > this.maxBidCr(S, myTid)) {
      showToast(`Too expensive! Max bid is ${formatLeaguePurseFull(L, this.maxBidCr(S, myTid))}`);
      return;
    }
    if (isOnline) {
      const S2 = JSON.parse(JSON.stringify(S));
      this.commitDraftPick(myTid, pid, S2);
      this.draftSelId = '';
      MultiRoom.send({ type: 'draft_action', op: 'draft_pick', nextState: S2 });
      return;
    }
    const done = this.commitDraftPick(myTid, pid);
    this.save();
    this.render();
    if (!done) this.scheduleAiDraft();
  },

  pickForAI(tid: string, targetState?: any): boolean {
    const S = targetState || this.data;
    if (!S || S.phase !== 'draft') return true;
    const L = this.curCfg(S.leagueId);
    const maxB = this.maxBidCr(S, tid);
    const pool: LeaguePlayerDef[] = (S.draftPool || []).map((id: string) => L.playersById[id]).filter(Boolean);
    if (!pool.length) {
      this.finalizeDraft(false, targetState);
      return true;
    }
    let afford = pool.filter(p => p.priceCr <= maxB);
    if (!afford.length) {
      afford = [...pool].sort((a, b) => a.priceCr - b.priceCr);
    }
    afford.sort((a, b) => this.scoreCandidateForTeam(S, tid, b) - this.scoreCandidateForTeam(S, tid, a));
    const topSlice = afford.slice(0, Math.min(3, afford.length));
    const myTid = MultiRoom.isLeagueActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
    const chosen = tid === myTid ? afford[0] : topSlice[Math.floor(Math.random() * topSlice.length)];
    return this.commitDraftPick(tid, chosen.id, targetState);
  },

  scheduleAiDraft() {
    clearTimeout(this.aiTimer);
    if (MultiRoom.isLeagueActive()) {
      this.scheduleOnlineAiDraft();
      return;
    }
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const turn = this.getDraftTurn(S);
    if (!turn || turn === S.me) return;
    this.aiTimer = setTimeout(() => {
      if (!this.data || this.data.phase !== 'draft') return;
      const curTurn = this.getDraftTurn(this.data);
      if (!curTurn || curTurn === this.data.me) {
        this.render();
        return;
      }
      const done = this.pickForAI(curTurn);
      this.save();
      this.render();
      if (!done) this.scheduleAiDraft();
    }, 105);
  },

  scheduleOnlineAiDraft() {
    clearTimeout(this.aiTimer);
    if (!MultiRoom.isLeagueActive() || !MultiRoom.isHost()) return;
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const turn = this.getDraftTurn(S);
    if (!turn) return;
    const ow = MultiRoom.owner(turn);
    if (ow && ow.connected) return;
    this.aiTimer = setTimeout(() => {
      if (!MultiRoom.isLeagueActive() || !MultiRoom.isHost()) return;
      const curS = this.data;
      if (!curS || curS.phase !== 'draft') return;
      const S2 = JSON.parse(JSON.stringify(curS));
      const curTurn = this.getDraftTurn(S2);
      if (!curTurn) return;
      const curOw = MultiRoom.owner(curTurn);
      if (curOw && curOw.connected) return;
      this.pickForAI(curTurn, S2);
      MultiRoom.send({ type: 'draft_action', op: 'ai_draft_pick', nextState: S2 });
    }, 260);
  },

  simCpuDraftOnline() {
    clearTimeout(this.aiTimer);
    if (!MultiRoom.isLeagueActive() || !MultiRoom.isHost()) {
      showToast('Only Host can advance CPU picks.');
      return;
    }
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const L = this.curCfg(S.leagueId);
    const S2 = JSON.parse(JSON.stringify(S));
    const cap = Math.max(260, L.teamIds.length * L.squadTarget + 30);
    let steps = 0;
    while (S2.phase === 'draft' && steps < cap) {
      const turn = this.getDraftTurn(S2);
      if (!turn) {
        this.finalizeDraft(false, S2);
        steps++;
        break;
      }
      const ow = MultiRoom.owner(turn);
      if (ow && ow.connected) {
        if (steps === 0) showToast(`Waiting for ${ow.name} (${turn}) to pick!`);
        break;
      }
      const done = this.pickForAI(turn, S2);
      steps++;
      if (done) break;
    }
    if (steps > 0) {
      MultiRoom.send({ type: 'draft_action', op: 'ai_draft_pick', nextState: S2 });
    }
  },

  simDraftToMe() {
    if (MultiRoom.isLeagueActive()) {
      this.simCpuDraftOnline();
      return;
    }
    clearTimeout(this.aiTimer);
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const L = this.curCfg(S.leagueId);
    const cap = Math.max(260, L.teamIds.length * L.squadTarget + 30);
    let safety = 0;
    while (S.phase === 'draft' && safety < cap) {
      const turn = this.getDraftTurn(S);
      if (!turn || turn === S.me) break;
      const done = this.pickForAI(turn);
      if (done) break;
      safety++;
    }
    this.save();
    this.render();
  },

  autoDraftAll() {
    if (MultiRoom.isLeagueActive()) return;
    clearTimeout(this.aiTimer);
    const S = this.data;
    if (!S || S.phase !== 'draft') return;
    const L = this.curCfg(S.leagueId);
    const cap = Math.max(260, L.teamIds.length * L.squadTarget + 30);
    let safety = 0;
    while (S.phase === 'draft' && safety < cap) {
      const turn = this.getDraftTurn(S);
      if (!turn) { this.finalizeDraft(false); break; }
      const done = this.pickForAI(turn);
      if (done) break;
      safety++;
    }
    this.save();
    this.render();
  },

  finalizeDraft(isRealSquads = false, targetState?: any) {
    if (!targetState) clearTimeout(this.aiTimer);
    const S = targetState || this.data;
    if (!S) return;
    const L = this.curCfg(S.leagueId);
    const fk = this.fmtKey(L);
    S.customTeams = {};
    S.rosters = {};
    L.teamIds.forEach(tid => {
      const sqIds: string[] = isRealSquads
        ? [...(S.squads[tid] || L.teams[tid].officialSquad)]
        : (S.squads[tid] || []).slice(0, L.squadTarget);
      S.customTeams[tid] = [...sqIds];
      const roster = sqIds.map(id => L.playersById[id]).filter(Boolean);
      const used = new Set<string>();
      const pickBest = (list: LeaguePlayerDef[], fn: (p: LeaguePlayerDef) => number, cnt: number) => {
        const out: LeaguePlayerDef[] = [];
        const sorted = [...list].filter(p => !used.has(p.id)).sort((a, b) => fn(b) - fn(a));
        for (const p of sorted) {
          if (out.length >= cnt) break;
          out.push(p);
          used.add(p.id);
        }
        return out;
      };
      const batScore = (p: LeaguePlayerDef) => L.kind === 'FC' ? (p.bat * 0.8 + p.pwr * 0.2) : (p.bat * 0.6 + p.pwr * 0.4);
      const opns = pickBest(roster.filter(p => p.role === 'OPN'), batScore, 2);
      const mids = pickBest(roster.filter(p => p.role === 'MID'), batScore, 3);
      const ars = pickBest(roster.filter(p => p.role === 'AR'), p => p.bat * 0.55 + p.bowl * 0.55, 2);
      const bwls = pickBest(roster.filter(p => p.role === 'BWL' || p.role === 'STK' || p.role === 'AR'), p => p.bowl, 4);
      const xi = [...opns, ...mids, ...ars, ...bwls];
      while (xi.length < 11) {
        const extra = roster.find(p => !used.has(p.id));
        if (!extra) break;
        xi.push(extra);
        used.add(extra.id);
      }
      const rest = roster.filter(p => !used.has(p.id)).sort((a, b) => this.playerVal(b) - this.playerVal(a));
      S.rosters[tid] = { [fk]: [...xi, ...rest].map(p => p.id) };
    });

    const fx: any[] = [];
    let mNum = 1;
    const groups = L.fcRules?.groups;
    if (groups && groups.length) {
      // BYE-safe Berger round-robin interleaved round-by-round across all groups/divisions
      const groupRoundsList = groups.map(g => {
        const arr = [...g.teamIds];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        if (arr.length % 2 === 1) arr.push('__BYE__');
        const m = arr.length;
        const perR = m / 2;
        const singleRounds: { a: string; b: string; grp: string }[][] = [];
        let rot = arr.slice(1);
        for (let r = 0; r < m - 1; r++) {
          const circle = [arr[0], ...rot];
          const pairs: { a: string; b: string; grp: string }[] = [];
          for (let p = 0; p < perR; p++) {
            const ta = circle[p];
            const tb = circle[m - 1 - p];
            if (ta !== '__BYE__' && tb !== '__BYE__') {
              pairs.push({ a: r % 2 === 0 ? ta : tb, b: r % 2 === 0 ? tb : ta, grp: g.label });
            }
          }
          singleRounds.push(pairs);
          rot = [rot[rot.length - 1], ...rot.slice(0, rot.length - 1)];
        }
        const totalLegs = g.roundsPerPair || 1;
        const fullRounds: { a: string; b: string; grp: string }[][] = [];
        for (let leg = 0; leg < totalLegs; leg++) {
          singleRounds.forEach(rnd => {
            fullRounds.push(rnd.map(pair => ({
              a: leg % 2 === 0 ? pair.a : pair.b,
              b: leg % 2 === 0 ? pair.b : pair.a,
              grp: pair.grp
            })));
          });
        }
        return fullRounds;
      });
      const maxRounds = Math.max(...groupRoundsList.map(r => r.length));
      for (let r = 0; r < maxRounds; r++) {
        for (const grpRounds of groupRoundsList) {
          const rnd = grpRounds[r];
          if (!rnd) continue;
          rnd.forEach(pair => {
            fx.push({ n: mNum++, a: pair.a, b: pair.b, stg: L.stageLeague, grp: pair.grp, isKo: false });
          });
        }
      }
    } else {
      // Exact Berger Round-Robin schedule for T20 franchise leagues (70 IPL / 56 PSL / 40 BBL)
      const teams = [...L.teamIds];
      for (let i = teams.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [teams[i], teams[j]] = [teams[j], teams[i]];
      }
      const nTeams = teams.length;
      const perRound = nTeams / 2;
      let rotating = teams.slice(1);
      let roundIdx = 0;
      while (fx.length < L.leagueMatches) {
        const leg = Math.floor(roundIdx / (nTeams - 1));
        const circle = [teams[0], ...rotating];
        for (let p = 0; p < perRound && fx.length < L.leagueMatches; p++) {
          const a = circle[p];
          const b = circle[nTeams - 1 - p];
          fx.push({ n: mNum++, a: leg % 2 === 0 ? a : b, b: leg % 2 === 0 ? b : a, stg: L.stageLeague, isKo: false });
        }
        rotating = [rotating[rotating.length - 1], ...rotating.slice(0, rotating.length - 1)];
        roundIdx++;
      }
    }

    S.fx = fx;
    S.po = [];
    S.champ = null;
    S.plateChamp = null;
    S.phase = 'season';
    TrainingCamp.ensureState(S);
    if (!targetState) {
      const myTid = MultiRoom.isLeagueActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
      this.tab = 'hub';
      this.fxFlt = 'ALL';
      this.scoutView = null;
      this.lastSimId = null;
      this.campTeam = myTid;
      this.campSel = null;
      this.standingsGrp = (groups && groups.length > 1)
        ? (L.teams[myTid]?.group || groups[0].label)
        : 'ALL';
      this.save();
      showToast(isRealSquads
        ? `🏟️ ${L.shortTitle} Official Squads Locked! ${fx.length}-Match Season Ready!`
        : `🏟️ ${L.shortTitle} Draft Complete! ${fx.length}-Match Season Ready!`);
    }
  },

  /* ---------- PHASE 4: SEASON & PLAYOFFS ---------- */
  getMatchXI(tid: string, autoSubInj = true, SArg?: any, forceFmtKey?: 'T20' | 'TEST') {
    const S = SArg || this.data;
    const fk = forceFmtKey || this.fmtKey(this.curCfg(S?.leagueId));
    return TrainingCamp.getMatchXI(S, tid, fk, 1.0, autoSubInj);
  },

  cur(SArg?: any) {
    const S = SArg || this.data;
    if (!S || S.phase !== 'season' || S.champ) return null;
    return S.fx.find((m: any) => !m.res) || S.po.find((m: any) => !m.res) || null;
  },

  rows(SArg?: any, grpFilter?: string) {
    const S = SArg || this.data;
    if (!S) return [];
    const L = this.curCfg(S.leagueId);
    const isFC = L.kind === 'FC';
    const mapped = Object.entries(S.tb).map(([id, r]: [string, any]) => {
      const grp = r.grp || L.teams[id]?.group || '';
      const avgFor = r.rf / Math.max(1, r.wl || 1);
      const avgAg = r.ra / Math.max(1, r.wf || 1);
      const quot = r.p > 0
        ? (r.ra > 0 ? avgFor / Math.max(0.05, avgAg) : Math.min(9.99, Math.max(1, r.rf / 100)))
        : 0;
      const nrr = (r.of ? r.rf / (r.of / 6) : 0) - (r.oa ? r.ra / (r.oa / 6) : 0);
      return {
        id,
        ...r,
        grp,
        d: r.d || 0,
        bon: r.bon || 0,
        lead1: r.lead1 || 0,
        wl: r.wl || 0,
        wf: r.wf || 0,
        quot,
        nrr
      };
    }).filter(r => (!grpFilter || grpFilter === 'ALL') ? true : r.grp === grpFilter);

    return mapped.sort((a, b) => isFC
      ? ((b.pts - a.pts) || (b.w - a.w) || (b.lead1 - a.lead1) || (b.quot - a.quot))
      : ((b.pts - a.pts) || (b.nrr - a.nrr) || (b.w - a.w)));
  },

  sim(m: any, SArg?: any, collectEvents = false) {
    const S = SArg || this.data;
    const L = this.curCfg(S?.leagueId);
    if (L.kind === 'FC') {
      return Cup.simTest(m, (tid, fk) => this.getMatchXI(tid, true, S, fk), {
        days: L.fcRules?.daysPerMatch || 4,
        followOnLead: L.fcRules?.followOnLead || 150,
        skipEvents: !collectEvents
      });
    }
    return Cup.simT20(m, tid => this.getMatchXI(tid, true, S, 'T20'));
  },

  resolveKoWinner(m: any, SArg?: any): string {
    const S = SArg || this.data;
    const r = m?.res;
    if (r?.w) return r.w;
    const inns: any[] = r?.inn || [];
    const i1 = inns[0];
    const i2 = inns[1];
    if (i1 && i2 && i1.id !== i2.id && i1.runs !== i2.runs) {
      return i1.runs > i2.runs ? i1.id : i2.id;
    }
    const iA = inns.find((x: any) => x.id === m.a);
    const iB = inns.find((x: any) => x.id === m.b);
    if (iA && iB && iA.runs !== iB.runs) {
      return iA.runs > iB.runs ? m.a : m.b;
    }
    const allRows = this.rows(S);
    const idxA = allRows.findIndex((x: any) => x.id === m.a);
    const idxB = allRows.findIndex((x: any) => x.id === m.b);
    return (idxA >= 0 && idxB >= 0 && idxA <= idxB) ? m.a : m.b;
  },

  apply(m: any, r: any, targetState?: any, skipSave = false) {
    const S = targetState || this.data;
    if (!S) return;
    const L = this.curCfg(S.leagueId);
    const isFC = L.kind === 'FC';
    const fk = this.fmtKey(L);
    const mInS = [...(S.fx || []), ...(S.po || [])].find((x: any) => x.n === m.n) || m;
    const cleanRes: any = {
      ...r,
      inn: (r.inn || []).map((inn: any) => {
        const { ev: _ev, ...rest } = inn;
        return rest;
      })
    };
    mInS.res = cleanRes;

    if (isFC && (mInS.isKo || mInS.stg !== L.stageLeague) && !cleanRes.w) {
      const koW = this.resolveKoWinner(mInS, S);
      cleanRes.koWinner = koW;
      if (!String(cleanRes.txt || '').includes('1st-inn')) {
        cleanRes.txt = `${cleanRes.txt || 'Match Drawn'} (${getTeamMeta(koW).short} adv on 1st-inn lead)`;
      }
    }

    if (mInS.stg === L.stageLeague) {
      const ta = S.tb[mInS.a], tb = S.tb[mInS.b];
      ta.p++; tb.p++;
      if (isFC && L.fcRules) {
        const ptsOut = computeFcMatchPoints(L.fcRules.scoring, mInS.a, mInS.b, cleanRes);
        const txtLow = String(cleanRes.txt || '').toLowerCase();
        if (cleanRes.w === mInS.a) {
          ta.w++; tb.l++; ta.f.push('W'); tb.f.push('L');
        } else if (cleanRes.w === mInS.b) {
          tb.w++; ta.l++; tb.f.push('W'); ta.f.push('L');
        } else if (txtLow.includes('tied')) {
          ta.t++; tb.t++; ta.f.push('T'); tb.f.push('T');
        } else {
          ta.d = (ta.d || 0) + 1; tb.d = (tb.d || 0) + 1; ta.f.push('D'); tb.f.push('D');
        }
        ta.pts = Math.round((ta.pts + ptsOut.ptsA) * 100) / 100;
        tb.pts = Math.round((tb.pts + ptsOut.ptsB) * 100) / 100;
        ta.bon = Math.round(((ta.bon || 0) + ptsOut.bonusA) * 100) / 100;
        tb.bon = Math.round(((tb.bon || 0) + ptsOut.bonusB) * 100) / 100;
        if (ptsOut.leadWinner === mInS.a) ta.lead1 = (ta.lead1 || 0) + 1;
        else if (ptsOut.leadWinner === mInS.b) tb.lead1 = (tb.lead1 || 0) + 1;
        (r.inn || []).forEach((inn: any) => {
          if (inn.id === mInS.a) {
            ta.rf += inn.runs || 0; ta.wl = (ta.wl || 0) + (inn.wk || 0);
            tb.ra += inn.runs || 0; tb.wf = (tb.wf || 0) + (inn.wk || 0);
          } else if (inn.id === mInS.b) {
            tb.rf += inn.runs || 0; tb.wl = (tb.wl || 0) + (inn.wk || 0);
            ta.ra += inn.runs || 0; ta.wf = (ta.wf || 0) + (inn.wk || 0);
          }
        });
      } else {
        if (!cleanRes.w) {
          ta.t++; tb.t++; ta.pts += 1; tb.pts += 1; ta.f.push('D'); tb.f.push('D');
        } else {
          const wObj = S.tb[cleanRes.w], lObj = S.tb[cleanRes.w === mInS.a ? mInS.b : mInS.a];
          wObj.w++; wObj.pts += 2; wObj.f.push('W');
          lObj.l++; lObj.f.push('L');
        }
        const iA = r.inn.find((x: any) => x.id === mInS.a) || r.inn[0];
        const iB = r.inn.find((x: any) => x.id === mInS.b) || r.inn[1];
        const oA = iA.wk >= 10 ? 120 : iA.balls;
        const oB = iB.wk >= 10 ? 120 : iB.balls;
        ta.rf += iA.runs; ta.of += oA; ta.ra += iB.runs; ta.oa += oB;
        tb.rf += iB.runs; tb.of += oB; tb.ra += iA.runs; tb.oa += oA;
      }
      if (ta.f.length > 5) ta.f.shift();
      if (tb.f.length > 5) tb.f.shift();
    }

    TrainingCamp.ensureState(S);
    const matchBat: Record<string, { id: string; name: string; team: string; r: number; b: number; role?: PlayerRole }> = {};
    const matchBowl: Record<string, { id: string; name: string; team: string; w: number; r: number; b: number }> = {};
    const xiIds = new Set<string>();

    (r.inn || []).forEach((inn: any) => {
      if (inn.isSuperOver) return;
      const bowlTeamId = inn.id === mInS.a ? mInS.b : mInS.a;
      (inn.bat || []).forEach((b: any) => {
        if (b.id) xiIds.add(b.id);
        if (b.b > 0 || b.r > 0) {
          if (!S.bat[b.id]) S.bat[b.id] = { name: b.name, t: inn.id, r: 0, b: 0, s: 0, f: 0 };
          S.bat[b.id].r += b.r; S.bat[b.id].b += b.b; S.bat[b.id].s += b.s; S.bat[b.id].f += b.f;
          if (!matchBat[b.id]) matchBat[b.id] = { id: b.id, name: b.name, team: inn.id, r: 0, b: 0 };
          matchBat[b.id].r += b.r;
          matchBat[b.id].b += b.b;
        }
      });
      (inn.bowl || []).forEach((bw: any) => {
        if (bw.id) xiIds.add(bw.id);
        if (bw.b > 0) {
          if (!S.bowl[bw.id]) S.bowl[bw.id] = { name: bw.name, t: bowlTeamId, w: 0, r: 0, b: 0 };
          S.bowl[bw.id].w += bw.w; S.bowl[bw.id].r += bw.r; S.bowl[bw.id].b += bw.b;
          if (!matchBowl[bw.id]) matchBowl[bw.id] = { id: bw.id, name: bw.name, team: bowlTeamId, w: 0, r: 0, b: 0 };
          matchBowl[bw.id].w += bw.w;
          matchBowl[bw.id].r += bw.r;
          matchBowl[bw.id].b += bw.b;
        }
      });
    });

    const myTid = MultiRoom.isLeagueActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
    const potmName = (r.potm || '').split(' (')[0];
    TrainingCamp.processPostMatch(S, {
      teamA: mInS.a,
      teamB: mInS.b,
      fmtKey: fk,
      scale: 1.0,
      xiIds,
      matchBat,
      matchBowl,
      potmName,
      myTeamId: myTid,
      notifyToast: !skipSave && !targetState && (mInS.a === myTid || mInS.b === myTid),
      stamp: `#${mInS.n} ${mInS.stg}`
    });

    S.log.unshift({ n: mInS.n, stg: mInS.stg, a: mInS.a, b: mInS.b, txt: cleanRes.txt, me: (mInS.a === myTid || mInS.b === myTid) });
    if (S.log.length > 60) S.log.length = 60;
    this.advance(S);
    if (!targetState && !skipSave) this.save();
  },

  advance(targetState?: any) {
    const S = targetState || this.data;
    if (!S || S.fx.some((m: any) => !m.res)) return;
    const L = this.curCfg(S.leagueId);
    const baseN = S.fx.length;

    if (L.kind === 'FC' && L.fcRules) {
      const poType = L.fcRules.playoffType;
      const groups = L.fcRules.groups || [];
      if (poType === 'table_top') {
        const rows = this.rows(S);
        if (rows.length) S.champ = rows[0].id;
        return;
      }
      if (poType === 'div1_champ') {
        const rows = this.rows(S, groups[0]?.label);
        if (rows.length) S.champ = rows[0].id;
        return;
      }
      if (poType === 'top2_final') {
        if (!S.po.length) {
          const rows = this.rows(S);
          S.po.push({ n: baseN + 1, stg: L.playoffLabels[3], a: rows[0].id, b: rows[1].id, isKo: true });
          return;
        }
        const fin = S.po[0];
        if (fin?.res) S.champ = this.resolveKoWinner(fin, S);
        return;
      }
      if (poType === 'pool_top2_final') {
        if (!S.po.length) {
          const r0 = this.rows(S, groups[0]?.label);
          const r1 = this.rows(S, groups[1]?.label);
          if (r0.length && r1.length) {
            S.po.push({ n: baseN + 1, stg: L.playoffLabels[3], a: r0[0].id, b: r1[0].id, isKo: true });
          }
          return;
        }
        const fin = S.po[0];
        if (fin?.res) S.champ = this.resolveKoWinner(fin, S);
        return;
      }
      if (poType === 'div1_top2_final') {
        if (!S.po.length) {
          const r0 = this.rows(S, groups[0]?.label);
          if (r0.length >= 2) {
            S.po.push({ n: baseN + 1, stg: L.playoffLabels[3], a: r0[0].id, b: r0[1].id, isKo: true });
          }
          return;
        }
        const fin = S.po[0];
        if (fin?.res) S.champ = this.resolveKoWinner(fin, S);
        return;
      }
      if (poType === 'ranji_ko') {
        if (!S.po.length) {
          const rA = this.rows(S, groups[0]?.label);
          const rB = this.rows(S, groups[1]?.label);
          const rC = this.rows(S, groups[2]?.label);
          const rD = this.rows(S, groups[3]?.label);
          const rP = this.rows(S, groups[4]?.label);
          S.po.push(
            { n: baseN + 1, stg: `${L.playoffLabels[0]} 1`, a: rA[0].id, b: rD[1].id, isKo: true },
            { n: baseN + 2, stg: `${L.playoffLabels[0]} 2`, a: rB[0].id, b: rC[1].id, isKo: true },
            { n: baseN + 3, stg: `${L.playoffLabels[0]} 3`, a: rC[0].id, b: rB[1].id, isKo: true },
            { n: baseN + 4, stg: `${L.playoffLabels[0]} 4`, a: rD[0].id, b: rA[1].id, isKo: true },
            { n: baseN + 5, stg: L.playoffLabels[2], a: rP[0].id, b: rP[1].id, isKo: true, isPlate: true }
          );
          return;
        }
        if (S.po.length === 5 && S.po.slice(0, 5).every((x: any) => !!x.res)) {
          S.plateChamp = this.resolveKoWinner(S.po[4], S);
          const q1W = this.resolveKoWinner(S.po[0], S);
          const q2W = this.resolveKoWinner(S.po[1], S);
          const q3W = this.resolveKoWinner(S.po[2], S);
          const q4W = this.resolveKoWinner(S.po[3], S);
          S.po.push(
            { n: baseN + 6, stg: `${L.playoffLabels[1]} 1`, a: q1W, b: q2W, isKo: true },
            { n: baseN + 7, stg: `${L.playoffLabels[1]} 2`, a: q3W, b: q4W, isKo: true }
          );
          return;
        }
        if (S.po.length === 7 && S.po[5]?.res && S.po[6]?.res) {
          const sf1W = this.resolveKoWinner(S.po[5], S);
          const sf2W = this.resolveKoWinner(S.po[6], S);
          S.po.push({ n: baseN + 8, stg: L.playoffLabels[3], a: sf1W, b: sf2W, isKo: true });
          return;
        }
        if (S.po.length === 8 && S.po[7]?.res) {
          S.champ = this.resolveKoWinner(S.po[7], S);
        }
        return;
      }
    }

    if (!S.po.length) {
      const rows = this.rows(S);
      S.po.push(
        { n: baseN + 1, stg: L.playoffLabels[0], a: rows[0].id, b: rows[1].id },
        { n: baseN + 2, stg: L.playoffLabels[1], a: rows[2].id, b: rows[3].id }
      );
      return;
    }
    const q1 = S.po[0], el = S.po[1];
    if (q1.res && el.res && S.po.length === 2) {
      const q1L = q1.res.w === q1.a ? q1.b : q1.a;
      S.po.push({ n: baseN + 3, stg: L.playoffLabels[2], a: q1L, b: el.res.w });
      return;
    }
    const q2 = S.po[2];
    if (q2 && q2.res && S.po.length === 3) {
      S.po.push({ n: baseN + 4, stg: L.playoffLabels[3], a: q1.res.w, b: q2.res.w });
      return;
    }
    const fin = S.po[3];
    if (fin && fin.res) S.champ = fin.res.w;
  },

  watch(m: any) {
    const isOnline = MultiRoom.isLeagueActive();
    if (isOnline) {
      if (MultiRoom.room.liveMatch) return showToast('A live match is already active in this room.');
      const hA = MultiRoom.isHumanTeam(m.a);
      const hB = MultiRoom.isHumanTeam(m.b);
      if (!hA && !hB && !MultiRoom.isHost()) return showToast('Only Host can launch Watch Live for CPU matches.');
      if ((hA || hB) && m.a !== MultiRoom.myTeamId() && m.b !== MultiRoom.myTeamId() && !MultiRoom.isHost()) {
        return showToast('Only match owner or Host can watch this fixture.');
      }
    }
    this.stop(false);
    const isFC = this.isFC();
    const r = this.sim(m, undefined, true);
    const stream: any[] = [];
    const completedInns: { batId: string; runs: number; wk: number; balls: number }[] = [];
    r.inn.forEach((inn: any, idx: number) => {
      const bowlId = inn.id === m.a ? m.b : m.a;
      const batPrev = completedInns.filter(x => x.batId === inn.id).reduce((s, x) => s + x.runs, 0);
      const bowlPrev = completedInns.filter(x => x.batId === bowlId).reduce((s, x) => s + x.runs, 0);
      const chaseTgt = isFC
        ? (completedInns.length === 3 && bowlPrev >= batPrev ? (bowlPrev - batPrev + 1) : null)
        : (idx % 2 === 1 ? r.inn[idx - 1].runs + 1 : null);
      const prevSnapshot = completedInns.map(x => ({ ...x }));
      const innTag = innOrdLabel(inn, idx);
      const baseSummary = { innIdx: idx, prevInns: prevSnapshot, tgt: chaseTgt };
      stream.push({
        ...baseSummary,
        batId: inn.id, bowlId, k: 'B', o: innTag,
        runs: 0, wk: 0, balls: 0,
        tx: inn.isSuperOver
          ? `<b>⚡ ${getTeamMeta(inn.id).name}</b> Super Over innings begins`
          : `<b>${getTeamMeta(inn.id).name}</b> innings begins`,
        sc: '0/0'
      });
      (inn.ev || []).forEach((e: any) => stream.push({ ...baseSummary, ...e, tgt: e.tgt ?? chaseTgt }));
      let brkInfo: any = null;
      if (idx < r.inn.length - 1) {
        const nextInn = r.inn[idx + 1];
        const topBat = [...(inn.bat || [])].sort((a: any, b: any) => b.r - a.r)[0];
        const topBowl = [...(inn.bowl || [])].sort((a: any, b: any) => b.w - a.w || a.r - b.r)[0];
        const metaParts: string[] = [];
        if (topBat && topBat.r > 0) metaParts.push(`🏏 ${topBat.name} ${topBat.r}(${topBat.b})`);
        if (topBowl && topBowl.w > 0) metaParts.push(`🎳 ${topBowl.name} ${topBowl.w}/${topBowl.r}`);
        let brkTitle = `🏏 END OF ${innTag} INNINGS${inn.declared ? ' (DECLARED)' : ''}`;
        let nextNote = `TARGET ${inn.runs + 1} FOR ${getTeamMeta(nextInn.id).name.toUpperCase()}`;
        if (isFC) {
          const allDoneSoFar = [...completedInns, { batId: inn.id, runs: inn.runs }];
          const nextBatTot = allDoneSoFar.filter(x => x.batId === nextInn.id).reduce((s, x) => s + x.runs, 0);
          const nextOppTot = allDoneSoFar.filter(x => x.batId !== nextInn.id).reduce((s, x) => s + x.runs, 0);
          const nxtShort = getTeamMeta(nextInn.id).short;
          if (idx + 1 === 3) {
            nextNote = `TARGET ${Math.max(1, nextOppTot - nextBatTot + 1)} FOR ${nxtShort}`;
          } else if (idx + 1 === 1) {
            nextNote = `${nxtShort} 1ST INNINGS • TRAIL BY ${inn.runs}`;
          } else {
            const diff = nextBatTot - nextOppTot;
            nextNote = diff >= 0 ? `${nxtShort} LEAD BY ${diff} RUNS` : `${nxtShort} TRAIL BY ${-diff} RUNS`;
          }
        } else if (nextInn.isSuperOver && !inn.isSuperOver) {
          brkTitle = '⚡ MATCH TIED • SUPER OVER!';
          nextNote = `1 OVER • 2 WKTS • ${getTeamMeta(nextInn.id).name.toUpperCase()} BAT FIRST`;
        } else if (nextInn.isSuperOver && inn.isSuperOver && idx % 2 === 1) {
          brkTitle = `⚡ SUPER OVER TIED • SUPER OVER #${nextInn.soRound}!`;
          nextNote = `1 OVER • 2 WKTS • ${getTeamMeta(nextInn.id).name.toUpperCase()} BAT FIRST`;
        } else if (inn.isSuperOver) {
          brkTitle = `⚡ END OF SUPER OVER${inn.soRound > 1 ? ` #${inn.soRound}` : ''} • 1ST`;
        }
        brkInfo = {
          title: brkTitle,
          team: getTeamMeta(inn.id).name.toUpperCase(),
          score: `${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''} (${fmtOv(inn.balls)} ov)`,
          meta: metaParts.join(' • ') || `${getTeamMeta(inn.id).short} completed innings`,
          nextNote
        };
      }
      stream.push({
        ...baseSummary,
        batId: inn.id, bowlId, k: 'B', o: 'END',
        runs: inn.runs, wk: inn.wk, balls: inn.balls,
        tx: `<b>${getTeamMeta(inn.id).short}</b> finished ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''} (${fmtOv(inn.balls)} ov)`,
        sc: `${inn.runs}/${inn.wk}`,
        brkInfo
      });
      completedInns.push({ batId: inn.id, runs: inn.runs, wk: inn.wk, balls: inn.balls });
    });
    this.live = { m, r, stream, i: 0, speed: isFC ? 85 : 240, balls: [] as string[], log: [] as any[], breakCard: null as any, isRemoteWatch: false };
    if (isOnline) {
      const cleanR = {
        ...r,
        inn: (r.inn || []).map((inn: any) => { const { ev: _ev, ...rest } = inn; return rest; })
      };
      MultiRoom.send({ type: 'watch_start', matchN: m.n, result: cleanR, stream, speed: isFC ? 85 : 240 });
    }
    this.render();
    this.tick();
  },

  pushOnlineWatchState(force = false) {
    if (!this.live || this.live.isRemoteWatch || !MultiRoom.isLeagueActive()) return;
    const now = Date.now();
    if (!force && now - MultiRoom.lastWatchPushMs < 240) return;
    MultiRoom.lastWatchPushMs = now;
    const L = this.live;
    MultiRoom.send({
      type: 'watch_ctrl',
      action: 'tick',
      watchState: {
        i: L.i,
        speed: L.speed,
        balls: L.balls,
        log: L.log.slice(0, 45),
        breakCard: L.breakCard
      }
    });
  },

  tick() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const L = this.live;
    L.breakCard = null;
    if (L.speed === 0) {
      this.pushOnlineWatchState(true);
      this.renderLive();
      return;
    }
    if (L.i >= L.stream.length) {
      const { m, r } = L;
      this.live = null;
      this.apply(m, r);
      const S = this.data;
      const myT = MultiRoom.isLeagueActive() ? MultiRoom.myTeamId() : S?.me;
      if (S && S.champ && S.champ === myT) { AppState.lifetime.trophies++; saveState(true); }
      if (MultiRoom.isLeagueActive() && S) {
        this.lastSimId = m.n;
        MultiRoom.send({ type: 'watch_ctrl', action: 'finish', nextState: S });
      }
      this.render();
      this.card(m.n);
      return;
    }
    const ev = L.stream[L.i++];
    L.log.unshift(ev);
    if (ev.k !== 'B') {
      L.balls.push(ev.k);
      if (L.balls.length > 6) L.balls.shift();
    }
    if (ev.brkInfo && L.i < L.stream.length) {
      L.breakCard = ev.brkInfo;
      this.pushOnlineWatchState(true);
      this.renderLive();
      this.tm = setTimeout(() => { if (!this.live || this.live.isRemoteWatch) return; this.live.breakCard = null; this.tick(); }, 2400);
      return;
    }
    this.pushOnlineWatchState(false);
    this.renderLive();
    this.tm = setTimeout(() => this.tick(), L.speed);
  },

  skipOver() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const L = this.live;
    L.breakCard = null;
    for (let s = 0; s < 6 && L.i < L.stream.length; s++) {
      const ev = L.stream[L.i++];
      L.log.unshift(ev);
      if (ev.k !== 'B') {
        L.balls.push(ev.k);
        if (L.balls.length > 6) L.balls.shift();
      }
      if (ev.brkInfo && L.i < L.stream.length) {
        L.breakCard = ev.brkInfo;
        this.pushOnlineWatchState(true);
        this.renderLive();
        if (L.speed > 0) this.tm = setTimeout(() => { if (!this.live || this.live.isRemoteWatch) return; this.live.breakCard = null; this.tick(); }, 2400);
        return;
      }
      if (ev.k === 'B' && s > 0) break;
    }
    this.pushOnlineWatchState(true);
    this.renderLive();
    if (L.speed > 0) this.tm = setTimeout(() => this.tick(), L.speed);
  },

  skipLive() {
    if (!this.live || this.live.isRemoteWatch) return;
    clearTimeout(this.tm);
    const { m, r } = this.live;
    this.live = null;
    this.apply(m, r);
    const S = this.data;
    const myT = MultiRoom.isLeagueActive() ? MultiRoom.myTeamId() : S?.me;
    if (S && S.champ && S.champ === myT) { AppState.lifetime.trophies++; saveState(true); }
    if (MultiRoom.isLeagueActive() && S) {
      this.lastSimId = m.n;
      MultiRoom.send({ type: 'watch_ctrl', action: 'finish', nextState: S });
    }
    this.render();
    this.card(m.n);
  },

  simToMine() {
    if (MultiRoom.isLeagueActive()) {
      if (!MultiRoom.isHost()) return showToast('Only Host can simulate CPU matches.');
      if (MultiRoom.room.liveMatch) return showToast('A live match is currently active.');
      const S = this.data;
      if (!S) return;
      const S2 = JSON.parse(JSON.stringify(S));
      let count = 0;
      let lastN: number | null = null;
      while (true) {
        const m = this.cur(S2);
        if (!m || MultiRoom.isHumanTeam(m.a) || MultiRoom.isHumanTeam(m.b)) break;
        const r = this.sim(m, S2);
        this.apply(m, r, S2);
        lastN = m.n;
        count++;
        if (count > 300) break;
      }
      if (!count) {
        showToast('Next fixture involves a room player — cannot skip!');
        return;
      }
      this.lastSimId = lastN;
      MultiRoom.room.gameState = S2;
      if (S2.champ && S2.champ === MultiRoom.myTeamId()) {
        AppState.lifetime.trophies++;
        saveState(true);
      }
      MultiRoom.send({ type: 'season_sim', op: 'sim_ai', nextState: S2, lastSimMatchN: lastN });
      this.render();
      return;
    }

    this.stop();
    this.lastSimId = null;
    const cfg = this.curCfg();
    const batch = cfg.kind === 'FC' ? 12 : 1;
    const step = () => {
      const S = this.data;
      if (!S) { this.render(); return; }
      let ran = 0;
      let stopNow = false;
      while (ran < batch) {
        const m = this.cur();
        if (!m || m.a === S.me || m.b === S.me) { stopNow = true; break; }
        const r = this.sim(m);
        this.apply(m, r, undefined, true);
        if (S.champ === S.me) { AppState.lifetime.trophies++; saveState(true); }
        ran++;
      }
      this.save();
      this.render();
      if (!stopNow) this.simTm = setTimeout(step, cfg.kind === 'FC' ? 20 : 85);
    };
    step();
  },

  renderLive() {
    const body = document.getElementById('lg-body');
    if (!body || !this.live) return;
    const L = this.live;
    const isFC = this.isFC();
    const isRemote = !!L.isRemoteWatch;
    const isOnline = MultiRoom.isLeagueActive();
    const curEv = L.log[0] || { sc: '0/0', o: '0.0', batId: L.m.a, bowlId: L.m.b, prevInns: [], innIdx: 0 };
    const batId = curEv.batId || L.m.a;
    const bowlId = curEv.bowlId || L.m.b;
    const prevInns = curEv.prevInns || [];
    const innIdx = curEv.innIdx ?? prevInns.length;
    const curInnObj = L.r.inn[innIdx];
    const innTag = innOrdLabel(curInnObj, innIdx);
    const totalBallsPlayed = prevInns.reduce((s: number, x: any) => s + (x.balls || 0), 0) + (curEv.balls || 0);
    const fcDay = isFC ? Math.min(4, Math.floor(totalBallsPlayed / DAY_BALLS) + 1) : 1;
    const dayTag = isFC ? `DAY ${fcDay}/4 · ` : '';
    const tgtText = curEv.tgt ? `${curInnObj?.isSuperOver ? 'SO • ' : ''}TARGET ${curEv.tgt}` : `${dayTag}${L.m.stg} · ${innTag} INN`;
    const crrText = curEv.crr ? ` • CRR ${curEv.crr}` : '';
    let chaseCallout = `${dayTag}${L.m.stg} • ${innTag} INNINGS`;
    if (curEv.tgt) {
      const needRuns = curEv.need ?? Math.max(0, curEv.tgt - (curEv.runs || 0));
      if (isFC) {
        chaseCallout = `<span class="ui-lbl">${uiIcon('target', 11)} TARGET ${curEv.tgt} • ${getTeamMeta(batId).short} NEED ${needRuns} RUNS • DAY ${fcDay}/4</span>`;
      } else {
        const remB = curEv.remBalls ?? Math.max(0, (curInnObj?.isSuperOver ? 6 : 120) - (curEv.balls || 0));
        const rrrVal = curEv.rrr || (remB > 0 ? (needRuns / (remB / 6)).toFixed(2) : '0.00');
        chaseCallout = `<span class="ui-lbl">${curInnObj?.isSuperOver ? uiIcon('bolt', 11) + ' SUPER OVER • ' : uiIcon('target', 11)} TARGET ${curEv.tgt} • ${getTeamMeta(batId).short} NEED ${needRuns} OFF ${remB}b • RRR ${rrrVal}</span>`;
      }
    } else if (curEv.balls > 0) {
      if (isFC) {
        const batPrevR = prevInns.filter((x: any) => x.batId === batId).reduce((s: number, x: any) => s + x.runs, 0) + (curEv.runs || 0);
        const bowlPrevR = prevInns.filter((x: any) => x.batId === bowlId).reduce((s: number, x: any) => s + x.runs, 0);
        const diff = batPrevR - bowlPrevR;
        const diffLbl = prevInns.length === 0 ? `CRR ${curEv.crr || '0.00'}` : (diff >= 0 ? `LEAD BY ${diff}` : `TRAIL BY ${-diff}`);
        chaseCallout = `<span class="ui-lbl">${uiIcon('bat', 11)} 4-DAY FC · DAY ${fcDay}/4 • ${innTag} INN • ${diffLbl}</span>`;
      } else {
        chaseCallout = curInnObj?.isSuperOver
          ? `<span class="ui-lbl">${uiIcon('bolt', 11)} SUPER OVER • 1 OVER / 2 WKTS • CRR ${curEv.crr || '0.00'}</span>`
          : `<span class="ui-lbl">${uiIcon('bat', 11)} 1ST INNINGS • PROJ ${Math.round((curEv.runs / curEv.balls) * 120)}</span>`;
      }
    }
    const innBadges = [
      ...prevInns.map((x: any, i: number) => `<span class="live-inn-badge">${innOrdLabel(L.r.inn[i], i)} ${getTeamMeta(x.batId).short} ${x.runs}/${x.wk}${L.r.inn[i]?.declared ? 'd' : ''} (${fmtOv(x.balls)})</span>`),
      `<span class="live-inn-badge cur">${innTag} ${getTeamMeta(batId).short} ${curEv.sc} (${curEv.o})*</span>`
    ].join('');
    const brkHtml = L.breakCard ? `
      <div class="cup-live-brk">
        <div class="cup-brk-card">
          <div class="cup-brk-title">${L.breakCard.title}</div>
          <div class="cup-brk-score">${L.breakCard.team} • ${L.breakCard.score}</div>
          <div class="cup-brk-meta">${L.breakCard.meta}</div>
          <div class="cup-brk-next">${L.breakCard.nextNote}</div>
          ${!isRemote ? `<button class="btn btn-amber btn-sm" data-lg-cont-brk="1">${uiIcon('play', 11)} CONTINUE NOW</button>` : '<div style="font-size:10px;color:#7dd3fc;font-weight:800;">SYNCING WITH HOST…</div>'}
        </div>
      </div>` : '';
    body.innerHTML = `
      <div class="live">
        ${brkHtml}
        <div class="live-top-board">
          <div class="live-team-col">
            ${shieldSVG(batId, 32)}
            <div>
              <div style="display:flex;align-items:center;gap:6px;">
                <span class="lv" style="color:#ef4444;font-weight:900;font-size:10px;">● ${L.speed === 0 ? 'PAUSED' : 'LIVE'}</span>
                <b style="font-family:var(--disp);font-size:15px;color:#fff;">${getTeamMeta(batId).name.toUpperCase()}${isOnline ? MultiRoom.tag(batId) : ''}</b>
              </div>
              <div class="live-sub-line">${tgtText}${crrText} • vs ${getTeamMeta(bowlId).short}${isOnline ? MultiRoom.tag(bowlId) : ''} ${shieldSVG(bowlId, 16)}</div>
            </div>
          </div>
          <div style="text-align:center;">
            <div class="live-score-main">${curEv.sc} <span style="font-size:13px;color:#94a3b8;">(${curEv.o} ov)</span></div>
          </div>
          <div class="spd">
            ${isRemote ? `<span class="badge b-mid ui-lbl" style="padding:4px 8px;">${uiIcon('tv', 10)} SYNCED STREAM</span>` : `
              <button data-spd="0" class="${L.speed === 0 ? 'on' : ''}">PAUSE</button>
              <button data-spd="240" class="${L.speed === 240 ? 'on' : ''}">1X</button>
              <button data-spd="85" class="${L.speed === 85 ? 'on' : ''}">3X</button>
              <button data-spd="18" class="${L.speed === 18 ? 'on' : ''}">MAX</button>
              <button data-skip-over="1">+1 OV</button>
              <button data-skip="1">FINISH</button>
            `}
          </div>
        </div>
        <div class="live-chase-banner">
          <div class="live-chase-pills">${innBadges}</div>
          <div class="live-tgt-callout">${chaseCallout}</div>
        </div>
        <div class="live-crease-grid">
          <div class="live-crease-cell"><span class="ui-lbl">${uiIcon('bat', 11)} ${curEv.bat1 || 'Crease'}</span><span>${curEv.bat2 || ''}</span></div>
          <div class="live-crease-cell"><span class="ui-lbl">${uiIcon('bowl', 11)} ${curEv.bwl || 'Bowling'}</span></div>
          <div class="balls">${L.balls.map((b: string) => `<i class="r${b}">${b}</i>`).join('')}</div>
        </div>
        <div class="comm">
          ${L.log.slice(0, 45).map((e: any) => `<div class="r${e.k}"><span><span class="live-k-pill">${e.k === 'B' ? '•' : e.k}</span><b>${e.o}</b> ${e.tx}</span><span style="color:#94a3b8;font-weight:800;">${e.sc}</span></div>`).join('')}
        </div>
      </div>
    `;
  },

  card(n: number) {
    const S = this.data;
    if (!S) return;
    const myTeam = MultiRoom.isLeagueActive() ? (MultiRoom.myTeamId() || S.me) : S.me;
    const L = this.curCfg(S.leagueId);
    const m = [...S.fx, ...S.po].find((x: any) => x.n === n);
    if (!m || !m.res) return;
    const r = m.res;
    const isMeWin = !!(r.w && r.w === myTeam);
    const isMeLose = !!(r.w && r.w !== myTeam && (m.a === myTeam || m.b === myTeam));
    const endStatus = !r.w ? 'neutral' : (isMeWin ? 'win' : isMeLose ? 'lose' : 'neutral');
    openScorecard({
      p1: m.a, p2: m.b,
      t1Short: getTeamMeta(m.a).short, t2Short: getTeamMeta(m.b).short,
      format: L.kind === 'FC' ? '4-DAY FC' : '20 OV',
      winnerId: r.w || r.koWinner || null,
      isLive: false,
      isLeague: true,
      resultText: r.txt,
      fullResultText: `${L.shortTitle} • ${m.stg} • ${r.txt.toUpperCase()}`,
      endStatus,
      potm: r.potm || 'Team Effort',
      innings: (r.inn || []).map((inn: any) => ({
        batId: inn.id,
        bowlId: inn.id === m.a ? m.b : m.a,
        runs: inn.runs, wkts: inn.wk, balls: inn.balls, declared: !!inn.declared, isSuperOver: !!inn.isSuperOver, soRound: inn.soRound || 0, fow: inn.fow || [],
        batting: (inn.bat || []).map((b: any) => ({
          id: b.id, name: b.name, runs: b.r, balls: b.b, fours: b.f, sixes: b.s,
          out: b.out !== 'not out', status: b.out || 'not out'
        })),
        bowlers: (inn.bowl || []).map((bw: any) => ({
          id: bw.id, name: bw.name, balls: bw.b, maidens: bw.m ?? 0, runs: bw.r, wkts: bw.w, dotBalls: bw.dots ?? 0
        }))
      }))
    }, false);
  },

  /* ---------- RENDERING: LEAGUE HUB, RETENTION, DIRECT, DRAFT, LAUNCHER & SEASON ---------- */
  playerCardHtml(L: LeagueConfig, pl: LeaguePlayerDef, opts: { sel?: boolean; retained?: boolean; disabled?: boolean; actionAttr: string; badgeText?: string }) {
    const rc = pl.role === 'OPN' ? 'b-opn' : pl.role === 'MID' ? 'b-mid' : pl.role === 'AR' ? 'b-ar' : pl.role === 'BWL' ? 'b-bwl' : 'b-stk';
    const tierShort = pl.tier === 'PLATINUM' ? 'PLAT' : pl.tier === 'DIAMOND' ? 'DIA' : pl.tier === 'GOLD' ? 'GOLD' : pl.tier === 'SILVER' ? 'SLV' : 'EMG';
    return `
      <div class="psl-pcard ${opts.sel || opts.retained ? 'sel' : ''} ${opts.disabled ? 'disabled' : ''}" ${opts.actionAttr}="${pl.id}">
        <div class="psl-pcard-top">
          <div class="psl-pcard-name">
            <span class="psl-tier ${pl.tier}">${tierShort}</span>
            <span title="${pl.name}">${pl.name}</span>
          </div>
          <span class="psl-price-tag">${formatLeagueMoney(L, pl.priceCr)}</span>
        </div>
        <div class="psl-pcard-stats">
          <span style="display:inline-flex;align-items:center;gap:3px;">
            <span class="badge ${rc}">${pl.role}</span>
            <span style="color:${pl.country === 'OS' ? '#fbbf24' : '#34d399'};">${pl.natCode}</span>
            <span>B${pl.bat}·W${pl.bowl}·P${pl.pwr}</span>
          </span>
          ${opts.badgeText ? `<span style="color:${opts.sel || opts.retained ? '#34d399' : '#94a3b8'};font-weight:900;white-space:nowrap;">${opts.badgeText}</span>` : ''}
        </div>
      </div>
    `;
  },

  phaseBarHtml(S: any) {
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const ph = S.phase;
    const sIdx = ph === 'retain' ? 0 : ph === 'direct' ? 1 : ph === 'draft' ? 2 : 3;
    const steps = ['1.RETAIN', '2.DIRECT', '3.DRAFT', '4.SEASON'];
    return `
      <div class="psl-phase-bar">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button class="icon-pill mini-home" data-go="menu" title="Main Menu">${uiIcon('home', 11)}</button>
          ${!isOnline ? `<button class="btn btn-dark btn-sm" data-lg-hub="1" title="Switch League">${uiIcon('stadium', 11)} LEAGUES</button>` : ''}
          ${shieldSVG(myTid, 22)}
          <span style="font-family:var(--disp);font-size:13.5px;color:#fff;white-space:nowrap;">${L.shortTitle} · ${L.teams[myTid].short}${isOnline ? MultiRoom.tag(myTid) : ''}</span>
          <span style="font-size:10px;color:#fbbf24;font-weight:900;white-space:nowrap;">${formatLeagueMoney(L, this.remCr(S, myTid))} · ${(S.squads[myTid] || []).length}/${L.squadTarget}</span>
        </div>
        <div class="psl-phase-steps">
          ${steps.map((lbl, i) => `<span class="psl-phase-step ${i < sIdx ? 'done' : (i === sIdx ? 'on' : '')}">${lbl}</span>`).join('')}
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          ${isOnline
            ? `<button class="btn btn-blue btn-sm" data-multi-act="save-room">${uiIcon('save', 11)} SAVE</button><button class="btn btn-dark btn-sm" data-lg-act="lobby-exit">LOBBY</button>`
            : `<button class="btn btn-red btn-sm" data-lg-act="reset">${uiIcon('refresh', 11)} NEW</button>`}
          ${modeUtilBtnsHtml()}
        </div>
      </div>
    `;
  },

  buildDraftNewsBarHtml(S: any) {
    const items = (S.feed || []).slice(0, 8);
    return `
      <div class="pc-draft-newsbar">
        <span class="news-tag">DRAFT NEWS</span>
        <div class="news-track">
          ${items.length
            ? items.map((f: string) => `<span class="news-item">${f}</span>`).join('<span class="news-sep">•</span>')
            : '<span class="news-item">Draft room live — waiting for opening pick.</span>'}
        </div>
      </div>
    `;
  },

  buildDraftConsoleSidebarHtml(S: any, opts: { myTid: string; turnTid?: string; phaseTitle: string }) {
    const L = this.curCfg(S.leagueId);
    const isOnline = MultiRoom.isLeagueActive();
    const { myTid, turnTid, phaseTitle } = opts;
    const mySqLen = (S.squads[myTid] || []).length;
    const myRem = formatLeagueMoney(L, this.remCr(S, myTid));
    const myMax = formatLeagueMoney(L, this.maxBidCr(S, myTid));
    const teamOrderList: string[] = (S.phase === 'draft' && Array.isArray(S.draftTeamOrder) && S.draftTeamOrder.length)
      ? S.draftTeamOrder
      : L.teamIds;
    const lastGlobalTid = S.lastDraftPick?.tid;

    return `
      <aside class="pc-sidebar pc-draft-sidebar">
        <div class="pc-side-brand">
          ${shieldSVG(myTid, 32)}
          <div class="pc-side-brand-meta">
            <div class="pc-side-title">${L.teams[myTid].name.toUpperCase()}${isOnline ? MultiRoom.tag(myTid) : ''}</div>
            <div class="pc-side-kicker">${isOnline ? `ROOM ${MultiRoom.room.code} · ` : ''}${L.shortTitle} MEGA DRAFT</div>
          </div>
        </div>
        <div class="pc-kpi-grid">
          <div class="pc-kpi-box"><small>PHASE</small><b class="sky">${phaseTitle}</b></div>
          <div class="pc-kpi-box"><small>PURSE LEFT</small><b class="gold">${myRem}</b></div>
          <div class="pc-kpi-box"><small>SQUAD</small><b class="green">${mySqLen}/${L.squadTarget}</b></div>
          <div class="pc-kpi-box"><small>MAX BID</small><b>${myMax}</b></div>
        </div>
        <div class="pc-draft-side-hdr">
          <span>TEAMS &amp; BUDGET</span>
          <span>${S.phase === 'draft' ? `ROUND ${S.draftRound}` : 'TAP TO SCOUT'}</span>
        </div>
        <div class="pc-draft-teams" data-scroll-id="draft-teams">
          ${teamOrderList.map((tid, idx) => {
            const t = L.teams[tid];
            const sqLen = (S.squads[tid] || []).length;
            const rem = formatLeagueMoney(L, this.remCr(S, tid));
            const isMe = tid === myTid;
            const isClk = !!turnTid && tid === turnTid;
            const justPicked = S.phase === 'draft' && lastGlobalTid === tid;
            const lp = S.teamLastPick?.[tid];
            const dirPid = S.phase === 'direct' ? S.directPick?.[tid] : null;
            const dirPl = dirPid ? L.playersById[dirPid] : null;
            const isHum = isOnline && MultiRoom.isHumanTeam(tid);
            const rdyTxt = S.phase === 'retain'
              ? (isHum ? (S.retainReady?.[tid] ? 'READY' : 'WAIT') : (sqLen ? 'SET' : 'AUTO'))
              : (S.phase === 'direct' ? (dirPl ? dirPl.name.split(' ').pop() : (S.directDone?.[tid] ? 'SKIP' : '…')) : '');
            const markerTxt = S.phase === 'draft' && lp?.playerName
              ? `★ ${String(lp.playerName).split(' ').pop()}`
              : rdyTxt;

            return `
              <button class="pc-draft-trow ${isMe ? 'me' : ''} ${isClk ? 'clk' : ''} ${justPicked ? 'picked-now' : ''}" data-lg-scout="${tid}" title="Scout ${escHtmlStr(t.name)}">
                <div class="trow-main">
                  <span class="trow-idx">${idx + 1}</span>
                  ${shieldSVG(tid, 16)}
                  <span class="trow-name"><b>${t.short}</b>${isOnline ? MultiRoom.tag(tid) : (isMe ? '<span class="trow-you">YOU</span>' : '')}</span>
                  <span class="trow-meta">
                    <span>${S.phase === 'retain' ? `${sqLen}/${t.maxRetain}` : `${sqLen}/${L.squadTarget}`}</span>
                    <b>${rem}</b>
                  </span>
                </div>
                ${(isClk || markerTxt) ? `
                  <div class="trow-sub">
                    ${isClk ? `<span class="trow-clock">${S.livePreview?.tid === tid && S.livePreview?.playerName ? `CLICKING: ${escHtmlStr(S.livePreview.playerName.split(' ').pop() || '')}` : 'ON CLOCK'}</span>` : '<span></span>'}
                    ${markerTxt ? `<span class="trow-marker ${justPicked || isClk ? 'hot' : ''}">${escHtmlStr(markerTxt)}</span>` : ''}
                  </div>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div class="pc-side-foot">
          ${isOnline
            ? `<button data-go="menu">MENU</button><button data-multi-act="save-room">SAVE</button><button data-lg-act="lobby-exit">LOBBY</button>`
            : `<button data-go="menu">MENU</button><button data-lg-hub="1">LEAGUES</button><button class="danger" data-lg-act="reset">NEW</button>`}
        </div>
      </aside>
    `;
  },

  draftStepsBarHtml(S: any) {
    const isOnline = MultiRoom.isLeagueActive();
    const ph = S.phase;
    const sIdx = ph === 'retain' ? 0 : ph === 'direct' ? 1 : ph === 'draft' ? 2 : 3;
    const steps = ['1. RETAIN', '2. DIRECT', '3. DRAFT', '4. SEASON'];
    return `
      <div class="pc-main-toputil">
        <div class="pc-draft-steps">
          ${isOnline ? `<span class="pc-draft-roomcode">[${escHtmlStr(MultiRoom.room.code)}]</span>` : ''}
          ${steps.map((lbl, i) => `<span class="pc-draft-step ${i < sIdx ? 'done' : (i === sIdx ? 'on' : '')}">${lbl}</span>`).join('<span class="pc-step-sep">·</span>')}
        </div>
        <div class="pc-util-group">${modeUtilBtnsHtml()}</div>
      </div>
    `;
  },

  playerTableRowHtml(L: LeagueConfig, pl: LeaguePlayerDef, idx: number, opts: {
    sel?: boolean;
    remoteHover?: boolean;
    disabled?: boolean;
    rowAttr: string;
    actionAttr?: string;
    actionLabel?: string;
    actionTone?: 'green' | 'amber' | 'muted';
  }) {
    const rc = pl.role === 'OPN' ? 'b-opn' : pl.role === 'MID' ? 'b-mid' : pl.role === 'AR' ? 'b-ar' : pl.role === 'BWL' ? 'b-bwl' : 'b-stk';
    const tierShort = pl.tier === 'PLATINUM' ? 'PLAT' : pl.tier === 'DIAMOND' ? 'DIA' : pl.tier === 'GOLD' ? 'GOLD' : pl.tier === 'SILVER' ? 'SLV' : 'EMG';
    const rowCls = [
      'clickable',
      opts.sel ? 'mine' : '',
      opts.remoteHover ? 'remote-clk' : '',
      opts.disabled ? 'row-disabled' : ''
    ].filter(Boolean).join(' ');

    return `
      <tr class="${rowCls}" ${opts.rowAttr}="${pl.id}">
        <td style="color:#64748b;">${idx + 1}</td>
        <td>
          <span class="tbl-pname">
            <b>${escHtmlStr(pl.name)}</b>
            ${opts.remoteHover ? `<span class="tbl-live-clk">CLICKING</span>` : (opts.sel ? `<span class="tbl-you-sel">SELECTED</span>` : '')}
          </span>
        </td>
        <td><span class="psl-tier ${pl.tier}">${tierShort}</span></td>
        <td><span class="badge ${rc}">${pl.role}</span></td>
        <td style="color:${pl.country === 'OS' ? '#fbbf24' : '#34d399'};font-weight:800;">${pl.natCode}</td>
        <td class="num">${pl.bat}</td>
        <td class="num">${pl.bowl}</td>
        <td class="num">${pl.pwr}</td>
        <td class="num" style="color:#fbbf24;font-weight:900;">${formatLeagueMoney(L, pl.priceCr)}</td>
        <td class="num">
          ${opts.actionAttr
            ? `<button class="con-tbl-btn ${opts.actionTone || 'muted'}" ${opts.actionAttr}="${pl.id}" ${opts.disabled ? 'disabled' : ''}>${opts.actionLabel || 'PICK'}</button>`
            : `<span class="con-tbl-lbl ${opts.actionTone || 'muted'}">${opts.actionLabel || 'VIEW'}</span>`}
        </td>
      </tr>
    `;
  },

  render() {
    const root = document.getElementById('league-root');
    if (!root) return;
    const isOnline = MultiRoom.isLeagueActive();
    if (isOnline) {
      this.activeLeague = MultiRoom.room.leagueId as LeagueId;
      this.setupMode = false;
    }
    const S = this.data;
    if (S && S.phase === 'season' && (this.tab as string) === 'menu') this.tab = 'hub';
    const ctxKey = (this.setupMode && !isOnline)
      ? `setup:${this.setupState.leagueId}`
      : (!this.activeLeague || !S)
        ? `hub_select:${this.hubCat}`
        : this.scoutView
          ? `scout:${this.scoutView}`
          : this.live
            ? `live:${S.leagueId}:${this.live.m?.n || ''}`
            : S.phase === 'season'
              ? `season:${S.leagueId}:${this.tab}:${this.standingsGrp}`
              : `draft:${S.leagueId}:${S.phase}:${this.draftTab}`;

    renderWithScrollPreserve(root, ctxKey, () => {
    if (this.setupMode && !isOnline) {
      this.renderSetupPage(root);
      return;
    }

    if (!this.activeLeague || !S) {
      const hubList = this.hubCat === 'FC'
        ? FC_LEAGUE_ORDER
        : this.hubCat === 'T20'
          ? T20_LEAGUE_ORDER
          : LEAGUE_ORDER;

      root.innerHTML = `
        <div class="lg-fs-wrap">
          <div class="fs-topbar">
            <div class="fs-top-left">
              <button class="btn btn-dark btn-sm" data-go="menu">${uiIcon('back', 11)} BACK</button>
              <span class="fs-title ui-lbl">DOMESTIC &amp; FRANCHISE LEAGUES · 2026</span>
              <span class="pc-card-note">12-NATION FIRST-CLASS + GLOBAL T20 · ONE-CLICK LIST</span>
            </div>
            <div class="fs-top-actions">${modeUtilBtnsHtml()}</div>
          </div>
          <div class="lg-fs-body">
            <div class="lg-cat-bar">
              <button class="car-tb ${this.hubCat === 'ALL' ? 'on' : ''}" data-lg-hub-cat="ALL">ALL (${LEAGUE_ORDER.length})</button>
              <button class="car-tb ${this.hubCat === 'FC' ? 'on' : ''}" data-lg-hub-cat="FC">DOMESTIC FIRST-CLASS (${FC_LEAGUE_ORDER.length})</button>
              <button class="car-tb ${this.hubCat === 'T20' ? 'on' : ''}" data-lg-hub-cat="T20">FRANCHISE T20 (${T20_LEAGUE_ORDER.length})</button>
            </div>
            <div class="lg-list">
              ${hubList.map(lid => {
                const L = LEAGUES_BY_ID[lid];
                const sv = this.saves[lid];
                const doneM = sv?.fx ? sv.fx.filter((x: any) => x.res).length : 0;
                const totalM = sv?.fx?.length || L.leagueMatches;
                const svTeam = sv ? (L.teams[sv.me]?.name || sv.me) : '';
                const svStatus = sv
                  ? (sv.champ
                    ? `Champion: ${getTeamMeta(sv.champ).short}`
                    : (sv.phase === 'season' ? `${doneM}/${totalM} Matches` : `Draft (${sv.phase.toUpperCase()})`))
                  : '';
                return `
                  <div class="lg-row" style="--lg-c1:${L.accentC1};">
                    <div class="lg-row-info" data-lg-open-setup="${lid}">
                      <div class="lg-row-top">
                        <span class="lg-row-title">${L.shortTitle}</span>
                        <span class="lg-kind-pill ${L.kind === 'FC' ? 'fc' : 't20'}">${L.kind === 'FC' ? '4-DAY FC' : 'T20'}</span>
                        <span class="lg-row-meta">${L.badge} · ${L.leagueMatches} MATCHES</span>
                      </div>
                      <div class="lg-row-sub">${L.name} — ${L.tagline}</div>
                      ${sv ? `<div class="lg-row-saved">Saved: ${svTeam} (${sv.mode === 'real' ? 'Real Squads' : 'Draft'}) · ${svStatus}</div>` : ''}
                    </div>
                    <div class="lg-row-acts">
                      ${sv ? `
                        <button class="btn btn-green btn-sm" data-lg-resume="${lid}">RESUME &rsaquo;</button>
                        <button class="btn btn-dark btn-sm" data-lg-open-setup="${lid}">NEW</button>
                      ` : `
                        <button class="btn btn-green btn-sm" data-lg-open-setup="${lid}">SELECT TEAM &rsaquo;</button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      return;
    }

    const L = this.curCfg(S.leagueId);
    const isFC = L.kind === 'FC';
    const fk = this.fmtKey(L);
    const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
    const isHost = !isOnline || MultiRoom.isHost();

    if (this.scoutView) {
      this.renderScoutPage(root, S, L);
      return;
    }

    if (S.phase === 'retain' || S.phase === 'direct' || S.phase === 'draft') {
      const myTeam = L.teams[myTid];
      const mySqIds: string[] = S.squads[myTid] || [];
      const mySqPlayers: LeaguePlayerDef[] = mySqIds.map((id: string) => L.playersById[id]).filter(Boolean);
      const myMaxBid = this.maxBidCr(S, myTid);
      const opnC = mySqPlayers.filter(x => x.role === 'OPN').length;
      const midC = mySqPlayers.filter(x => x.role === 'MID').length;
      const arC = mySqPlayers.filter(x => x.role === 'AR').length;
      const bwlC = mySqPlayers.filter(x => x.role === 'BWL' || x.role === 'STK').length;
      const osC = mySqPlayers.filter(x => x.country === 'OS').length;

      let turnTid: string | undefined;
      let isMyTurn = false;
      let stageHtml = '';
      let filterSelectsHtml = '';
      let poolList: LeaguePlayerDef[] = [];

      if (S.phase === 'retain') {
        const amReady = !!(isOnline && S.retainReady?.[myTid]);
        poolList = myTeam.retainPool.map(id => L.playersById[id]).filter(Boolean);
        stageHtml = `
          <div class="pc-draft-stage compact">
            <div class="stage-info">
              <div class="stage-kicker">
                ${shieldSVG(myTid, 15)}
                <b>RETAIN · ${mySqIds.length}/${myTeam.maxRetain}</b>
                <span>Max ${formatLeagueMoney(L, myMaxBid)}</span>
                ${isOnline ? `<span class="stage-hint">${amReady ? '· READY' : '· TAP ROW'}</span>` : ''}
              </div>
            </div>
            <div class="stage-acts">
              <button class="btn btn-blue btn-sm" data-lg-retain-auto="1">${uiIcon('sparkles', 10)} AUTO</button>
              ${isOnline ? `<button class="btn ${amReady ? 'btn-amber' : 'btn-green'} btn-sm" data-lg-retain-lock="1">${uiIcon('lock', 10)} ${amReady ? 'UNLOCK' : 'READY'}</button>` : ''}
              ${isHost ? `<button class="btn btn-amber btn-sm" data-lg-retain-simai="1">${uiIcon('bolt', 10)} AI</button><button class="btn btn-green btn-sm" data-lg-retain-confirm="1">${uiIcon('check', 10)} DIRECT</button>` : '<span class="pc-card-note">HOST WAIT</span>'}
            </div>
          </div>
        `;
      } else if (S.phase === 'direct') {
        const myPickId = S.directPick[myTid];
        const myPick = myPickId ? L.playersById[myPickId] : null;
        const amDone = !!(isOnline && S.directDone?.[myTid]);
        poolList = (S.directAvail || []).map((id: string) => L.playersById[id]).filter(Boolean);
        stageHtml = `
          <div class="pc-draft-stage compact">
            <div class="stage-info">
              <div class="stage-kicker">
                ${shieldSVG(myTid, 15)}
                <b>DIRECT ${myPick ? '1/1' : '0/1'}</b>
                <span>${myPick ? `<b style="color:#34d399;font-family:var(--ui);font-size:10.5px;">${escHtmlStr(myPick.name)}</b> (${formatLeagueMoney(L, myPick.priceCr)})` : `Max ${formatLeagueMoney(L, myMaxBid)}`}</span>
              </div>
            </div>
            <div class="stage-acts">
              <button class="btn btn-blue btn-sm" data-lg-direct-suggest="1">${uiIcon('sparkles', 10)} PICK</button>
              ${isOnline ? `
                <button class="btn ${amDone ? 'btn-amber' : 'btn-green'} btn-sm" data-lg-direct-lock="1">${uiIcon('lock', 10)} ${amDone ? 'LOCKED' : 'LOCK'}</button>
                <button class="btn btn-dark btn-sm" data-lg-direct-skip="1">${uiIcon('play', 10)} SKIP</button>
                ${isHost ? `<button class="btn btn-amber btn-sm" data-lg-direct-simai="1">${uiIcon('bolt', 10)} AI</button><button class="btn btn-green btn-sm" data-lg-direct-confirm="1">${uiIcon('check', 10)} DRAFT</button>` : '<span class="pc-card-note">HOST WAIT</span>'}
              ` : `
                <button class="btn btn-amber btn-sm" data-lg-direct-simai="1">${uiIcon('bolt', 10)} AI</button>
                <button class="btn btn-dark btn-sm" data-lg-direct-skip="1">${uiIcon('play', 10)} SKIP</button>
                <button class="btn btn-green btn-sm" data-lg-direct-confirm="1">${uiIcon('check', 10)} DRAFT</button>
              `}
            </div>
          </div>
        `;
      } else {
        const nextTurn = this.getDraftTurn(S);
        if (!nextTurn) {
          if (!isOnline) {
            this.finalizeDraft(false);
            this.render();
          }
          return;
        }
        turnTid = nextTurn;
        isMyTurn = turnTid === myTid;
        const turnOwner = isOnline ? MultiRoom.owner(turnTid) : null;
        const selPl = this.draftSelId && S.draftPool.includes(this.draftSelId) ? L.playersById[this.draftSelId] : null;
        const lp = S.livePreview && S.livePreview.tid === turnTid && S.draftPool.includes(S.livePreview.pid) ? S.livePreview : null;
        const lastPick = S.lastDraftPick;

        poolList = (S.draftPool || [])
          .map((id: string) => L.playersById[id])
          .filter((pl: LeaguePlayerDef) => {
            if (!pl) return false;
            if (this.fltTier !== 'ALL' && pl.tier !== this.fltTier) return false;
            if (this.fltRole !== 'ALL' && pl.role !== this.fltRole) return false;
            if (this.fltOrigin !== 'ALL') {
              if (this.fltOrigin === 'OS' && pl.country !== 'OS') return false;
              if (this.fltOrigin !== 'OS' && pl.country !== L.domesticCode) return false;
            }
            if (this.fltAff === 'AFFORD' && pl.priceCr > myMaxBid) return false;
            return true;
          });

        const turnLabel = isMyTurn
          ? `YOUR PICK (${mySqPlayers.length}/${L.squadTarget})`
          : `PICK: ${L.teams[turnTid].name.toUpperCase()}${turnOwner ? ` @${escHtmlStr(turnOwner.name)}` : ' (CPU)'}`;

        let clickLine = '';
        if (isMyTurn && selPl) {
          clickLine = `CLICKING: <b style="color:#34d399;">${escHtmlStr(selPl.name)}</b> · ${selPl.tier} · ${selPl.role} · BAT ${selPl.bat} / BWL ${selPl.bowl} / PWR ${selPl.pwr} · <b style="color:#fbbf24;">${formatLeagueMoney(L, selPl.priceCr)}</b>`;
        } else if (!isMyTurn && lp) {
          clickLine = `${L.teams[turnTid].short}${turnOwner ? ` @${escHtmlStr(turnOwner.name)}` : ''} CLICKING: <b style="color:#fbbf24;">${escHtmlStr(lp.playerName)}</b> · ${lp.tier} · ${lp.role} · <b>${formatLeagueMoney(L, lp.priceCr)}</b>`;
          if (selPl && selPl.id !== lp.pid) {
            clickLine += ` <span style="color:#64748b;">| INSPECTING: ${escHtmlStr(selPl.name)} (${formatLeagueMoney(L, selPl.priceCr)})</span>`;
          }
        } else if (selPl) {
          clickLine = `INSPECTING: <b style="color:#7dd3fc;">${escHtmlStr(selPl.name)}</b> · ${selPl.tier} · ${selPl.role} · BAT ${selPl.bat} / BWL ${selPl.bowl} / PWR ${selPl.pwr} · <b style="color:#fbbf24;">${formatLeagueMoney(L, selPl.priceCr)}</b>`;
        } else if (lastPick) {
          clickLine = `LAST PICK (R${lastPick.round}): <b style="color:#fbbf24;">${escHtmlStr(lastPick.teamShort)}${lastPick.ownerName ? ` @${escHtmlStr(lastPick.ownerName)}` : ''}</b> picked <b>${escHtmlStr(lastPick.playerName)}</b> (${lastPick.role}, ${formatLeagueMoney(L, lastPick.priceCr)})`;
        } else {
          clickLine = 'Click any player row in the table to inspect live or draft to your squad.';
        }

        stageHtml = `
          <div class="pc-draft-stage ${isMyTurn ? 'my-turn' : ''}">
            <div class="stage-info">
              <div class="stage-kicker">
                ${shieldSVG(turnTid, 18)}
                <b>R${S.draftRound} · ${turnLabel}</b>
                <span>${isMyTurn ? `Max Bid ${formatLeaguePurseFull(L, myMaxBid)}` : (turnOwner ? (turnOwner.connected ? 'Choosing player…' : `@${escHtmlStr(turnOwner.name)} offline`) : 'CPU turn')}</span>
              </div>
              <div class="stage-sub">${clickLine}</div>
            </div>
            <div class="stage-acts">
              ${isMyTurn && selPl && selPl.priceCr <= myMaxBid ? `<button class="btn btn-green btn-sm" data-lg-draft-confirm="1">${uiIcon('check', 11)} DRAFT ${escHtmlStr((selPl.name.split(' ').pop() || selPl.name).toUpperCase())} (${formatLeagueMoney(L, selPl.priceCr)})</button>` : ''}
              ${isMyTurn
                ? `<button class="btn btn-blue btn-sm" data-lg-draft-aipick="1">${uiIcon('sparkles', 11)} AI PICK</button>`
                : (!isOnline
                  ? `<button class="btn btn-amber btn-sm" data-lg-draft-tome="1">${uiIcon('bolt', 11)} TO MY TURN</button>`
                  : (isHost ? `<button class="btn btn-amber btn-sm" data-lg-draft-simcpu="1">${uiIcon('bolt', 11)} SIM CPU</button>` : ''))}
              ${!isOnline ? `<button class="btn btn-dark btn-sm" data-lg-draft-all="1">${uiIcon('play', 11)} AUTO REST</button>` : ''}
            </div>
          </div>
        `;

        filterSelectsHtml = `
          <div class="inline-flt-group">
            <select class="inline-sel" data-lg-sel="tier">
              ${(['ALL', 'PLATINUM', 'DIAMOND', 'GOLD', 'SILVER', 'EMERGING'] as const).map(t => `<option value="${t}" ${this.fltTier === t ? 'selected' : ''}>Tier: ${t}</option>`).join('')}
            </select>
            <select class="inline-sel" data-lg-sel="role">
              ${(['ALL', 'OPN', 'MID', 'AR', 'BWL', 'STK'] as const).map(r => `<option value="${r}" ${this.fltRole === r ? 'selected' : ''}>Role: ${r}</option>`).join('')}
            </select>
            <select class="inline-sel" data-lg-sel="origin">
              <option value="ALL" ${this.fltOrigin === 'ALL' ? 'selected' : ''}>${L.domesticCode} + OS</option>
              <option value="${L.domesticCode}" ${this.fltOrigin === L.domesticCode ? 'selected' : ''}>${L.domesticLabel}</option>
              <option value="OS" ${this.fltOrigin === 'OS' ? 'selected' : ''}>Overseas (OS)</option>
            </select>
            <select class="inline-sel" data-lg-sel="aff">
              <option value="AFFORD" ${this.fltAff === 'AFFORD' ? 'selected' : ''}>Affordable</option>
              <option value="ALL" ${this.fltAff === 'ALL' ? 'selected' : ''}>All Prices</option>
            </select>
          </div>
        `;
      }

      const pickLogList: any[] = Array.isArray(S.pickLog) ? S.pickLog : [];
      const phaseTitle = S.phase === 'retain' ? '1/3 RETAIN' : (S.phase === 'direct' ? '2/3 DIRECT' : '3/3 DRAFT');

      let tableHtml = '';
      if (this.draftTab === 'squad') {
        tableHtml = `
          <table class="pc-tbl">
            <thead>
              <tr><th>#</th><th>PLAYER</th><th>TIER</th><th>ROLE</th><th>NAT</th><th class="num">BAT</th><th class="num">BWL</th><th class="num">PWR</th><th class="num">PRICE</th></tr>
            </thead>
            <tbody>
              ${mySqPlayers.length ? mySqPlayers.map((pl, idx) => {
                const rc = pl.role === 'OPN' ? 'b-opn' : pl.role === 'MID' ? 'b-mid' : pl.role === 'AR' ? 'b-ar' : pl.role === 'BWL' ? 'b-bwl' : 'b-stk';
                const tierShort = pl.tier === 'PLATINUM' ? 'PLAT' : pl.tier === 'DIAMOND' ? 'DIA' : pl.tier === 'GOLD' ? 'GOLD' : pl.tier === 'SILVER' ? 'SLV' : 'EMG';
                return `
                  <tr>
                    <td style="color:#64748b;">${idx + 1}</td>
                    <td><b>${escHtmlStr(pl.name)}</b></td>
                    <td><span class="psl-tier ${pl.tier}">${tierShort}</span></td>
                    <td><span class="badge ${rc}">${pl.role}</span></td>
                    <td style="color:${pl.country === 'OS' ? '#fbbf24' : '#34d399'};font-weight:800;">${pl.natCode}</td>
                    <td class="num">${pl.bat}</td>
                    <td class="num">${pl.bowl}</td>
                    <td class="num">${pl.pwr}</td>
                    <td class="num" style="color:#fbbf24;font-weight:900;">${formatLeagueMoney(L, pl.priceCr)}</td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="9" style="color:#64748b;padding:14px;">No players signed for ${L.teams[myTid].name} yet.</td></tr>`}
            </tbody>
          </table>
        `;
      } else if (this.draftTab === 'log') {
        tableHtml = `
          <table class="pc-tbl">
            <thead>
              <tr><th>#</th><th>RD</th><th>TEAM</th><th>PLAYER</th><th>ROLE</th><th class="num">PRICE</th></tr>
            </thead>
            <tbody>
              ${pickLogList.length ? pickLogList.map((pk, idx) => `
                <tr class="${pk.tid === myTid ? 'mine' : ''}">
                  <td style="color:#64748b;">${pickLogList.length - idx}</td>
                  <td>R${pk.round}</td>
                  <td><b style="color:#fbbf24;">${escHtmlStr(pk.teamShort)}</b>${pk.ownerName ? ` <span class="lg-draft-user">@${escHtmlStr(pk.ownerName)}</span>` : ''}</td>
                  <td><b>${escHtmlStr(pk.playerName)}</b></td>
                  <td><span class="badge b-mid">${pk.role}</span></td>
                  <td class="num" style="color:#fbbf24;font-weight:900;">${formatLeagueMoney(L, pk.priceCr)}</td>
                </tr>
              `).join('') : ((S.feed || []).length
                ? S.feed.slice(0, 30).map((f: string, idx: number) => `<tr><td style="color:#64748b;">${idx + 1}</td><td colspan="5">${f}</td></tr>`).join('')
                : '<tr><td colspan="6" style="color:#64748b;padding:14px;">No picks recorded yet.</td></tr>')}
            </tbody>
          </table>
        `;
      } else if (S.phase === 'retain') {
        tableHtml = `
          <table class="pc-tbl">
            <thead>
              <tr><th>#</th><th>PLAYER</th><th>TIER</th><th>ROLE</th><th>NAT</th><th class="num">BAT</th><th class="num">BWL</th><th class="num">PWR</th><th class="num">PRICE</th><th class="num">ACTION</th></tr>
            </thead>
            <tbody>
              ${poolList.map((pl, idx) => {
                const isRet = mySqIds.includes(pl.id);
                const tooCostly = !isRet && (pl.priceCr > myMaxBid || mySqIds.length >= myTeam.maxRetain);
                return this.playerTableRowHtml(L, pl, idx, {
                  sel: isRet,
                  disabled: tooCostly,
                  rowAttr: 'data-lg-retain-tog',
                  actionAttr: 'data-lg-retain-tog',
                  actionLabel: isRet ? 'KEPT' : (tooCostly ? 'LIMIT' : 'KEEP'),
                  actionTone: isRet ? 'green' : 'muted'
                });
              }).join('')}
            </tbody>
          </table>
        `;
      } else if (S.phase === 'direct') {
        const myPickId = S.directPick[myTid];
        const myPickPl = myPickId ? L.playersById[myPickId] : null;
        const showList = myPickPl ? [myPickPl, ...poolList] : poolList;
        tableHtml = `
          <table class="pc-tbl">
            <thead>
              <tr><th>#</th><th>PLAYER</th><th>TIER</th><th>ROLE</th><th>NAT</th><th class="num">BAT</th><th class="num">BWL</th><th class="num">PWR</th><th class="num">PRICE</th><th class="num">ACTION</th></tr>
            </thead>
            <tbody>
              ${showList.length ? showList.map((pl, idx) => {
                const isMine = myPickId === pl.id;
                const tooCostly = !isMine && pl.priceCr > myMaxBid;
                return this.playerTableRowHtml(L, pl, idx, {
                  sel: isMine,
                  disabled: tooCostly,
                  rowAttr: 'data-lg-direct-pick',
                  actionAttr: 'data-lg-direct-pick',
                  actionLabel: isMine ? 'SIGNED' : (tooCostly ? 'OVER' : 'SIGN'),
                  actionTone: isMine ? 'green' : 'muted'
                });
              }).join('') : '<tr><td colspan="10" style="color:#64748b;padding:14px;">No marquee players remaining.</td></tr>'}
            </tbody>
          </table>
        `;
      } else {
        const remotePid = !isMyTurn && S.livePreview?.tid === turnTid ? S.livePreview.pid : null;
        tableHtml = `
          <table class="pc-tbl">
            <thead>
              <tr><th>#</th><th>PLAYER</th><th>TIER</th><th>ROLE</th><th>NAT</th><th class="num">BAT</th><th class="num">BWL</th><th class="num">PWR</th><th class="num">PRICE</th><th class="num">ACTION</th></tr>
            </thead>
            <tbody>
              ${poolList.length ? poolList.slice(0, 140).map((pl, idx) => {
                const tooCostly = pl.priceCr > myMaxBid;
                const isSel = this.draftSelId === pl.id;
                const isRem = remotePid === pl.id;
                return this.playerTableRowHtml(L, pl, idx, {
                  sel: isSel,
                  remoteHover: isRem,
                  disabled: isMyTurn && tooCostly,
                  rowAttr: 'data-lg-draft-sel',
                  actionAttr: isMyTurn && !tooCostly ? 'data-lg-draft-pick-now' : undefined,
                  actionLabel: isMyTurn ? (tooCostly ? 'MAX' : 'DRAFT') : (isRem ? 'CLICKING' : (isSel ? 'SELECTED' : 'VIEW')),
                  actionTone: isMyTurn && !tooCostly ? 'green' : (isRem ? 'amber' : 'muted')
                });
              }).join('') : '<tr><td colspan="10" style="color:#64748b;padding:14px;">No players match current filters.</td></tr>'}
            </tbody>
          </table>
        `;
      }

      root.innerHTML = `
        <div class="pc-shell pc-draft-shell">
          ${this.buildDraftConsoleSidebarHtml(S, { myTid, turnTid, phaseTitle })}
          <main class="pc-main pc-draft-main">
            ${this.draftStepsBarHtml(S)}
            ${stageHtml}
            <div class="pc-draft-toolbar">
              <div class="pc-draft-tbar-left">
                <div class="inline-seg">
                  <button class="inline-seg-btn ${this.draftTab === 'pool' ? 'on' : ''}" data-lg-draft-tab="pool">${S.phase === 'retain' ? `RETAIN POOL (${poolList.length})` : S.phase === 'direct' ? `MARQUEE (${poolList.length})` : `PLAYER LIST (${poolList.length})`}</button>
                  <button class="inline-seg-btn ${this.draftTab === 'squad' ? 'on' : ''}" data-lg-draft-tab="squad">MY SQUAD (${mySqPlayers.length}/${L.squadTarget})</button>
                  <button class="inline-seg-btn ${this.draftTab === 'log' ? 'on' : ''}" data-lg-draft-tab="log">PICK LOG${pickLogList.length ? ` (${pickLogList.length})` : ''}</button>
                </div>
                <span class="pc-card-note">O${opnC}·M${midC}·A${arC}·B${bwlC}·OS${osC}</span>
              </div>
              ${this.draftTab === 'pool' ? filterSelectsHtml : ''}
            </div>
            <div class="pc-card pc-draft-tbl-card" data-scroll-id="draft-tbl">
              ${tableHtml}
            </div>
            ${this.buildDraftNewsBarHtml(S)}
          </main>
        </div>
      `;
      return;
    }

    /* ---------- PHASE 4: SEASON PC SPLIT-SCREEN DASHBOARD ---------- */
    TrainingCamp.ensureState(S);
    if (!this.campTeam || !L.teams[this.campTeam]) this.campTeam = myTid;
    if ((this.tab as string) === 'menu') this.tab = 'hub';

    if (this.live) {
      root.innerHTML = `
        <div class="lg-fs-wrap">
          <div class="fs-topbar">
            <div class="fs-top-left">
              <button class="btn btn-dark btn-sm" data-lg-tab="hub">${uiIcon('back', 11)} BACK</button>
              <span class="fs-title ui-lbl">${uiIcon('tv', 12)} ${L.shortTitle} LIVE • ${this.live.m.stg}</span>
            </div>
            <div class="fs-top-actions">
              ${!this.live.isRemoteWatch ? `<button class="btn btn-red btn-sm" id="lg-stop-watch">${uiIcon('close', 11)} STOP</button>` : ''}
              ${modeUtilBtnsHtml()}
            </div>
          </div>
          <div id="lg-body" class="fs-body"></div>
        </div>
      `;
      this.renderLive();
      return;
    }

    const cur = this.cur();
    const isMyTurn = cur && (cur.a === myTid || cur.b === myTid);
    const simM = this.lastSimId !== null ? [...S.fx, ...S.po].find((x: any) => x.n === this.lastSimId && x.res) : null;

    const groups = L.fcRules?.groups;
    const hasGroups = !!(groups && groups.length > 1);
    const myGroup = L.teams[myTid]?.group || '';
    if (hasGroups && this.standingsGrp !== 'ALL' && !groups.some(g => g.label === this.standingsGrp)) {
      this.standingsGrp = myGroup || groups[0].label;
    }
    const activeGrp = hasGroups ? (this.standingsGrp || myGroup || groups[0].label) : 'ALL';
    const tableRows = this.rows(S, activeGrp);
    const myGrpRows = (hasGroups && myGroup) ? this.rows(S, myGroup) : this.rows(S);
    const myRank = Math.max(1, myGrpRows.findIndex(r => r.id === myTid) + 1);
    const myRow = myGrpRows[myRank - 1] || myGrpRows[0];
    const rankDenom = myGrpRows.length;
    const doneCount = S.fx.filter((x: any) => x.res).length;
    const lm = isOnline ? MultiRoom.room?.liveMatch : null;

    const getQualCutForGroup = (grpLabel: string): number => {
      if (!isFC || !L.fcRules) return 4;
      const pt = L.fcRules.playoffType;
      if (pt === 'ranji_ko') return 2;
      if (pt === 'div1_champ') return grpLabel === groups?.[0]?.label ? 1 : 2;
      if (pt === 'div1_top2_final') return grpLabel === groups?.[0]?.label ? 2 : 1;
      if (pt === 'pool_top2_final') return 1;
      if (pt === 'top2_final') return 2;
      return 1;
    };
    const myQualCut = getQualCutForGroup(myGroup);
    const tableQualCut = getQualCutForGroup(activeGrp);

    const buildMatchActionBtns = (m: any, compact = false) => {
      if (!isOnline) {
        const myTurn = m.a === myTid || m.b === myTid;
        if (compact) {
          return `
            <span style="display:flex;gap:4px;align-items:center;">
              ${myTurn ? `<button class="car-btn-xs play ui-lbl" data-lg-fx-play="1">${uiIcon('play', 10)} PLAY</button>` : ''}
              <button class="car-btn-xs watch ui-lbl" data-lg-fx-watch="1">${uiIcon('tv', 10)} WATCH</button>
              <button class="car-btn-xs sim ui-lbl" data-lg-fx-sim="1">${uiIcon('bolt', 10)} SIM</button>
            </span>
          `;
        }
        return {
          btns: myTurn
            ? `<button class="btn btn-green btn-sm" data-lg-act="play">${uiIcon('play', 11)} PLAY MATCH</button><button class="btn btn-amber btn-sm" data-lg-act="sim">${uiIcon('bolt', 11)} SIM MATCH</button>`
            : `<button class="btn btn-green btn-sm" data-lg-act="toMe">${uiIcon('bolt', 11)} GO TO MY NEXT MATCH</button><button class="btn btn-dark btn-sm" data-lg-act="sim">SIM NEXT</button><button class="btn btn-dark btn-sm" data-lg-act="watch">WATCH</button>`,
          note: !myTurn ? 'This fixture is between other teams. Press GO TO MY NEXT MATCH to skip ahead, then PLAY.' : ''
        };
      }
      if (lm && lm.matchN === m.n) {
        const isParticipant = m.a === myTid || m.b === myTid;
        if (lm.mode === 'watch_ai') {
          return compact
            ? `<button class="car-btn-xs watch ui-lbl" data-multi-spectate="1">${uiIcon('tv', 10)} WATCH LIVE</button>`
            : { btns: `<button class="btn btn-blue btn-sm" data-multi-spectate="1">${uiIcon('tv', 11)} WATCH LIVE STREAM</button>`, note: 'CPU Broadcast is currently live in this room.' };
        }
        if (isParticipant) {
          return compact
            ? `<button class="car-btn-xs play ui-lbl" data-multi-rejoin="1">${uiIcon('play', 10)} RESUME</button>`
            : { btns: `<button class="btn btn-green btn-sm" data-multi-rejoin="1">${uiIcon('play', 11)} RESUME YOUR LIVE MATCH</button>`, note: 'Your match is currently live. Tap RESUME to jump right back in.' };
        }
        return compact
          ? `<button class="car-btn-xs watch ui-lbl" data-multi-spectate="1">${uiIcon('tv', 10)} SPECTATE</button>`
          : { btns: `<button class="btn btn-blue btn-sm" data-multi-spectate="1">${uiIcon('tv', 11)} SPECTATE LIVE</button>`, note: 'Room players are currently playing this match live.' };
      }
      const hA = MultiRoom.isHumanTeam(m.a);
      const hB = MultiRoom.isHumanTeam(m.b);
      const myTurn = m.a === myTid || m.b === myTid;
      if (hA && hB) {
        if (myTurn) {
          return compact
            ? `<button class="car-btn-xs play ui-lbl" data-lg-fx-play="1">${uiIcon('play', 10)} PLAY H2H</button>`
            : { btns: `<button class="btn btn-green btn-sm" data-lg-act="play">${uiIcon('play', 11)} PLAY LIVE H2H</button>`, note: 'Human vs Human fixture — both captains ready up & toss live. Cannot be skipped by Host.' };
        }
        return compact
          ? `<span class="fr" style="color:#7dd3fc;">Waiting H2H</span>`
          : { btns: `<span class="badge b-mid ui-lbl">${uiIcon('users', 11)} H2H MATCH PENDING</span>`, note: `Waiting for ${getTeamMeta(m.a).short} & ${getTeamMeta(m.b).short} captains to start Live H2H.` };
      }
      if (hA || hB) {
        if (myTurn) {
          return compact
            ? `<span style="display:flex;gap:4px;"><button class="car-btn-xs play ui-lbl" data-lg-fx-play="1">${uiIcon('play', 10)} PLAY</button><button class="car-btn-xs sim ui-lbl" data-lg-fx-sim="1">${uiIcon('bolt', 10)} SIM</button></span>`
            : { btns: `<button class="btn btn-green btn-sm" data-lg-act="play">${uiIcon('play', 11)} PLAY MATCH</button><button class="btn btn-amber btn-sm" data-lg-act="sim">${uiIcon('bolt', 11)} SIM MY MATCH</button><button class="btn btn-dark btn-sm" data-lg-act="watch">${uiIcon('tv', 11)} WATCH</button>`, note: 'Your fixture vs CPU — play it live or choose Sim Match yourself.' };
        }
        const ow = MultiRoom.owner(hA ? m.a : m.b);
        return compact
          ? `<span class="fr" style="color:#fbbf24;">@${escHtmlStr(ow?.name || 'User')}</span>`
          : { btns: `<span class="badge b-ar ui-lbl">${uiIcon('lock', 11)} USER MATCH (${escHtmlStr(ow?.name || 'PLAYER')})</span>`, note: `Only ${ow?.name || 'this player'} can play or simulate their own match.` };
      }
      if (isHost) {
        return compact
          ? `<span style="display:flex;gap:4px;"><button class="car-btn-xs watch ui-lbl" data-lg-fx-watch="1">${uiIcon('tv', 10)} WATCH</button><button class="car-btn-xs sim ui-lbl" data-lg-fx-sim="1">${uiIcon('bolt', 10)} SIM</button></span>`
          : { btns: `<button class="btn btn-green btn-sm" data-lg-act="toMe">${uiIcon('bolt', 11)} SIM CPU UNTIL USER MATCH</button><button class="btn btn-dark btn-sm" data-lg-act="sim">SIM NEXT</button><button class="btn btn-dark btn-sm" data-lg-act="watch">WATCH</button>`, note: 'Host controls synchronized CPU matches. Stops automatically at every human fixture.' };
      }
      return compact
        ? `<span class="fr" style="color:#64748b;">Host CPU</span>`
        : { btns: `<span class="badge b-stk ui-lbl">${uiIcon('tv', 11)} HOST SIMULATING CPU…</span>`, note: 'Only Room Host can simulate or watch CPU vs CPU fixtures.' };
    };

    const standingsTableHtml = (showRulesBox = false) => {
      const grpTabsHtml = hasGroups ? `
        <div class="lg-grp-tabs">
          ${groups!.map(g => `<button class="car-tb ${activeGrp === g.label ? 'on' : ''}" data-lg-st-grp="${g.label}">${g.label.toUpperCase()}${g.label === myGroup ? ' ★' : ''}</button>`).join('')}
          <button class="car-tb ${activeGrp === 'ALL' ? 'on' : ''}" data-lg-st-grp="ALL">OVERALL</button>
        </div>
      ` : '';

      const qualNote = !isFC
        ? 'TOP 4 QUALIFY'
        : L.fcRules!.playoffType === 'ranji_ko'
          ? (activeGrp === 'Plate' ? 'TOP 2 TO PLATE FINAL' : activeGrp === 'ALL' ? 'ELITE TOP 2 EACH -> QF' : 'TOP 2 TO QUARTER-FINALS')
          : L.fcRules!.playoffType === 'div1_champ'
            ? (activeGrp === groups?.[0]?.label ? '#1 WINS CHAMPIONSHIP' : 'TOP 2 PROMOTE TO DIV 1')
            : L.fcRules!.playoffType === 'div1_top2_final'
              ? (activeGrp === groups?.[0]?.label ? 'TOP 2 TO FINAL' : '#1 PROMOTES TO DIV 1')
              : L.fcRules!.playoffType === 'pool_top2_final'
                ? 'POOL #1 TO FINAL'
                : L.fcRules!.playoffType === 'top2_final'
                  ? 'TOP 2 TO FINAL'
                  : '#1 WINS CHAMPIONSHIP';

      return `
        ${grpTabsHtml}
        <div class="pc-card">
          <div class="pc-card-head">
            <span class="pc-card-title">${L.shortTitle}${activeGrp !== 'ALL' ? ` · ${activeGrp.toUpperCase()}` : ''} TABLE</span>
            <span class="pc-card-note">${qualNote}</span>
          </div>
          <table class="pc-tbl">
            <thead>
              ${isFC
                ? `<tr><th>#</th><th>TEAM</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">D</th><th class="num">${L.fcRules?.bonusColLabel || 'BON'}</th><th class="num">PTS</th><th class="num">QUOT</th></tr>`
                : `<tr><th>#</th><th>TEAM</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">PTS</th><th class="num">NRR</th></tr>`}
            </thead>
            <tbody>
              ${tableRows.map((r, i) => {
                const cutIdx = activeGrp === 'ALL' && hasGroups ? -1 : (tableQualCut - 1);
                const isQual = activeGrp === 'ALL' && hasGroups ? false : i < tableQualCut;
                const bonusDisp = L.fcRules?.scoring === 'ranji'
                  ? (r.lead1 || 0)
                  : (L.fcRules?.decimalPts ? Number(r.bon || 0).toFixed(2) : (r.bon || 0));
                return isFC ? `
                  <tr class="${i === cutIdx ? 'q-cut' : ''} ${r.id === myTid ? 'mine' : ''}">
                    <td style="color:${isQual ? '#34d399' : '#94a3b8'};font-weight:900;">${i + 1}</td>
                    <td><span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;"><b style="color:#fff;">${getTeamMeta(r.id).short}</b><span style="color:#94a3b8;">${getTeamMeta(r.id).name}</span>${activeGrp === 'ALL' && r.grp ? `<span class="lg-fc-div-tag">${r.grp}</span>` : ''}${isOnline ? MultiRoom.tag(r.id) : ''}</span></td>
                    <td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num">${r.d || 0}</td>
                    <td class="num" style="color:#7dd3fc;">${bonusDisp}</td>
                    <td class="num"><b>${this.formatPts(r.pts, L)}</b></td>
                    <td class="num">${r.quot.toFixed(2)}</td>
                  </tr>
                ` : `
                  <tr class="${i === 3 ? 'q-cut' : ''} ${r.id === myTid ? 'mine' : ''}">
                    <td style="color:${i < 4 ? '#34d399' : '#94a3b8'};font-weight:900;">${i + 1}</td>
                    <td><span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;"><b style="color:#fff;">${getTeamMeta(r.id).short}</b><span style="color:#94a3b8;">${getTeamMeta(r.id).name}</span>${isOnline ? MultiRoom.tag(r.id) : ''}</span></td>
                    <td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td>
                    <td class="num"><b>${r.pts}</b></td>
                    <td class="num">${r.nrr >= 0 ? '+' : ''}${r.nrr.toFixed(2)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${showRulesBox && isFC && L.fcRules ? `
          <div class="lg-rules-box" style="margin-top:8px;">
            <div class="lg-rules-hdr">
              <span class="ui-lbl">${uiIcon('book', 11)} ${L.shortTitle} POINTS &amp; QUALIFICATION MECHANICS</span>
              <span class="lg-fc-div-tag">QUOTIENT TIEBREAKER</span>
            </div>
            <div class="lg-rules-list">
              ${L.fcRules.rulesSummary.map(s => `<span>• ${s}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      `;
    };

    let mainBodyHtml = '';
    if (this.tab === 'hub') {
      let spotlightHtml = '';
      if (simM) {
        spotlightHtml = renderSimResultCardHtml({
          a: simM.a, b: simM.b, myTeam: myTid, stage: `${simM.stg} · MATCH #${simM.n}`, res: simM.res,
          cardAttr: `data-lg-card="${simM.n}"`, nextAttr: 'data-lg-next="1"',
          nextLabel: cur ? `${uiIcon('play', 11)} NEXT MATCH` : `${uiIcon('trophy', 11)} VIEW CHAMPION`
        });
      } else if (S.champ) {
        spotlightHtml = `
          <div class="champ">
            <span class="ui-lbl">${uiIcon('trophy', 15)} <b>${getTeamMeta(S.champ).name.toUpperCase()}${isOnline ? MultiRoom.tag(S.champ) : ''} ARE ${L.shortTitle} CHAMPIONS!</b></span>
            <span>${S.champ === myTid ? `YOU WON THE ${L.shortTitle} TROPHY!` : `YOUR SIDE FINISHED #${myRank}${myGroup ? ` IN ${myGroup.toUpperCase()}` : ''}`}${S.plateChamp ? ` · Plate Winner: ${getTeamMeta(S.plateChamp).short}` : ''}</span>
          </div>
        `;
      } else if (cur) {
        const actObj = buildMatchActionBtns(cur, false) as { btns: string; note: string };
        spotlightHtml = `
          <div class="vs ${isMyTurn ? 'mine' : ''}">
            <div class="vs-row">
              <div>${shieldSVG(cur.a, 34)}<b>${getTeamMeta(cur.a).name}${isOnline ? MultiRoom.tag(cur.a) : ''}</b></div>
              <i>VS</i>
              <div>${shieldSVG(cur.b, 34)}<b>${getTeamMeta(cur.b).name}${isOnline ? MultiRoom.tag(cur.b) : ''}</b></div>
            </div>
            <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px;">${actObj.btns}</div>
            ${actObj.note ? `<small style="margin-top:6px;">${actObj.note}</small>` : ''}
          </div>
        `;
      }

      mainBodyHtml = `
        ${spotlightHtml}
        ${standingsTableHtml(false)}
      `;
    } else if (this.tab === 'standings') {
      mainBodyHtml = standingsTableHtml(true);
    } else if (this.tab === 'fixtures') {
      const allRaw = [...S.po, ...S.fx];
      const filteredFx = allRaw.filter((m: any) => {
        if (this.fxFlt === 'MINE') return m.a === myTid || m.b === myTid;
        if (this.fxFlt === 'PO') return !!(m.isKo || m.stg !== L.stageLeague);
        return true;
      });
      mainBodyHtml = `
        <div class="inline-flt-bar">
          <div class="inline-seg">
            <button class="inline-seg-btn ${this.fxFlt === 'ALL' ? 'on' : ''}" data-lg-fx-flt="ALL">ALL (${allRaw.length})</button>
            <button class="inline-seg-btn ${this.fxFlt === 'MINE' ? 'on' : ''}" data-lg-fx-flt="MINE">MY TEAM</button>
            <button class="inline-seg-btn ${this.fxFlt === 'PO' ? 'on' : ''}" data-lg-fx-flt="PO">KNOCKOUTS</button>
          </div>
          <span class="pc-card-note">${doneCount}/${S.fx.length} PLAYED</span>
        </div>
        <div class="pc-card">
          <div class="cup-fix">
            ${filteredFx.length ? filteredFx.map((m: any) => {
              const isNow = cur && cur.n === m.n;
              const isMe = m.a === myTid || m.b === myTid;
              const innSum = m.res?.inn ? m.res.inn.map((inn: any) => `${inn.isSuperOver ? `SO${inn.soRound > 1 ? inn.soRound : ''} ` : ''}${getTeamMeta(inn.id).short} ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''}`).join(' · ') : '';
              return `
                <div class="fx ${isMe ? 'me' : ''} ${m.res ? 'done' : ''} ${isNow ? 'now' : ''}" ${m.res ? `data-lg-card="${m.n}"` : ''}>
                  <span class="fn">#${m.n} · ${m.stg}${m.grp ? ` (${m.grp})` : ''}</span>
                  <span style="display:inline-flex;align-items:center;gap:5px;flex:1;min-width:170px;flex-wrap:wrap;">
                    ${shieldSVG(m.a, 18)} <b>${getTeamMeta(m.a).short}${isOnline ? MultiRoom.tag(m.a) : ''}</b> <i>vs</i> <b>${getTeamMeta(m.b).short}${isOnline ? MultiRoom.tag(m.b) : ''}</b> ${shieldSVG(m.b, 18)}
                    ${innSum ? `<small class="car-match-mini">(${innSum})</small>` : ''}
                  </span>
                  ${m.res ? `<span class="fr">${m.res.txt} <span class="car-btn-xs ui-lbl">${uiIcon('chart', 10)} CARD</span></span>`
                    : isNow ? (buildMatchActionBtns(m, true) as string) : `<span class="fr" style="color:#64748b;">Scheduled</span>`}
                </div>
              `;
            }).join('') : '<div style="color:#64748b;padding:8px;">Knockout / Final fixtures generate after the league stage finishes.</div>'}
          </div>
        </div>
      `;
    } else if (this.tab === 'leaders') {
      const topBat = Object.values(S.bat).sort((a: any, b: any) => b.r - a.r).slice(0, 12);
      const topBowl = Object.values(S.bowl).sort((a: any, b: any) => (b.w - a.w) || (a.r - b.r)).slice(0, 12);
      mainBodyHtml = `
        <div class="cup-grid">
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('bat', 12)} ${L.batCapName}</span></div>
            <table class="pc-tbl">
              <thead><tr><th>#</th><th>PLAYER</th><th class="num">RUNS</th><th class="num">B</th><th class="num">4/6</th><th class="num">SR</th></tr></thead>
              <tbody>${topBat.length ? topBat.map((b: any, i: number) => {
                const sr = b.b > 0 ? Math.round((b.r / b.b) * 100) : 0;
                return `<tr><td>${i + 1}</td><td>${b.name} <small style="color:#64748b;">${getTeamMeta(b.t).short}</small></td><td class="num"><b>${b.r}</b></td><td class="num">${b.b}</td><td class="num">${b.f || 0}/${b.s || 0}</td><td class="num">${sr}</td></tr>`;
              }).join('') : '<tr><td colspan="6" style="color:#64748b;">Play matches to record stats</td></tr>'}</tbody>
            </table>
          </div>
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('bowl', 12)} ${L.bowlCapName}</span></div>
            <table class="pc-tbl">
              <thead><tr><th>#</th><th>PLAYER</th><th class="num">WKTS</th><th class="num">OV</th><th class="num">RUNS</th><th class="num">ECON</th></tr></thead>
              <tbody>${topBowl.length ? topBowl.map((bw: any, i: number) => {
                const econ = bw.b > 0 ? (bw.r / (bw.b / 6)).toFixed(2) : '0.00';
                return `<tr><td>${i + 1}</td><td>${bw.name} <small style="color:#64748b;">${getTeamMeta(bw.t).short}</small></td><td class="num"><b>${bw.w}</b></td><td class="num">${fmtOv(bw.b || 0)}</td><td class="num">${bw.r}</td><td class="num">${econ}</td></tr>`;
              }).join('') : '<tr><td colspan="6" style="color:#64748b;">Play matches to record stats</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      `;
    } else if (this.tab === 'squad') {
      const viewTid = this.campTeam || myTid;
      const isMine = viewTid === myTid;
      const toolbarHtml = `
        <div class="inline-flt-bar">
          <div class="inline-flt-group">
            <span class="pc-card-note">${isFC ? 'DOMESTIC TEAM' : 'FRANCHISE'}</span>
            <select class="inline-sel" data-lg-sel="camp-team">
              ${L.teamIds.map(tid => `<option value="${tid}" ${viewTid === tid ? 'selected' : ''}>${L.teams[tid].name}${L.teams[tid].group ? ` (${L.teams[tid].group})` : ''}${isOnline ? MultiRoom.teamOptionSuffix(tid) : (tid === myTid ? ' (YOU)' : '')}</option>`).join('')}
            </select>
          </div>
          <span class="pc-card-note">${isMine ? 'TAP TWO SLOTS TO SWAP' : `VIEWING ${L.teams[viewTid].short}`}</span>
        </div>
      `;
      mainBodyHtml = TrainingCamp.renderCricketOrderCampHtml({
        S,
        tid: viewTid,
        fmtKey: fk,
        scale: 1.0,
        isMine,
        selIdx: this.campSel,
        toolbarHtml,
        swapAttr: 'data-lg-swap',
        orderAttr: 'data-lg-camp-order',
        bestAttr: 'data-lg-camp-best'
      });
    } else if (this.tab === 'log') {
      mainBodyHtml = `
        <div class="cup-grid">
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('users', 12)} ${L.shortTitle} SQUADS (TAP TO SCOUT)</span></div>
            <div class="psl-squad-mini">
              ${L.teamIds.map(tid => {
                const t = L.teams[tid];
                const sqLen = (S.squads[tid] || []).length;
                return `
                  <div class="psl-squad-row" data-lg-scout="${tid}" style="cursor:pointer;">
                    <span>${shieldSVG(tid, 18)} <b>${t.name}${t.group ? ` <span class="lg-fc-div-tag">${t.group}</span>` : ''}${isOnline ? MultiRoom.tag(tid) : (tid === myTid ? ' ★' : '')}</b></span>
                    <span class="ui-lbl" style="color:#fbbf24;font-weight:900;">${S.mode === 'real' ? `${sqLen} Official` : `Spent ${formatLeagueMoney(L, this.spentCr(S, tid))} · ${sqLen} Players`} ${uiIcon('search', 11)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="pc-card">
            <div class="pc-card-head"><span class="pc-card-title ui-lbl">${uiIcon('list', 12)} COMPLETED MATCH ARCHIVE</span><span class="pc-card-note">${S.log.length} RESULTS</span></div>
            <div class="cup-log">
              ${S.log.length ? S.log.map((l: any) => `<div class="${(l.a === myTid || l.b === myTid) ? 'me' : ''}" data-lg-card="${l.n}"><b>#${l.n} ${l.stg}</b> ${getTeamMeta(l.a).short}${isOnline ? MultiRoom.tag(l.a) : ''} vs ${getTeamMeta(l.b).short}${isOnline ? MultiRoom.tag(l.b) : ''} — ${l.txt}</div>`).join('') : '<div style="color:#64748b;">No matches completed yet.</div>'}
            </div>
          </div>
        </div>
      `;
    }

    const myQuotStr = (myRow?.quot ?? 0).toFixed(2);
    const myNrrStr = `${(myRow?.nrr ?? 0) >= 0 ? '+' : ''}${(myRow?.nrr ?? 0).toFixed(2)}`;

    root.innerHTML = renderPcShellHtml({
      teamId: myTid,
      title: `${L.teams[myTid].name.toUpperCase()}${isOnline ? MultiRoom.tag(myTid) : ''}`,
      kicker: `${isOnline ? `ONLINE ROOM ${MultiRoom.room.code} · ` : ''}${L.shortTitle}${myGroup ? ` · ${myGroup}` : ''} · ${S.mode === 'real' ? 'REAL SQUADS' : 'MEGA DRAFT'}`,
      kpis: [
        { label: 'RANK', val: `#${myRank}/${rankDenom}`, cls: myRank <= myQualCut ? 'green' : 'gold' },
        { label: 'PTS', val: this.formatPts(myRow?.pts || 0, L) },
        isFC ? { label: 'QUOT', val: myQuotStr } : { label: 'NRR', val: myNrrStr },
        { label: 'PLAYED', val: `${doneCount}/${S.fx.length}` }
      ],
      form: myRow?.f || [],
      navItems: [
        { id: 'hub', label: 'HUB', attr: 'data-lg-tab' },
        { id: 'fixtures', label: 'FIXTURES', count: `${doneCount}/${S.fx.length}`, attr: 'data-lg-tab' },
        { id: 'squad', label: 'TRAINING CAMP', attr: 'data-lg-tab' },
        { id: 'standings', label: 'TABLE', count: `#${myRank}`, attr: 'data-lg-tab' },
        { id: 'leaders', label: 'STAT LEADERS', attr: 'data-lg-tab' },
        { id: 'log', label: 'SQUADS & LOG', count: String(S.log.length), attr: 'data-lg-tab' }
      ],
      activeTab: this.tab,
      footHtml: isOnline
        ? `<button data-go="menu">MENU</button><button data-multi-act="save-room">SAVE</button><button data-lg-act="lobby-exit">LOBBY</button>`
        : `<button data-go="menu">MENU</button><button data-lg-hub="1">LEAGUES</button><button class="danger" data-lg-act="reset">NEW</button>`,
      mainKicker: `${isOnline ? `[${MultiRoom.room.code}] ` : ''}${cur ? `${L.shortTitle} · MATCH #${cur.n} · ${cur.stg}${cur.grp ? ` (${cur.grp})` : ''}` : `${L.shortTitle} · ${L.name.toUpperCase()}`}`,
      mainBodyHtml
    });
    });
  }
};

/* ==========================================================================
   WORLD JOURNEY MODE (JAN 2027+ • YEAR-BY-YEAR RANDOM SERIES • ICC RATINGS)
   ========================================================================== */
type JourneyFmt = 'TEST' | 'ODI' | 'T20';
type JourneyTopMode = 'OVERALL' | 'TEST' | 'ODI' | 'T20';

interface JourneyMatch {
  id: number;
  year: number;
  seriesId: string;
  round: number; // 1..12 within year
  totalRound: number; // continuous month index from Jan 2027
  monthIdx: number;
  monthName: string;
  fmt: JourneyFmt;
  stage: string;
  a: string;
  b: string;
  res?: {
    w: string | null;
    txt: string;
    potm: string;
    inn: any[];
  };
}

interface JourneySeries {
  id: string;
  year: number;
  round: number;
  monthName: string;
  fmt: JourneyFmt;
  a: string;
  b: string;
  title: string;
  matchIds: number[];
  settled?: boolean;
}

interface IccModeRecord {
  p: number;
  w: number;
  l: number;
  d: number;
  seriesP: number;
  seriesW: number;
  pool: number[];
  rating: number;
  prevRating: number;
  startRating: number;
  peak: number;
  f: string[];
}

const MONTH_ABBR = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const Journey = {
  key: 'wc26_journey_v1',
  data: null as any,
  tab: 'hub' as 'hub' | 'top' | 'schedule' | 'camp' | 'leaders' | 'scoreboards',
  starterTeam: 'IND' as string,
  starterTopView: false,
  topMode: 'OVERALL' as JourneyTopMode,
  schedYear: 'CUR' as string,
  schedMonth: 'CUR' as string,
  schedTeam: 'MY' as string,
  schedFmt: 'ALL' as 'ALL' | JourneyFmt,
  campFmt: 'T20' as 'T20' | 'TEST',
  campTeam: '' as string,
  campSel: null as number | null,
  lbFmt: 'ALL' as 'ALL' | JourneyFmt,
  lbSort: 'PTS' as 'PTS' | 'RUNS' | 'WKTS',
  lbTeam: 'ALL' as string,
  sbTeam: 'ALL' as string,
  sbFmt: 'ALL' as 'ALL' | JourneyFmt,
  lastSimId: null as number | null,

  seedInitialIcc(): Record<string, Record<JourneyFmt, IccModeRecord>> {
    const icc: Record<string, Record<JourneyFmt, IccModeRecord>> = {};
    const calcOvr = (tid: string, f: 'TEST' | 'T20') => {
      const r = teamRatings(tid, f);
      return f === 'TEST'
        ? (r.bat * 0.50 + r.bwl * 0.40 + r.pwr * 0.10)
        : (r.bat * 0.45 + r.bwl * 0.35 + r.pwr * 0.20);
    };
    const t20Ovrs = TEAM_IDS.map(id => calcOvr(id, 'T20'));
    const testOvrs = TEAM_IDS.map(id => calcOvr(id, 'TEST'));
    const avgT20 = t20Ovrs.reduce((s, v) => s + v, 0) / t20Ovrs.length;
    const avgTest = testOvrs.reduce((s, v) => s + v, 0) / testOvrs.length;

    const makeRec = (seed: number): IccModeRecord => ({
      p: 0, w: 0, l: 0, d: 0,
      seriesP: 0, seriesW: 0,
      pool: Array.from({ length: 18 }, () => seed),
      rating: seed,
      prevRating: seed,
      startRating: seed,
      peak: seed,
      f: []
    });

    TEAM_IDS.forEach(tid => {
      const testOvr = calcOvr(tid, 'TEST');
      const t20Ovr = calcOvr(tid, 'T20');
      const testSeed = Math.max(58, Math.min(126, Math.round(96 + (testOvr - avgTest) * 2.1)));
      const t20Seed = Math.max(58, Math.min(126, Math.round(96 + (t20Ovr - avgT20) * 2.1)));
      const odiRaw = ((testOvr * 0.45 + t20Ovr * 0.55) - (avgTest * 0.45 + avgT20 * 0.55));
      const odiSeed = Math.max(58, Math.min(126, Math.round(96 + odiRaw * 2.1)));
      icc[tid] = {
        TEST: makeRec(testSeed),
        ODI: makeRec(odiSeed),
        T20: makeRec(t20Seed)
      };
    });
    return icc;
  },

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) this.data = TrainingCamp.ensureState(JSON.parse(raw));
    } catch { /* ignore */ }
    const wn = OfflineStore.readWindowName();
    if (!this.data && wn && wn.journey) this.data = TrainingCamp.ensureState(wn.journey);
    if (!this.data && window.__BAKED_SAVE__ && window.__BAKED_SAVE__.journey) {
      this.data = TrainingCamp.ensureState(window.__BAKED_SAVE__.journey);
    }
    OfflineStore.getIDB(this.key).then(idbData => {
      if (idbData && (!this.data || (idbData.matches?.filter((m: any) => m.res).length || 0) > (this.data.matches?.filter((m: any) => m.res).length || 0))) {
        this.data = TrainingCamp.ensureState(idbData);
        if (document.getElementById('view-journey')?.classList.contains('active')) this.render();
      }
    });
  },

  save() {
    try {
      if (this.data) {
        try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch { /* ignore quota */ }
        OfflineStore.putIDB(this.key, this.data);
      } else {
        try { localStorage.removeItem(this.key); } catch { /* ignore */ }
        OfflineStore.putIDB(this.key, null);
      }
    } catch { /* ignore */ }
  },

  getMatchXI(tid: string, fmt: 'T20' | 'TEST') {
    const S = this.data;
    return TrainingCamp.getMatchXI(S, tid, fmt, 1.0, true);
  },

  shuffleArr<T>(arr: T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  },

  buildYearSchedule(year: number, myTeam: string, startMid = 1) {
    const matches: JourneyMatch[] = [];
    const series: JourneySeries[] = [];
    let mid = startMid;

    const teams = this.shuffleArr(TEAM_IDS);
    const n = teams.length;
    const half = n / 2;
    const rot = teams.slice(1);
    let baseRounds: [string, string][][] = [];
    for (let r = 0; r < n - 1; r++) {
      const cur = [teams[0], ...rot];
      const prs: [string, string][] = [];
      for (let i = 0; i < half; i++) {
        const t1 = cur[i], t2 = cur[n - 1 - i];
        prs.push(Math.random() < 0.5 ? [t1, t2] : [t2, t1]);
      }
      baseRounds.push(prs);
      rot.unshift(rot.pop()!);
    }
    baseRounds = this.shuffleArr(baseRounds);

    // Insert a 12th random round at a random month slot, avoiding any matchup in neighboring months
    const extraSlot = Math.floor(Math.random() * 12);
    const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
    const adjPairs = new Set<string>();
    if (extraSlot > 0) baseRounds[extraSlot - 1].forEach(([a, b]) => adjPairs.add(pairKey(a, b)));
    if (extraSlot < baseRounds.length) baseRounds[extraSlot].forEach(([a, b]) => adjPairs.add(pairKey(a, b)));

    let extraRound: [string, string][] | null = null;
    for (let attempt = 0; attempt < 250; attempt++) {
      const cand = this.shuffleArr(TEAM_IDS);
      const prs: [string, string][] = [];
      let ok = true;
      for (let i = 0; i < cand.length; i += 2) {
        if (adjPairs.has(pairKey(cand[i], cand[i + 1]))) { ok = false; break; }
        prs.push(Math.random() < 0.5 ? [cand[i], cand[i + 1]] : [cand[i + 1], cand[i]]);
      }
      if (ok) { extraRound = prs; break; }
    }
    if (!extraRound) {
      // Deterministic fallback from a non-adjacent base round
      const safeRoundIdx = baseRounds.findIndex((_, idx) => idx !== extraSlot && idx !== extraSlot - 1);
      extraRound = baseRounds[Math.max(0, safeRoundIdx)].map(([a, b]) => (Math.random() < 0.5 ? [a, b] : [b, a]) as [string, string]);
    }

    const rounds: [string, string][][] = [...baseRounds];
    rounds.splice(extraSlot, 0, extraRound);

    // Assign formats (0=T20, 1=ODI, 2=TEST) so:
    // 1) No pair of teams ever meets twice in the same format within the year calendar
    // 2) Every team plays an exact balanced mix (4 T20I, 4 ODI, 4 TEST) in random order
    const fmtPool: JourneyFmt[] = ['T20', 'ODI', 'TEST'];
    const tIdx: Record<string, number> = {};
    TEAM_IDS.forEach((tid, idx) => { tIdx[tid] = idx; });

    interface SchedEdge {
      r: number;
      a: string;
      b: string;
      ai: number;
      bi: number;
      pk: string;
      fmt: number;
    }

    let solvedEdges: SchedEdge[] | null = null;
    for (let retry = 0; retry < 25; retry++) {
      const edges: SchedEdge[] = [];
      rounds.forEach((prs, r) => {
        prs.forEach(([a, b]) => {
          edges.push({ r, a, b, ai: tIdx[a], bi: tIdx[b], pk: pairKey(a, b), fmt: 0 });
        });
      });

      const perFmt = edges.length / 3;
      const seedFmts = this.shuffleArr([
        ...Array(perFmt).fill(0),
        ...Array(perFmt).fill(1),
        ...Array(perFmt).fill(2)
      ]);
      edges.forEach((e, i) => { e.fmt = seedFmts[i]; });

      const cnt = Array.from({ length: n }, () => [0, 0, 0]);
      const pf = new Map<string, number>();
      let curE = 0;
      for (const e of edges) {
        cnt[e.ai][e.fmt]++;
        cnt[e.bi][e.fmt]++;
        const k = `${e.pk}:${e.fmt}`;
        const prev = pf.get(k) || 0;
        if (prev >= 1) curE += 20;
        pf.set(k, prev + 1);
      }
      for (let t = 0; t < n; t++) {
        for (let f = 0; f < 3; f++) curE += Math.abs(cnt[t][f] - 4);
      }

      for (let step = 0; step < 3500 && curE > 0; step++) {
        const i = Math.floor(Math.random() * edges.length);
        const j = Math.floor(Math.random() * edges.length);
        const e1 = edges[i], e2 = edges[j];
        if (e1.fmt === e2.fmt) continue;
        const f1 = e1.fmt, f2 = e2.fmt;

        let dE = 0;
        const samePair = e1.pk === e2.pk;
        const k1Old = `${e1.pk}:${f1}`, k1New = `${e1.pk}:${f2}`;
        const k2Old = `${e2.pk}:${f2}`, k2New = `${e2.pk}:${f1}`;
        if (!samePair) {
          if ((pf.get(k1Old) || 0) > 1) dE -= 20;
          if ((pf.get(k1New) || 0) >= 1) dE += 20;
          if ((pf.get(k2Old) || 0) > 1) dE -= 20;
          if ((pf.get(k2New) || 0) >= 1) dE += 20;
        }

        const involved = new Set([e1.ai, e1.bi, e2.ai, e2.bi]);
        let beforeT = 0;
        involved.forEach(ti => { beforeT += Math.abs(cnt[ti][f1] - 4) + Math.abs(cnt[ti][f2] - 4); });
        cnt[e1.ai][f1]--; cnt[e1.bi][f1]--; cnt[e1.ai][f2]++; cnt[e1.bi][f2]++;
        cnt[e2.ai][f2]--; cnt[e2.bi][f2]--; cnt[e2.ai][f1]++; cnt[e2.bi][f1]++;
        let afterT = 0;
        involved.forEach(ti => { afterT += Math.abs(cnt[ti][f1] - 4) + Math.abs(cnt[ti][f2] - 4); });
        dE += (afterT - beforeT);

        if (dE <= 0) {
          e1.fmt = f2;
          e2.fmt = f1;
          if (!samePair) {
            pf.set(k1Old, (pf.get(k1Old) || 1) - 1);
            pf.set(k1New, (pf.get(k1New) || 0) + 1);
            pf.set(k2Old, (pf.get(k2Old) || 1) - 1);
            pf.set(k2New, (pf.get(k2New) || 0) + 1);
          }
          curE += dE;
        } else {
          cnt[e1.ai][f2]--; cnt[e1.bi][f2]--; cnt[e1.ai][f1]++; cnt[e1.bi][f1]++;
          cnt[e2.ai][f1]--; cnt[e2.bi][f1]--; cnt[e2.ai][f2]++; cnt[e2.bi][f2]++;
        }
      }

      if (curE === 0) {
        solvedEdges = edges;
        break;
      }
    }

    if (!solvedEdges) {
      // Deterministic round-based fallback: 4 T20I rounds + 4 ODI rounds + 3 base TEST rounds + extra TEST round
      const fallbackEdges: SchedEdge[] = [];
      const baseIdxs = this.shuffleArr(Array.from({ length: baseRounds.length }, (_, i) => i));
      const baseFmtByIdx = new Map<number, number>();
      baseIdxs.slice(0, 4).forEach(idx => baseFmtByIdx.set(idx, 0));
      baseIdxs.slice(4, 8).forEach(idx => baseFmtByIdx.set(idx, 1));
      baseIdxs.slice(8).forEach(idx => baseFmtByIdx.set(idx, 2));
      const testPairKeys = new Set<string>();
      baseIdxs.slice(8).forEach(idx => baseRounds[idx].forEach(([a, b]) => testPairKeys.add(pairKey(a, b))));
      let safeExtra = extraRound;
      const safeRoundIdx = baseIdxs.find(idx => {
        const f = baseFmtByIdx.get(idx);
        return f !== 2 && baseRounds[idx].every(([a, b]) => !testPairKeys.has(pairKey(a, b)));
      });
      if (safeExtra.some(([a, b]) => testPairKeys.has(pairKey(a, b))) && safeRoundIdx !== undefined) {
        safeExtra = baseRounds[safeRoundIdx].map(([a, b]) => (Math.random() < 0.5 ? [a, b] : [b, a]) as [string, string]);
      }
      let baseCursor = 0;
      for (let r = 0; r < 12; r++) {
        const isExtra = r === extraSlot;
        const prs = isExtra ? safeExtra : baseRounds[baseCursor];
        const f = isExtra ? 2 : (baseFmtByIdx.get(baseCursor) ?? 0);
        if (!isExtra) baseCursor++;
        prs.forEach(([a, b]) => {
          fallbackEdges.push({ r, a, b, ai: tIdx[a], bi: tIdx[b], pk: pairKey(a, b), fmt: f });
        });
      }
      solvedEdges = fallbackEdges;
    }

    for (let r = 0; r < 12; r++) {
      const monthName = `${MONTH_ABBR[r]} ${year}`;
      const round = r + 1;
      const totalRound = (year - 2027) * 12 + round;
      const monthEdges = solvedEdges.filter(e => e.r === r);

      // Put user's pairing first each month for immediate hub clarity
      monthEdges.sort((x, y) => {
        const xm = (x.a === myTeam || x.b === myTeam) ? 0 : 1;
        const ym = (y.a === myTeam || y.b === myTeam) ? 0 : 1;
        return xm - ym;
      });

      monthEdges.forEach((edge, idx) => {
        const { a, b } = edge;
        const fmt: JourneyFmt = fmtPool[edge.fmt] || 'T20';
        const sid = `Y${year}-R${round}-S${idx + 1}-${fmt}`;
        const stages = fmt === 'TEST'
          ? ['1ST TEST', '2ND TEST']
          : (fmt === 'ODI' ? ['1ST ODI', '2ND ODI', '3RD ODI'] : ['1ST T20I', '2ND T20I', '3RD T20I']);
        const mids: number[] = [];
        stages.forEach(stg => {
          matches.push({
            id: mid,
            year,
            seriesId: sid,
            round,
            totalRound,
            monthIdx: r,
            monthName,
            fmt,
            stage: stg,
            a,
            b
          });
          mids.push(mid++);
        });
        series.push({
          id: sid,
          year,
          round,
          monthName,
          fmt,
          a,
          b,
          title: `${TEAMS[a].short} vs ${TEAMS[b].short} ${fmt === 'T20' ? 'T20I' : fmt} SERIES`,
          matchIds: mids,
          settled: false
        });
      });
    }

    return { matches, series };
  },

  startJourney(teamId?: string, openTopTab = false) {
    const team = TEAMS[teamId || this.starterTeam] ? (teamId || this.starterTeam) : 'IND';
    this.starterTeam = team;
    this.starterTopView = false;
    const { matches, series } = this.buildYearSchedule(2027, team, 1);

    this.data = TrainingCamp.ensureState({
      team,
      startYear: 2027,
      year: 2027,
      icc: this.seedInitialIcc(),
      matches,
      series,
      players: {},
      history: []
    });
    this.tab = openTopTab ? 'top' : 'hub';
    this.topMode = 'OVERALL';
    this.lastSimId = null;
    this.schedYear = 'CUR';
    this.schedMonth = 'CUR';
    this.schedTeam = 'MY';
    this.schedFmt = 'ALL';
    this.campTeam = team;
    this.campFmt = 'T20';
    this.campSel = null;
    this.save();
    this.render();
    showToast(`🌍 World Journey started with ${TEAMS[team].name} — Jan 2027!`);
  },

  archiveYearIfDone(S: any, yearNum: number) {
    if (!S) return;
    if (!Array.isArray(S.history)) S.history = [];
    if (S.history.some((h: any) => h.year === yearNum)) return;
    const yrMatches = (S.matches as JourneyMatch[]).filter(m => m.year === yearNum);
    if (!yrMatches.length || !yrMatches.every(m => !!m.res)) return;

    const topOvr = this.topTeamsRows('OVERALL', S)[0];
    const topTest = this.topTeamsRows('TEST', S)[0];
    const topOdi = this.topTeamsRows('ODI', S)[0];
    const topT20 = this.topTeamsRows('T20', S)[0];

    const myYrMatches = yrMatches.filter(m => m.a === S.team || m.b === S.team);
    const myW = myYrMatches.filter(m => m.res?.w === S.team).length;
    const myL = myYrMatches.filter(m => m.res?.w && m.res.w !== S.team).length;
    const myD = myYrMatches.length - myW - myL;

    const yrSeries = (S.series as JourneySeries[]).filter(sr => sr.year === yearNum && (sr.a === S.team || sr.b === S.team));
    let mySeriesW = 0;
    yrSeries.forEach(sr => {
      const ms = sr.matchIds.map(id => yrMatches.find(m => m.id === id)).filter(Boolean) as JourneyMatch[];
      const wMe = ms.filter(m => m.res?.w === S.team).length;
      const opp = sr.a === S.team ? sr.b : sr.a;
      const wOpp = ms.filter(m => m.res?.w === opp).length;
      if (wMe > wOpp) mySeriesW++;
    });

    S.history.push({
      year: yearNum,
      topOvr: topOvr ? { id: topOvr.id, rating: topOvr.rating } : null,
      topTest: topTest ? { id: topTest.id, rating: topTest.rating } : null,
      topOdi: topOdi ? { id: topOdi.id, rating: topOdi.rating } : null,
      topT20: topT20 ? { id: topT20.id, rating: topT20.rating } : null,
      myW,
      myL,
      myD,
      mySeriesW,
      myOvrRank: this.topTeamsRows('OVERALL', S).findIndex((r: any) => r.id === S.team) + 1
    });
  },

  isYearDone(yearNum?: number): boolean {
    const S = this.data;
    if (!S) return false;
    const y = yearNum ?? S.year;
    const ym = (S.matches as JourneyMatch[]).filter(m => m.year === y);
    return ym.length > 0 && ym.every(m => !!m.res);
  },

  generateNextYear() {
    const S = this.data;
    if (!S) return;
    if (!this.isYearDone(S.year)) {
      return showToast(`Finish ${S.year} matches (or click SIM YEAR) first!`);
    }
    this.archiveYearIfDone(S, S.year);
    const nextYear = S.year + 1;
    const nextMid = S.matches.reduce((mx: number, m: JourneyMatch) => Math.max(mx, m.id), 0) + 1;

    // Trim bulky ball/bat innings data from matches older than 2 years to keep browser storage fast
    S.matches.forEach((m: JourneyMatch) => {
      if (m.year < nextYear - 1 && m.res && Array.isArray(m.res.inn)) {
        m.res.inn = m.res.inn.map((inn: any) => ({
          id: inn.id, runs: inn.runs, wk: inn.wk, balls: inn.balls,
          declared: !!inn.declared, isSuperOver: !!inn.isSuperOver, soRound: inn.soRound || 0,
          bat: [], bowl: [], fow: []
        }));
      }
    });

    const { matches, series } = this.buildYearSchedule(nextYear, S.team, nextMid);
    S.year = nextYear;
    S.matches.push(...matches);
    S.series.push(...series);
    this.lastSimId = null;
    this.schedYear = 'CUR';
    this.schedMonth = 'CUR';
    this.save();
    this.render();
    showToast(`🗓️ Generated ${nextYear} International Schedule (${matches.length} matches)!`);
  },

  curMatch(yearNum?: number): JourneyMatch | null {
    const S = this.data;
    if (!S) return null;
    const y = yearNum ?? S.year;
    const myNext = S.matches.find((m: JourneyMatch) => m.year === y && !m.res && (m.a === S.team || m.b === S.team));
    if (myNext) return myNext;
    return S.matches.find((m: JourneyMatch) => m.year === y && !m.res) || null;
  },

  currentRound(): number {
    const cm = this.curMatch();
    return cm ? cm.round : 12;
  },

  applyIccMatch(icc: Record<string, Record<JourneyFmt, IccModeRecord>>, aId: string, bId: string, fmt: JourneyFmt, winnerId: string | null) {
    const recA = icc[aId]?.[fmt];
    const recB = icc[bId]?.[fmt];
    if (!recA || !recB) return;

    const rA = recA.rating;
    const rB = recB.rating;
    recA.prevRating = rA;
    recB.prevRating = rB;

    const effBforA = Math.max(rA - 40, Math.min(rA + 40, rB));
    const effAforB = Math.max(rB - 40, Math.min(rB + 40, rA));

    recA.p++;
    recB.p++;

    let ptsA = effBforA;
    let ptsB = effAforB;

    if (winnerId === aId) {
      recA.w++; recB.l++;
      recA.f.push('W'); recB.f.push('L');
      ptsA = effBforA + 50;
      ptsB = Math.max(15, effAforB - 50);
    } else if (winnerId === bId) {
      recB.w++; recA.l++;
      recB.f.push('W'); recA.f.push('L');
      ptsB = effAforB + 50;
      ptsA = Math.max(15, effBforA - 50);
    } else {
      recA.d++; recB.d++;
      recA.f.push('D'); recB.f.push('D');
    }

    if (recA.f.length > 5) recA.f.shift();
    if (recB.f.length > 5) recB.f.shift();

    recA.pool.push(ptsA);
    recB.pool.push(ptsB);
    while (recA.pool.length > 36) recA.pool.shift();
    while (recB.pool.length > 36) recB.pool.shift();

    recA.rating = Math.max(20, Math.round(recA.pool.reduce((s, v) => s + v, 0) / recA.pool.length));
    recB.rating = Math.max(20, Math.round(recB.pool.reduce((s, v) => s + v, 0) / recB.pool.length));
    recA.peak = Math.max(recA.peak, recA.rating);
    recB.peak = Math.max(recB.peak, recB.rating);
  },

  applyIccSeriesBonus(icc: Record<string, Record<JourneyFmt, IccModeRecord>>, sr: JourneySeries, seriesMatches: JourneyMatch[]) {
    if (sr.settled) return;
    if (!seriesMatches.every(m => !!m.res)) return;
    sr.settled = true;

    const wA = seriesMatches.filter(m => m.res?.w === sr.a).length;
    const wB = seriesMatches.filter(m => m.res?.w === sr.b).length;
    const recA = icc[sr.a]?.[sr.fmt];
    const recB = icc[sr.b]?.[sr.fmt];
    if (!recA || !recB) return;

    recA.seriesP++;
    recB.seriesP++;
    if (wA === wB) return;

    const rA = recA.rating;
    const rB = recB.rating;
    const effBforA = Math.max(rA - 40, Math.min(rA + 40, rB));
    const effAforB = Math.max(rB - 40, Math.min(rB + 40, rA));

    if (wA > wB) {
      recA.seriesW++;
      recA.pool.push(effBforA + 50);
      recB.pool.push(Math.max(15, effAforB - 50));
    } else {
      recB.seriesW++;
      recB.pool.push(effAforB + 50);
      recA.pool.push(Math.max(15, effBforA - 50));
    }
    while (recA.pool.length > 36) recA.pool.shift();
    while (recB.pool.length > 36) recB.pool.shift();

    recA.rating = Math.max(20, Math.round(recA.pool.reduce((s, v) => s + v, 0) / recA.pool.length));
    recB.rating = Math.max(20, Math.round(recB.pool.reduce((s, v) => s + v, 0) / recB.pool.length));
    recA.peak = Math.max(recA.peak, recA.rating);
    recB.peak = Math.max(recB.peak, recB.rating);
  },

  topTeamsRows(mode: JourneyTopMode, customState?: any) {
    const icc = (customState?.icc) || (this.data?.icc) || this.seedInitialIcc();
    if (mode === 'OVERALL') {
      return TEAM_IDS.map(id => {
        const t = icc[id].TEST;
        const o = icc[id].ODI;
        const z = icc[id].T20;
        const p = t.p + o.p + z.p;
        const w = t.w + o.w + z.w;
        const l = t.l + o.l + z.l;
        const d = t.d + o.d + z.d;
        const seriesW = t.seriesW + o.seriesW + z.seriesW;
        const rating = Math.round((t.rating + o.rating + z.rating) / 3);
        const prevRating = Math.round((t.prevRating + o.prevRating + z.prevRating) / 3);
        const startRating = Math.round((t.startRating + o.startRating + z.startRating) / 3);
        const peak = Math.max(rating, Math.round((t.peak + o.peak + z.peak) / 3));
        const points = Math.round(rating * Math.max(1, p));
        return {
          id, p, w, l, d, seriesW, rating, prevRating, startRating,
          delta: rating - startRating,
          lastDelta: rating - prevRating,
          peak, points,
          testR: t.rating, odiR: o.rating, t20R: z.rating,
          f: [...(z.f || []), ...(o.f || []), ...(t.f || [])].slice(-5)
        };
      }).sort((a, b) => (b.rating - a.rating) || (b.w - a.w) || (b.seriesW - a.seriesW));
    }

    return TEAM_IDS.map(id => {
      const r = icc[id][mode];
      const points = Math.round(r.rating * Math.max(1, r.p));
      return {
        id,
        p: r.p, w: r.w, l: r.l, d: r.d,
        seriesW: r.seriesW,
        rating: r.rating,
        prevRating: r.prevRating,
        startRating: r.startRating,
        delta: r.rating - r.startRating,
        lastDelta: r.rating - r.prevRating,
        peak: r.peak,
        points,
        f: r.f || []
      };
    }).sort((a, b) => (b.rating - a.rating) || (b.w - a.w) || (b.seriesW - a.seriesW));
  },

  leaderboardRows(fmt: 'ALL' | JourneyFmt, sortBy: 'PTS' | 'RUNS' | 'WKTS', teamFilter = 'ALL') {
    const S = this.data;
    if (!S) return [];
    const list = Object.values(S.players || {}).filter((p: any) => teamFilter === 'ALL' || p.team === teamFilter);
    const rows = list.map((p: any) => {
      const getK = (prefix: 't' | 'o' | 'z') => {
        const keyMap: Record<string, string> = { t: 't', o: 'o', z: 'z' };
        return keyMap[prefix];
      };
      void getK;
      const pick = (tKey: string, oKey: string, zKey: string) => {
        if (fmt === 'TEST') return p[tKey] || 0;
        if (fmt === 'ODI') return p[oKey] || 0;
        if (fmt === 'T20') return p[zKey] || 0;
        return (p[tKey] || 0) + (p[oKey] || 0) + (p[zKey] || 0);
      };
      const mat = pick('tMat', 'oMat', 'zMat');
      const inns = pick('tInns', 'oInns', 'zInns');
      const runs = pick('tRuns', 'oRuns', 'zRuns');
      const balls = pick('tBalls', 'oBalls', 'zBalls');
      const fours = pick('tFours', 'oFours', 'zFours');
      const sixes = pick('tSixes', 'oSixes', 'zSixes');
      const outs = pick('tOuts', 'oOuts', 'zOuts');
      const f50 = pick('t50', 'o50', 'z50');
      const f100 = pick('t100', 'o100', 'z100');
      const hs = fmt === 'TEST' ? (p.tHs || 0) : (fmt === 'ODI' ? (p.oHs || 0) : (fmt === 'T20' ? (p.zHs || 0) : Math.max(p.tHs || 0, p.oHs || 0, p.zHs || 0)));
      const wkts = pick('tWkts', 'oWkts', 'zWkts');
      const bBalls = pick('tBowlBalls', 'oBowlBalls', 'zBowlBalls');
      const rConc = pick('tRunsConc', 'oRunsConc', 'zRunsConc');
      const maidens = pick('tMaidens', 'oMaidens', 'zMaidens');
      const potm = pick('tPotm', 'oPotm', 'zPotm');

      const testPts = (p.tRuns || 0) * 0.8 + (p.tFours || 0) * 0.6 + (p.tSixes || 0) * 1.5 + (p.t50 || 0) * 14 + (p.t100 || 0) * 34 + (p.tWkts || 0) * 18 + (p.t5w || 0) * 28 + (p.tPotm || 0) * 28;
      const odiPts = (p.oRuns || 0) * 1.0 + (p.oFours || 0) * 0.8 + (p.oSixes || 0) * 1.8 + (p.o50 || 0) * 15 + (p.o100 || 0) * 35 + (p.oWkts || 0) * 21 + (p.o3w || 0) * 14 + (p.oPotm || 0) * 28;
      const t20Pts = (p.zRuns || 0) * 1.15 + (p.zFours || 0) * 1.0 + (p.zSixes || 0) * 2.2 + (p.z50 || 0) * 18 + (p.z100 || 0) * 38 + (p.zWkts || 0) * 24 + (p.z3w || 0) * 16 + (p.zPotm || 0) * 28;
      const pts = Math.round(fmt === 'TEST' ? testPts : (fmt === 'ODI' ? odiPts : (fmt === 'T20' ? t20Pts : testPts + odiPts + t20Pts)));
      const avg = outs > 0 ? (runs / outs).toFixed(1) : (runs > 0 ? `${runs}.0*` : '0.0');
      const sr = balls > 0 ? ((runs / balls) * 100).toFixed(1) : '0.0';
      const econ = bBalls > 0 ? (rConc / (bBalls / 6)).toFixed(2) : '0.00';
      return { id: p.id, name: p.name, team: p.team, mat, inns, runs, balls, fours, sixes, f50, f100, hs, wkts, maidens, potm, avg, sr, econ, pts };
    }).filter((x: any) => x.mat > 0);

    return rows.sort((a: any, b: any) => {
      if (sortBy === 'RUNS') return (b.runs - a.runs) || (b.pts - a.pts);
      if (sortBy === 'WKTS') return (b.wkts - a.wkts) || (b.pts - a.pts);
      return (b.pts - a.pts) || (b.runs - a.runs) || (b.wkts - a.wkts);
    });
  },

  simMatch(m: JourneyMatch) {
    const getXI = (tid: string, fmt: 'T20' | 'TEST') => this.getMatchXI(tid, fmt);
    if (m.fmt === 'TEST') return Cup.simTest(m, getXI);
    if (m.fmt === 'ODI') return Cup.simOdi(m, getXI);
    return Cup.simT20(m, getXI);
  },

  stageSlot(m: JourneyMatch): number {
    if (m.stage.startsWith('1ST')) return 1;
    if (m.stage.startsWith('2ND')) return 2;
    if (m.stage.startsWith('3RD')) return 3;
    return 1;
  },

  apply(m: JourneyMatch, r: any, showToastNotice = false, syncParallel = true) {
    const S = this.data;
    if (!S || m.res) return;

    const cleanRes = {
      ...r,
      inn: (r.inn || []).map((inn: any) => {
        const { ev: _ev, ...rest } = inn;
        return rest;
      })
    };
    m.res = cleanRes;

    // 1. Update ICC Ratings for both nations in this format
    this.applyIccMatch(S.icc, m.a, m.b, m.fmt, cleanRes.w || null);

    // Check if this completes a bilateral series and award Series Win + ICC bonus
    const sr = (S.series as JourneySeries[]).find(s => s.id === m.seriesId);
    if (sr && !sr.settled) {
      const srMatches = sr.matchIds.map(id => S.matches.find((x: JourneyMatch) => x.id === id)).filter(Boolean) as JourneyMatch[];
      if (srMatches.length && srMatches.every(x => !!x.res)) {
        this.applyIccSeriesBonus(S.icc, sr, srMatches);
      }
    }

    // 2. Aggregate Cumulative Journey Player Stats across all 12 nations
    const ensureP = (id: string, name: string, team: string) => {
      if (!S.players[id]) {
        S.players[id] = {
          id, name, team,
          tMat: 0, tInns: 0, tRuns: 0, tBalls: 0, tFours: 0, tSixes: 0, tOuts: 0, t50: 0, t100: 0, tHs: 0,
          tWkts: 0, tBowlBalls: 0, tRunsConc: 0, tMaidens: 0, t3w: 0, t5w: 0, tPotm: 0,
          oMat: 0, oInns: 0, oRuns: 0, oBalls: 0, oFours: 0, oSixes: 0, oOuts: 0, o50: 0, o100: 0, oHs: 0,
          oWkts: 0, oBowlBalls: 0, oRunsConc: 0, oMaidens: 0, o3w: 0, o5w: 0, oPotm: 0,
          zMat: 0, zInns: 0, zRuns: 0, zBalls: 0, zFours: 0, zSixes: 0, zOuts: 0, z50: 0, z100: 0, zHs: 0,
          zWkts: 0, zBowlBalls: 0, zRunsConc: 0, zMaidens: 0, z3w: 0, z5w: 0, zPotm: 0
        };
      }
      return S.players[id];
    };

    const pfx = m.fmt === 'TEST' ? 't' : (m.fmt === 'ODI' ? 'o' : 'z');
    const seenMat = new Set<string>();
    const potmName = (r.potm || '').split(' (')[0];
    let potmCredited = false;
    const matchWkts: Record<string, number> = {};

    cleanRes.inn.forEach((inn: any) => {
      if (inn.isSuperOver) return;
      const bowlTeamId = inn.id === m.a ? m.b : m.a;
      (inn.bat || []).forEach((b: any) => {
        const rec = ensureP(b.id, b.name, inn.id);
        if (!seenMat.has(b.id)) {
          seenMat.add(b.id);
          rec[`${pfx}Mat`] = (rec[`${pfx}Mat`] || 0) + 1;
        }
        if (potmName && !potmCredited && b.name === potmName) {
          potmCredited = true;
          rec[`${pfx}Potm`] = (rec[`${pfx}Potm`] || 0) + 1;
        }
        if (b.b > 0 || b.r > 0 || (b.out && b.out !== 'yet to bat')) {
          const isOut = b.out && b.out !== 'not out' && b.out !== 'yet to bat';
          rec[`${pfx}Inns`] = (rec[`${pfx}Inns`] || 0) + 1;
          rec[`${pfx}Runs`] = (rec[`${pfx}Runs`] || 0) + b.r;
          rec[`${pfx}Balls`] = (rec[`${pfx}Balls`] || 0) + b.b;
          rec[`${pfx}Fours`] = (rec[`${pfx}Fours`] || 0) + b.f;
          rec[`${pfx}Sixes`] = (rec[`${pfx}Sixes`] || 0) + b.s;
          if (isOut) rec[`${pfx}Outs`] = (rec[`${pfx}Outs`] || 0) + 1;
          if (b.r >= 100) rec[`${pfx}100`] = (rec[`${pfx}100`] || 0) + 1;
          else if (b.r >= 50) rec[`${pfx}50`] = (rec[`${pfx}50`] || 0) + 1;
          if (b.r > (rec[`${pfx}Hs`] || 0)) rec[`${pfx}Hs`] = b.r;
        }
      });

      (inn.bowl || []).forEach((bw: any) => {
        const rec = ensureP(bw.id, bw.name, bowlTeamId);
        if (!seenMat.has(bw.id)) {
          seenMat.add(bw.id);
          rec[`${pfx}Mat`] = (rec[`${pfx}Mat`] || 0) + 1;
        }
        if (potmName && !potmCredited && bw.name === potmName) {
          potmCredited = true;
          rec[`${pfx}Potm`] = (rec[`${pfx}Potm`] || 0) + 1;
        }
        if (bw.b > 0) {
          matchWkts[bw.id] = (matchWkts[bw.id] || 0) + (bw.w || 0);
          rec[`${pfx}Wkts`] = (rec[`${pfx}Wkts`] || 0) + bw.w;
          rec[`${pfx}BowlBalls`] = (rec[`${pfx}BowlBalls`] || 0) + bw.b;
          rec[`${pfx}RunsConc`] = (rec[`${pfx}RunsConc`] || 0) + bw.r;
          rec[`${pfx}Maidens`] = (rec[`${pfx}Maidens`] || 0) + (bw.m || 0);
          if (m.fmt !== 'TEST' && bw.w >= 3) {
            rec[`${pfx}3w`] = (rec[`${pfx}3w`] || 0) + 1;
          }
        }
      });
    });

    if (m.fmt === 'TEST') {
      Object.entries(matchWkts).forEach(([pid, w]) => {
        const rec = S.players[pid];
        if (!rec) return;
        if (w >= 5) rec.t5w = (rec.t5w || 0) + 1;
        else if (w >= 3) rec.t3w = (rec.t3w || 0) + 1;
      });
    }

    // 3. Training Camp updates
    const xiIds = new Set<string>();
    const campBat: Record<string, { r: number; b: number }> = {};
    const campBowl: Record<string, { w: number; r: number; b: number }> = {};
    cleanRes.inn.forEach((inn: any) => {
      if (inn.isSuperOver) return;
      (inn.bat || []).forEach((b: any) => {
        if (b.id) xiIds.add(b.id);
        if (b.id && (b.b > 0 || b.r > 0)) {
          if (!campBat[b.id]) campBat[b.id] = { r: 0, b: 0 };
          campBat[b.id].r += b.r || 0;
          campBat[b.id].b += b.b || 0;
        }
      });
      (inn.bowl || []).forEach((bw: any) => {
        if (bw.id) xiIds.add(bw.id);
        if (bw.id && bw.b > 0) {
          if (!campBowl[bw.id]) campBowl[bw.id] = { w: 0, r: 0, b: 0 };
          campBowl[bw.id].w += bw.w || 0;
          campBowl[bw.id].r += bw.r || 0;
          campBowl[bw.id].b += bw.b || 0;
        }
      });
    });
    TrainingCamp.processPostMatch(S, {
      teamA: m.a,
      teamB: m.b,
      fmtKey: m.fmt === 'TEST' ? 'TEST' : 'T20',
      scale: 1.0,
      xiIds,
      matchBat: campBat,
      matchBowl: campBowl,
      potmName,
      myTeamId: S.team,
      journeyRound: m.totalRound,
      seriesId: m.seriesId,
      notifyToast: showToastNotice && (m.a === S.team || m.b === S.team),
      stamp: `${m.monthName} · ${m.stage}`
    });

    // 4. Auto-simulate parallel matches in the same month & slot when user completes a match
    if (syncParallel && (m.a === S.team || m.b === S.team)) {
      const targetSlot = this.stageSlot(m);
      const parallelMatches = S.matches.filter(
        (other: JourneyMatch) => !other.res && other.year === m.year && other.round === m.round && this.stageSlot(other) <= targetSlot
      );
      parallelMatches.forEach((other: JourneyMatch) => {
        this.apply(other, this.simMatch(other), false, false);
      });
    }

    if (this.isYearDone(m.year)) {
      this.archiveYearIfDone(S, m.year);
    }

    this.save();
  },

  ensurePrevRoundsSimulated(yearNum: number, upToRound: number) {
    const S = this.data;
    if (!S) return;
    S.matches.forEach((m: JourneyMatch) => {
      if (m.year === yearNum && m.round < upToRound && !m.res) {
        this.apply(m, this.simMatch(m), false, false);
      }
    });
  },

  watchMatch(matchId?: number) {
    const S = this.data;
    if (!S) return;
    this.lastSimId = null;
    const cm = matchId ? S.matches.find((x: JourneyMatch) => x.id === matchId) : this.curMatch();
    if (!cm) return showToast(`${S.year} season complete — Generate ${S.year + 1}!`);
    this.ensurePrevRoundsSimulated(cm.year, cm.round);
    const fresh = S.matches.find((x: JourneyMatch) => x.id === cm.id);
    if (!fresh || fresh.res) { this.render(); return; }
    const batFirst = Math.random() < 0.5 ? fresh.a : fresh.b;
    const matchFmt = fresh.fmt === 'TEST' ? 'TEST' : (fresh.fmt === 'ODI' ? 'ODI' : 'OV20');
    startMatch(fresh.a, fresh.b, matchFmt, true, false, false, batFirst, null, true, fresh);
  },

  playNextMatch(matchId?: number) {
    const S = this.data;
    if (!S) return;
    this.lastSimId = null;
    const cm = matchId ? S.matches.find((x: JourneyMatch) => x.id === matchId) : this.curMatch();
    if (!cm) return showToast(`${S.year} season complete — Generate ${S.year + 1}!`);
    this.ensurePrevRoundsSimulated(cm.year, cm.round);
    const fresh = S.matches.find((x: JourneyMatch) => x.id === cm.id);
    if (!fresh || fresh.res) { this.render(); return; }
    if (fresh.a !== S.team && fresh.b !== S.team) {
      this.watchMatch(fresh.id);
      return;
    }
    const opp = fresh.a === S.team ? fresh.b : fresh.a;
    const matchFmt = fresh.fmt === 'TEST' ? 'TEST' : (fresh.fmt === 'ODI' ? 'ODI' : 'OV20');
    openToss(S.team, opp, matchFmt, false, false, null, true, fresh);
  },

  simMatchById(matchId: number) {
    const S = this.data;
    if (!S) return;
    const target = S.matches.find((x: JourneyMatch) => x.id === matchId);
    if (!target || target.res) return;
    this.ensurePrevRoundsSimulated(target.year, target.round);
    const r = this.simMatch(target);
    this.apply(target, r, true, true);
    this.lastSimId = target.id;
    this.render();
    showToast(`${target.stage}: ${r.txt}`);
  },

  simCurrentMatch() {
    const cm = this.curMatch();
    if (!cm) return;
    this.simMatchById(cm.id);
  },

  simCurrentSeries(seriesId?: string) {
    const S = this.data;
    if (!S) return;
    const cm = this.curMatch();
    const sid = seriesId || cm?.seriesId;
    if (!sid) return;
    const targetSr = (S.series as JourneySeries[]).find(s => s.id === sid);
    const rnd = targetSr ? targetSr.round : (cm?.round || 1);
    const yr = targetSr ? targetSr.year : S.year;
    this.ensurePrevRoundsSimulated(yr, rnd);
    const pending = S.matches.filter((m: JourneyMatch) => m.seriesId === sid && !m.res);
    if (!pending.length) return;
    pending.forEach((m: JourneyMatch) => {
      this.apply(m, this.simMatch(m), false, true);
    });
    this.lastSimId = pending[pending.length - 1].id;
    this.render();
    showToast(`⏩ Simulated ${pending.length} match(es) of ${targetSr ? targetSr.title : 'series'}!`);
  },

  simRoundAll(roundNum: number, yearNum?: number) {
    const S = this.data;
    if (!S) return;
    const y = yearNum ?? S.year;
    this.ensurePrevRoundsSimulated(y, roundNum);
    const pending = S.matches.filter((m: JourneyMatch) => m.year === y && m.round === roundNum && !m.res);
    pending.forEach((m: JourneyMatch) => {
      this.apply(m, this.simMatch(m), false, false);
    });
    this.render();
    showToast(`📅 Simulated ${pending.length} matches in ${MONTH_ABBR[roundNum - 1]} ${y}!`);
  },

  simEntireYear(yearNum?: number) {
    const S = this.data;
    if (!S) return;
    const y = yearNum ?? S.year;
    const pending = S.matches.filter((m: JourneyMatch) => m.year === y && !m.res);
    if (!pending.length) return;
    pending.forEach((m: JourneyMatch) => {
      this.apply(m, this.simMatch(m), false, false);
    });
    this.lastSimId = null;
    this.render();
    showToast(`🌍 Simulated ${pending.length} remaining ${y} matches!`);
  },

  openMatchScorecard(matchId: number) {
    const S = this.data;
    if (!S) return;
    const m = S.matches.find((x: JourneyMatch) => x.id === matchId);
    if (!m || !m.res || !(m.res.inn || []).some((x: any) => (x.bat || []).length > 0)) {
      return showToast('Full scorecard archived to keep save lightweight');
    }
    const r = m.res;
    const isMeWin = !!(r.w && r.w === S.team);
    const isMeLose = !!(r.w && r.w !== S.team && (m.a === S.team || m.b === S.team));
    const endStatus = !r.w ? 'neutral' : (isMeWin ? 'win' : isMeLose ? 'lose' : 'neutral');
    openScorecard({
      p1: m.a, p2: m.b,
      t1Short: TEAMS[m.a].short, t2Short: TEAMS[m.b].short,
      format: m.fmt === 'TEST' ? 'TEST' : (m.fmt === 'ODI' ? 'ODI (50 OV)' : '20 OV'),
      winnerId: r.w,
      isLive: false,
      isJourney: true,
      resultText: r.txt,
      fullResultText: `${m.monthName} • ${m.stage} • ${r.txt.toUpperCase()}`,
      endStatus,
      potm: r.potm || 'Team Effort',
      innings: (r.inn || []).map((inn: any) => ({
        batId: inn.id,
        bowlId: inn.id === m.a ? m.b : m.a,
        runs: inn.runs,
        wkts: inn.wk,
        balls: inn.balls,
        declared: !!inn.declared,
        isSuperOver: !!inn.isSuperOver,
        soRound: inn.soRound || 0,
        fow: inn.fow || [],
        batting: (inn.bat || []).map((b: any) => ({
          id: b.id, name: b.name, runs: b.r, balls: b.b, fours: b.f, sixes: b.s,
          out: b.out !== 'not out', status: b.out || 'not out'
        })),
        bowlers: (inn.bowl || []).map((bw: any) => ({
          id: bw.id, name: bw.name, balls: bw.b, maidens: bw.m ?? 0, runs: bw.r, wkts: bw.w, dotBalls: bw.dots ?? 0
        }))
      }))
    }, false);
  },

  renderTopTeamsCardHtml(mode: JourneyTopMode, myTeam: string | null, S?: any, withToggle = true) {
    const rows = this.topTeamsRows(mode, S);
    const topOvr = this.topTeamsRows('OVERALL', S)[0];
    const topTest = this.topTeamsRows('TEST', S)[0];
    const topOdi = this.topTeamsRows('ODI', S)[0];
    const topT20 = this.topTeamsRows('T20', S)[0];

    const trendHtml = (d: number) => {
      if (d > 0) return `<span class="jrn-trend-up">+${d}</span>`;
      if (d < 0) return `<span class="jrn-trend-dn">${d}</span>`;
      return `<span class="jrn-trend-eq">—</span>`;
    };

    const formChips = (f: string[]) => (f && f.length)
      ? `<span class="pc-form">${f.map(c => `<i class="pf-${c}">${c}</i>`).join('')}</span>`
      : `<span style="color:#64748b;">—</span>`;

    const headerSummary = `
      <div class="jrn-history-grid" style="padding:0 0 8px;">
        <div class="jrn-hist-card">
          <span class="jrn-fmt-tag">#1 OVERALL ICC</span>
          <b>${TEAMS[topOvr.id].name}</b>
          <span>Rating <b>${topOvr.rating}</b> · W ${topOvr.w}</span>
        </div>
        <div class="jrn-hist-card">
          <span class="jrn-fmt-tag test">#1 TEST</span>
          <b>${TEAMS[topTest.id].name}</b>
          <span>Rating <b>${topTest.rating}</b> · Series ${topTest.seriesW}</span>
        </div>
        <div class="jrn-hist-card">
          <span class="jrn-fmt-tag odi">#1 ODI &amp; #1 T20I</span>
          <b>${TEAMS[topOdi.id].short} (${topOdi.rating}) · ${TEAMS[topT20.id].short} (${topT20.rating})</b>
          <span>Separate official ICC tables</span>
        </div>
      </div>
    `;

    const toggleHtml = withToggle ? `
      <div class="inline-seg">
        <button class="inline-seg-btn ${mode === 'OVERALL' ? 'on' : ''}" data-jrn-top-mode="OVERALL">OVERALL</button>
        <button class="inline-seg-btn ${mode === 'TEST' ? 'on' : ''}" data-jrn-top-mode="TEST">TEST</button>
        <button class="inline-seg-btn ${mode === 'ODI' ? 'on' : ''}" data-jrn-top-mode="ODI">ODI</button>
        <button class="inline-seg-btn ${mode === 'T20' ? 'on' : ''}" data-jrn-top-mode="T20">T20I</button>
      </div>
    ` : '';

    return `
      ${headerSummary}
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title ui-lbl">${uiIcon('trophy', 12)} TOP TEAMS · ICC ${mode === 'T20' ? 'T20I' : mode} TEAM RATINGS</span>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="pc-card-note">CONTINUOUS WORLD JOURNEY</span>
            ${toggleHtml}
          </div>
        </div>
        <table class="pc-tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>TEAM</th>
              <th class="num">MAT</th>
              <th class="num">W-L-D</th>
              <th class="num">SERIES W</th>
              ${mode === 'OVERALL'
                ? '<th class="num">TEST</th><th class="num">ODI</th><th class="num">T20I</th>'
                : '<th>FORM</th><th class="num">POINTS</th>'}
              <th class="num">RATING</th>
              <th class="num">TREND</th>
              <th class="num">PEAK</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r: any, i: number) => `
              <tr class="${i === 0 ? 'q-cut' : ''} ${myTeam && r.id === myTeam ? 'mine' : ''}">
                <td style="color:${i < 3 ? '#fbbf24' : '#94a3b8'};font-weight:900;">${i + 1}</td>
                <td>
                  <span style="display:inline-flex;align-items:center;gap:7px;">
                    ${shieldSVG(r.id, 20)}
                    <b style="color:#fff;">${TEAMS[r.id].name}</b>
                    <small style="color:#64748b;">${TEAMS[r.id].short}</small>
                  </span>
                </td>
                <td class="num">${r.p}</td>
                <td class="num">${r.w}-${r.l}-${r.d}</td>
                <td class="num">${r.seriesW}</td>
                ${mode === 'OVERALL'
                  ? `<td class="num">${r.testR}</td><td class="num">${r.odiR}</td><td class="num">${r.t20R}</td>`
                  : `<td>${formChips(r.f)}</td><td class="num">${r.points}</td>`}
                <td class="num"><b style="color:#38bdf8;font-size:13px;">${r.rating}</b></td>
                <td class="num">${trendHtml(r.delta)}</td>
                <td class="num" style="color:#94a3b8;">${r.peak}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderStarter(root: HTMLElement) {
    const sel = TEAMS[this.starterTeam] ? this.starterTeam : 'IND';
    const icc = this.seedInitialIcc();

    if (this.starterTopView) {
      root.innerHTML = `
        <div class="lg-fs-wrap">
          <div class="fs-topbar">
            <div class="fs-top-left">
              <button class="btn btn-dark btn-sm" data-go="menu">${uiIcon('back', 11)} MENU</button>
              <span class="fs-title ui-lbl">${uiIcon('trophy', 13)} TOP TEAMS · INITIAL ICC RATINGS (JAN 2027)</span>
            </div>
            <div class="fs-top-actions">
              <button class="btn btn-green btn-sm" data-jrn-starter-top="0">${uiIcon('globe', 11)} PICK TEAM &amp; START JOURNEY</button>
              ${modeUtilBtnsHtml()}
            </div>
          </div>
          <div class="lg-fs-body">
            ${this.renderTopTeamsCardHtml(this.topMode, null, { icc }, true)}
          </div>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="lg-fs-wrap">
        <div class="fs-topbar">
          <div class="fs-top-left">
            <button class="btn btn-dark btn-sm" data-go="menu">${uiIcon('back', 11)} BACK</button>
            <span class="fs-title ui-lbl">${uiIcon('globe', 13)} WORLD JOURNEY · PICK STARTER NATION</span>
            <span class="pc-card-note">STARTS JAN 2027 · TEST · ODI · T20I · MULTI-YEAR</span>
          </div>
          <div class="fs-top-actions">
            <button class="btn btn-amber btn-sm" data-jrn-starter-top="1">${uiIcon('trophy', 11)} TOP TEAMS (ICC)</button>
            ${modeUtilBtnsHtml()}
          </div>
        </div>
        <div class="lg-fs-body" style="display:flex;flex-direction:column;gap:12px;">
          <div class="jrn-year-banner">
            <div>
              <h3>CHOOSE YOUR NATION TO START JANUARY 2027</h3>
              <p>Play or sim random Test (2M), ODI (3M, 50 ov) &amp; T20I (3M) series against random opponents while all 12 nations compete globally. Continue year after year and climb the official ICC Ratings.</p>
            </div>
            <button class="btn btn-green" style="padding:10px 18px;font-size:13px;" data-jrn-start="1">
              ${uiIcon('play', 12)} START JOURNEY (${TEAMS[sel].short} · JAN 2027)
            </button>
          </div>
          <div class="wc-list scroll">
            <div class="home-sec-hdr">
              <span>PICK STARTER NATION FOR WORLD JOURNEY</span>
              <span>TEST · ODI · T20I RATINGS</span>
            </div>
            ${TEAM_IDS.map(tid => {
              const t = TEAMS[tid];
              const rTest = icc[tid].TEST.rating;
              const rOdi = icc[tid].ODI.rating;
              const rT20 = icc[tid].T20.rating;
              const isSel = sel === tid;
              return `
                <div class="wc-row ${isSel ? 'on' : ''}" style="--c:${t.c1}" data-jrn-pick-starter="${tid}">
                  <div class="wc-row-left">
                    ${shieldSVG(tid, 24)}
                    <div class="wc-row-txt">
                      <div class="wc-row-title">${t.name} <small style="color:#94a3b8;font-weight:800;">(${t.short})</small></div>
                      <div class="wc-row-sub">${t.players.length} Players · Jan 2027 Start</div>
                    </div>
                  </div>
                  <div class="wc-row-right">
                    <span class="wc-row-stats">TEST ${rTest} · ODI ${rOdi} · T20I ${rT20}</span>
                    <button class="btn ${isSel ? 'btn-green' : 'btn-dark'} btn-sm" data-jrn-quick-start="${tid}">START &rsaquo;</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  render() {
    const root = document.getElementById('journey-root');
    if (!root) return;
    const ctxKey = !this.data ? `starter:${this.starterTopView}` : `journey:${this.tab}`;
    renderWithScrollPreserve(root, ctxKey, () => {
      if (!this.data) {
        this.renderStarter(root);
        return;
      }

      const S = TrainingCamp.ensureState(this.data);
      const curYear = S.year;
      const yearDone = this.isYearDone(curYear);
      const cm = this.curMatch(curYear);
      const curRound = this.currentRound();
      const simM: JourneyMatch | null = this.lastSimId !== null
        ? (S.matches.find((m: JourneyMatch) => m.id === this.lastSimId && m.res) || null)
        : null;

      const yrMatches = (S.matches as JourneyMatch[]).filter(m => m.year === curYear);
      const yrDoneCnt = yrMatches.filter(m => !!m.res).length;
      const myYrMatches = yrMatches.filter(m => m.a === S.team || m.b === S.team);
      const myYrDone = myYrMatches.filter(m => !!m.res).length;
      const curRoundAiPending = yrMatches.filter(m => m.round === curRound && !m.res && m.a !== S.team && m.b !== S.team).length;
      const totDoneMatches = S.matches.filter((m: JourneyMatch) => !!m.res).length;

      const ovrRows = this.topTeamsRows('OVERALL', S);
      const testRows = this.topTeamsRows('TEST', S);
      const odiRows = this.topTeamsRows('ODI', S);
      const t20Rows = this.topTeamsRows('T20', S);

      const findRank = (rows: any[], tid: string) => rows.findIndex(r => r.id === tid) + 1;
      const myOvrRank = findRank(ovrRows, S.team);
      const myOvrEntry = ovrRows[myOvrRank - 1];
      const myTestRank = findRank(testRows, S.team);
      const myOdiRank = findRank(odiRows, S.team);
      const myT20Rank = findRank(t20Rows, S.team);

      const myForm = S.matches
        .filter((m: JourneyMatch) => m.res && (m.a === S.team || m.b === S.team))
        .slice(-5)
        .map((m: JourneyMatch) => (m.res?.w === S.team ? 'W' : (m.res?.w ? 'L' : 'D')));

      let mainBodyHtml = '';

      if (this.tab === 'hub') {
        const curSeries = cm ? S.series.find((s: JourneySeries) => s.id === cm.seriesId) : null;
        const oppId = cm ? (cm.a === S.team ? cm.b : cm.a) : null;
        let seriesScoreTxt = '';
        if (curSeries) {
          const sm = S.matches.filter((m: JourneyMatch) => m.seriesId === curSeries.id);
          const wA = sm.filter((m: JourneyMatch) => m.res?.w === curSeries.a).length;
          const wB = sm.filter((m: JourneyMatch) => m.res?.w === curSeries.b).length;
          seriesScoreTxt = `${TEAMS[curSeries.a].short} ${wA} – ${wB} ${TEAMS[curSeries.b].short}`;
        }
        const myRecent = S.matches
          .filter((m: JourneyMatch) => m.res && (m.a === S.team || m.b === S.team))
          .slice(-5)
          .reverse();

        const nextYearBannerHtml = yearDone ? `
          <div class="jrn-year-banner">
            <div>
              <h3>${curYear} SEASON COMPLETE!</h3>
              <p>${TEAMS[S.team].name} finished #${myOvrRank} Overall (Rating ${myOvrEntry?.rating}). Click below to generate ${curYear + 1} random Test, ODI &amp; T20I series for all 12 nations.</p>
            </div>
            <button class="btn btn-green" style="padding:10px 16px;font-size:12.5px;" data-jrn-act="next-year">
              ${uiIcon('sparkles', 12)} GENERATE ${curYear + 1} SERIES
            </button>
          </div>
        ` : '';

        const spotlightHtml = simM ? renderSimResultCardHtml({
          a: simM.a, b: simM.b, myTeam: S.team, stage: `${simM.monthName} · ${simM.stage}`, res: simM.res!,
          cardAttr: `data-jrn-card="${simM.id}"`, nextAttr: 'data-jrn-next="1"',
          nextLabel: yearDone ? `${uiIcon('trophy', 11)} FINISH ${curYear}` : `${uiIcon('play', 11)} NEXT MATCH`
        }) : cm ? `
          <div class="vs ${cm.a === S.team || cm.b === S.team ? 'mine' : ''}">
            <small>${cm.monthName} · ${cm.stage} · ${cm.fmt === 'TEST' ? '5-DAY TEST' : (cm.fmt === 'ODI' ? '50-OVER ODI' : '20-OVER T20I')}${seriesScoreTxt ? ` · SERIES ${seriesScoreTxt}` : ''}</small>
            <div class="vs-row">
              <div>${shieldSVG(cm.a, 30)}<b>${TEAMS[cm.a].name}</b></div>
              <i>VS</i>
              <div>${shieldSVG(cm.b, 30)}<b>${TEAMS[cm.b].name}</b></div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              ${oppId ? `<button class="btn btn-green btn-sm" data-jrn-act="play">${uiIcon('play', 11)} PLAY</button>` : ''}
              <button class="btn btn-blue btn-sm" data-jrn-act="watch">${uiIcon('tv', 11)} WATCH</button>
              <button class="btn btn-amber btn-sm" data-jrn-act="sim">${uiIcon('bolt', 11)} SIM MATCH</button>
              <button class="btn btn-dark btn-sm" data-jrn-act="sim-series">${uiIcon('play', 11)} SIM SERIES</button>
              ${curRoundAiPending > 0 ? `<button class="btn btn-dark btn-sm" data-jrn-act="sim-month">${uiIcon('calendar', 11)} SIM ${cm.monthName.slice(0, 3)} (${curRoundAiPending})</button>` : ''}
              <button class="btn btn-dark btn-sm" data-jrn-act="sim-year">${uiIcon('bolt', 11)} SIM ${curYear}</button>
            </div>
          </div>
        ` : '';

        const myTestRec = S.icc[S.team].TEST;
        const myOdiRec = S.icc[S.team].ODI;
        const myT20Rec = S.icc[S.team].T20;

        const ratingsSnapshotHtml = `
          <div class="pc-card">
            <div class="pc-card-head">
              <span class="pc-card-title ui-lbl">${uiIcon('trophy', 12)} ${TEAMS[S.team].name.toUpperCase()} · ICC RATINGS JOURNEY</span>
              <button class="car-btn-xs ui-lbl" data-jrn-tab="top">${uiIcon('trophy', 10)} OPEN TOP TEAMS</button>
            </div>
            <div style="padding:10px 12px;display:flex;flex-direction:column;gap:8px;">
              <div class="car-split-stats" style="grid-template-columns:repeat(4,minmax(0,1fr));">
                <div class="car-fmt-box">
                  <h4>OVERALL #${myOvrRank}</h4>
                  <div>Rating: <b style="color:#fbbf24;font-size:14px;">${myOvrEntry?.rating}</b></div>
                  <div>W-L-D: <b>${myOvrEntry?.w}-${myOvrEntry?.l}-${myOvrEntry?.d}</b></div>
                </div>
                <div class="car-fmt-box">
                  <h4>TEST #${myTestRank}</h4>
                  <div>Rating: <b style="color:#38bdf8;font-size:14px;">${myTestRec.rating}</b> (Pk ${myTestRec.peak})</div>
                  <div>W-L-D: <b>${myTestRec.w}-${myTestRec.l}-${myTestRec.d}</b></div>
                </div>
                <div class="car-fmt-box">
                  <h4>ODI #${myOdiRank}</h4>
                  <div>Rating: <b style="color:#c084fc;font-size:14px;">${myOdiRec.rating}</b> (Pk ${myOdiRec.peak})</div>
                  <div>W-L-T: <b>${myOdiRec.w}-${myOdiRec.l}-${myOdiRec.d}</b></div>
                </div>
                <div class="car-fmt-box">
                  <h4>T20I #${myT20Rank}</h4>
                  <div>Rating: <b style="color:#34d399;font-size:14px;">${myT20Rec.rating}</b> (Pk ${myT20Rec.peak})</div>
                  <div>W-L-T: <b>${myT20Rec.w}-${myT20Rec.l}-${myT20Rec.d}</b></div>
                </div>
              </div>
              ${myRecent.length ? `
                <div style="display:flex;flex-direction:column;gap:4px;">
                  ${myRecent.map((m: JourneyMatch) => `
                    <div class="car-match-row done" data-jrn-card="${m.id}">
                      <span><b style="color:#fbbf24;">${m.monthName} · ${m.stage}</b> ${TEAMS[m.a].short} vs ${TEAMS[m.b].short}</span>
                      <span style="display:inline-flex;align-items:center;gap:6px;color:${m.res?.w === S.team ? '#34d399' : (m.res?.w ? '#fb7185' : '#94a3b8')};font-weight:900;">${m.res?.txt} <span class="car-btn-xs ui-lbl">${uiIcon('chart', 10)} CARD</span></span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>
        `;

        mainBodyHtml = `
          ${nextYearBannerHtml}
          ${spotlightHtml}
          ${ratingsSnapshotHtml}
          ${this.renderTopTeamsCardHtml('OVERALL', S.team, S, false)}
        `;
      } else if (this.tab === 'top') {
        const hist = [...(S.history || [])].reverse();
        const nextBtnBanner = yearDone ? `
          <div class="jrn-year-banner">
            <div>
              <h3>${curYear} RATINGS FINALIZED — READY FOR ${curYear + 1}!</h3>
              <p>Generate next year's schedule with random opponents and random Test / ODI / T20I series to continue climbing ICC Ratings.</p>
            </div>
            <button class="btn btn-green" data-jrn-act="next-year">${uiIcon('sparkles', 12)} GENERATE ${curYear + 1} SERIES</button>
          </div>
        ` : '';

        mainBodyHtml = `
          ${nextBtnBanner}
          ${this.renderTopTeamsCardHtml(this.topMode, S.team, S, true)}
          <div class="pc-card">
            <div class="pc-card-head">
              <span class="pc-card-title ui-lbl">${uiIcon('calendar', 12)} YEAR-BY-YEAR WORLD LEADERS</span>
              <span class="pc-card-note">${hist.length} COMPLETED YEAR${hist.length === 1 ? '' : 'S'}</span>
            </div>
            ${hist.length ? `
              <div class="jrn-history-grid">
                ${hist.map((h: any) => `
                  <div class="jrn-hist-card">
                    <b>${h.year} SEASON</b>
                    <div>Overall #1: <b style="font-family:var(--ui);font-size:11px;color:#fff;">${h.topOvr ? `${TEAMS[h.topOvr.id].short} (${h.topOvr.rating})` : '-'}</b></div>
                    <div>Test #1: ${h.topTest ? `${TEAMS[h.topTest.id].short} (${h.topTest.rating})` : '-'} · ODI #1: ${h.topOdi ? `${TEAMS[h.topOdi.id].short} (${h.topOdi.rating})` : '-'}</div>
                    <div>T20I #1: ${h.topT20 ? `${TEAMS[h.topT20.id].short} (${h.topT20.rating})` : '-'}</div>
                    <div style="color:#34d399;font-weight:800;margin-top:2px;">${TEAMS[S.team].short}: #${h.myOvrRank} (${h.myW}W-${h.myL}L-${h.myD}D · ${h.mySeriesW} Series)</div>
                  </div>
                `).join('')}
              </div>
            ` : `<div style="padding:14px;color:#94a3b8;">Complete ${curYear} matches to record your first World Journey season summary!</div>`}
          </div>
        `;
      } else if (this.tab === 'schedule') {
        const yearsList: number[] = Array.from(new Set<number>(S.series.map((sr: JourneySeries) => sr.year))).sort((a, b) => b - a);
        const targetYear = this.schedYear === 'CUR' ? curYear : (this.schedYear === 'ALL' ? 0 : Number(this.schedYear));
        const targetMonth = this.schedMonth === 'CUR'
          ? (targetYear === 0 || targetYear === curYear ? curRound : 0)
          : (this.schedMonth === 'ALL' ? 0 : Number(this.schedMonth));

        const filterSeries = (S.series as JourneySeries[]).filter(sr => {
          if (targetYear > 0 && sr.year !== targetYear) return false;
          if (targetMonth > 0 && sr.round !== targetMonth) return false;
          if (this.schedTeam === 'MY' && sr.a !== S.team && sr.b !== S.team) return false;
          if (this.schedTeam !== 'ALL' && this.schedTeam !== 'MY' && sr.a !== this.schedTeam && sr.b !== this.schedTeam) return false;
          if (this.schedFmt !== 'ALL' && sr.fmt !== this.schedFmt) return false;
          return true;
        });

        const simYr = targetYear > 0 ? targetYear : curYear;
        const pendingInMonth = targetMonth > 0 ? S.matches.filter((m: JourneyMatch) => m.year === simYr && m.round === targetMonth && !m.res).length : 0;
        const pendingInYear = S.matches.filter((m: JourneyMatch) => m.year === curYear && !m.res).length;

        mainBodyHtml = `
          ${yearDone ? `
            <div class="jrn-year-banner">
              <div>
                <h3>${curYear} SCHEDULE COMPLETED!</h3>
                <p>Ready to generate random bilateral series across Test, ODI &amp; T20I for ${curYear + 1}.</p>
              </div>
              <button class="btn btn-green" data-jrn-act="next-year">${uiIcon('sparkles', 12)} GENERATE ${curYear + 1} SERIES</button>
            </div>
          ` : ''}
          <div class="inline-flt-bar">
            <div class="inline-flt-group">
              <select class="inline-sel" data-jrn-sel="sched-year">
                <option value="CUR" ${this.schedYear === 'CUR' ? 'selected' : ''}>YEAR ${curYear}</option>
                <option value="ALL" ${this.schedYear === 'ALL' ? 'selected' : ''}>ALL YEARS (${yearsList.length})</option>
                ${yearsList.map(y => `<option value="${y}" ${this.schedYear === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
              <select class="inline-sel" data-jrn-sel="sched-month">
                <option value="CUR" ${this.schedMonth === 'CUR' ? 'selected' : ''}>CURRENT (${MONTH_ABBR[curRound - 1]})</option>
                <option value="ALL" ${this.schedMonth === 'ALL' ? 'selected' : ''}>ALL 12 MONTHS</option>
                ${MONTH_ABBR.map((mn, i) => `<option value="${i + 1}" ${this.schedMonth === String(i + 1) ? 'selected' : ''}>${mn}</option>`).join('')}
              </select>
              <select class="inline-sel" data-jrn-sel="sched-fmt">
                <option value="ALL" ${this.schedFmt === 'ALL' ? 'selected' : ''}>ALL FORMATS</option>
                <option value="TEST" ${this.schedFmt === 'TEST' ? 'selected' : ''}>TEST (5-DAY)</option>
                <option value="ODI" ${this.schedFmt === 'ODI' ? 'selected' : ''}>ODI (50 OV)</option>
                <option value="T20" ${this.schedFmt === 'T20' ? 'selected' : ''}>T20I (20 OV)</option>
              </select>
              <select class="inline-sel" data-jrn-sel="sched-team">
                <option value="MY" ${this.schedTeam === 'MY' ? 'selected' : ''}>MY TEAM (${TEAMS[S.team].short})</option>
                <option value="ALL" ${this.schedTeam === 'ALL' ? 'selected' : ''}>ALL 12 NATIONS</option>
                ${TEAM_IDS.map(tid => `<option value="${tid}" ${this.schedTeam === tid ? 'selected' : ''}>${TEAMS[tid].name}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="pc-card-note">${filterSeries.length} SERIES</span>
              ${pendingInMonth > 0 ? `<button class="btn btn-amber btn-sm" data-jrn-simround="${simYr}:${targetMonth}">${uiIcon('calendar', 11)} SIM ${MONTH_ABBR[targetMonth - 1]} (${pendingInMonth})</button>` : ''}
              ${pendingInYear > 0 ? `<button class="btn btn-dark btn-sm" data-jrn-act="sim-year">${uiIcon('bolt', 11)} SIM ${curYear}</button>` : ''}
            </div>
          </div>
          <div class="car-series-grid">
            ${filterSeries.length ? filterSeries.map(sr => {
              const ms = sr.matchIds.map(id => S.matches.find((m: JourneyMatch) => m.id === id)!).filter(Boolean);
              const wA = ms.filter(m => m.res?.w === sr.a).length;
              const wB = ms.filter(m => m.res?.w === sr.b).length;
              const isMine = sr.a === S.team || sr.b === S.team;
              const srPending = ms.filter(m => !m.res).length;
              const canSimSr = srPending > 0 && (sr.year < curYear || sr.round <= curRound);
              const fmtCls = sr.fmt === 'TEST' ? 'test' : (sr.fmt === 'ODI' ? 'odi' : 't20');
              return `
                <div class="car-series-card ${isMine ? 'mine' : ''}">
                  <div class="car-series-hdr">
                    <span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      ${shieldSVG(sr.a, 22)} <b>${TEAMS[sr.a].short}</b> <span style="color:#64748b;">vs</span> <b>${TEAMS[sr.b].short}</b> ${shieldSVG(sr.b, 22)}
                      <span class="jrn-fmt-tag ${fmtCls}">${sr.fmt === 'T20' ? 'T20I' : sr.fmt} · ${sr.monthName}</span>
                    </span>
                    <span style="display:flex;align-items:center;gap:8px;">
                      <span class="car-series-score">${wA} – ${wB}</span>
                      ${canSimSr ? `<button class="car-btn-xs sim ui-lbl" data-jrn-simseries="${sr.id}">${uiIcon('play', 10)} SIM SERIES</button>` : ''}
                    </span>
                  </div>
                  ${ms.map(m => {
                    const isNext = cm && cm.id === m.id;
                    const canCtrl = !m.res && (m.year < curYear || m.round === curRound);
                    const isUserM = m.a === S.team || m.b === S.team;
                    const innSum = m.res?.inn
                      ? m.res.inn.map((inn: any) => `${inn.isSuperOver ? `SO${inn.soRound > 1 ? inn.soRound : ''} ` : ''}${TEAMS[inn.id].short} ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''}`).join(' · ')
                      : '';
                    return `
                      <div class="car-match-row ${m.res ? 'done' : ''} ${isNext ? 'next' : ''}" ${m.res ? `data-jrn-card="${m.id}"` : ''}>
                        <span>
                          <b style="color:${isNext ? '#fbbf24' : '#e2e8f0'};">${m.stage}</b>
                          ${innSum ? `<span class="car-match-mini">(${innSum})</span>` : ''}
                        </span>
                        ${m.res ? `
                          <span style="color:${m.res.w === S.team ? '#34d399' : '#cbd5e1'};font-weight:800;display:inline-flex;align-items:center;gap:8px;">
                            ${m.res.txt} ${(m.res.inn || []).some((x: any) => (x.bat || []).length > 0) ? `<span class="car-btn-xs ui-lbl">${uiIcon('chart', 10)} CARD</span>` : ''}
                          </span>
                        ` : canCtrl ? `
                          <span style="display:flex;gap:6px;align-items:center;">
                            ${isUserM ? `<button class="car-btn-xs play ui-lbl" data-jrn-play="${m.id}">${uiIcon('play', 10)} PLAY</button>` : ''}
                            <button class="car-btn-xs watch ui-lbl" data-jrn-watch="${m.id}">${uiIcon('tv', 10)} WATCH</button>
                            <button class="car-btn-xs sim ui-lbl" data-jrn-simid="${m.id}">${uiIcon('bolt', 10)} SIM</button>
                          </span>
                        ` : `<span style="color:#64748b;font-weight:800;">Locked until ${m.monthName}</span>`}
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            }).join('') : '<div class="pc-card" style="grid-column:1/-1;color:#94a3b8;padding:18px;">No series match current filters.</div>'}
          </div>
        `;
      } else if (this.tab === 'camp') {
        const viewTid = (this.campTeam && TEAMS[this.campTeam]) ? this.campTeam : S.team;
        const isMine = viewTid === S.team;
        const fmtKey = this.campFmt || 'T20';
        const toolbarHtml = `
          <div class="inline-flt-bar">
            <div class="inline-flt-group">
              <div class="inline-seg">
                <button class="inline-seg-btn ${fmtKey === 'T20' ? 'on' : ''}" data-jrn-camp-fmt="T20">T20I / ODI</button>
                <button class="inline-seg-btn ${fmtKey === 'TEST' ? 'on' : ''}" data-jrn-camp-fmt="TEST">TEST</button>
              </div>
              <select class="inline-sel" data-jrn-sel="camp-team">
                ${TEAM_IDS.map(tid => `<option value="${tid}" ${viewTid === tid ? 'selected' : ''}>${TEAMS[tid].name}${tid === S.team ? ' (YOU)' : ''}</option>`).join('')}
              </select>
            </div>
            <span class="pc-card-note">${isMine ? 'TAP TWO TO SWAP ORDER' : `VIEWING ${TEAMS[viewTid].short}`}</span>
          </div>
        `;

        mainBodyHtml = TrainingCamp.renderCricketOrderCampHtml({
          S,
          tid: viewTid,
          fmtKey,
          scale: 1.0,
          isMine,
          selIdx: this.campSel,
          toolbarHtml,
          swapAttr: 'data-jrn-campswap',
          orderAttr: 'data-jrn-camp-order',
          bestAttr: 'data-jrn-camp-best'
        });
      } else if (this.tab === 'leaders') {
        const allRanked = this.leaderboardRows(this.lbFmt, this.lbSort, this.lbTeam);
        const topRows = allRanked.slice(0, 30);

        mainBodyHtml = `
          <div class="inline-flt-bar">
            <div class="inline-flt-group">
              <div class="inline-seg">
                <button class="inline-seg-btn ${this.lbFmt === 'ALL' ? 'on' : ''}" data-jrn-lb-fmt="ALL">ALL</button>
                <button class="inline-seg-btn ${this.lbFmt === 'TEST' ? 'on' : ''}" data-jrn-lb-fmt="TEST">TEST</button>
                <button class="inline-seg-btn ${this.lbFmt === 'ODI' ? 'on' : ''}" data-jrn-lb-fmt="ODI">ODI</button>
                <button class="inline-seg-btn ${this.lbFmt === 'T20' ? 'on' : ''}" data-jrn-lb-fmt="T20">T20I</button>
              </div>
              <div class="inline-seg">
                <button class="inline-seg-btn ${this.lbSort === 'PTS' ? 'on' : ''}" data-jrn-lb-sort="PTS">PTS</button>
                <button class="inline-seg-btn ${this.lbSort === 'RUNS' ? 'on' : ''}" data-jrn-lb-sort="RUNS">RUNS</button>
                <button class="inline-seg-btn ${this.lbSort === 'WKTS' ? 'on' : ''}" data-jrn-lb-sort="WKTS">WKTS</button>
              </div>
              <select class="inline-sel" data-jrn-sel="lb-team">
                <option value="ALL" ${this.lbTeam === 'ALL' ? 'selected' : ''}>ALL 12 NATIONS</option>
                ${TEAM_IDS.map(tid => `<option value="${tid}" ${this.lbTeam === tid ? 'selected' : ''}>${TEAMS[tid].name}${tid === S.team ? ' (YOU)' : ''}</option>`).join('')}
              </select>
            </div>
            <span class="pc-card-note">${allRanked.length} PLAYERS</span>
          </div>
          <div class="pc-card">
            <div class="pc-card-head">
              <span class="pc-card-title ui-lbl">${uiIcon('star', 12)} JOURNEY LEADERS (${this.lbFmt} · ${this.lbSort})</span>
              <span class="pc-card-note">ALL YEARS · TOP 30</span>
            </div>
            <table class="pc-tbl">
              <thead>
                <tr><th>#</th><th>PLAYER</th><th>TEAM</th><th class="num">MAT</th><th class="num">RUNS</th><th class="num">HS</th><th class="num">AVG / SR</th><th class="num">50/100</th><th class="num">WKTS</th><th class="num">POTM</th><th class="num">PTS</th></tr>
              </thead>
              <tbody>
                ${topRows.length ? topRows.map((p: any, i: number) => `
                  <tr class="${p.team === S.team ? 'mine' : ''}">
                    <td>${i + 1}</td>
                    <td><b>${p.name}</b></td>
                    <td>${TEAMS[p.team]?.short || p.team}</td>
                    <td class="num">${p.mat}</td>
                    <td class="num"><b>${p.runs}</b></td>
                    <td class="num">${p.hs}</td>
                    <td class="num">${p.avg} / ${p.sr}</td>
                    <td class="num">${p.f50}/${p.f100}</td>
                    <td class="num"><b>${p.wkts}</b></td>
                    <td class="num">${p.potm}</td>
                    <td class="num"><b style="color:#fbbf24;">${p.pts}</b></td>
                  </tr>
                `).join('') : '<tr><td colspan="11" style="color:#64748b;">Play or simulate Journey matches to build player records.</td></tr>'}
              </tbody>
            </table>
          </div>
        `;
      } else if (this.tab === 'scoreboards') {
        const doneList = (S.matches as JourneyMatch[]).filter(m => {
          if (!m.res) return false;
          if (this.sbTeam !== 'ALL' && m.a !== this.sbTeam && m.b !== this.sbTeam) return false;
          if (this.sbFmt !== 'ALL' && m.fmt !== this.sbFmt) return false;
          return true;
        }).slice(-80).reverse();

        mainBodyHtml = `
          <div class="inline-flt-bar">
            <div class="inline-flt-group">
              <select class="inline-sel" data-jrn-sel="sb-team">
                <option value="ALL" ${this.sbTeam === 'ALL' ? 'selected' : ''}>ALL 12 NATIONS</option>
                ${TEAM_IDS.map(tid => `<option value="${tid}" ${this.sbTeam === tid ? 'selected' : ''}>${TEAMS[tid].name}${tid === S.team ? ' (YOU)' : ''}</option>`).join('')}
              </select>
              <div class="inline-seg">
                <button class="inline-seg-btn ${this.sbFmt === 'ALL' ? 'on' : ''}" data-jrn-sb-fmt="ALL">ALL</button>
                <button class="inline-seg-btn ${this.sbFmt === 'TEST' ? 'on' : ''}" data-jrn-sb-fmt="TEST">TEST</button>
                <button class="inline-seg-btn ${this.sbFmt === 'ODI' ? 'on' : ''}" data-jrn-sb-fmt="ODI">ODI</button>
                <button class="inline-seg-btn ${this.sbFmt === 'T20' ? 'on' : ''}" data-jrn-sb-fmt="T20">T20I</button>
              </div>
            </div>
            <span class="pc-card-note">${doneList.length} SHOWN</span>
          </div>
          <div class="pc-card">
            <div class="pc-card-head">
              <span class="pc-card-title">JOURNEY MATCH SCOREBOARDS</span>
              <span class="pc-card-note">${totDoneMatches} TOTAL COMPLETED</span>
            </div>
            <div class="cup-fix">
              ${doneList.length ? doneList.map(m => {
                const isMine = m.a === S.team || m.b === S.team;
                const iSum = (m.res?.inn || []).map((inn: any) => `${inn.isSuperOver ? `SO${inn.soRound > 1 ? inn.soRound : ''} ` : ''}${TEAMS[inn.id].short} ${inn.runs}/${inn.wk}${inn.declared ? 'd' : ''}`).join(' · ');
                const hasFull = (m.res?.inn || []).some((x: any) => (x.bat || []).length > 0);
                return `
                  <div class="fx done ${isMine ? 'me' : ''}" ${hasFull ? `data-jrn-card="${m.id}"` : ''}>
                    <span class="fn">${m.monthName} · ${m.stage}</span>
                    <span><b>${TEAMS[m.a].short}</b> vs <b>${TEAMS[m.b].short}</b> <small style="color:#94a3b8;font-weight:700;">(${iSum})</small></span>
                    <span class="fr">${m.res?.txt} ${hasFull ? `<span class="car-btn-xs ui-lbl">${uiIcon('chart', 10)} CARD</span>` : ''}</span>
                  </div>
                `;
              }).join('') : '<div style="color:#64748b;padding:12px;">No completed matches match this filter yet.</div>'}
            </div>
          </div>
        `;
      }

      root.innerHTML = renderPcShellHtml({
        teamId: S.team,
        title: `${TEAMS[S.team].name.toUpperCase()}`,
        kicker: `WORLD JOURNEY · ${S.year} (${yrDoneCnt}/${yrMatches.length})`,
        kpis: [
          { label: 'ICC OVR', val: `#${myOvrRank} (${myOvrEntry?.rating || 0})`, cls: myOvrRank <= 3 ? 'gold' : '' },
          { label: 'TEST', val: `#${myTestRank} (${S.icc[S.team].TEST.rating})` },
          { label: 'ODI / T20', val: `#${myOdiRank} / #${myT20Rank}` },
          { label: 'YEAR', val: yearDone ? `${curYear} ✔` : `${MONTH_ABBR[curRound - 1]} ${curYear}`, cls: yearDone ? 'green' : '' }
        ],
        form: myForm,
        navItems: [
          { id: 'hub', label: 'JOURNEY HUB', attr: 'data-jrn-tab' },
          { id: 'top', label: 'TOP TEAMS', count: `#${myOvrRank}`, attr: 'data-jrn-tab' },
          { id: 'schedule', label: 'SCHEDULE', count: `${myYrDone}/${myYrMatches.length}`, attr: 'data-jrn-tab' },
          { id: 'camp', label: 'TRAINING CAMP', attr: 'data-jrn-tab' },
          { id: 'leaders', label: 'LEADERS', attr: 'data-jrn-tab' },
          { id: 'scoreboards', label: 'SCOREBOARDS', count: String(totDoneMatches), attr: 'data-jrn-tab' }
        ],
        activeTab: this.tab,
        footHtml: `<button data-go="menu">MENU</button><button data-action="open-save">SAVE</button><button class="danger" data-jrn-act="reset">NEW</button>`,
        mainKicker: yearDone ? `${curYear} COMPLETE · GENERATE ${curYear + 1}` : cm ? `${cm.monthName} · ${cm.stage} · ${cm.fmt === 'T20' ? 'T20I' : cm.fmt}` : `WORLD JOURNEY ${curYear}`,
        mainBodyHtml
      });
    });
  }
};

/* ==========================================================================
   PC CONSOLE SQUAD MANAGER (LIST VIEW + SEE MORE PLAYER MODAL)
   ========================================================================== */
function squadOvr(p: Player): number {
  if (p.role === 'BWL' || p.role === 'STK') return Math.round(p.bowl * 0.72 + p.bat * 0.14 + p.pwr * 0.14);
  if (p.role === 'AR') return Math.round(p.bat * 0.44 + p.bowl * 0.36 + p.pwr * 0.20);
  return Math.round(p.bat * 0.56 + p.pwr * 0.30 + p.bowl * 0.14);
}

function renderSquadDetailModal(tid: string, roster: Player[]) {
  const modal = document.getElementById('squad-detail-modal');
  if (!modal) return;
  if (SquadDetailIdx === null || !roster[SquadDetailIdx]) {
    modal.classList.remove('on');
    modal.innerHTML = '';
    return;
  }
  const idx = SquadDetailIdx;
  const p = roster[idx];
  const rc = p.role === 'OPN' ? 'b-opn' : p.role === 'MID' ? 'b-mid' : p.role === 'AR' ? 'b-ar' : p.role === 'BWL' ? 'b-bwl' : 'b-stk';
  const ovr = squadOvr(p);
  const tierLbl = idx < 11 ? 'PLAYING XI' : (idx < 15 ? 'MATCHDAY BENCH' : 'NATIONAL RESERVES');
  const cs = AppState.allTimeStats?.[p.name];

  const barRow = (code: string, name: string, val: number, cls: 'bat' | 'bwl' | 'pwr', hint: string) => {
    const col = cls === 'bat'
      ? (val >= 85 ? '#22e5a0' : val >= 70 ? '#38bdf8' : '#94a3b8')
      : cls === 'pwr'
        ? (val >= 85 ? '#fbbf24' : val >= 70 ? '#38bdf8' : '#94a3b8')
        : (val >= 85 ? '#c084fc' : val >= 70 ? '#60a5fa' : '#94a3b8');
    return `
      <div class="sq-m-bar-row" title="${hint}">
        <span class="sq-m-code">${code}</span>
        <span class="sq-m-lbl">${name}</span>
        <div class="sq-m-track"><i style="width:${val}%;background:${col};"></i></div>
        <b class="sq-m-val" style="color:${col};">${val}</b>
      </div>
    `;
  };

  modal.innerHTML = `
    <div class="cup-modal-card sq-detail-card">
      <div class="sq-detail-head">
        <div class="sq-detail-id">
          ${shieldSVG(tid, 32)}
          <div style="min-width:0;">
            <div class="sq-detail-kicker">${TEAMS[tid].name.toUpperCase()} • ${SquadFormatTab} SQUAD • ${tierLbl} #${idx + 1}</div>
            <h3>${p.name}</h3>
          </div>
        </div>
        <div class="sq-detail-badges">
          <span class="badge ${rc}">${p.role}</span>
          <span class="sq-ovr-pill">OVR ${ovr}</span>
          <button class="btn btn-dark btn-sm" data-action="squad-close-detail">${uiIcon('close', 11)}</button>
        </div>
      </div>

      <div class="sq-detail-core">
        <div><small>BATTING</small><b>${p.bat}</b></div>
        <div><small>BOWLING</small><b>${p.bowl}</b></div>
        <div><small>POWER</small><b>${p.pwr}</b></div>
        <div><small>CAREER RUNS</small><b>${cs ? cs.runs : 0}</b></div>
        <div><small>CAREER WKTS</small><b>${cs ? cs.wkts : 0}</b></div>
      </div>

      <div class="sq-detail-cols">
        <div class="sq-detail-col">
          <div class="sq-detail-col-h bat">BATTING &amp; POWER</div>
          ${barRow('BAT', 'Batting Skill', p.bat, 'bat', 'Direct batting duel against Bowler BWL rating')}
          ${barRow('PWR', 'Hitting Power', p.pwr, 'pwr', 'Boosts 4s & 6s scoring rate on attacking shots')}
        </div>
        <div class="sq-detail-col">
          <div class="sq-detail-col-h bwl">BOWLING RATING</div>
          ${barRow('BWL', 'Bowling Skill', p.bowl, 'bwl', 'Direct bowling duel against Batter BAT rating')}
        </div>
      </div>

      <div class="sq-detail-foot">
        <button class="btn btn-dark btn-sm" data-action="squad-detail-nav" data-dir="-1">${uiIcon('back', 11)} PREV</button>
        <button class="btn btn-dark btn-sm" data-action="squad-detail-nav" data-dir="1">NEXT</button>
        <button class="btn btn-blue btn-sm" style="margin-left:auto;" data-action="squad-detail-swap" data-pidx="${idx}">${uiIcon('swap', 11)} SELECT TO SWAP</button>
        <button class="btn btn-green btn-sm" data-action="squad-close-detail">DONE</button>
      </div>
    </div>
  `;
  modal.classList.add('on');
}

function squadPlayerRow(p: Player, idx: number) {
  const sel = SquadSel === idx;
  const rc = p.role === 'OPN' ? 'b-opn' : p.role === 'MID' ? 'b-mid' : p.role === 'AR' ? 'b-ar' : p.role === 'BWL' ? 'b-bwl' : 'b-stk';
  const ovr = squadOvr(p);
  const slotCls = idx < 11 ? 'xi' : (idx < 15 ? 'bench' : 'pool');
  return `
    <tr class="sq-tr ${sel ? 'sel' : ''}">
      <td class="num"><span class="sq-pos-tag ${slotCls}">#${idx + 1}</span></td>
      <td class="sq-td-name">
        <div class="sq-name-cell">
          <b class="sq-pname" data-action="squad-see-more" data-pidx="${idx}">${p.name}</b>
        </div>
      </td>
      <td><span class="badge ${rc}">${p.role}</span></td>
      <td class="num sq-ovr-cell">${ovr}</td>
      <td class="num sq-val-bat">${p.bat}</td>
      <td class="num sq-val-bwl">${p.bowl}</td>
      <td class="num">${p.pwr}</td>
      <td class="sq-td-acts">
        <button class="sq-row-btn ${sel ? 'sel' : ''}" data-action="squad-swap" data-pidx="${idx}">
          ${sel ? 'CANCEL' : (SquadSel !== null ? 'HERE' : 'SWAP')}
        </button>
        <button class="sq-row-btn see" data-action="squad-see-more" data-pidx="${idx}">SEE MORE</button>
      </td>
    </tr>
  `;
}

function renderSquads() {
  const root = document.getElementById('squads-root');
  if (!root) return;

  const tid = AppState.squadTab;
  const roster = getRoster(tid, SquadFormatTab);
  const xi = roster.slice(0, 11).map((p, i) => ({ p, idx: i })).filter(it => SquadRoleFilter === 'ALL' || it.p.role === SquadRoleFilter);
  const bench = roster.slice(11, 15).map((p, i) => ({ p, idx: 11 + i })).filter(it => SquadRoleFilter === 'ALL' || it.p.role === SquadRoleFilter);
  const pool = roster.slice(15).map((p, i) => ({ p, idx: 15 + i })).filter(it => SquadRoleFilter === 'ALL' || it.p.role === SquadRoleFilter);

  const sectionRows = (title: string, badge: string, color: string, items: { p: Player; idx: number }[]) => {
    if (!items.length) return '';
    return `
      <tr class="sq-sec-tr"><td colspan="8" style="color:${color};"><span>${title}</span><small>${badge}</small></td></tr>
      ${items.map(it => squadPlayerRow(it.p, it.idx)).join('')}
    `;
  };

  root.innerHTML = `
    <div class="pc-shell sq-pc-shell">
      <aside class="pc-sidebar sq-sidebar">
        <div class="pc-side-brand">
          ${shieldSVG(tid, 28)}
          <div class="pc-side-brand-meta">
            <div class="pc-side-title">${TEAMS[tid].name}</div>
            <div class="pc-side-kicker">${SquadFormatTab} SQUAD • ${roster.length} PLAYERS</div>
          </div>
        </div>

        <div class="sq-side-fmt">
          <button class="sq-sfmt-btn ${SquadFormatTab === 'T20' ? 'on-t20' : ''}" data-action="squad-fmt" data-sqfmt="T20">T20 XI</button>
          <button class="sq-sfmt-btn ${SquadFormatTab === 'TEST' ? 'on-test' : ''}" data-action="squad-fmt" data-sqfmt="TEST">TEST XI</button>
        </div>

        <div class="sq-side-acts">
          <button data-action="auto-order-squad" title="Order Playing XI by role">${uiIcon('sparkles', 10)} ORDER</button>
          <button data-action="auto-best-xi" title="Pick best XI for format">${uiIcon('bolt', 10)} BEST XI</button>
          <button data-action="reset-team-roster" title="Restore default squad">${uiIcon('refresh', 10)} RESET</button>
        </div>

        <div class="sq-side-label">FILTER ROLE</div>
        <div class="sq-side-roles">
          ${(['ALL', 'OPN', 'MID', 'AR', 'BWL', 'STK'] as const).map(r => `
            <button class="sq-rbtn ${SquadRoleFilter === r ? 'on' : ''}" data-action="squad-role-filter" data-role="${r}">${r}</button>
          `).join('')}
        </div>

        <div class="sq-side-label">TEAMS (${TEAM_IDS.length})</div>
        <div class="sq-team-list">
          ${TEAM_IDS.map(id => `
            <button class="sq-team-btn ${tid === id ? 'on' : ''}" data-action="squad-tab" data-tid="${id}">
              <span class="sq-tdot" style="background:linear-gradient(135deg,${TEAMS[id].c1},${TEAMS[id].c2});"></span>
              <b>${TEAMS[id].short}</b>
              <small>${TEAMS[id].name}</small>
            </button>
          `).join('')}
        </div>

        <div class="pc-side-foot">
          <button data-go="menu">MAIN MENU</button>
          <button data-go="lab">LAB</button>
        </div>
      </aside>

      <main class="pc-main sq-main">
        ${SquadSel !== null && roster[SquadSel] ? `
          <div class="swap-banner">
            <span class="ui-lbl">${uiIcon('swap', 11)} Selected <b>#${SquadSel + 1} ${roster[SquadSel].name}</b> (${roster[SquadSel].role}) — Click <b>HERE</b> on any player row to swap</span>
            <button class="btn btn-dark btn-sm" data-action="squad-cancel-swap">CANCEL</button>
          </div>
        ` : `
          <div class="sq-top-strip">
            <span><b>${TEAMS[tid].name.toUpperCase()}</b> · ${SquadFormatTab} DEPTH CHART (#1–#11 PLAYING XI, #12–#15 BENCH, #16+ POOL)</span>
            <small>CLICK <b>SWAP</b> TO MOVE POSITIONS · CLICK <b>SEE MORE</b> FOR FULL PLAYER DETAILS</small>
          </div>
        `}
        <div class="sq-table-wrap">
          <table class="tbl sq-tbl">
            <thead>
              <tr>
                <th class="num">#</th>
                <th>PLAYER</th>
                <th>ROLE</th>
                <th class="num">OVR</th>
                <th class="num">BAT</th>
                <th class="num">BWL</th>
                <th class="num">PWR</th>
                <th style="text-align:right;">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              ${sectionRows(`PLAYING XI (#1–#11)`, `${xi.length} SHOWN`, SquadFormatTab === 'TEST' ? '#38bdf8' : '#34d399', xi)}
              ${sectionRows(`MATCHDAY BENCH (#12–#15)`, `${bench.length} SHOWN`, '#fbbf24', bench)}
              ${sectionRows(`NATIONAL RESERVES (#16+)`, `${pool.length} SHOWN`, '#7dd3fc', pool)}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  `;

  renderSquadDetailModal(tid, roster);
}

function autoOrderSquad() {
  const tid = AppState.squadTab;
  const roster = getRoster(tid, SquadFormatTab);
  const xi = roster.slice(0, 11);
  const rest = roster.slice(11);
  const rank: Record<string, number> = { OPN: 1, MID: 2, AR: 3, BWL: 4, STK: 5 };
  xi.sort((a, b) => (rank[a.role] - rank[b.role]) || (b.bat - a.bat));
  AppState.formatRosters[tid][SquadFormatTab] = [...xi, ...rest];
  SquadSel = null;
  SquadDetailIdx = null;
  saveState(true);
  renderSquads();
  showToast(`Ordered ${TEAMS[tid].short} ${SquadFormatTab} XI by role!`);
}

function autoBuildBestXI() {
  const tid = AppState.squadTab;
  const roster = getRoster(tid, SquadFormatTab);
  const pickBest = (list: Player[], fn: (p: Player) => number, count: number, used: Set<string>) => {
    const chosen: Player[] = [];
    const sorted = [...list].filter(p => !used.has(p.name)).sort((a, b) => fn(b) - fn(a));
    for (const p of sorted) {
      if (chosen.length >= count) break;
      chosen.push(p); used.add(p.name);
    }
    return chosen;
  };
  const used = new Set<string>();
  const batScore = (p: Player) => SquadFormatTab === 'T20' ? (p.bat * 0.6 + p.pwr * 0.4) : p.bat;
  const opns = pickBest(roster.filter(p => p.role === 'OPN'), batScore, 2, used);
  const mids = pickBest(roster.filter(p => p.role === 'MID'), batScore, 3, used);
  const ars = pickBest(roster.filter(p => p.role === 'AR'), p => p.bat * 0.55 + p.bowl * 0.55, 2, used);
  const bwls = pickBest(roster.filter(p => p.role === 'BWL' || p.role === 'STK' || p.role === 'AR'), p => p.bowl, 4, used);
  let xi = [...opns, ...mids, ...ars, ...bwls];
  while (xi.length < 11) {
    const extra = roster.find(p => !used.has(p.name));
    if (!extra) break;
    xi.push(extra); used.add(extra.name);
  }
  const rest = roster.filter(p => !used.has(p.name));
  AppState.formatRosters[tid][SquadFormatTab] = [...xi, ...rest];
  SquadSel = null;
  SquadDetailIdx = null;
  saveState(true);
  renderSquads();
  showToast(`Auto-selected Best ${TEAMS[tid].short} ${SquadFormatTab} XI!`);
}

function resetTeamRoster() {
  const tid = AppState.squadTab;
  const base = SquadFormatTab === 'TEST' ? TEAMS[tid].testPlayers : TEAMS[tid].players;
  AppState.formatRosters[tid][SquadFormatTab] = JSON.parse(JSON.stringify(base));
  SquadSel = null;
  SquadDetailIdx = null;
  saveState(true);
  renderSquads();
  showToast(`Reset ${TEAMS[tid].short} ${SquadFormatTab} XI to 2026 default!`);
}

/* ==========================================================================
   IN-GAME HELP & MECHANICS GUIDE VIEW (#view-help)
   ========================================================================== */
function renderHelp() {
  const root = document.getElementById('help-root');
  if (!root) return;

  const navItems: { id: typeof HelpTab; label: string; badge: string }[] = [
    { id: 'calc', label: 'HOW IT CALCULATES', badge: 'BAT/BWL/PWR' },
    { id: 'attrs', label: 'PLAYER RATINGS', badge: '3 CORE' },
    { id: 'engine', label: 'SHOTS & EYE-IN', badge: 'LIVE' },
    { id: 'modes', label: 'MODES, DRAFT & ONLINE', badge: 'ALL' }
  ];

  const statRow = (code: string, name: string, color: string, effect: string, bestShots: string) => `
    <div class="help-stat-card">
      <div class="hsc-top">
        <span class="hsc-code" style="border-color:${color};color:${color};">${code}</span>
        <b>${name}</b>
        <small>${bestShots}</small>
      </div>
      <p>${effect}</p>
    </div>
  `;

  const calcCard = (step: string, title: string, color: string, formula: string, details: string) => `
    <div class="help-calc-card">
      <div class="hcc-top">
        <span class="hsc-code" style="border-color:${color};color:${color};">${step}</span>
        <b>${title}</b>
      </div>
      <div class="hcc-eq">${formula}</div>
      <p>${details}</p>
    </div>
  `;

  let bodyHtml = '';
  if (HelpTab === 'calc') {
    bodyHtml = `
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title">CLASSIC BAT • BOWL • POWER ENGINE CALCULATION</span>
          <span class="pc-card-note">CLEAN &amp; BALANCED • SAME MATH IN LIVE &amp; LAB</span>
        </div>
        <div class="help-note-box" style="margin-bottom:8px;">
          <b>DIRECT 3-STAT SYSTEM:</b> No bowler-vs-batter comparison. Bowler <b>BWL</b> directly raises live <b>OUT %</b> (up to <b>+50%</b> at 100), while Batter <b>BAT</b> scales extra OUT risk down to <b>+0% at 100</b> (every 2 rating = -1% OUT) and <b>PWR + Eye-In</b> drive scoring and boundaries.
        </div>
        <div class="help-grid-2">
          ${calcCard(
            '01 • BOWLER',
            'DIRECT OUT % BOOST (UP TO +50%)',
            '#fb7185',
            'BowlOutMult = 1 + (BWL / 100) × 0.50',
            'Bowler rating scales live wicket chances directly with no batter comparison: <b>50 BWL = +25% OUT</b>, <b>80 BWL = +40% OUT</b>, and <b>100 BWL = +50% OUT</b>.'
          )}
          ${calcCard(
            '02 • BATTER',
            'DIRECT OUT % SCALING (2 BAT = 1%)',
            '#34d399',
            'BatOutMult = 1 + ((100 - BAT) / 100) × 0.50',
            'Every <b>2 BAT rating</b> reduces extra wicket chance by <b>1%</b>: <b>100 BAT = +0% OUT</b>, <b>90 BAT = +5% OUT</b>, and <b>50 BAT = +25% OUT</b>. Repeating attacking shots adds +8% risk.'
          )}
          ${calcCard(
            '03 • POWER',
            '4s & 6s BOUNDARY SCORING',
            '#fbbf24',
            'BoundMult = clamp(1 + BatForm/75 + (PWR - 65)/135, 0.30, 1.70)',
            'High <b>PWR</b> and <b>BAT + Eye-In</b> convert dot balls into <b>4s</b> and <b>6s</b> on SMASH and LOFT shots without comparing against the bowler.'
          )}
          ${calcCard(
            '04 • ROTATE',
            'BALANCED BOWLER ROTATION',
            '#38bdf8',
            'Score = (BWL × 0.25) - (OversBowled × 5)',
            'Your top 5–6 bowling options rotate naturally across overs while respecting the 4-over limit in T20s and sharing workloads evenly in Tests.'
          )}
        </div>
      </div>
    `;
  } else if (HelpTab === 'attrs') {
    bodyHtml = `
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title">3 CORE PLAYER ATTRIBUTES (10–100)</span>
          <span class="pc-card-note">CLEAR &amp; TRANSPARENT</span>
        </div>
        <div class="help-grid-2">
          ${statRow('BAT', 'BATTING SKILL', '#34d399', 'Controls the batter’s own wicket defense and reduces dot balls as Eye-In builds.', 'ALL SHOTS')}
          ${statRow('BWL', 'BOWLING SKILL', '#c084fc', 'Directly increases live OUT chances by up to +50% at 100 rating with no batter comparison.', 'WICKETS &amp; THREAT')}
          ${statRow('PWR', 'SHOT POWER', '#fbbf24', 'Boosts boundary conversion for 4s and 6s and raises expected runs per ball on aggressive strokes.', 'SMASH &amp; LOFT')}
        </div>
      </div>
    `;
  } else if (HelpTab === 'engine') {
    bodyHtml = `
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title">SHOT SELECTION &amp; EYE-IN MOMENTUM</span>
          <span class="pc-card-note">LIVE PROBABILITIES ON EVERY SHOT CARD</span>
        </div>
        <div class="help-grid-2">
          ${statRow('1 • STOP', 'DEFENSIVE BLOCK', '#94a3b8', 'Safest shot (+8 Eye-In, base floor 0.9% T20 / 0.45% Test) with crisp single/two rotation while settling.', 'EYE +8 • SAFE')}
          ${statRow('2 • PUSH', 'GAP ROTATION', '#38bdf8', 'Rotates strike smoothly for 1s, 2s, 3s &amp; occasional 4s (+5 Eye-In, low dot rates across all formats).', 'EYE +5 • ROTATE')}
          ${statRow('3 • SMASH / DRIVE', 'BALANCED ATTACK', '#34d399', 'Targets gaps &amp; boundary 4s (+2 Eye-In) with only 5% down to 1% dot chance scaling with player PWR.', 'EYE +2 • 1-5% DOTS')}
          ${statRow('4 • LOFT / ADVANCE', 'AERIAL POWER HIT', '#fbbf24', 'Zero dot balls (0s completely removed) and maximum 4s &amp; 6s potential (-3 Eye-In). Repeating attacking shots adds +8% wicket risk.', 'EYE -3 • NO 0s')}
        </div>
        <div class="help-note-box">
          <b>LIVE MOMENTUM (EYE-IN &amp; FORM):</b> Batters start around 10 Eye-In. Playing <b>STOP/PUSH</b> settles you toward 100 Eye-In, lifting Form from -10 up to +14 to strengthen your own defense and scoring.
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="pc-card">
        <div class="pc-card-head">
          <span class="pc-card-title">GAME MODES, MATCHUP LAB, DRAFT &amp; ONLINE</span>
          <span class="pc-card-note">CONSOLE SUITE</span>
        </div>
        <div class="help-grid-2">
          ${statRow('MATCHUP LAB', 'BATTER VS BOWLER SIM', '#22d3ee', 'Pick any Batter vs any Bowler (International or Franchise), adjust Eye-In &amp; Format, inspect exact Out/0/1/2/3/4/6 %, and run 100-ball trials.', 'MAIN MENU LAB')}
          ${statRow('QUICK & CUPS', 'EXHIBITION, WC & WTC', '#34d399', 'Pick any 12 nations for 5/10/20 Overs or 5-Day Test, and manage Training Camp recovery/boosts across T20 WC &amp; WTC.', 'T20 • TEST')}
          ${statRow('LEAGUES', 'IPL 2026 • PSL 11 • BBL 15', '#4ade80', 'Play with Official Squads or run the 3-Phase Retention → Direct Signing → Snake Draft with Purse &amp; Overseas limits.', '3-PHASE DRAFT')}
          ${statRow('WORLD JOURNEY', 'JAN 2027+ & TOP TEAMS', '#38bdf8', 'Pick a starter nation from Jan 2027, play or sim random Test, ODI &amp; T20I series year by year, and climb the official ICC Ratings on the TOP TEAMS tab.', 'ICC RATINGS')}
          ${statRow('ONLINE ROOMS', 'MULTIPLAYER LEAGUE & VOICE', '#c084fc', 'Host private codes for friends to join leagues/tournaments, draft live together, chat via built-in Voice icons, play H2H matches, or rejoin anytime by exact name.', 'PRIVATE CODE')}
          ${statRow('SQUADS & SAVES', 'PC LIST & SEE MORE MODAL', '#94a3b8', 'View full squad tables with BAT/BWL/PWR/OVR, click SEE MORE for career stats &amp; ratings, swap positions, or export JSON/HTML backups.', 'EXPORT / RESTORE')}
        </div>
      </div>
    `;
  }

  root.innerHTML = `
    <div class="pc-shell help-shell">
      <aside class="pc-sidebar">
        <div class="pc-side-brand">
          ${uiIcon('book', 24)}
          <div class="pc-side-brand-meta">
            <div class="pc-side-title">GAME GUIDE</div>
            <div class="pc-side-kicker">MECHANICS &amp; RATINGS</div>
          </div>
        </div>
        <div class="pc-nav-list">
          ${navItems.map(n => `
            <button class="pc-nav-btn ${HelpTab === n.id ? 'on' : ''}" data-action="help-tab" data-helptab="${n.id}">
              <span>${n.label}</span>
              <span class="pc-nav-cnt">${n.badge}</span>
            </button>
          `).join('')}
        </div>
        <div class="pc-side-foot">
          <button data-go="menu">MAIN MENU</button>
          <button data-go="lab">MATCHUP LAB</button>
        </div>
      </aside>
      <main class="pc-main">
        ${bodyHtml}
      </main>
    </div>
  `;
}

/* ==========================================================================
   MATCHUP LAB VIEW (#view-lab) — CLEAN BATTER VS BOWLER ODDS ANALYZER
   ========================================================================== */
function getLabRoster(tid: string): any[] {
  if (TEAMS[tid]) return getRoster(tid, LabState.fmt);
  const lt = (ALL_LEAGUE_TEAMS as Record<string, any>)[tid];
  if (lt && Array.isArray(lt.officialSquad)) {
    return lt.officialSquad.map((id: string) => ALL_LEAGUE_PLAYERS_BY_ID[id]).filter(Boolean);
  }
  return getRoster(TEAM_IDS[0], LabState.fmt);
}

function runLabSampleSim() {
  const batList = getLabRoster(LabState.batTeam);
  const bowlList = getLabRoster(LabState.bowlTeam);
  const batter = batList[Math.max(0, Math.min(batList.length - 1, LabState.batIdx))] || batList[0];
  const bowler = bowlList[Math.max(0, Math.min(bowlList.length - 1, LabState.bowlIdx))] || bowlList[0];
  const activeModel = LabState.fmt === 'TEST' ? TEST_SHOT_MODEL : LIMITED_SHOT_MODEL;
  const activeShots = LabState.fmt === 'TEST' ? TEST_SHOTS : LIMITED_SHOTS;
  const recent = LabState.repeatAgg ? ['LOFT', 'SMASH', 'ADVANCE'] : [];

  const out: Record<string, { runs: number; wkts: number; fours: number; sixes: number; dots: number }> = {};
  for (const key of Object.keys(activeShots)) {
    const pr = calcShotProbs(key, { ...batter, eyeIn: LabState.eyeIn }, bowler, activeModel, recent);
    let runs = 0, wkts = 0, fours = 0, sixes = 0, dots = 0;
    for (let i = 0; i < 100; i++) {
      if (Math.random() < pr.pOut) {
        wkts++;
      } else {
        const r = Math.random();
        let acc = 0;
        let scored = 0;
        for (const k of [0, 1, 2, 3, 4, 6]) {
          acc += pr.cond[k] || 0;
          if (r <= acc) { scored = k; break; }
        }
        runs += scored;
        if (scored === 0) dots++;
        else if (scored === 4) fours++;
        else if (scored === 6) sixes++;
      }
    }
    out[key] = { runs, wkts, fours, sixes, dots };
  }
  LabState.trialRuns = out;
  renderLab();
}

function renderLab() {
  const root = document.getElementById('lab-root');
  if (!root) return;

  const batList = getLabRoster(LabState.batTeam);
  const bowlList = getLabRoster(LabState.bowlTeam);
  if (LabState.batIdx >= batList.length) LabState.batIdx = 0;
  if (LabState.bowlIdx >= bowlList.length) LabState.bowlIdx = Math.max(0, bowlList.length - 3);

  const batter = batList[LabState.batIdx] || batList[0];
  const bowler = bowlList[LabState.bowlIdx] || bowlList[0];

  const activeModel = LabState.fmt === 'TEST' ? TEST_SHOT_MODEL : LIMITED_SHOT_MODEL;
  const activeShots = LabState.fmt === 'TEST' ? TEST_SHOTS : LIMITED_SHOTS;
  const recent = LabState.repeatAgg ? ['LOFT', 'SMASH', 'ADVANCE'] : [];

  const leagueIds = Object.keys(ALL_LEAGUE_TEAMS);
  const teamOpts = (selId: string) => `
    <optgroup label="INTERNATIONAL TEAMS">
      ${TEAM_IDS.map(id => `<option value="${id}" ${id === selId ? 'selected' : ''}>${TEAMS[id].short} · ${TEAMS[id].name}</option>`).join('')}
    </optgroup>
    <optgroup label="FRANCHISE SQUADS (IPL / PSL / BBL)">
      ${leagueIds.map(id => `<option value="${id}" ${id === selId ? 'selected' : ''}>${ALL_LEAGUE_TEAMS[id].short} · ${ALL_LEAGUE_TEAMS[id].name}</option>`).join('')}
    </optgroup>
  `;

  const shotResults = Object.entries(activeShots).map(([key, def]) => {
    const pr = calcShotProbs(key, { ...batter, eyeIn: LabState.eyeIn }, bowler, activeModel, recent);
    const live = 1 - pr.pOut;
    const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
    const r1 = (pr.cond[1] || 0) * live;
    const r2 = (pr.cond[2] || 0) * live;
    const r3 = (pr.cond[3] || 0) * live;
    const sr = Math.round(Number(pr.rpb) * 100);
    const sim = LabState.trialRuns?.[key];
    return {
      key,
      def,
      pr,
      outP: pr.pOut * 100,
      dotP: pr.pDot * 100,
      runP: pr.pRun * 100,
      fourP: pr.pFour * 100,
      sixP: pr.pSix * 100,
      outTxt: pct(pr.pOut),
      dotTxt: pct(pr.pDot),
      runTxt: pct(pr.pRun),
      r1Txt: pct(r1),
      r2Txt: pct(r2),
      r3Txt: pct(r3),
      fourTxt: pct(pr.pFour),
      sixTxt: pct(pr.pSix),
      sr,
      sim
    };
  });

  const bowlBoostPct = ((Math.max(0, Math.min(100, Number(bowler.bowl ?? 50))) / 100) * 50).toFixed(1);
  const batOutAddPct = (((100 - Math.max(0, Math.min(100, Number(batter.bat ?? 55)))) / 100) * 50).toFixed(1);

  root.innerHTML = `
    <div class="pc-shell lab-shell">
      <aside class="pc-sidebar lab-sidebar">
        <div class="pc-side-brand">
          ${uiIcon('target', 22)}
          <div class="pc-side-brand-meta">
            <div class="pc-side-title">MATCHUP LAB</div>
            <div class="pc-side-kicker">BAT • BOWL • PWR ODDS</div>
          </div>
        </div>

        <div class="sq-side-label">FORMAT MODEL</div>
        <div class="sq-side-fmt">
          <button class="sq-sfmt-btn ${LabState.fmt === 'T20' ? 'on-t20' : ''}" data-action="lab-fmt" data-fmt="T20">T20 / LOI</button>
          <button class="sq-sfmt-btn ${LabState.fmt === 'TEST' ? 'on-test' : ''}" data-action="lab-fmt" data-fmt="TEST">TEST</button>
        </div>

        <div class="sq-side-label">EYE-IN &amp; SHOT STREAK</div>
        <div class="lab-seg-3">
          ${([0, 15, 30] as const).map(e => `
            <button class="${LabState.eyeIn === e ? 'on' : ''}" data-action="lab-eye" data-eye="${e}">EYE +${e}</button>
          `).join('')}
        </div>
        <div class="sq-side-fmt">
          <button class="sq-sfmt-btn ${!LabState.repeatAgg ? 'on-t20' : ''}" data-action="lab-repeat" data-rep="0">FRESH</button>
          <button class="sq-sfmt-btn ${LabState.repeatAgg ? 'on-test' : ''}" data-action="lab-repeat" data-rep="1">REPEATED</button>
        </div>

        <div class="lab-neutral-box">
          <b>DIRECT 3-STAT ENGINE</b>
          <span>Bowler BWL adds +0–50% OUT. Batter BAT scales OUT inversely (100 = +0%, 90 = +5%, 50 = +25%; 2 rating = 1% reduction), while PWR &amp; Eye-In drive boundaries.</span>
        </div>

        <div class="pc-side-foot">
          <button data-action="lab-swap-teams">SWAP TEAMS</button>
          <button data-go="menu">MENU</button>
        </div>
      </aside>

      <main class="pc-main lab-main">
        <div class="lab-pick-grid">
          <div class="lab-pick-card bat">
            <div class="lab-pk-head">
              <span class="badge b-mid">BATTER</span>
              <select class="lab-sel" data-lab-sel="bat-team">${teamOpts(LabState.batTeam)}</select>
            </div>
            <select class="lab-sel player" data-lab-sel="bat-player">
              ${batList.map((pl, idx) => `<option value="${idx}" ${idx === LabState.batIdx ? 'selected' : ''}>#${idx + 1} ${pl.name} (${pl.role} · BAT ${pl.bat} / PWR ${pl.pwr})</option>`).join('')}
            </select>
            <div class="lab-attr-strip bat">
              <span>BAT <b>${batter.bat}</b></span>
              <span>OUT MOD <b>+${batOutAddPct}%</b></span>
              <span>PWR <b>${batter.pwr}</b></span>
              <span>EYE <b>+${LabState.eyeIn}</b></span>
            </div>
          </div>

          <div class="lab-pick-card bwl">
            <div class="lab-pk-head">
              <span class="badge b-bwl">BOWLER</span>
              <select class="lab-sel" data-lab-sel="bowl-team">${teamOpts(LabState.bowlTeam)}</select>
            </div>
            <select class="lab-sel player" data-lab-sel="bowl-player">
              ${bowlList.map((pl, idx) => `<option value="${idx}" ${idx === LabState.bowlIdx ? 'selected' : ''}>#${idx + 1} ${pl.name} (${pl.role} · BWL ${pl.bowl})</option>`).join('')}
            </select>
            <div class="lab-attr-strip bwl">
              <span>BWL <b>${bowler.bowl}</b></span>
              <span>OUT BOOST <b>+${bowlBoostPct}%</b></span>
              <span>PWR <b>${bowler.pwr}</b></span>
            </div>
          </div>
        </div>

        <div class="lab-matrix-card">
          <div class="lab-matrix-head">
            <span>
              ${batter.name} (BAT ${batter.bat} · <b style="color:#34d399;">+${batOutAddPct}% OUT</b> · PWR ${batter.pwr}) VS ${bowler.name} (BWL ${bowler.bowl} · <b style="color:#fb7185;">+${bowlBoostPct}% OUT</b>)
            </span>
            <button class="btn btn-blue btn-sm" data-action="lab-sim-100">${uiIcon('bolt', 11)} SIM 100 BALLS / SHOT</button>
          </div>
          <div class="lab-table-wrap">
            <table class="tbl lab-tbl">
              <thead>
                <tr>
                  <th>SHOT</th>
                  <th class="num">PWR</th>
                  <th class="num col-out">OUT %</th>
                  <th class="num">DOT (0)</th>
                  <th class="num">1 RUN</th>
                  <th class="num">2 RUNS</th>
                  <th class="num">3 RUNS</th>
                  <th class="num col-4">FOUR (4)</th>
                  <th class="num col-6">SIX (6)</th>
                  <th class="num">RPB / SR</th>
                  <th style="width:150px;">DISTRIBUTION</th>
                </tr>
              </thead>
              <tbody>
                ${shotResults.map(r => `
                  <tr>
                    <td>
                      <div class="lab-shot-cell">
                        <span class="lab-sk">${r.def.key}</span>
                        <b>${r.def.name}</b>
                      </div>
                    </td>
                    <td class="num">${r.pr.shotPwr}</td>
                    <td class="num col-out"><b>${r.outTxt}</b></td>
                    <td class="num">${r.dotTxt}</td>
                    <td class="num">${r.r1Txt}</td>
                    <td class="num">${r.r2Txt}</td>
                    <td class="num">${r.r3Txt}</td>
                    <td class="num col-4"><b>${r.fourTxt}</b></td>
                    <td class="num col-6"><b>${r.sixTxt}</b></td>
                    <td class="num lab-rpb"><b>${r.pr.rpb}</b> <small>(${r.sr})</small></td>
                    <td>
                      <div class="lab-dist-bar" title="Red=Out · Slate=Dot · Sky=1-3 · Green=4 · Gold=6">
                        <i style="width:${r.outP.toFixed(1)}%;background:#ef4444;"></i>
                        <i style="width:${r.dotP.toFixed(1)}%;background:#475569;"></i>
                        <i style="width:${r.runP.toFixed(1)}%;background:#38bdf8;"></i>
                        <i style="width:${r.fourP.toFixed(1)}%;background:#10b981;"></i>
                        <i style="width:${r.sixP.toFixed(1)}%;background:#f59e0b;"></i>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${LabState.trialRuns ? `
            <div class="lab-sim-strip">
              ${shotResults.map(r => r.sim ? `
                <div class="lab-sim-pill">
                  <b>${r.def.name}:</b>
                  <span>${r.sim.runs}r / ${r.sim.wkts}w</span>
                  <small>${r.sim.fours}×4 · ${r.sim.sixes}×6 · ${r.sim.dots}•</small>
                </div>
              ` : '').join('')}
            </div>
          ` : `
            <div class="lab-legend">
              <span><i style="background:#ef4444;"></i> OUT</span>
              <span><i style="background:#475569;"></i> DOT (0)</span>
              <span><i style="background:#38bdf8;"></i> RUNS (1–3)</span>
              <span><i style="background:#10b981;"></i> FOUR (4)</span>
              <span><i style="background:#f59e0b;"></i> SIX (6)</span>
              <span style="margin-left:auto;color:#7dd3fc;">Live calculation via classic BAT / BWL / PWR engine</span>
            </div>
          `}
        </div>
      </main>
    </div>
  `;
}

/* ==========================================================================
   LEADERBOARDS VIEW
   ========================================================================== */
function renderLeaders() {
  const arr = Object.values(AppState.allTimeStats || {});
  const empty = `<tr><td colspan="4" style="color:#64748b;">Play matches to build all-time stats</td></tr>`;
  const bat = [...arr].filter(p => p.runs > 0).sort((a, b) => b.runs - a.runs).slice(0, 12);
  const bowl = [...arr].filter(p => p.wkts > 0).sort((a, b) => b.wkts - a.wkts).slice(0, 12);
  const mvp = [...arr].sort((a, b) => (b.runs + b.wkts * 25) - (a.runs + a.wkts * 25)).slice(0, 12);

  const sumEl = document.getElementById('lb-journey-summary');
  if (sumEl) {
    const totR = arr.reduce((s, p) => s + (p.runs || 0), 0);
    const totW = arr.reduce((s, p) => s + (p.wkts || 0), 0);
    sumEl.textContent = arr.length ? `${arr.length} Players · ${totR} Runs · ${totW} Wkts` : 'Play matches to populate records';
  }

  document.getElementById('lb-bat')!.innerHTML = bat.length ? bat.map((p, i) => `
    <tr><td>${i + 1}</td><td>${p.name} <small style="color:#64748b;">${p.team}</small></td><td class="num" style="color:#94a3b8;">${p.wkts || 0}</td><td class="num" style="color:#fbbf24;"><b>${p.runs}</b></td></tr>
  `).join('') : empty;
  document.getElementById('lb-bowl')!.innerHTML = bowl.length ? bowl.map((p, i) => `
    <tr><td>${i + 1}</td><td>${p.name} <small style="color:#64748b;">${p.team}</small></td><td class="num" style="color:#94a3b8;">${p.runs || 0}</td><td class="num" style="color:#c084fc;"><b>${p.wkts}</b></td></tr>
  `).join('') : empty;
  document.getElementById('lb-mvp')!.innerHTML = mvp.length ? mvp.map((p, i) => `
    <tr><td>${i + 1}</td><td>${p.name} <small style="color:#64748b;">${p.team}</small></td><td class="num" style="color:#94a3b8;">${p.runs || 0}/${p.wkts || 0}</td><td class="num" style="color:#34d399;"><b>${p.runs + p.wkts * 25}</b></td></tr>
  `).join('') : empty;
}

/* ==========================================================================
   ONLINE MATCHMAKING & PRIVATE ROOM + VOICE (PEERJS)
   ========================================================================== */
const ON: any = {
  room: null, host: false, me: null, opp: null,
  seq: 0, pending: null, quick: false,
  buf: [] as any[],
  clear() {
    this.room = null; this.host = false; this.me = null; this.opp = null;
    this.seq = 0; this.pending = null; this.quick = false; this.buf = [];
  }
};

let privPeer: any = null;
let privConn: any = null;
let voiceCall: any = null;
let localStream: MediaStream | null = null;
let remoteAudio: HTMLAudioElement | null = null;
let voiceMuted = false;

const QM: any = {
  state: 'idle',
  peer: null,
  conn: null,
  tm: null
};

function qmStatus(txt: string, ok = false) {
  const el = document.getElementById('qm-status');
  if (el) { el.textContent = txt; el.classList.toggle('ok', ok); }
}

function qmButtons(searching: boolean) {
  const f = document.getElementById('qm-find');
  const c = document.getElementById('qm-cancel');
  if (f) f.style.display = searching ? 'none' : 'block';
  if (c) c.style.display = searching ? 'block' : 'none';
  syncInvolved();
  renderQuickLobby();
}

function qmStop() {
  clearTimeout(QM.tm);
  try { if (QM.conn) QM.conn.close(); } catch { /* ignore */ }
  try { if (QM.peer) QM.peer.destroy(); } catch { /* ignore */ }
  QM.conn = null; QM.peer = null; QM.state = 'idle';
}

function qmIdle(msg: string) {
  qmStop();
  qmButtons(false);
  qmStatus(msg);
}

function olStatus(txt: string, ok = false) {
  const el = document.getElementById('ol-status');
  if (el) { el.textContent = txt; el.classList.toggle('ok', ok); }
}

function updateVoiceUI() {
  const live = !!localStream;
  document.querySelectorAll('.voice-row').forEach(r => r.classList.toggle('live', live));
  document.querySelectorAll('.voice-join-btn').forEach(b => {
    b.innerHTML = live ? `${uiIcon('micOff', 11)} LEAVE VOICE` : `${uiIcon('mic', 11)} JOIN VOICE`;
  });
  document.querySelectorAll('.voice-mute-btn').forEach(b => {
    (b as HTMLElement).style.display = live ? 'inline-flex' : 'none';
    b.innerHTML = voiceMuted ? `${uiIcon('soundOn', 11)} UNMUTE` : `${uiIcon('soundOff', 11)} MUTE`;
  });
  const qv = document.getElementById('qm-voice-row');
  if (qv) qv.style.display = (ON.room && ON.quick) ? 'flex' : 'none';
}

function attachDataChannel(conn: any, isHost: boolean, isQuick: boolean) {
  ON.host = isHost;
  ON.quick = isQuick;
  ON.room = {
    emit(ev: string, data: any) {
      return new Promise<void>(res => {
        try { if (conn && conn.open) conn.send({ ev, data }); } catch { /* ignore */ }
        res();
      });
    }
  };
  conn.on('data', (pkt: any) => {
    if (!pkt || !pkt.ev) return;
    handleNetEvent(pkt.ev, pkt.data);
  });
  conn.on('close', () => {
    if (Match && Match.online && !Match.done) {
      showToast('Opponent disconnected!');
    }
    olLeave();
  });
}

function handleNetEvent(ev: string, data: any) {
  if (ev === 'sync') {
    AppState.p1Team = data.p1;
    AppState.p2Team = data.p2;
    AppState.format = data.fmt;
    OnlineInvolved = false;
    renderPvp();
  } else if (ev === 'team') {
    AppState.p2Team = data.team;
    renderPvp();
  } else if (ev === 'start') {
    ON.me = ON.host ? data.p1 : data.p2;
    ON.opp = ON.host ? data.p2 : data.p1;
    ON.pending = { seed: data.seed, involved: false };
    startMatch(data.p1, data.p2, data.fmt, false, false, true, data.batFirst);
  } else if (ev === 'bowl') {
    if (!Match || !Match.online) return;
    const pk = currentPick();
    pk.guess = data.guess;
    pk.bowled = true;
    renderMatch();
  } else if (ev === 'shot') {
    if (!Match || !Match.online) return;
    playBall(data.shot, null);
  }
}

function olCreate() {
  if (!window.Peer) return showToast('PeerJS offline — use Local Pass & Play');
  olLeave();
  const code = Math.random().toString(36).slice(2, 6).toUpperCase();
  const peer = new window.Peer(`wc26-room-${code}`);
  privPeer = peer;
  document.getElementById('ol-idle')!.style.display = 'none';
  document.getElementById('ol-room')!.style.display = 'flex';
  document.getElementById('ol-room-code')!.textContent = code;
  document.getElementById('ol-start')!.style.display = 'none';
  olStatus('Creating room…');

  peer.on('open', () => {
    olStatus(`Waiting for opponent to join ${code}…`);
    renderPvp();
  });
  peer.on('connection', (conn: any) => {
    privConn = conn;
    conn.on('open', () => {
      attachDataChannel(conn, true, false);
      conn.send({ ev: 'sync', data: { p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, involved: false } });
      olStatus('Opponent connected! Ready to start.', true);
      document.getElementById('ol-start')!.style.display = 'block';
      renderPvp();
    });
  });
  peer.on('call', (call: any) => answerVoiceCall(call));
  peer.on('error', () => olStatus('Connection error. Try again.'));
}

function olJoin() {
  if (!window.Peer) return showToast('PeerJS offline — use Local Pass & Play');
  const inp = document.getElementById('ol-code') as HTMLInputElement;
  const code = (inp?.value || '').trim().toUpperCase();
  if (code.length < 4) return showToast('Enter 4-character room code');
  olLeave();
  const peer = new window.Peer();
  privPeer = peer;
  document.getElementById('ol-idle')!.style.display = 'none';
  document.getElementById('ol-room')!.style.display = 'flex';
  document.getElementById('ol-room-code')!.textContent = code;
  document.getElementById('ol-start')!.style.display = 'none';
  olStatus(`Connecting to ${code}…`);

  peer.on('open', () => {
    const conn = peer.connect(`wc26-room-${code}`);
    privConn = conn;
    conn.on('open', () => {
      attachDataChannel(conn, false, false);
      olStatus('Connected to Host! Pick your P2 team.', true);
      renderPvp();
    });
  });
  peer.on('call', (call: any) => answerVoiceCall(call));
  peer.on('error', () => olStatus(`Could not reach room ${code}.`));
}

function olStart() {
  if (!ON.room || !ON.host) return;
  const seed = Math.floor(Math.random() * 1e9);
  const batFirst = Math.random() < 0.5 ? AppState.p1Team : AppState.p2Team;
  const payload = { p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, involved: false, seed, batFirst };
  ON.room.emit('start', payload);
  handleNetEvent('start', payload);
}

function olLeave() {
  stopVoice();
  try { if (privConn) privConn.close(); } catch { /* ignore */ }
  try { if (privPeer) privPeer.destroy(); } catch { /* ignore */ }
  privConn = null; privPeer = null;
  ON.clear();
  const idle = document.getElementById('ol-idle');
  const room = document.getElementById('ol-room');
  if (idle) idle.style.display = 'flex';
  if (room) room.style.display = 'none';
  const startBtn = document.getElementById('ol-start');
  if (startBtn) startBtn.style.display = 'none';
  renderPvp();
}

function qmFind() {
  if (!window.Peer) return showToast('PeerJS offline — use Local Pass & Play');
  qmStop();
  QM.state = 'searching';
  qmButtons(true);
  qmStatus('Searching global lobby…');
  const slotId = 'wc26-qm-lobby-1';
  const peer = new window.Peer(slotId);
  QM.peer = peer;

  peer.on('open', () => {
    qmStatus('Waiting in queue for opponent…');
  });
  peer.on('connection', (conn: any) => {
    QM.conn = conn;
    conn.on('open', () => {
      attachDataChannel(conn, true, true);
      qmStatus('Opponent found! Starting match…', true);
      updateVoiceUI();
    });
    conn.on('data', (pkt: any) => {
      if (pkt?.ev === 'qm_hello') {
        const p1 = AppState.onlineTeam || AppState.p1Team;
        let p2 = pkt.data.team;
        if (p2 === p1) p2 = TEAM_IDS.find(t => t !== p1) || 'AUS';
        const seed = Math.floor(Math.random() * 1e9);
        const batFirst = Math.random() < 0.5 ? p1 : p2;
        const payload = { p1, p2, fmt: AppState.format, involved: false, seed, batFirst };
        conn.send({ ev: 'start', data: payload });
        handleNetEvent('start', payload);
      }
    });
  });
  peer.on('error', () => {
    // Slot taken -> join as guest
    try { peer.destroy(); } catch { /* ignore */ }
    const gPeer = new window.Peer();
    QM.peer = gPeer;
    gPeer.on('open', () => {
      const conn = gPeer.connect(slotId);
      QM.conn = conn;
      conn.on('open', () => {
        attachDataChannel(conn, false, true);
        conn.send({ ev: 'qm_hello', data: { team: AppState.onlineTeam || AppState.p1Team } });
        qmStatus('Matched with host! Launching…', true);
        updateVoiceUI();
      });
    });
    gPeer.on('call', (call: any) => answerVoiceCall(call));
    gPeer.on('error', () => qmIdle('Matchmaking unavailable right now. Try Private Room!'));
  });
  peer.on('call', (call: any) => answerVoiceCall(call));
}

function answerVoiceCall(call: any) {
  voiceCall = call;
  if (localStream) call.answer(localStream);
  else call.answer();
  call.on('stream', (stream: MediaStream) => {
    if (!remoteAudio) {
      remoteAudio = new Audio();
      remoteAudio.autoplay = true;
    }
    remoteAudio.srcObject = stream;
  });
}

async function toggleVoice() {
  if (localStream) {
    stopVoice();
    return;
  }
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    voiceMuted = false;
    const peer = privPeer || QM.peer;
    const conn = privConn || QM.conn;
    if (peer && conn && conn.peer) {
      const call = peer.call(conn.peer, localStream);
      if (call) answerVoiceCall(call);
    }
    updateVoiceUI();
    showToast('🎤 Voice chat active');
  } catch {
    showToast('Microphone permission denied');
  }
}

function stopVoice() {
  try { if (voiceCall) voiceCall.close(); } catch { /* ignore */ }
  try { if (localStream) localStream.getTracks().forEach(t => t.stop()); } catch { /* ignore */ }
  voiceCall = null; localStream = null; voiceMuted = false;
  updateVoiceUI();
}

function toggleMute() {
  if (!localStream) return;
  voiceMuted = !voiceMuted;
  localStream.getAudioTracks().forEach(t => { t.enabled = !voiceMuted; });
  updateVoiceUI();
}

/* ==========================================================================
   SAVE MANAGER, EXPORT & POPUPS
   ========================================================================== */
function openSave() {
  const L = AppState.lifetime;
  const el = document.getElementById('save-summary');
  if (el) {
    const lgSummary = LEAGUE_ORDER.map(lid => {
      const sv = League.saves[lid];
      const Lcfg = LEAGUES_BY_ID[lid];
      if (!sv) return `${Lcfg.shortTitle}: Not started`;
      const tm = ALL_LEAGUE_TEAMS[sv.me]?.short || sv.me;
      const st = sv.phase === 'season' ? `${sv.fx.filter((x: any) => x.res).length}/${sv.fx.length}` : sv.phase.toUpperCase();
      return `${Lcfg.shortTitle}: ${tm} (${st})`;
    }).join(' • ');
    el.innerHTML = `
      <div><b>Matches Played:</b> ${L.matches} (W: ${L.wins} • L: ${L.losses} • Trophies: ${L.trophies})</div>
      <div><b>T20 World Cup:</b> ${Cup.data.T20 ? `${TEAMS[Cup.data.T20.me].name} (${Cup.data.T20.fx.filter((x: any) => x.res).length}/${Cup.data.T20.fx.length})` : 'Not started'}</div>
      <div><b>ODI World Cup:</b> ${Cup.data.ODI ? `${TEAMS[Cup.data.ODI.me].name} (${Cup.data.ODI.fx.filter((x: any) => x.res).length}/${Cup.data.ODI.fx.length})` : 'Not started'}</div>
      <div><b>Test Championship:</b> ${Cup.data.WTC ? `${TEAMS[Cup.data.WTC.me].name} (${Cup.data.WTC.fx.filter((x: any) => x.res).length}/${Cup.data.WTC.fx.length})` : 'Not started'}</div>
      <div><b>Leagues:</b> ${lgSummary}</div>
      <div><b>World Journey:</b> ${Journey.data ? `${TEAMS[Journey.data.team].short} (${Journey.data.year}, ${Journey.data.matches.filter((x: any) => x.res).length}/${Journey.data.matches.length})` : 'Not started'}</div>
      <div><b>Last Saved:</b> ${AppState.lastSaved || 'Just now'}</div>
    `;
  }
  openFsView('save');
}

function getSaveBundle() {
  return { app: AppState, cup: Cup.data.T20, odi: Cup.data.ODI, wtc: Cup.data.WTC, league: MultiRoom.isLeagueActive() ? (League.activeLeague ? League.saves[League.activeLeague] : null) : League.data, leagues: League.saves, activeLeague: League.activeLeague, journey: Journey.data };
}

function applySaveBundle(bundle: any) {
  if (!bundle || !bundle.app) return false;
  AppState = Object.assign(AppState, bundle.app);
  sanitizeTeams();
  if (bundle.cup !== undefined) { Cup.data.T20 = bundle.cup; Cup.save('T20'); }
  if (bundle.odi !== undefined) { Cup.data.ODI = bundle.odi; Cup.save('ODI'); }
  if (bundle.wtc !== undefined) { Cup.data.WTC = bundle.wtc; Cup.save('WTC'); }
  if (bundle.leagues) {
    LEAGUE_ORDER.forEach(lid => {
      if (bundle.leagues[lid] !== undefined) League.saves[lid] = TrainingCamp.ensureState(bundle.leagues[lid]);
    });
    if (bundle.activeLeague && LEAGUES_BY_ID[bundle.activeLeague as LeagueId]) {
      League.activeLeague = bundle.activeLeague as LeagueId;
    }
    League.save();
  } else if (bundle.league !== undefined) {
    const lid = (bundle.league?.leagueId as LeagueId) || 'PSL';
    League.activeLeague = lid;
    League.saves[lid] = TrainingCamp.ensureState(bundle.league);
    League.save();
  }
  if (bundle.journey !== undefined) {
    Journey.data = bundle.journey ? TrainingCamp.ensureState(bundle.journey) : null;
    Journey.save();
  }
  saveState(true);
  renderHome();
  renderSquads();
  renderLeaders();
  League.render();
  Journey.render();
  refreshMenu();
  return true;
}

function exportJson() {
  const blob = new Blob([JSON.stringify(getSaveBundle(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `world-clash-2026-save.json`;
  a.click();
  showToast('📤 Exported JSON save!');
}

function handleImportJson(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(String(r.result));
      if (applySaveBundle(data)) {
        openSave();
        showToast('📥 Save imported!');
      } else showToast('Invalid save file');
    } catch { showToast('Invalid JSON file'); }
  };
  r.readAsText(file);
}

function copySaveCode() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(getSaveBundle()))));
  navigator.clipboard?.writeText(code).then(() => showToast('📋 Save code copied!'));
  const inp = document.getElementById('save-code-input') as HTMLInputElement;
  if (inp) inp.value = code;
}

function loadSaveCode() {
  const inp = document.getElementById('save-code-input') as HTMLInputElement;
  const raw = (inp?.value || '').trim();
  if (!raw) return showToast('Paste a save code first');
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(raw))));
    if (applySaveBundle(data)) {
      openSave();
      showToast('✔ Save code restored!');
    } else showToast('Invalid save code');
  } catch { showToast('Invalid save code'); }
}

function triggerBlobDownload(content: string, filename: string, mime = 'text/html') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

async function downloadOfflineHtml(includeSave = false) {
  try {
    const bakedPayload = JSON.stringify(getSaveBundle()).replace(new RegExp('<\\x2fscript>', 'gi'), '<\\x2fscript>');
    const filename = includeSave ? 'world-clash-2026-saved.html' : 'world-clash-2026.html';

    // If already running inside the standalone single-file HTML artifact, clone the current DOM cleanly
    if (document.getElementById('wc-app-bundle')) {
      const clone = document.documentElement.cloneNode(true) as HTMLElement;
      const rootClone = clone.querySelector('#root');
      if (rootClone) rootClone.innerHTML = '';
      const bodyClone = clone.querySelector('body');
      if (bodyClone) bodyClone.className = 'on-menu';
      let saveTag = clone.querySelector('#wc-baked-save');
      if (!saveTag && bodyClone) {
        saveTag = document.createElement('script');
        saveTag.id = 'wc-baked-save';
        bodyClone.insertBefore(saveTag, bodyClone.firstChild);
      }
      if (saveTag) {
        saveTag.textContent = includeSave ? `window.__BAKED_SAVE__=${bakedPayload};` : 'window.__BAKED_SAVE__=null;';
      }
      triggerBlobDownload('<!doctype html>\n' + clone.outerHTML, filename);
      showToast(includeSave ? '📄 Downloaded standalone HTML with save!' : '📲 Downloaded offline game HTML!');
      return;
    }

    // Otherwise fetch the pre-built self-contained single-file HTML artifact served from /world-clash-2026.html
    showToast('⏳ Preparing offline phone build...');
    const res = await fetch('/world-clash-2026.html', { cache: 'no-store' });
    if (!res.ok) throw new Error('Offline bundle missing');
    let html = await res.text();
    if (includeSave) {
      const saveBlock = `<script id="wc-baked-save">window.__BAKED_SAVE__=${bakedPayload};` + '</scr' + 'ipt>';
      const saveRe = new RegExp('<script id="wc-baked-save">[\\s\\S]*?<\\x2fscript>', 'i');
      html = saveRe.test(html) ? html.replace(saveRe, saveBlock) : html.replace('</body>', `${saveBlock}</body>`);
    }
    triggerBlobDownload(html, filename);
    showToast(includeSave ? '📄 Saved standalone HTML with progress!' : '📲 Ready! Open world-clash-2026.html on your phone');
  } catch {
    showToast('Use Export JSON or Copy Save Code');
  }
}

function exportHtml() {
  void downloadOfflineHtml(true);
}

function resetAll(btn?: HTMLElement | null) {
  const exec = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(Cup.keys.T20);
    localStorage.removeItem(Cup.keys.ODI);
    localStorage.removeItem(Cup.keys.WTC);
    localStorage.removeItem(League.key);
    localStorage.removeItem(League.legacyKey);
    localStorage.removeItem(Journey.key);
    Cup.data = { T20: null, ODI: null, WTC: null };
    League.stop();
    League.saves = Object.fromEntries(LEAGUE_ORDER.map(id => [id, null])) as Record<LeagueId, any>;
    League.activeLeague = null;
    League.save();
    Journey.data = null;
    Journey.lastSimId = null;
    Journey.starterTopView = false;
    Journey.save();
    AppState = {
      p1Team: 'PAK', p2Team: 'AUS', onlineTeam: 'PAK', format: 'OV20', squadTab: 'PAK',
      rosterVersion: ROSTER_VERSION,
      formatRosters: {}, customRosters: {}, recentMatches: [], allTimeStats: {},
      lifetime: { matches: 0, wins: 0, losses: 0, trophies: 0 }, lastSaved: null
    };
    sanitizeTeams();
    saveState(true);
    if (ActiveView === 'save') closeFsView();
    renderHome();
    League.render();
    Journey.render();
    refreshMenu();
    showToast('🗑️ All progress reset');
  };
  if (btn) inlineConfirmClick(btn, '⚠ TAP AGAIN TO RESET ALL', exec);
  else exec();
}

function popCard(kind: string, title: string, sub: string, buttons: { label: string; cls?: string; fn?: () => void }[]) {
  const layer = document.getElementById('popLayer');
  if (!layer) return;
  layer.classList.add('modal');
  layer.innerHTML = `
    <div class="pop-dim"></div>
    <div class="pop-card ${kind}">
      <div class="pop-t">${title}</div>
      <div class="pop-s">${sub}</div>
      <div class="pop-btns">
        ${buttons.map((b, i) => `<button class="btn ${b.cls || 'btn-green'}" data-popbtn="${i}">${b.label}</button>`).join('')}
      </div>
    </div>
  `;
  layer.querySelectorAll('[data-popbtn]').forEach(btn => {
    btn.addEventListener('click', () => {
      clearBrkAuto();
      const idx = Number((btn as HTMLElement).dataset.popbtn);
      layer.classList.remove('modal');
      layer.innerHTML = '';
      buttons[idx]?.fn?.();
      if (Match && !Match.done) {
        renderMatch();
        if (Match.aiOnly && kind === 'brk' && !Match.waitDecision && !Match.brk) {
          setAutoSpeed(LastAutoSpeed || 500);
        }
      }
    });
  });
}

/* ==========================================================================
   INITIALIZATION & EVENT DELEGATION
   ========================================================================== */
let _initialized = false;

let _fsManualExit = false;
let _fsWasActive = false;

function isFullscreenActive(): boolean {
  const doc = document as any;
  return !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
}

async function lockLandscapeOrientation() {
  try {
    const ori = (window.screen as any)?.orientation;
    if (ori && typeof ori.lock === 'function') {
      await ori.lock('landscape');
    }
  } catch {
    // Orientation lock may require fullscreen or supported mobile browser
  }
}

async function enterLandscapeFullscreen(fromUserGesture = false) {
  let entered = isFullscreenActive();
  try {
    const el = document.documentElement as any;
    const reqFs = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (!entered && typeof reqFs === 'function') {
      await Promise.resolve(reqFs.call(el, { navigationUI: 'hide' })).catch(() => Promise.resolve(reqFs.call(el)));
      entered = isFullscreenActive();
    }
  } catch {
    // Fullscreen may be blocked before user gesture or by host iframe policy
  }
  await lockLandscapeOrientation();
  if (entered) {
    _fsWasActive = true;
    if (fromUserGesture) _fsManualExit = false;
  }
}

function exitLandscapeFullscreen() {
  _fsManualExit = true;
  try {
    const ori = (window.screen as any)?.orientation;
    if (ori && typeof ori.unlock === 'function') ori.unlock();
  } catch { /* ignore */ }
  try {
    const doc = document as any;
    const exitFs = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
    if (isFullscreenActive() && typeof exitFs === 'function') {
      Promise.resolve(exitFs.call(doc)).catch(() => {});
    }
  } catch { /* ignore */ }
}

export function initWorldClash(): () => void {
  if (_initialized) return () => {};
  _initialized = true;

  loadState();
  Cup.load();
  League.load();
  Journey.load();
  MultiRoom.loadSaved();
  MultiRoom.tryAutoReconnect();
  const unbindMultiHooks = MultiRoom.bindLifecycleHooks();
  MultiRoom.syncChrome();
  refreshMenu();
  renderHome();
  renderQuickLobby();
  renderPvp();

  _fsManualExit = false;
  _fsWasActive = isFullscreenActive();
  void enterLandscapeFullscreen(false);

  const onFullscreenChange = () => {
    const active = isFullscreenActive();
    if (active) {
      _fsWasActive = true;
      _fsManualExit = false;
      void lockLandscapeOrientation();
    } else if (_fsWasActive) {
      _fsWasActive = false;
      _fsManualExit = true;
    }
  };

  const onOrientationSync = () => {
    if (_fsManualExit) return;
    void lockLandscapeOrientation();
  };

  const onVisibilitySync = () => {
    if (document.visibilityState === 'visible' && !_fsManualExit) {
      void enterLandscapeFullscreen(false);
    }
  };

  // Bubble-phase auto-fullscreen on first click/keydown so UI clicks always execute first cleanly
  const onFirstGestureFs = (e: Event) => {
    if (_fsManualExit || isFullscreenActive()) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('#btn-fs, [data-action="toggle-fs"]')) return;
    void enterLandscapeFullscreen(true);
  };

  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  document.addEventListener('visibilitychange', onVisibilitySync);
  window.addEventListener('orientationchange', onOrientationSync);
  document.addEventListener('click', onFirstGestureFs, false);
  document.addEventListener('keydown', onFirstGestureFs, false);

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.id === 'squad-detail-modal') {
      SquadDetailIdx = null;
      renderSquads();
      return;
    }

    // Menu tiles
    const goEl = target.closest('[data-go]') as HTMLElement | null;
    if (goEl) {
      const go = goEl.dataset.go!;
      if (go === 'save') { openSave(); return; }
      if (go === 'journey' && !Journey.data) Journey.starterTopView = false;
      switchView(go);
      return;
    }

    // Online Multiplayer Room Pill, Lobby, Saved Rooms & Spectate/Rejoin
    if (target.closest('#hdr-room-pill') || target.closest('[data-action="copy-active-room-code"]')) {
      MultiRoom.copyCode();
      return;
    }
    const mTabBtn = target.closest('[data-multi-tab]') as HTMLElement | null;
    if (mTabBtn) {
      MultiRoom.pvpTab = mTabBtn.dataset.multiTab === 'duel' ? 'duel' : 'multi';
      renderPvp();
      return;
    }
    const mActBtn = target.closest('[data-multi-act]') as HTMLElement | null;
    if (mActBtn) {
      const act = mActBtn.dataset.multiAct;
      if (act === 'copy-code') MultiRoom.copyCode();
      else if (act === 'create') MultiRoom.createRoom();
      else if (act === 'join') MultiRoom.joinRoom();
      else if (act === 'leave') MultiRoom.leaveRoom();
      else if (act === 'start') MultiRoom.startTournament();
      else if (act === 'open-active-view') MultiRoom.openActiveView();
      else if (act === 'save-room') MultiRoom.saveCurrentRoom(false);
      else if (act === 'export-room-json') MultiRoom.saveCurrentRoom(true);
      else if (act === 'room-voice-toggle') void RoomVoice.toggleJoin();
      else if (act === 'room-voice-mute') RoomVoice.toggleMute();
      return;
    }
    const mCfgBtn = target.closest('[data-multi-cfg]') as HTMLElement | null;
    if (mCfgBtn) {
      const [k, val] = (mCfgBtn.dataset.multiCfg || '').split(':');
      if (k && val) {
        (MultiRoom.form as any)[k] = val;
        if (MultiRoom.room && MultiRoom.room.status === 'lobby' && MultiRoom.isHost()) {
          MultiRoom.updateConfig({ [k]: val } as any);
        } else {
          MultiRoom.renderLobby();
        }
      }
      return;
    }
    const mTeamBtn = target.closest('[data-multi-team]') as HTMLElement | null;
    if (mTeamBtn) {
      MultiRoom.claimTeam(mTeamBtn.dataset.multiTeam || '');
      return;
    }
    const mRestBtn = target.closest('[data-multi-restore]') as HTMLElement | null;
    if (mRestBtn) {
      const code = mRestBtn.dataset.multiRestore || '';
      const snap = MultiRoom.savedRooms.find((s: any) => s.code === code);
      if (snap) MultiRoom.restoreSavedRoom(snap);
      return;
    }
    const mExpBtn = target.closest('[data-multi-export]') as HTMLElement | null;
    if (mExpBtn) {
      MultiRoom.exportSavedByCode(mExpBtn.dataset.multiExport || '');
      return;
    }
    const mDelBtn = target.closest('[data-multi-del]') as HTMLElement | null;
    if (mDelBtn) {
      MultiRoom.deleteSavedRoom(mDelBtn.dataset.multiDel || '');
      return;
    }
    if (target.closest('[data-multi-spectate]')) {
      MultiRoom.spectateActiveMatch();
      return;
    }
    if (target.closest('[data-multi-rejoin]')) {
      MultiRoom.rejoinActiveMatch();
      return;
    }

    // Cup view internal handlers
    const cupView = target.closest('#view-cup');
    if (cupView) {
      const modeBtn = target.closest('[data-cup-mode]') as HTMLElement | null;
      if (modeBtn) {
        Cup.setMode(modeBtn.dataset.cupMode as CupMode);
        return;
      }
      const pk = target.closest('[data-pick]') as HTMLElement | null;
      if (pk) { Cup.start(pk.dataset.pick!); return; }
      const tb = target.closest('[data-tab]') as HTMLElement | null;
      if (tb) { Cup.tab = tb.dataset.tab!; Cup.render(); return; }
      if (target.closest('[data-cup-next]')) { Cup.lastSimId = null; Cup.render(); return; }

      const runCupPlay = () => {
        const S = Cup.s();
        const cur = Cup.cur();
        if (!cur || !S) return;
        const isOnline = MultiRoom.isCupActive();
        const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (isOnline && MultiRoom.room.liveMatch) {
          if (myTeam && (MultiRoom.room.liveMatch.teamA === myTeam || MultiRoom.room.liveMatch.teamB === myTeam)) {
            MultiRoom.rejoinActiveMatch();
          } else {
            MultiRoom.spectateActiveMatch();
          }
          return;
        }
        if (isOnline && cur.a !== myTeam && cur.b !== myTeam) {
          showToast('Not your match — only match owners play or Host simulates CPU matches.');
          return;
        }
        Cup.lastSimId = null;
        const opp = cur.a === myTeam ? cur.b : cur.a;
        const cupFmt = Cup.mode === 'WTC' ? 'TEST' : (Cup.mode === 'ODI' ? 'ODI' : 'OV20');
        openPreMatchTactics({ p1: myTeam, p2: opp, fmt: cupFmt, isCup: true, isPvp: false, cupMatch: { ...cur, cupMode: Cup.mode } });
      };

      const runCupSim = () => {
        const S = Cup.s();
        const cur = Cup.cur();
        if (!cur || !S) return;
        const isOnline = MultiRoom.isCupActive();
        const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (isOnline) {
          if (MultiRoom.room.liveMatch) {
            showToast('A live match is currently active in this room.');
            return;
          }
          const hA = MultiRoom.isHumanTeam(cur.a);
          const hB = MultiRoom.isHumanTeam(cur.b);
          if (hA && hB) {
            showToast('H2H match cannot be simulated alone — click PLAY LIVE H2H.');
            return;
          }
          let op: 'sim_ai' | 'sim_my_match' = 'sim_ai';
          if (hA || hB) {
            if (cur.a !== myTeam && cur.b !== myTeam) {
              showToast('User matches cannot be skipped by Host or other players!');
              return;
            }
            op = 'sim_my_match';
          } else {
            if (!MultiRoom.isHost()) {
              showToast('Only Host can simulate CPU matches.');
              return;
            }
            op = 'sim_ai';
          }
          const S2 = JSON.parse(JSON.stringify(S));
          const cur2 = [...(S2.fx || []), ...(S2.po || [])].find((x: any) => x.n === cur.n);
          if (!cur2) return;
          MultiRoom.room.gameState = S2;
          if (cur2.a === myTeam || cur2.b === myTeam) {
            const subs = autoSubInjuredInRoster(myTeam, Cup.mode, S2);
            if (subs.length) showToast(`🏥 Auto-subbed injured: ${subs[0]}`);
          }
          const r = Cup.sim(cur2);
          Cup.lastSimId = cur2.n;
          Cup.apply(cur2, r);
          if (S2.champ === myTeam) { AppState.lifetime.trophies++; saveState(true); }
          MultiRoom.send({ type: 'season_sim', op, nextState: S2, lastSimMatchN: cur2.n });
          Cup.render();
          showToast(r.txt);
          return;
        }
        const subs = autoSubInjuredInRoster(S.me, Cup.mode, S);
        if (subs.length) showToast(`🏥 Auto-subbed injured: ${subs[0]}`);
        const r = Cup.sim(cur);
        Cup.lastSimId = cur.n;
        Cup.apply(cur, r);
        if (S.champ === S.me) { AppState.lifetime.trophies++; saveState(true); }
        Cup.render();
        showToast(r.txt);
      };

      const act = target.closest('[data-act]') as HTMLElement | null;
      if (act) {
        const a = act.dataset.act;
        const cur = Cup.cur();
        if (a === 'play') {
          runCupPlay();
        } else if (a === 'sim') {
          runCupSim();
        } else if (a === 'watch' && cur) {
          Cup.lastSimId = null;
          Cup.watch(cur);
        } else if (a === 'toMe') {
          Cup.simToMine();
        } else if (a === 'lobby-exit') {
          MultiRoom.syncChrome();
          switchView('pvp');
        } else if (a === 'reset') {
          inlineConfirmClick(act, `⚠ CONFIRM NEW ${Cup.mode}?`, () => {
            Cup.lastSimId = null;
            Cup.setS(null);
            Cup.save();
            Cup.render();
          });
        }
        return;
      }
      if (target.closest('[data-cup-fx-play]')) { runCupPlay(); return; }
      if (target.closest('[data-cup-fx-watch]') && Cup.cur()) {
        Cup.lastSimId = null;
        Cup.watch(Cup.cur());
        return;
      }
      if (target.closest('[data-cup-fx-sim]')) { runCupSim(); return; }
      if (target.closest('[data-cup-camp-order]') && Cup.s()) {
        const S = Cup.s();
        const isOnline = MultiRoom.isCupActive();
        const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        const viewTid = Cup.squadTeam || myTeam;
        if (viewTid !== myTeam) return;
        const fk: 'T20' | 'TEST' = Cup.mode === 'WTC' ? 'TEST' : 'T20';
        TrainingCamp.orderCricketXI(S, myTeam, fk, 0.75);
        Cup.squadSel = null;
        Cup.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTeam, fmtKey: fk, rosterIds: S.rosters?.[myTeam]?.[fk] || TrainingCamp.getRosterPlayers(S, myTeam, fk).map(p => p.id) });
        }
        Cup.render();
        showToast('Sorted XI in cricket batting & bowling order!');
        return;
      }
      if (target.closest('[data-cup-camp-best]') && Cup.s()) {
        const S = Cup.s();
        const isOnline = MultiRoom.isCupActive();
        const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        const viewTid = Cup.squadTeam || myTeam;
        if (viewTid !== myTeam) return;
        const fk: 'T20' | 'TEST' = Cup.mode === 'WTC' ? 'TEST' : 'T20';
        TrainingCamp.buildBestCricketXI(S, myTeam, fk, 0.75);
        Cup.squadSel = null;
        Cup.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTeam, fmtKey: fk, rosterIds: S.rosters?.[myTeam]?.[fk] || TrainingCamp.getRosterPlayers(S, myTeam, fk).map(p => p.id) });
        }
        Cup.render();
        showToast('Selected Best Fit XI in cricket order!');
        return;
      }
      const cupSwapEl = target.closest('[data-cup-swap]') as HTMLElement | null;
      if (cupSwapEl && Cup.s()) {
        const S = Cup.s();
        const isOnline = MultiRoom.isCupActive();
        const myTeam = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (Cup.squadTeam && Cup.squadTeam !== myTeam) return;
        const idx = Number(cupSwapEl.dataset.cupSwap);
        if (idx < 0 || Cup.squadSel === idx) { Cup.squadSel = null; Cup.render(); return; }
        if (Cup.squadSel === null) { Cup.squadSel = idx; Cup.render(); return; }
        const fk: 'T20' | 'TEST' = Cup.mode === 'WTC' ? 'TEST' : 'T20';
        TrainingCamp.swapSlots(S, myTeam, fk, Cup.squadSel, idx);
        Cup.squadSel = null;
        Cup.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTeam, fmtKey: fk, rosterIds: S.rosters?.[myTeam]?.[fk] || TrainingCamp.getRosterPlayers(S, myTeam, fk).map(p => p.id) });
        }
        Cup.render();
        showToast('Updated tournament XI!');
        return;
      }
      if (target.closest('#cup-stop-watch')) { Cup.stop(); Cup.render(); return; }
      const spdBtn = target.closest('.spd [data-spd]') as HTMLElement | null;
      if (spdBtn && Cup.live) {
        Cup.live.speed = Number(spdBtn.dataset.spd);
        if (Cup.live.speed > 0) Cup.tick();
        else { clearTimeout(Cup.tm); Cup.renderLive(); }
        return;
      }
      if (target.closest('[data-cont-brk]') && Cup.live) {
        Cup.live.breakCard = null;
        if (Cup.live.speed > 0) Cup.tick();
        else { clearTimeout(Cup.tm); Cup.renderLive(); }
        return;
      }
      if (target.closest('.spd [data-skip-over]')) { Cup.skipOver(); return; }
      if (target.closest('.spd [data-skip]')) { Cup.skipLive(); return; }
      const cardEl = target.closest('[data-card]') as HTMLElement | null;
      if (cardEl) { Cup.card(Number(cardEl.dataset.card)); return; }
    }

    // Multi-League (IPL 2026, PSL 11 & BBL 15) view handlers
    const lgView = target.closest('#view-league');
    if (lgView) {
      const hubCatBtn = target.closest('[data-lg-hub-cat]') as HTMLElement | null;
      if (hubCatBtn) {
        League.hubCat = (hubCatBtn.dataset.lgHubCat as 'ALL' | 'FC' | 'T20') || 'ALL';
        League.render();
        return;
      }
      const stGrpBtn = target.closest('[data-lg-st-grp]') as HTMLElement | null;
      if (stGrpBtn) {
        League.standingsGrp = stGrpBtn.dataset.lgStGrp || 'ALL';
        League.render();
        return;
      }
      const openSetupBtn = target.closest('[data-lg-open-setup]') as HTMLElement | null;
      if (openSetupBtn) { League.openSetupModal(openSetupBtn.dataset.lgOpenSetup as LeagueId); return; }
      if (target.closest('[data-lg-setup-back]')) { League.setupMode = false; League.render(); return; }
      const modeBtn = target.closest('[data-lg-setup-mode]') as HTMLElement | null;
      if (modeBtn) {
        League.setupState.mode = modeBtn.dataset.lgSetupMode as 'real' | 'draft';
        League.render();
        return;
      }
      const setupGrpBtn = target.closest('[data-lg-setup-grp]') as HTMLElement | null;
      if (setupGrpBtn) {
        League.setupGrp = setupGrpBtn.dataset.lgSetupGrp || 'ALL';
        League.render();
        return;
      }
      const quickStartBtn = target.closest('[data-lg-quick-start]') as HTMLElement | null;
      if (quickStartBtn) {
        const tid = quickStartBtn.dataset.lgQuickStart!;
        League.setupState.team = tid;
        League.setupMode = false;
        League.start(League.setupState.leagueId, tid, League.setupState.mode);
        return;
      }
      const teamBtn = target.closest('[data-lg-setup-team]') as HTMLElement | null;
      if (teamBtn) {
        League.setupState.team = teamBtn.dataset.lgSetupTeam!;
        League.render();
        return;
      }
      if (target.closest('[data-lg-setup-launch]')) {
        const { leagueId, team, mode } = League.setupState;
        League.setupMode = false;
        League.start(leagueId, team, mode);
        return;
      }
      const resumeBtn = target.closest('[data-lg-resume]') as HTMLElement | null;
      if (resumeBtn) { League.openSavedLeague(resumeBtn.dataset.lgResume as LeagueId); return; }
      if (target.closest('[data-lg-hub]')) {
        League.stop();
        League.setupMode = false;
        League.scoutView = null;
        League.activeLeague = null;
        League.render();
        return;
      }
      const scoutBtn = target.closest('[data-lg-scout]') as HTMLElement | null;
      if (scoutBtn) { League.scoutView = scoutBtn.dataset.lgScout!; League.render(); return; }
      if (target.closest('[data-lg-scout-back]')) { League.scoutView = null; League.render(); return; }
      const pickLgBtn = target.closest('[data-lg-pick]') as HTMLElement | null;
      if (pickLgBtn && League.activeLeague) { League.openSetupModal(League.activeLeague, pickLgBtn.dataset.lgPick!); return; }
      const retTogBtn = target.closest('[data-lg-retain-tog]') as HTMLElement | null;
      if (retTogBtn) { League.toggleRetain(retTogBtn.dataset.lgRetainTog!); return; }
      if (target.closest('[data-lg-retain-auto]')) { League.autoRetainMe(); return; }
      if (target.closest('[data-lg-retain-lock]')) { League.lockRetainMe(); return; }
      if (target.closest('[data-lg-retain-simai]')) { League.simAiRetentions(true); return; }
      if (target.closest('[data-lg-retain-confirm]')) { League.confirmRetentions(); return; }
      const dirPickBtn = target.closest('[data-lg-direct-pick]') as HTMLElement | null;
      if (dirPickBtn) { League.pickDirect(dirPickBtn.dataset.lgDirectPick!); return; }
      if (target.closest('[data-lg-direct-suggest]')) { League.suggestDirect(); return; }
      if (target.closest('[data-lg-direct-lock]')) { League.lockDirectOnline(false); return; }
      if (target.closest('[data-lg-direct-simai]')) { League.simAiDirect(true); return; }
      if (target.closest('[data-lg-direct-skip]')) {
        if (MultiRoom.isLeagueActive()) League.lockDirectOnline(true);
        else League.confirmDirect(true);
        return;
      }
      if (target.closest('[data-lg-direct-confirm]')) { League.confirmDirect(false); return; }
      const draftTabBtn = target.closest('[data-lg-draft-tab]') as HTMLElement | null;
      if (draftTabBtn) {
        League.draftTab = draftTabBtn.dataset.lgDraftTab as 'pool' | 'squad' | 'log';
        League.render();
        return;
      }
      const draftPickNowBtn = target.closest('[data-lg-draft-pick-now]') as HTMLElement | null;
      if (draftPickNowBtn) {
        const pid = draftPickNowBtn.dataset.lgDraftPickNow!;
        League.pickDraftPlayer(pid);
        return;
      }
      const draftSelBtn = target.closest('[data-lg-draft-sel]') as HTMLElement | null;
      if (draftSelBtn) {
        const pid = draftSelBtn.dataset.lgDraftSel!;
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = League.data ? (isOnline ? (MultiRoom.myTeamId() || League.data.me) : League.data.me) : '';
        const isMyTurn = !!(League.data && League.getDraftTurn(League.data) === myTid);
        if (League.draftSelId === pid && isMyTurn) {
          League.pickDraftPlayer(pid);
        } else {
          League.draftSelId = pid;
          if (isOnline && isMyTurn && League.data) {
            const L = League.curCfg(League.data.leagueId);
            const pl = L.playersById[pid];
            if (pl) {
              MultiRoom.send({
                type: 'draft_action',
                op: 'draft_preview',
                pid: pl.id,
                playerName: pl.name,
                role: pl.role,
                tier: pl.tier,
                priceCr: pl.priceCr
              });
            }
          }
          League.render();
        }
        return;
      }
      if (target.closest('[data-lg-draft-confirm]') && League.draftSelId) {
        League.pickDraftPlayer(League.draftSelId);
        return;
      }
      if (target.closest('[data-lg-draft-aipick]') && League.data) {
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || League.data.me) : League.data.me;
        if (League.getDraftTurn(League.data) === myTid) {
          if (isOnline) {
            const S2 = JSON.parse(JSON.stringify(League.data));
            League.pickForAI(myTid, S2);
            League.draftSelId = '';
            MultiRoom.send({ type: 'draft_action', op: 'draft_pick', nextState: S2 });
          } else {
            const done = League.pickForAI(myTid);
            League.save();
            League.render();
            if (!done) League.scheduleAiDraft();
          }
        }
        return;
      }
      if (target.closest('[data-lg-draft-simcpu]')) { League.simCpuDraftOnline(); return; }
      if (target.closest('[data-lg-draft-tome]')) { League.simDraftToMe(); return; }
      if (target.closest('[data-lg-draft-all]')) { League.autoDraftAll(); return; }
      const lgFxFltBtn = target.closest('[data-lg-fx-flt]') as HTMLElement | null;
      if (lgFxFltBtn) { League.fxFlt = lgFxFltBtn.dataset.lgFxFlt as 'ALL' | 'MINE' | 'PO'; League.render(); return; }
      const lgTabBtn = target.closest('[data-lg-tab]') as HTMLElement | null;
      if (lgTabBtn) {
        League.setupMode = false;
        League.scoutView = null;
        League.tab = lgTabBtn.dataset.lgTab as any;
        League.render();
        return;
      }
      if (target.closest('[data-lg-next]')) { League.lastSimId = null; League.render(); return; }

      const runLgPlay = () => {
        const S = League.data;
        const cur = League.cur();
        if (!cur || !S) return;
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (isOnline && MultiRoom.room.liveMatch) {
          if (myTid && (MultiRoom.room.liveMatch.teamA === myTid || MultiRoom.room.liveMatch.teamB === myTid)) {
            MultiRoom.rejoinActiveMatch();
          } else {
            MultiRoom.spectateActiveMatch();
          }
          return;
        }
        if (isOnline && cur.a !== myTid && cur.b !== myTid) {
          showToast('Not your fixture — only match owners play or Host simulates CPU matches.');
          return;
        }
        League.lastSimId = null;
        const opp = cur.a === myTid ? cur.b : cur.a;
        openPreMatchTactics({ p1: myTid, p2: opp, fmt: League.isFC() ? 'TEST' : 'OV20', isCup: false, isPvp: false, isLeague: true, leagueMatch: { ...cur, leagueId: S.leagueId } });
      };

      const runLgSim = () => {
        const S = League.data;
        const cur = League.cur();
        if (!cur || !S) return;
        const fk = League.fmtKey();
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (isOnline) {
          if (MultiRoom.room.liveMatch) {
            showToast('A live match is currently active in this room.');
            return;
          }
          const hA = MultiRoom.isHumanTeam(cur.a);
          const hB = MultiRoom.isHumanTeam(cur.b);
          if (hA && hB) {
            showToast('H2H match cannot be simulated alone — click PLAY LIVE H2H.');
            return;
          }
          let op: 'sim_ai' | 'sim_my_match' = 'sim_ai';
          if (hA || hB) {
            if (cur.a !== myTid && cur.b !== myTid) {
              showToast('User matches cannot be skipped by Host or other players!');
              return;
            }
            op = 'sim_my_match';
          } else {
            if (!MultiRoom.isHost()) {
              showToast('Only Host can simulate CPU matches.');
              return;
            }
            op = 'sim_ai';
          }
          const S2 = JSON.parse(JSON.stringify(S));
          const cur2 = [...(S2.fx || []), ...(S2.po || [])].find((x: any) => x.n === cur.n);
          if (!cur2) return;
          if (cur2.a === myTid || cur2.b === myTid) {
            const subs = autoSubInjuredInRoster(myTid, fk, S2, 1.0);
            if (subs.length) showToast(`🏥 Auto-subbed injured: ${subs[0]}`);
          }
          const r = League.sim(cur2, S2);
          League.lastSimId = cur2.n;
          League.apply(cur2, r, S2);
          if (S2.champ === myTid) { AppState.lifetime.trophies++; saveState(true); }
          MultiRoom.room.gameState = S2;
          MultiRoom.send({ type: 'season_sim', op, nextState: S2, lastSimMatchN: cur2.n });
          League.render();
          showToast(r.txt);
          return;
        }
        const subs = autoSubInjuredInRoster(S.me, fk, S, 1.0);
        if (subs.length) showToast(`🏥 Auto-subbed injured: ${subs[0]}`);
        const r = League.sim(cur);
        League.lastSimId = cur.n;
        League.apply(cur, r);
        if (S.champ === S.me) { AppState.lifetime.trophies++; saveState(true); }
        League.render();
        showToast(r.txt);
      };

      const lgActBtn = target.closest('[data-lg-act]') as HTMLElement | null;
      if (lgActBtn) {
        const a = lgActBtn.dataset.lgAct;
        const S = League.data;
        const cur = League.cur();
        if (a === 'play') {
          runLgPlay();
        } else if (a === 'sim') {
          runLgSim();
        } else if (a === 'watch' && cur) {
          League.lastSimId = null;
          League.watch(cur);
        } else if (a === 'toMe') {
          League.simToMine();
        } else if (a === 'lobby-exit') {
          MultiRoom.syncChrome();
          switchView('pvp');
        } else if (a === 'reset') {
          const lid = (S?.leagueId as LeagueId) || League.activeLeague || 'PSL';
          const L = LEAGUES_BY_ID[lid];
          inlineConfirmClick(lgActBtn, `⚠ CONFIRM NEW ${L.shortTitle}?`, () => {
            League.stop();
            League.lastSimId = null;
            League.openSetupModal(lid);
          });
        }
        return;
      }
      if (target.closest('[data-lg-fx-play]')) { runLgPlay(); return; }
      if (target.closest('[data-lg-fx-watch]') && League.cur()) {
        League.lastSimId = null;
        League.watch(League.cur());
        return;
      }
      if (target.closest('[data-lg-fx-sim]')) { runLgSim(); return; }
      if (target.closest('[data-lg-camp-order]') && League.data) {
        const S = League.data;
        const fk = League.fmtKey();
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (League.campTeam && League.campTeam !== myTid) return;
        TrainingCamp.orderCricketXI(S, myTid, fk, 1.0);
        League.campSel = null;
        League.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTid, fmtKey: fk, rosterIds: S.rosters?.[myTid]?.[fk] || TrainingCamp.getRosterPlayers(S, myTid, fk).map(p => p.id) });
        }
        League.render();
        showToast('Sorted XI in cricket batting & bowling order!');
        return;
      }
      if (target.closest('[data-lg-camp-best]') && League.data) {
        const S = League.data;
        const fk = League.fmtKey();
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (League.campTeam && League.campTeam !== myTid) return;
        TrainingCamp.buildBestCricketXI(S, myTid, fk, 1.0);
        League.campSel = null;
        League.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTid, fmtKey: fk, rosterIds: S.rosters?.[myTid]?.[fk] || TrainingCamp.getRosterPlayers(S, myTid, fk).map(p => p.id) });
        }
        League.render();
        showToast('Selected Best Fit XI in cricket order!');
        return;
      }
      const lgSwapEl = target.closest('[data-lg-swap]') as HTMLElement | null;
      if (lgSwapEl && League.data) {
        const S = League.data;
        const fk = League.fmtKey();
        const isOnline = MultiRoom.isLeagueActive();
        const myTid = isOnline ? (MultiRoom.myTeamId() || S.me) : S.me;
        if (League.campTeam && League.campTeam !== myTid) return;
        const idx = Number(lgSwapEl.dataset.lgSwap);
        if (idx < 0 || League.campSel === idx) { League.campSel = null; League.render(); return; }
        if (League.campSel === null) { League.campSel = idx; League.render(); return; }
        TrainingCamp.swapSlots(S, myTid, fk, League.campSel, idx);
        League.campSel = null;
        League.save();
        if (isOnline) {
          MultiRoom.send({ type: 'update_roster', teamId: myTid, fmtKey: fk, rosterIds: S.rosters?.[myTid]?.[fk] || TrainingCamp.getRosterPlayers(S, myTid, fk).map(p => p.id) });
        }
        League.render();
        showToast(`Updated ${League.curCfg().shortTitle} Playing XI!`);
        return;
      }
      if (target.closest('#lg-stop-watch')) { League.stop(); League.render(); return; }
      const lgSpdBtn = target.closest('.spd [data-spd]') as HTMLElement | null;
      if (lgSpdBtn && League.live) {
        League.live.speed = Number(lgSpdBtn.dataset.spd);
        if (League.live.speed > 0) League.tick();
        else { clearTimeout(League.tm); League.renderLive(); }
        return;
      }
      if (target.closest('[data-lg-cont-brk]') && League.live) {
        League.live.breakCard = null;
        if (League.live.speed > 0) League.tick();
        else { clearTimeout(League.tm); League.renderLive(); }
        return;
      }
      if (target.closest('.spd [data-skip-over]')) { League.skipOver(); return; }
      if (target.closest('.spd [data-skip]')) { League.skipLive(); return; }
      const lgCardEl = target.closest('[data-lg-card]') as HTMLElement | null;
      if (lgCardEl) { League.card(Number(lgCardEl.dataset.lgCard)); return; }
    }

    // World Journey & Top Teams view internal handlers
    const jrnView = target.closest('#view-journey');
    if (jrnView) {
      const quickStarterBtn = target.closest('[data-jrn-quick-start]') as HTMLElement | null;
      if (quickStarterBtn) { Journey.starterTeam = quickStarterBtn.dataset.jrnQuickStart!; Journey.startJourney(); return; }
      const pickStarterBtn = target.closest('[data-jrn-pick-starter]') as HTMLElement | null;
      if (pickStarterBtn) { Journey.starterTeam = pickStarterBtn.dataset.jrnPickStarter!; Journey.render(); return; }
      const starterTopBtn = target.closest('[data-jrn-starter-top]') as HTMLElement | null;
      if (starterTopBtn) { Journey.starterTopView = starterTopBtn.dataset.jrnStarterTop === '1'; Journey.render(); return; }
      if (target.closest('[data-jrn-start]')) { Journey.startJourney(); return; }
      const topModeBtn = target.closest('[data-jrn-top-mode]') as HTMLElement | null;
      if (topModeBtn) { Journey.topMode = topModeBtn.dataset.jrnTopMode as JourneyTopMode; Journey.render(); return; }
      if (target.closest('[data-jrn-next]')) { Journey.lastSimId = null; Journey.render(); return; }
      const tabBtn = target.closest('[data-jrn-tab]') as HTMLElement | null;
      if (tabBtn) { Journey.tab = tabBtn.dataset.jrnTab as any; Journey.render(); return; }
      const lbFmtBtn = target.closest('[data-jrn-lb-fmt]') as HTMLElement | null;
      if (lbFmtBtn) { Journey.lbFmt = lbFmtBtn.dataset.jrnLbFmt as 'ALL' | 'TEST' | 'ODI' | 'T20'; Journey.render(); return; }
      const lbSortBtn = target.closest('[data-jrn-lb-sort]') as HTMLElement | null;
      if (lbSortBtn) { Journey.lbSort = lbSortBtn.dataset.jrnLbSort as 'PTS' | 'RUNS' | 'WKTS'; Journey.render(); return; }
      const sbFmtBtn = target.closest('[data-jrn-sb-fmt]') as HTMLElement | null;
      if (sbFmtBtn) { Journey.sbFmt = sbFmtBtn.dataset.jrnSbFmt as 'ALL' | 'TEST' | 'ODI' | 'T20'; Journey.render(); return; }
      const campFmtBtn = target.closest('[data-jrn-camp-fmt]') as HTMLElement | null;
      if (campFmtBtn) { Journey.campFmt = campFmtBtn.dataset.jrnCampFmt as 'T20' | 'TEST'; Journey.campSel = null; Journey.render(); return; }
      const actBtn = target.closest('[data-jrn-act]') as HTMLElement | null;
      if (actBtn) {
        const a = actBtn.dataset.jrnAct;
        if (a === 'play') Journey.playNextMatch();
        else if (a === 'watch') Journey.watchMatch();
        else if (a === 'sim') Journey.simCurrentMatch();
        else if (a === 'sim-series') Journey.simCurrentSeries();
        else if (a === 'sim-month') Journey.simRoundAll(Journey.currentRound());
        else if (a === 'sim-year') Journey.simEntireYear();
        else if (a === 'next-year') Journey.generateNextYear();
        else if (a === 'reset') {
          inlineConfirmClick(actBtn, '⚠ CONFIRM NEW JOURNEY?', () => {
            Journey.lastSimId = null;
            Journey.data = null;
            Journey.starterTopView = false;
            Journey.save();
            Journey.render();
          });
        }
        return;
      }
      const jPlayBtn = target.closest('[data-jrn-play]') as HTMLElement | null;
      if (jPlayBtn) { Journey.playNextMatch(Number(jPlayBtn.dataset.jrnPlay)); return; }
      const jWatchBtn = target.closest('[data-jrn-watch]') as HTMLElement | null;
      if (jWatchBtn) { Journey.watchMatch(Number(jWatchBtn.dataset.jrnWatch)); return; }
      const jSimIdBtn = target.closest('[data-jrn-simid]') as HTMLElement | null;
      if (jSimIdBtn) { Journey.simMatchById(Number(jSimIdBtn.dataset.jrnSimid)); return; }
      const jSimSerBtn = target.closest('[data-jrn-simseries]') as HTMLElement | null;
      if (jSimSerBtn) { Journey.simCurrentSeries(jSimSerBtn.dataset.jrnSimseries); return; }
      const simRndBtn = target.closest('[data-jrn-simround]') as HTMLElement | null;
      if (simRndBtn) {
        const parts = (simRndBtn.dataset.jrnSimround || '').split(':');
        if (parts.length === 2) Journey.simRoundAll(Number(parts[1]), Number(parts[0]));
        else Journey.simRoundAll(Number(simRndBtn.dataset.jrnSimround));
        return;
      }
      if (target.closest('[data-jrn-camp-order]') && Journey.data) {
        const S = Journey.data;
        if (Journey.campTeam && Journey.campTeam !== S.team) return;
        const fk = Journey.campFmt || 'T20';
        TrainingCamp.orderCricketXI(S, S.team, fk, 1.0);
        Journey.campSel = null;
        Journey.save();
        Journey.render();
        showToast('Sorted XI in cricket batting & bowling order!');
        return;
      }
      if (target.closest('[data-jrn-camp-best]') && Journey.data) {
        const S = Journey.data;
        if (Journey.campTeam && Journey.campTeam !== S.team) return;
        const fk = Journey.campFmt || 'T20';
        TrainingCamp.buildBestCricketXI(S, S.team, fk, 1.0);
        Journey.campSel = null;
        Journey.save();
        Journey.render();
        showToast('Selected Best Fit XI in cricket order!');
        return;
      }
      const campSwapEl = target.closest('[data-jrn-campswap]') as HTMLElement | null;
      if (campSwapEl && Journey.data) {
        const S = Journey.data;
        if (Journey.campTeam && Journey.campTeam !== S.team) return;
        const idx = Number(campSwapEl.dataset.jrnCampswap);
        if (idx < 0 || Journey.campSel === idx) { Journey.campSel = null; Journey.render(); return; }
        if (Journey.campSel === null) { Journey.campSel = idx; Journey.render(); return; }
        const fk = Journey.campFmt || 'T20';
        TrainingCamp.swapSlots(S, S.team, fk, Journey.campSel, idx);
        Journey.campSel = null;
        Journey.save();
        Journey.render();
        showToast(`Updated ${TEAMS[S.team].short} ${fk} lineup!`);
        return;
      }
      const cardBtn = target.closest('[data-jrn-card]') as HTMLElement | null;
      if (cardBtn) { Journey.openMatchScorecard(Number(cardBtn.dataset.jrnCard)); return; }
    }

    // Back / Fullscreen / Lobby buttons
    if (target.closest('#btn-back')) { switchView('menu'); return; }
    if (target.closest('#btn-fs')) {
      if (!isFullscreenActive()) {
        _fsManualExit = false;
        void enterLandscapeFullscreen(true);
      } else {
        exitLandscapeFullscreen();
      }
      return;
    }
    if (target.closest('#ol-create')) { olCreate(); return; }
    if (target.closest('#ol-join')) { olJoin(); return; }
    if (target.closest('#ol-start')) { olStart(); return; }
    if (target.closest('#ol-leave')) { olLeave(); return; }
    if (target.closest('#qm-find')) { qmFind(); return; }
    if (target.closest('#qm-cancel')) { qmIdle('Search cancelled.'); return; }

    // Generic data-action delegation
    const el = target.closest('[data-action]') as HTMLElement | null;
    if (!el) return;
    const action = el.dataset.action;
    if (!action) return;

    switch (action) {
      case 'switch-view':
        switchView(el.dataset.view!);
        break;
      case 'open-save':
        openSave();
        break;
      case 'toggle-sfx': {
        SoundFX.enabled = !SoundFX.enabled;
        document.querySelectorAll('[data-action="toggle-sfx"]').forEach(btn => {
          btn.innerHTML = btn.classList.contains('mini-util')
            ? uiIcon(SoundFX.enabled ? 'soundOn' : 'soundOff', 11)
            : `${uiIcon(SoundFX.enabled ? 'soundOn' : 'soundOff', 12)} ${SoundFX.enabled ? 'SFX ON' : 'SFX OFF'}`;
        });
        if (SoundFX.enabled) SoundFX.play('click');
        break;
      }
      case 'toggle-fs': {
        if (!isFullscreenActive()) {
          _fsManualExit = false;
          void enterLandscapeFullscreen(true);
        } else {
          exitLandscapeFullscreen();
        }
        break;
      }
      case 'open-picker':
        openTeamPicker(el.dataset.slot!);
        break;
      case 'pick-team':
        pickTeam(el.dataset.tid!);
        break;
      case 'close-fs':
        closeFsView();
        break;
      case 'close-scorecard':
        closeScorecard(false);
        break;
      case 'set-format': {
        if (ON.room && !ON.host) return;
        AppState.format = el.dataset.fmt!;
        saveState(true);
        syncFormatPills();
        renderHome();
        if (ON.room && ON.host) {
          ON.room.emit('sync', { p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, involved: false }).catch(() => {});
        }
        break;
      }
      case 'swap-teams': {
        const tmp = AppState.p1Team;
        AppState.p1Team = AppState.p2Team;
        AppState.p2Team = tmp;
        saveState(true);
        renderHome();
        break;
      }
      case 'play-match':
        openPreMatchTactics({ p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, isCup: false, isPvp: false });
        break;
      case 'watch-ai-sim': {
        const bf = Math.random() < 0.5 ? AppState.p1Team : AppState.p2Team;
        startMatch(AppState.p1Team, AppState.p2Team, AppState.format, true, false, false, bf);
        break;
      }
      case 'start-pvp':
        openPreMatchTactics({ p1: AppState.p1Team, p2: AppState.p2Team, fmt: AppState.format, isCup: false, isPvp: true });
        break;
      case 'tac-cancel-swap':
        if (TacCtx) { TacCtx.selIdx = null; renderPreMatchTactics(); }
        break;
      case 'tac-swap': {
        if (!TacCtx) break;
        const idx = Number(el.dataset.pidx);
        const fmtKey: 'T20' | 'TEST' = TacCtx.fmt === 'TEST' ? 'TEST' : 'T20';
        const cMode: CupMode = TacCtx.cupMatch?.cupMode || (fmtKey === 'TEST' ? 'WTC' : 'T20');
        const campS = TacCtx.isLeague ? League.data : (TacCtx.isCup ? Cup.s(cMode) : null);
        if (TacCtx.selIdx === null) { TacCtx.selIdx = idx; renderPreMatchTactics(); }
        else if (TacCtx.selIdx === idx) { TacCtx.selIdx = null; renderPreMatchTactics(); }
        else {
          if (campS) {
            TrainingCamp.swapSlots(campS, TacCtx.p1, fmtKey, TacCtx.selIdx, idx);
            if (TacCtx.isLeague) League.save();
            else Cup.save(cMode);
            if (TacCtx.isOnlineRoom) {
              MultiRoom.send({ type: 'update_roster', teamId: TacCtx.p1, fmtKey, rosterIds: campS.rosters?.[TacCtx.p1]?.[fmtKey] || TrainingCamp.getRosterPlayers(campS, TacCtx.p1, fmtKey).map(p => p.id) });
            }
          } else {
            const roster = AppState.formatRosters[TacCtx.p1][fmtKey]!;
            const tmp = roster[TacCtx.selIdx]; roster[TacCtx.selIdx] = roster[idx]; roster[idx] = tmp;
            saveState(true);
          }
          TacCtx.selIdx = null;
          renderPreMatchTactics();
        }
        break;
      }
      case 'tac-order-xi': {
        if (!TacCtx) break;
        const fmtKey: 'T20' | 'TEST' = TacCtx.fmt === 'TEST' ? 'TEST' : 'T20';
        if (TacCtx.isCup || TacCtx.isLeague) {
          const cMode: CupMode = TacCtx.cupMatch?.cupMode || (fmtKey === 'TEST' ? 'WTC' : 'T20');
          const S = TacCtx.isLeague ? League.data : Cup.s(cMode);
          if (S) {
            TrainingCamp.orderCricketXI(S, TacCtx.p1, fmtKey, TacCtx.isLeague ? 1.0 : 0.75);
            if (TacCtx.isLeague) League.save();
            else Cup.save(cMode);
            if (TacCtx.isOnlineRoom) {
              MultiRoom.send({ type: 'update_roster', teamId: TacCtx.p1, fmtKey, rosterIds: S.rosters?.[TacCtx.p1]?.[fmtKey] || TrainingCamp.getRosterPlayers(S, TacCtx.p1, fmtKey).map(p => p.id) });
            }
          }
        } else {
          const prevTab = AppState.squadTab, prevFmt = SquadFormatTab;
          AppState.squadTab = TacCtx.p1;
          SquadFormatTab = fmtKey;
          autoOrderSquad();
          AppState.squadTab = prevTab; SquadFormatTab = prevFmt;
        }
        TacCtx.selIdx = null;
        renderPreMatchTactics();
        break;
      }
      case 'tac-best-xi': {
        if (!TacCtx) break;
        const fmtKey: 'T20' | 'TEST' = TacCtx.fmt === 'TEST' ? 'TEST' : 'T20';
        if (TacCtx.isCup || TacCtx.isLeague) {
          const cMode: CupMode = TacCtx.cupMatch?.cupMode || (fmtKey === 'TEST' ? 'WTC' : 'T20');
          const S = TacCtx.isLeague ? League.data : Cup.s(cMode);
          if (S) {
            TrainingCamp.buildBestCricketXI(S, TacCtx.p1, fmtKey, TacCtx.isLeague ? 1.0 : 0.75);
            if (TacCtx.isLeague) League.save();
            else Cup.save(cMode);
            if (TacCtx.isOnlineRoom) {
              MultiRoom.send({ type: 'update_roster', teamId: TacCtx.p1, fmtKey, rosterIds: S.rosters?.[TacCtx.p1]?.[fmtKey] || TrainingCamp.getRosterPlayers(S, TacCtx.p1, fmtKey).map(p => p.id) });
            }
          }
        } else {
          const prevTab = AppState.squadTab, prevFmt = SquadFormatTab;
          AppState.squadTab = TacCtx.p1;
          SquadFormatTab = fmtKey;
          autoBuildBestXI();
          AppState.squadTab = prevTab; SquadFormatTab = prevFmt;
          saveState(true);
        }
        TacCtx.selIdx = null;
        renderPreMatchTactics();
        break;
      }
      case 'tac-reset-xi': {
        if (!TacCtx) break;
        const fmtKey: 'T20' | 'TEST' = TacCtx.fmt === 'TEST' ? 'TEST' : 'T20';
        if (TacCtx.isCup || TacCtx.isLeague) {
          const cMode: CupMode = TacCtx.cupMatch?.cupMode || (fmtKey === 'TEST' ? 'WTC' : 'T20');
          const S = TacCtx.isLeague ? League.data : Cup.s(cMode);
          if (S) {
            TrainingCamp.ensureState(S);
            if (S.rosters[TacCtx.p1]) delete S.rosters[TacCtx.p1][fmtKey];
            if (TacCtx.isLeague) League.save();
            else Cup.save(cMode);
            if (TacCtx.isOnlineRoom) {
              MultiRoom.send({ type: 'update_roster', teamId: TacCtx.p1, fmtKey, rosterIds: TrainingCamp.getRosterPlayers(S, TacCtx.p1, fmtKey).map(p => p.id) });
            }
          }
        } else {
          const prevTab = AppState.squadTab, prevFmt = SquadFormatTab;
          AppState.squadTab = TacCtx.p1;
          SquadFormatTab = fmtKey;
          resetTeamRoster();
          AppState.squadTab = prevTab; SquadFormatTab = prevFmt;
        }
        TacCtx.selIdx = null;
        renderPreMatchTactics();
        break;
      }
      case 'tac-proceed': {
        if (!TacCtx) break;
        const c = TacCtx;
        if (c.isOnlineRoom && c.isH2h && c.matchN) {
          const fk: 'T20' | 'TEST' = c.fmt === 'TEST' ? 'TEST' : 'T20';
          const S = c.isLeague ? League.data : Cup.s(c.cupMatch?.cupMode || (fk === 'TEST' ? 'WTC' : 'T20'));
          const rosterIds = S ? TrainingCamp.getRosterPlayers(S, c.p1, fk).map(p => p.id) : null;
          MultiRoom.send({ type: 'h2h_ready', matchN: c.matchN, rosterIds });
          renderPreMatchTactics();
          break;
        }
        TacCtx = null;
        openToss(c.p1, c.p2, c.fmt, c.isCup, c.isPvp, c.cupMatch, false, null, !!c.isLeague, c.leagueMatch);
        break;
      }
      case 'h2h-abort': {
        if (MultiRoom.isActive()) MultiRoom.send({ type: 'h2h_abort' });
        renderPreMatchTactics();
        break;
      }
      case 'toss-call':
        handleTossCall(el.dataset.call!);
        break;
      case 'toss-choice':
        handleTossChoice(el.dataset.choice!);
        break;
      case 'shot':
        onShotSelect(el.dataset.shot!);
        break;
      case 'pick-go':
        onPickGo();
        break;
      case 'toggle-sim-view':
        if (Match) { Match.simView = !Match.simView; renderMatch(); }
        break;
      case 'declare':
        declareNow();
        break;
      case 'open-live-card':
        openLiveScorecard();
        break;
      case 'sim-ai-ball':
        simAiBall();
        break;
      case 'sim-ai-over':
        simAiOver();
        break;
      case 'sim-ai-5overs':
        simAiMultiOvers(5);
        break;
      case 'sim-ai-innings':
        simAiInnings();
        break;
      case 'set-auto-speed':
        setAutoSpeed(Number(el.dataset.spd));
        break;
      case 'open-top-teams':
        if (Journey.data) Journey.tab = 'top';
        else Journey.starterTopView = true;
        switchView('journey');
        break;
      case 'sim-ai-finish':
        simAiRestOfMatch();
        break;
      case 'back-to-journey':
        closeScorecard(true);
        Match = null;
        {
          const navMatch = document.getElementById('nav-match');
          if (navMatch) navMatch.style.display = 'none';
        }
        refreshMenu();
        switchView('journey');
        break;
      case 'view-saved-card': {
        const rec = AppState.recentMatches[Number(el.dataset.idx)];
        if (rec) openScorecard(rec, true);
        break;
      }
      case 'sc-inn':
        renderScorecardTab(Number(el.dataset.inn));
        break;
      case 'rematch': {
        if (!ScRecord || !ScRecord.rematchCfg) break;
        const c = ScRecord.rematchCfg;
        closeScorecard(true);
        if (c.aiOnly) {
          const bf = Math.random() < 0.5 ? c.p1 : c.p2;
          startMatch(c.p1, c.p2, c.fmt, true, c.isCup, c.isPvp, bf);
        } else {
          openPreMatchTactics({ p1: c.p1, p2: c.p2, fmt: c.fmt, isCup: c.isCup, isPvp: c.isPvp });
        }
        break;
      }
      case 'help-tab': {
        const ht = el.dataset.helptab as typeof HelpTab | undefined;
        if (ht) {
          HelpTab = ht;
          renderHelp();
        }
        break;
      }
      case 'squad-tab':
        AppState.squadTab = el.dataset.tid!;
        SquadSel = null;
        SquadInspectIdx = 0;
        SquadDetailIdx = null;
        renderSquads();
        break;
      case 'squad-fmt':
        SquadFormatTab = el.dataset.sqfmt as 'T20' | 'TEST';
        SquadSel = null;
        SquadInspectIdx = 0;
        SquadDetailIdx = null;
        renderSquads();
        break;
      case 'squad-role-filter':
        SquadRoleFilter = el.dataset.role as any;
        SquadDetailIdx = null;
        renderSquads();
        break;
      case 'squad-cancel-swap':
        SquadSel = null;
        renderSquads();
        break;
      case 'squad-see-more': {
        const idx = Number(el.dataset.pidx);
        SquadInspectIdx = idx;
        SquadDetailIdx = idx;
        renderSquads();
        break;
      }
      case 'squad-close-detail':
        SquadDetailIdx = null;
        renderSquads();
        break;
      case 'squad-detail-nav': {
        const roster = getRoster(AppState.squadTab, SquadFormatTab);
        const dir = Number(el.dataset.dir) || 1;
        const cur = SquadDetailIdx ?? 0;
        SquadDetailIdx = (cur + dir + roster.length) % roster.length;
        renderSquads();
        break;
      }
      case 'squad-detail-swap': {
        const idx = Number(el.dataset.pidx);
        SquadDetailIdx = null;
        SquadSel = idx;
        renderSquads();
        break;
      }
      case 'lab-fmt':
        LabState.fmt = el.dataset.fmt === 'TEST' ? 'TEST' : 'T20';
        LabState.trialRuns = null;
        renderLab();
        break;
      case 'lab-eye':
        LabState.eyeIn = (Number(el.dataset.eye) || 0) as 0 | 15 | 30;
        LabState.trialRuns = null;
        renderLab();
        break;
      case 'lab-repeat':
        LabState.repeatAgg = el.dataset.rep === '1';
        LabState.trialRuns = null;
        renderLab();
        break;
      case 'lab-swap-teams': {
        const bt = LabState.batTeam;
        LabState.batTeam = LabState.bowlTeam;
        LabState.bowlTeam = bt;
        LabState.batIdx = 2;
        const newBwlList = getLabRoster(LabState.bowlTeam);
        LabState.bowlIdx = Math.max(0, newBwlList.length - 3);
        LabState.trialRuns = null;
        renderLab();
        break;
      }
      case 'lab-sim-100':
        runLabSampleSim();
        break;
      case 'squad-swap': {
        const idx = Number(el.dataset.pidx);
        SquadInspectIdx = idx;
        if (SquadSel === null) {
          SquadSel = idx;
          renderSquads();
        } else if (SquadSel === idx) {
          SquadSel = null;
          renderSquads();
        } else {
          const roster = AppState.formatRosters[AppState.squadTab][SquadFormatTab]!;
          const tmp = roster[SquadSel];
          roster[SquadSel] = roster[idx];
          roster[idx] = tmp;
          SquadSel = null;
          saveState(true);
          renderSquads();
          showToast('Swapped player position!');
        }
        break;
      }
      case 'auto-order-squad':
        autoOrderSquad();
        break;
      case 'auto-best-xi':
        autoBuildBestXI();
        break;
      case 'reset-team-roster':
        resetTeamRoster();
        break;
      case 'copy-room-code': {
        const code = document.getElementById('ol-room-code')?.textContent || '';
        navigator.clipboard?.writeText(code).then(() => showToast(`Copied room code ${code}`));
        break;
      }
      case 'toggle-voice':
        toggleVoice();
        break;
      case 'toggle-mute':
        toggleMute();
        break;
      case 'manual-save':
        saveState(false);
        openSave();
        break;
      case 'export-json':
        exportJson();
        break;
      case 'import-json':
        document.getElementById('file-import')?.click();
        break;
      case 'export-html':
        exportHtml();
        break;
      case 'download-offline-html':
        void downloadOfflineHtml(false);
        break;
      case 'copy-save-code':
        copySaveCode();
        break;
      case 'load-save-code':
        loadSaveCode();
        break;
      case 'reset-all':
        resetAll(el);
        break;
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && (e.target as HTMLElement | null)?.id === 'multi-join-code') {
      e.preventDefault();
      MultiRoom.joinRoom();
      return;
    }
    if (e.key === 'Escape') {
      if (FS_MODES.has(ActiveView)) {
        if (ActiveView === 'scorecard') closeScorecard(false);
        else closeFsView();
      }
      return;
    }
    const matchView = document.getElementById('view-match');
    if (!matchView || !matchView.classList.contains('active') || !Match || Match.done) return;
    if (['INPUT', 'TEXTAREA'].includes((document.activeElement?.tagName || '').toUpperCase())) return;
    const keys = Object.keys(SHOTS);
    if (e.key === '1' && keys[0]) onShotSelect(keys[0]);
    else if (e.key === '2' && keys[1]) onShotSelect(keys[1]);
    else if (e.key === '3' && keys[2]) onShotSelect(keys[2]);
    else if (e.key === '4' && keys[3]) onShotSelect(keys[3]);
    else if (e.key === 'Enter' || e.key === ' ') {
      const go = document.getElementById('m-pick-go') as HTMLButtonElement | null;
      if (go && go.style.display !== 'none' && !go.disabled) {
        e.preventDefault();
        onPickGo();
      }
    }
  };

  const onChange = (e: Event) => {
    const sel = e.target as HTMLSelectElement | null;
    if (sel && sel.tagName === 'SELECT') {
      if (sel.dataset.cupSel === 'team') {
        Cup.squadTeam = sel.value;
        Cup.squadSel = null;
        Cup.render();
        return;
      }
      if (sel.dataset.lgSel) {
        const k = sel.dataset.lgSel;
        if (k === 'tier') League.fltTier = sel.value;
        else if (k === 'role') League.fltRole = sel.value;
        else if (k === 'origin') League.fltOrigin = sel.value;
        else if (k === 'aff') League.fltAff = sel.value as 'AFFORD' | 'ALL';
        else if (k === 'camp-team') { League.campTeam = sel.value; League.campSel = null; }
        League.render();
        return;
      }
      if (sel.dataset.jrnSel) {
        const k = sel.dataset.jrnSel;
        if (k === 'camp-team') { Journey.campTeam = sel.value; Journey.campSel = null; }
        else if (k === 'sched-year') Journey.schedYear = sel.value;
        else if (k === 'sched-month') Journey.schedMonth = sel.value;
        else if (k === 'sched-fmt') Journey.schedFmt = sel.value as 'ALL' | 'TEST' | 'ODI' | 'T20';
        else if (k === 'sched-team') Journey.schedTeam = sel.value;
        else if (k === 'lb-team') Journey.lbTeam = sel.value;
        else if (k === 'sb-team') Journey.sbTeam = sel.value;
        Journey.render();
        return;
      }
      if (sel.dataset.labSel) {
        const k = sel.dataset.labSel;
        if (k === 'bat-team') {
          LabState.batTeam = sel.value;
          LabState.batIdx = 2;
        } else if (k === 'bat-player') {
          LabState.batIdx = Number(sel.value) || 0;
        } else if (k === 'bowl-team') {
          LabState.bowlTeam = sel.value;
          const r = getLabRoster(LabState.bowlTeam);
          LabState.bowlIdx = Math.max(0, r.length - 3);
        } else if (k === 'bowl-player') {
          LabState.bowlIdx = Number(sel.value) || 0;
        }
        LabState.trialRuns = null;
        renderLab();
        return;
      }
    }
    const target = e.target as HTMLInputElement | null;
    if (!target) return;
    if (target.id === 'multi-import-file') {
      MultiRoom.handleImportFile(e);
      return;
    }
  };

  const onInput = (e: Event) => {
    const target = e.target as HTMLInputElement | null;
    if (!target) return;
    if (target.id === 'multi-name-inp') {
      MultiRoom.form.name = target.value;
      if (target.value.trim().length >= 2) {
        localStorage.setItem(MultiRoom.NAME_KEY, target.value.trim());
      }
    } else if (target.id === 'multi-join-code') {
      MultiRoom.joinCode = target.value.toUpperCase();
    }
  };

  (window as any).handleImportJson = handleImportJson;
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', onKeyDown);

  return () => {
    document.removeEventListener('fullscreenchange', onFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    document.removeEventListener('visibilitychange', onVisibilitySync);
    window.removeEventListener('orientationchange', onOrientationSync);
    document.removeEventListener('click', onFirstGestureFs, false);
    document.removeEventListener('keydown', onFirstGestureFs, false);
    document.removeEventListener('click', onClick);
    document.removeEventListener('change', onChange);
    document.removeEventListener('input', onInput);
    document.removeEventListener('keydown', onKeyDown);
    unbindMultiHooks();
    RoomVoice.stop(false);
    stopAutoSim();
    Cup.stop();
    League.stop();
    _initialized = false;
  };
}
