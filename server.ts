import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, '.data');
const ROOMS_FILE = path.join(DATA_DIR, 'online-rooms.json');
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

type LeagueId = 'IPL' | 'PSL' | 'BBL';
type CupMode = 'T20' | 'ODI' | 'WTC';
type RoomKind = 'league' | 'cup';
type SquadMode = 'real' | 'draft';

interface RoomMember {
  id: string;
  name: string;
  nameKey: string;
  teamId: string | null;
  isHost: boolean;
  connected: boolean;
  voiceActive?: boolean;
  voiceMuted?: boolean;
  lastSeen: number;
}

interface LiveMatchState {
  matchN: number;
  mode: 'watch_ai' | 'user_cpu' | 'h2h';
  status: 'tactics' | 'toss' | 'playing' | 'watching';
  controllerId: string;
  teamA: string;
  teamB: string;
  readyTeams?: Record<string, boolean>;
  simVotes?: Record<string, boolean>;
  toss?: {
    callerTeam: string;
    callerName: string;
    call?: 'HEADS' | 'TAILS';
    coin?: 'HEADS' | 'TAILS';
    winnerTeam?: string;
    choice?: 'BAT' | 'BOWL';
  };
  startData?: {
    matchN: number;
    p1: string;
    p2: string;
    fmt: string;
    batFirst: string;
    seed: number;
    stadiumId?: string;
    involved: boolean;
  };
  snapshot?: any;
  watchState?: {
    matchN: number;
    result: any;
    stream: any[];
    i: number;
    speed: number;
    balls: string[];
    log: any[];
    breakCard: any;
  };
  committed?: boolean;
  updatedAt: number;
}

interface OnlineRoom {
  code: string;
  kind: RoomKind;
  leagueId: LeagueId;
  cupMode: CupMode;
  mode: SquadMode;
  guessOn: boolean;
  status: 'lobby' | 'active';
  hostNameKey: string;
  members: RoomMember[];
  gameState: any;
  liveMatch: LiveMatchState | null;
  lastCompletedMatchN: number | null;
  createdAt: number;
  updatedAt: number;
}

interface ClientSession {
  ws: WebSocket;
  roomCode: string | null;
  memberId: string | null;
  alive: boolean;
  lastSeen: number;
}

const rooms = new Map<string, OnlineRoom>();
const socketsByRoom = new Map<string, Set<ClientSession>>();
const sessions = new Set<ClientSession>();

function ensureDataDir() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // ignore
  }
}

function loadRoomsFromDisk() {
  try {
    if (!fs.existsSync(ROOMS_FILE)) return;
    const raw = fs.readFileSync(ROOMS_FILE, 'utf8');
    const arr = JSON.parse(raw) as OnlineRoom[];
    if (!Array.isArray(arr)) return;
    const now = Date.now();
    const maxIdleLobbyMs = 7 * 24 * 60 * 60 * 1000;
    const maxActiveMs = 45 * 24 * 60 * 60 * 1000;
    for (const r of arr) {
      if (!r || !r.code) continue;
      const age = now - (r.updatedAt || r.createdAt || now);
      if (r.status === 'lobby' && age > maxIdleLobbyMs) continue;
      if (r.status === 'active' && age > maxActiveMs) continue;
      r.members = (r.members || []).map((m) => ({ ...m, connected: false, voiceActive: false, voiceMuted: false }));
      // Clear transient non-serializable timers but keep snapshot/toss so H2H/Solo can rejoin
      if (r.liveMatch && r.liveMatch.mode === 'watch_ai') {
        r.liveMatch = null;
      }
      rooms.set(r.code, r);
    }
    console.log(`[OnlineRooms] Loaded ${rooms.size} saved rooms from disk.`);
  } catch (err) {
    console.warn('[OnlineRooms] Could not load rooms from disk:', err);
  }
}

let persistTimer: NodeJS.Timeout | null = null;
function schedulePersistRooms(immediate = false) {
  const writeNow = () => {
    persistTimer = null;
    try {
      ensureDataDir();
      const arr = Array.from(rooms.values())
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 200);
      const tmpFile = `${ROOMS_FILE}.tmp`;
      fs.writeFileSync(tmpFile, JSON.stringify(arr), 'utf8');
      fs.renameSync(tmpFile, ROOMS_FILE);
    } catch (err) {
      console.warn('[OnlineRooms] Persist failed:', err);
    }
  };
  if (immediate) {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    writeNow();
    return;
  }
  if (!persistTimer) {
    persistTimer = setTimeout(writeNow, 150);
  }
}

function makeRoomCode(): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `W${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function makeMemberId(): string {
  return `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function cleanPlayerName(raw: unknown): string {
  const s = String(raw || '').replace(/\s+/g, ' ').trim();
  return s.slice(0, 18);
}

function sendJson(ws: WebSocket, payload: Record<string, any>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function roomMembersSet(code: string): Set<ClientSession> {
  let set = socketsByRoom.get(code);
  if (!set) {
    set = new Set<ClientSession>();
    socketsByRoom.set(code, set);
  }
  return set;
}

function sanitizeRoomForWire(room: OnlineRoom, viewerId?: string | null) {
  return {
    code: room.code,
    kind: room.kind,
    leagueId: room.leagueId,
    cupMode: room.cupMode,
    mode: room.mode,
    guessOn: room.guessOn,
    status: room.status,
    members: room.members.map((m) => ({
      id: m.id,
      name: m.name,
      teamId: m.teamId,
      isHost: m.isHost,
      connected: m.connected,
      voiceActive: !!m.voiceActive,
      voiceMuted: !!m.voiceMuted
    })),
    gameState: room.gameState,
    liveMatch: room.liveMatch,
    lastCompletedMatchN: room.lastCompletedMatchN,
    updatedAt: room.updatedAt,
    youId: viewerId || null
  };
}

function broadcastRoom(room: OnlineRoom, extraType = 'room_state', extraPayload: Record<string, any> = {}, excludeSession?: ClientSession) {
  room.updatedAt = Date.now();
  const set = socketsByRoom.get(room.code);
  if (!set) return;
  for (const sess of set) {
    if (excludeSession && sess === excludeSession) continue;
    sendJson(sess.ws, {
      type: extraType,
      room: sanitizeRoomForWire(room, sess.memberId),
      ...extraPayload
    });
  }
}

function findNextFixture(gameState: any): any | null {
  if (!gameState || gameState.champ) return null;
  if (Array.isArray(gameState.fx)) {
    const nextFx = gameState.fx.find((m: any) => !m.res);
    if (nextFx) return nextFx;
  }
  if (Array.isArray(gameState.po)) {
    const nextPo = gameState.po.find((m: any) => !m.res);
    if (nextPo) return nextPo;
  }
  return null;
}

function humanTeamMap(room: OnlineRoom): Map<string, RoomMember> {
  const map = new Map<string, RoomMember>();
  for (const m of room.members) {
    if (m.teamId) map.set(m.teamId, m);
  }
  return map;
}

function getLeagueDraftTurn(S: any): string | null {
  if (!S || S.phase !== 'draft') return null;
  const order: string[] = Array.isArray(S.draftTeamOrder) ? S.draftTeamOrder : Object.keys(S.squads || {});
  const n = order.length;
  if (!n) return null;
  const targetCount = S.draftSquadTarget || (S.leagueId === 'BBL' ? 16 : (S.leagueId === 'PSL' ? 16 : 18));
  let round = S.draftRound || 1;
  let slot = S.draftSlot || 0;
  for (let safety = 0; safety < n * 24; safety++) {
    const allFull = order.every((tid) => (S.squads?.[tid]?.length || 0) >= targetCount);
    if (allFull) return null;
    if (slot >= n) {
      round++;
      slot = 0;
    }
    const seq = round % 2 === 1 ? order : [...order].reverse();
    const tid = seq[slot];
    if ((S.squads?.[tid]?.length || 0) < targetCount) return tid;
    slot++;
  }
  return null;
}

function detachSession(sess: ClientSession) {
  if (!sess.roomCode) return;
  const code = sess.roomCode;
  const memberId = sess.memberId;
  sess.roomCode = null;
  sess.memberId = null;

  const set = socketsByRoom.get(code);
  if (set) {
    set.delete(sess);
    if (set.size === 0) socketsByRoom.delete(code);
  }
  const hasOtherOpenSocket = !!(
    memberId &&
    set &&
    Array.from(set).some((other) => other.memberId === memberId && other.ws.readyState === WebSocket.OPEN)
  );
  if (hasOtherOpenSocket) return;

  const room = rooms.get(code);
  if (room && memberId) {
    const mem = room.members.find((m) => m.id === memberId);
    if (mem) {
      mem.connected = false;
      mem.voiceActive = false;
      mem.voiceMuted = false;
      mem.lastSeen = Date.now();
      broadcastRoom(room);
      schedulePersistRooms();
    }
  }
}

function attachSessionToRoom(sess: ClientSession, room: OnlineRoom, mem: RoomMember) {
  if (sess.roomCode && sess.roomCode !== room.code) {
    detachSession(sess);
  }
  // Disconnect any old orphan socket with same memberId in this room cleanly
  const set = roomMembersSet(room.code);
  for (const other of Array.from(set)) {
    if (other !== sess && other.memberId === mem.id) {
      set.delete(other);
      other.roomCode = null;
      other.memberId = null;
      try {
        other.ws.terminate();
      } catch {
        // ignore
      }
    }
  }
  sess.roomCode = room.code;
  sess.memberId = mem.id;
  sess.alive = true;
  sess.lastSeen = Date.now();
  mem.connected = true;
  mem.lastSeen = Date.now();
  set.add(sess);
}

function handleMessage(sess: ClientSession, rawStr: string) {
  let msg: any;
  try {
    msg = JSON.parse(rawStr);
  } catch {
    return;
  }
  if (!msg || typeof msg.type !== 'string') return;
  sess.alive = true;
  sess.lastSeen = Date.now();

  if (msg.type === 'ping') {
    let roomChanged = false;
    if (sess.roomCode && sess.memberId) {
      const r = rooms.get(sess.roomCode);
      const mem = r?.members.find((m) => m.id === sess.memberId);
      if (r && mem) {
        if (!mem.connected) {
          mem.connected = true;
          roomChanged = true;
        }
        mem.lastSeen = Date.now();
        if (roomChanged) broadcastRoom(r);
      }
    } else if (msg.code && msg.name) {
      const code = String(msg.code).trim().toUpperCase();
      const nameKey = cleanPlayerName(msg.name).toLowerCase();
      const r = rooms.get(code);
      const existing = r?.members.find((m) => m.nameKey === nameKey);
      if (r && existing) {
        const wasConnected = existing.connected;
        attachSessionToRoom(sess, r, existing);
        if (!wasConnected) broadcastRoom(r, 'room_state', {}, sess);
        sendJson(sess.ws, { type: 'room_state', room: sanitizeRoomForWire(r, existing.id) });
      }
    }
    sendJson(sess.ws, { type: 'pong', ts: Date.now() });
    return;
  }

  if (msg.type === 'create_room') {
    const name = cleanPlayerName(msg.name);
    if (name.length < 2) {
      sendJson(sess.ws, { type: 'room_error', message: 'Enter your name (at least 2 characters).' });
      return;
    }
    const code = makeRoomCode();
    const kind: RoomKind = msg.kind === 'cup' ? 'cup' : 'league';
    const leagueId: LeagueId = msg.leagueId === 'PSL' || msg.leagueId === 'BBL' ? msg.leagueId : 'IPL';
    const cupMode: CupMode = msg.cupMode === 'WTC' ? 'WTC' : (msg.cupMode === 'ODI' ? 'ODI' : 'T20');
    const mode: SquadMode = kind === 'cup' ? 'real' : (msg.mode === 'draft' ? 'draft' : 'real');
    const hostId = makeMemberId();
    const nameKey = name.toLowerCase();
    const room: OnlineRoom = {
      code,
      kind,
      leagueId,
      cupMode,
      mode,
      guessOn: false,
      status: 'lobby',
      hostNameKey: nameKey,
      members: [
        {
          id: hostId,
          name,
          nameKey,
          teamId: typeof msg.teamId === 'string' ? msg.teamId : null,
          isHost: true,
          connected: true,
          lastSeen: Date.now()
        }
      ],
      gameState: null,
      liveMatch: null,
      lastCompletedMatchN: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    rooms.set(code, room);
    attachSessionToRoom(sess, room, room.members[0]);
    schedulePersistRooms(true);
    sendJson(sess.ws, {
      type: 'room_joined',
      room: sanitizeRoomForWire(room, hostId),
      rejoined: false
    });
    return;
  }

  if (msg.type === 'restore_room') {
    const name = cleanPlayerName(msg.name);
    const snap = msg.snapshot;
    if (name.length < 2) {
      sendJson(sess.ws, { type: 'room_error', message: 'Enter your host name before restoring a room.' });
      return;
    }
    if (!snap || !snap.gameState || !Array.isArray(snap.members)) {
      sendJson(sess.ws, { type: 'room_error', message: 'Invalid saved multiplayer room data.' });
      return;
    }
    const desiredCode = String(snap.code || '').trim().toUpperCase();
    const code = desiredCode && /^[A-Z0-9]{4,6}$/.test(desiredCode) && !rooms.has(desiredCode)
      ? desiredCode
      : makeRoomCode();
    const nameKey = name.toLowerCase();
    const restoredMembers: RoomMember[] = snap.members.map((m: any) => ({
      id: String(m.id || makeMemberId()),
      name: cleanPlayerName(m.name || 'Player'),
      nameKey: cleanPlayerName(m.name || 'Player').toLowerCase(),
      teamId: typeof m.teamId === 'string' ? m.teamId : null,
      isHost: !!m.isHost,
      connected: false,
      lastSeen: Date.now()
    }));
    let actor = restoredMembers.find((m) => m.nameKey === nameKey);
    if (!actor) {
      // Allow restoring person to claim host role if they match existing host or take host ownership cleanly
      const oldHost = restoredMembers.find((m) => m.isHost);
      if (oldHost) {
        oldHost.name = name;
        oldHost.nameKey = nameKey;
        actor = oldHost;
      } else {
        actor = {
          id: makeMemberId(),
          name,
          nameKey,
          teamId: null,
          isHost: true,
          connected: true,
          lastSeen: Date.now()
        };
        restoredMembers.unshift(actor);
      }
    } else {
      restoredMembers.forEach((m) => {
        m.isHost = m.id === actor!.id;
      });
    }
    const room: OnlineRoom = {
      code,
      kind: snap.kind === 'cup' ? 'cup' : 'league',
      leagueId: snap.leagueId === 'PSL' || snap.leagueId === 'BBL' ? snap.leagueId : 'IPL',
      cupMode: snap.cupMode === 'WTC' ? 'WTC' : (snap.cupMode === 'ODI' ? 'ODI' : 'T20'),
      mode: snap.kind === 'cup' ? 'real' : (snap.mode === 'draft' ? 'draft' : 'real'),
      guessOn: false,
      status: 'active',
      hostNameKey: actor.nameKey,
      members: restoredMembers,
      gameState: snap.gameState,
      liveMatch: null,
      lastCompletedMatchN: snap.lastCompletedMatchN ?? null,
      createdAt: snap.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    rooms.set(code, room);
    attachSessionToRoom(sess, room, actor);
    schedulePersistRooms(true);
    sendJson(sess.ws, {
      type: 'room_joined',
      room: sanitizeRoomForWire(room, actor.id),
      restored: true
    });
    return;
  }

  if (msg.type === 'join_room') {
    const code = String(msg.code || '').trim().toUpperCase();
    const name = cleanPlayerName(msg.name);
    if (code.length < 4) {
      sendJson(sess.ws, { type: 'room_error', message: 'Enter the room code.' });
      return;
    }
    if (name.length < 2) {
      sendJson(sess.ws, { type: 'room_error', message: 'Enter your name (at least 2 characters).' });
      return;
    }
    const room = rooms.get(code);
    if (!room) {
      sendJson(sess.ws, { type: 'room_error', message: `Room ${code} not found. Check the code or restore a saved room.` });
      return;
    }
    const nameKey = name.toLowerCase();
    const existing = room.members.find((m) => m.nameKey === nameKey);
    if (existing) {
      const wasConnected = existing.connected;
      attachSessionToRoom(sess, room, existing);
      schedulePersistRooms();
      sendJson(sess.ws, {
        type: 'room_joined',
        room: sanitizeRoomForWire(room, existing.id),
        rejoined: true,
        silent: !!msg.silent
      });
      if (!msg.silent || !wasConnected) {
        broadcastRoom(room, 'room_state', msg.silent ? {} : { toast: `${existing.name} rejoined the room!` }, sess);
      }
      return;
    }
    if (room.status !== 'lobby') {
      sendJson(sess.ws, {
        type: 'room_error',
        message: 'Tournament already started! Enter the exact name you used before to rejoin.'
      });
      return;
    }
    const mem: RoomMember = {
      id: makeMemberId(),
      name,
      nameKey,
      teamId: null,
      isHost: false,
      connected: true,
      lastSeen: Date.now()
    };
    room.members.push(mem);
    attachSessionToRoom(sess, room, mem);
    schedulePersistRooms();
    sendJson(sess.ws, {
      type: 'room_joined',
      room: sanitizeRoomForWire(room, mem.id),
      rejoined: false
    });
    broadcastRoom(room, 'room_state', { toast: `${mem.name} joined room ${room.code}` }, sess);
    return;
  }

  // All subsequent messages require an active room & member
  if (!sess.roomCode || !sess.memberId) {
    sendJson(sess.ws, { type: 'room_error', message: 'Not connected to any room.' });
    return;
  }
  const room = rooms.get(sess.roomCode);
  const member = room?.members.find((m) => m.id === sess.memberId);
  if (!room || !member) {
    sendJson(sess.ws, { type: 'room_error', message: 'Room session expired. Rejoin using your code and name.' });
    return;
  }
  member.lastSeen = Date.now();

  if (msg.type === 'leave_room') {
    const code = room.code;
    const set = socketsByRoom.get(code);
    if (set) set.delete(sess);
    if (room.status === 'lobby' && !member.isHost) {
      room.members = room.members.filter((m) => m.id !== member.id);
    } else {
      member.connected = false;
      member.voiceActive = false;
      member.voiceMuted = false;
    }
    sess.roomCode = null;
    sess.memberId = null;
    broadcastRoom(room);
    schedulePersistRooms();
    sendJson(sess.ws, { type: 'room_left' });
    return;
  }

  if (msg.type === 'update_config') {
    if (!member.isHost) {
      sendJson(sess.ws, { type: 'room_error', message: 'Only Host can change room settings.' });
      return;
    }
    if (room.status !== 'lobby') {
      sendJson(sess.ws, { type: 'room_error', message: 'Cannot change format after tournament has started.' });
      return;
    }
    const prevKind = room.kind;
    const prevLeague = room.leagueId;
    if (msg.kind === 'cup' || msg.kind === 'league') room.kind = msg.kind;
    if (msg.leagueId === 'IPL' || msg.leagueId === 'PSL' || msg.leagueId === 'BBL') room.leagueId = msg.leagueId;
    if (msg.cupMode === 'T20' || msg.cupMode === 'ODI' || msg.cupMode === 'WTC') room.cupMode = msg.cupMode;
    if (room.kind === 'cup') room.mode = 'real';
    else if (msg.mode === 'real' || msg.mode === 'draft') room.mode = msg.mode;
    room.guessOn = false;

    if (prevKind !== room.kind || (room.kind === 'league' && prevLeague !== room.leagueId)) {
      for (const m of room.members) m.teamId = null;
    }
    schedulePersistRooms();
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'claim_team') {
    if (room.status !== 'lobby') {
      sendJson(sess.ws, { type: 'room_error', message: 'Teams are locked after tournament starts.' });
      return;
    }
    const tid = msg.teamId ? String(msg.teamId) : null;
    if (tid) {
      const takenBy = room.members.find((m) => m.id !== member.id && m.teamId === tid);
      if (takenBy) {
        sendJson(sess.ws, { type: 'room_error', message: `${tid} is already claimed by ${takenBy.name}.` });
        return;
      }
    }
    member.teamId = tid;
    schedulePersistRooms();
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'start_tournament') {
    if (!member.isHost) {
      sendJson(sess.ws, { type: 'room_error', message: 'Only Host can start the tournament.' });
      return;
    }
    if (room.status !== 'lobby') return;
    if (Array.isArray(msg.autoAssignments)) {
      for (const assign of msg.autoAssignments) {
        const target = room.members.find((m) => m.id === assign.memberId);
        if (target && !target.teamId && assign.teamId) {
          const already = room.members.some((m) => m.teamId === assign.teamId);
          if (!already) target.teamId = assign.teamId;
        }
      }
    }
    const missingTeam = room.members.find((m) => !m.teamId);
    if (missingTeam) {
      sendJson(sess.ws, { type: 'room_error', message: `All joined players must have a team (${missingTeam.name} has none).` });
      return;
    }
    if (!msg.gameState) {
      sendJson(sess.ws, { type: 'room_error', message: 'Missing initial tournament state.' });
      return;
    }
    room.status = 'active';
    room.gameState = msg.gameState;
    room.liveMatch = null;
    room.lastCompletedMatchN = null;
    schedulePersistRooms(true);
    broadcastRoom(room, 'room_state', { started: true, toast: `Tournament started! Room Code: ${room.code}` });
    return;
  }

  if (msg.type === 'draft_action') {
    if (room.status !== 'active' || !room.gameState) return;
    const S = room.gameState;
    const hTeams = humanTeamMap(room);
    const op = String(msg.op || '');

    if (op === 'retain_update') {
      if (S.phase !== 'retain') return;
      if (!member.teamId || member.teamId !== msg.teamId) {
        sendJson(sess.ws, { type: 'room_error', message: 'You can only modify retentions for your own franchise.' });
        return;
      }
      S.squads[member.teamId] = Array.isArray(msg.squadIds) ? msg.squadIds : [];
      if (!S.retainReady) S.retainReady = {};
      S.retainReady[member.teamId] = !!msg.ready;
      if (msg.feedMsg) {
        S.feed = Array.isArray(S.feed) ? [msg.feedMsg, ...S.feed].slice(0, 35) : [msg.feedMsg];
      }
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }

    if (op === 'ai_retain_fill') {
      if (!member.isHost || S.phase !== 'retain') return;
      const aiSquads = msg.aiSquads || {};
      for (const [tid, list] of Object.entries(aiSquads)) {
        if (!hTeams.has(tid)) S.squads[tid] = list;
      }
      S.aiRetained = true;
      if (msg.feedMsg) S.feed = [msg.feedMsg, ...(S.feed || [])].slice(0, 35);
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }

    if (op === 'advance_to_direct') {
      if (!member.isHost || S.phase !== 'retain') return;
      const notReady = room.members.find((m) => m.connected && m.teamId && !S.retainReady?.[m.teamId]);
      if (notReady) {
        sendJson(sess.ws, { type: 'room_error', message: `Waiting for ${notReady.name} (${notReady.teamId}) to lock retentions.` });
        return;
      }
      const aiSquads = msg.aiSquads || {};
      for (const [tid, list] of Object.entries(aiSquads)) {
        if (!hTeams.has(tid)) S.squads[tid] = list;
      }
      S.aiRetained = true;
      S.phase = 'direct';
      if (msg.feedMsg) S.feed = [msg.feedMsg, ...(S.feed || [])].slice(0, 35);
      schedulePersistRooms(true);
      broadcastRoom(room, 'room_state', { toast: 'Direct Signing Window is now open!' });
      return;
    }

    if (op === 'direct_pick') {
      if (S.phase !== 'direct') return;
      if (!member.teamId || member.teamId !== msg.teamId) {
        sendJson(sess.ws, { type: 'room_error', message: 'Only control your own franchise.' });
        return;
      }
      const tid = member.teamId;
      const pid = msg.pid ? String(msg.pid) : null;
      const prev = S.directPick?.[tid] || null;
      if (prev && prev === pid) {
        S.directPick[tid] = null;
        S.squads[tid] = (S.squads[tid] || []).filter((x: string) => x !== pid);
        if (!S.directAvail.includes(pid)) S.directAvail.unshift(pid);
        S.directDone[tid] = false;
      } else {
        if (pid && !S.directAvail.includes(pid)) {
          sendJson(sess.ws, { type: 'room_error', message: 'Player already claimed by another franchise!' });
          return;
        }
        if (prev) {
          S.squads[tid] = (S.squads[tid] || []).filter((x: string) => x !== prev);
          if (!S.directAvail.includes(prev)) S.directAvail.unshift(prev);
        }
        if (pid) {
          S.directAvail = S.directAvail.filter((x: string) => x !== pid);
          S.squads[tid].push(pid);
          S.directPick[tid] = pid;
        } else {
          S.directPick[tid] = null;
        }
        S.directDone[tid] = !!msg.lock;
        if (msg.feedMsg) {
          S.feed = Array.isArray(S.feed) ? [msg.feedMsg, ...S.feed].slice(0, 35) : [msg.feedMsg];
        }
      }
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }

    if (op === 'direct_lock') {
      if (S.phase !== 'direct' || !member.teamId) return;
      const tid = member.teamId;
      if (msg.skip && S.directPick?.[tid]) {
        const prev = S.directPick[tid];
        S.squads[tid] = (S.squads[tid] || []).filter((x: string) => x !== prev);
        if (!S.directAvail.includes(prev)) S.directAvail.unshift(prev);
        S.directPick[tid] = null;
      }
      S.directDone[tid] = true;
      if (msg.feedMsg) {
        S.feed = Array.isArray(S.feed) ? [msg.feedMsg, ...S.feed].slice(0, 35) : [msg.feedMsg];
      }
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }

    if (op === 'ai_direct_fill') {
      if (!member.isHost || S.phase !== 'direct') return;
      if (msg.nextState) {
        // Only apply direct picks for CPU teams; never clobber human picks
        for (const tid of Object.keys(msg.nextState.squads || {})) {
          if (!hTeams.has(tid)) {
            S.squads[tid] = msg.nextState.squads[tid];
            S.directPick[tid] = msg.nextState.directPick?.[tid] || null;
            S.directDone[tid] = !!msg.nextState.directDone?.[tid];
          }
        }
        // Reconcile directAvail cleanly
        const claimed = new Set<string>();
        for (const tid of Object.keys(S.directPick || {})) {
          if (S.directPick[tid]) claimed.add(S.directPick[tid]);
        }
        S.directAvail = (msg.nextState.directAvail || S.directAvail).filter((id: string) => !claimed.has(id));
        if (msg.nextState.feed) S.feed = msg.nextState.feed.slice(0, 35);
      }
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }

    if (op === 'advance_to_draft') {
      if (!member.isHost || S.phase !== 'direct') return;
      const notReady = room.members.find((m) => m.connected && m.teamId && !S.directDone?.[m.teamId]);
      if (notReady) {
        sendJson(sess.ws, { type: 'room_error', message: `Waiting for ${notReady.name} (${notReady.teamId}) to lock/skip Direct Signing.` });
        return;
      }
      if (!msg.nextState) return;
      // Preserve human selections if anything changed slightly
      room.gameState = msg.nextState;
      schedulePersistRooms(true);
      broadcastRoom(room, 'room_state', { toast: 'Snake Draft is now LIVE!' });
      return;
    }

    if (op === 'draft_preview') {
      if (S.phase !== 'draft') return;
      const turnTid = getLeagueDraftTurn(S);
      if (!turnTid || !member.teamId || member.teamId !== turnTid) return;
      const pid = msg.pid ? String(msg.pid) : null;
      S.livePreview = pid ? {
        tid: member.teamId,
        ownerName: member.name,
        pid,
        playerName: String(msg.playerName || ''),
        role: String(msg.role || ''),
        tier: String(msg.tier || ''),
        priceCr: Number(msg.priceCr || 0),
        at: Date.now()
      } : null;
      broadcastRoom(room, 'draft_preview', { livePreview: S.livePreview }, sess);
      return;
    }

    if (op === 'draft_pick' || op === 'ai_draft_pick') {
      if (S.phase !== 'draft') return;
      const turnTid = getLeagueDraftTurn(S);
      if (!turnTid) return;
      const turnOwner = hTeams.get(turnTid);
      if (op === 'draft_pick') {
        if (!turnOwner || turnOwner.id !== member.id) {
          sendJson(sess.ws, { type: 'room_error', message: turnOwner ? `It is ${turnOwner.name}'s (${turnTid}) turn to pick!` : 'CPU is currently picking.' });
          return;
        }
      } else {
        if (!member.isHost) {
          sendJson(sess.ws, { type: 'room_error', message: 'Only Host advances CPU draft picks.' });
          return;
        }
        if (turnOwner && turnOwner.connected) {
          sendJson(sess.ws, { type: 'room_error', message: `Cannot skip ${turnOwner.name}'s (${turnTid}) draft pick!` });
          return;
        }
      }
      if (!msg.nextState) return;
      msg.nextState.livePreview = null;
      room.gameState = msg.nextState;
      schedulePersistRooms();
      broadcastRoom(room);
      return;
    }
    return;
  }

  if (msg.type === 'update_roster') {
    if (room.status !== 'active' || !room.gameState) return;
    if (!member.teamId || member.teamId !== msg.teamId) {
      sendJson(sess.ws, { type: 'room_error', message: 'You can only edit your own squad lineup.' });
      return;
    }
    const fmtKey = msg.fmtKey === 'TEST' ? 'TEST' : 'T20';
    if (!room.gameState.rosters) room.gameState.rosters = {};
    if (!room.gameState.rosters[member.teamId]) room.gameState.rosters[member.teamId] = {};
    room.gameState.rosters[member.teamId][fmtKey] = msg.rosterIds;
    schedulePersistRooms();
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'season_sim') {
    if (room.status !== 'active' || !room.gameState) return;
    if (room.liveMatch) {
      sendJson(sess.ws, { type: 'room_error', message: 'A live match is currently in progress in this room.' });
      return;
    }
    const hTeams = humanTeamMap(room);
    const cur = findNextFixture(room.gameState);
    if (!cur) return;

    const ownerA = hTeams.get(cur.a);
    const ownerB = hTeams.get(cur.b);

    if (msg.op === 'sim_ai') {
      if (!member.isHost) {
        sendJson(sess.ws, { type: 'room_error', message: 'Only Host can simulate CPU matches.' });
        return;
      }
      if (ownerA || ownerB) {
        const who = ownerA?.name || ownerB?.name;
        sendJson(sess.ws, { type: 'room_error', message: `Cannot skip ${who}'s match! Only that player can simulate or play their own match.` });
        return;
      }
      if (!msg.nextState) return;
      // Validate that if multiple fixtures were fast-simmed, NO human fixture was simulated!
      const prevFxMap = new Map<number, any>();
      [...(room.gameState.fx || []), ...(room.gameState.po || [])].forEach((m: any) => prevFxMap.set(m.n, m));
      const newAll = [...(msg.nextState.fx || []), ...(msg.nextState.po || [])];
      for (const nm of newAll) {
        const old = prevFxMap.get(nm.n);
        if (old && !old.res && nm.res) {
          if (hTeams.has(nm.a) || hTeams.has(nm.b)) {
            sendJson(sess.ws, { type: 'room_error', message: 'Stopped: User matches cannot be simulated by Host!' });
            return;
          }
        }
      }
      room.gameState = msg.nextState;
      room.lastCompletedMatchN = typeof msg.lastSimMatchN === 'number' ? msg.lastSimMatchN : cur.n;
      schedulePersistRooms(true);
      broadcastRoom(room, 'room_state', { simMatchN: room.lastCompletedMatchN });
      return;
    }

    if (msg.op === 'sim_my_match') {
      // Only allowed when ONE side is this member and the other side is CPU (cannot skip another human!)
      const isMine = cur.a === member.teamId || cur.b === member.teamId;
      const otherTid = cur.a === member.teamId ? cur.b : cur.a;
      const otherHuman = hTeams.get(otherTid);
      if (!isMine) {
        sendJson(sess.ws, { type: 'room_error', message: 'You can only simulate your own match.' });
        return;
      }
      if (otherHuman) {
        sendJson(sess.ws, { type: 'room_error', message: `${otherHuman.name} is human-controlled — play Live H2H or wait for ${otherHuman.name}!` });
        return;
      }
      if (!msg.nextState) return;
      room.gameState = msg.nextState;
      room.lastCompletedMatchN = cur.n;
      schedulePersistRooms(true);
      broadcastRoom(room, 'room_state', { simMatchN: cur.n, toast: `${member.name} simulated Match #${cur.n}` });
      return;
    }
    return;
  }

  if (msg.type === 'watch_start') {
    if (room.status !== 'active' || !room.gameState) return;
    if (room.liveMatch) {
      sendJson(sess.ws, { type: 'room_error', message: 'A live match is already active in this room.' });
      return;
    }
    const cur = findNextFixture(room.gameState);
    if (!cur || cur.n !== msg.matchN) return;
    const hTeams = humanTeamMap(room);
    const ownerA = hTeams.get(cur.a);
    const ownerB = hTeams.get(cur.b);
    if (!ownerA && !ownerB) {
      if (!member.isHost) {
        sendJson(sess.ws, { type: 'room_error', message: 'Only Host can launch Watch Live for CPU matches.' });
        return;
      }
    } else if (ownerA && ownerB) {
      // Human vs Human: allow host or participant only if requested (or let participant watch together)
      if (!member.isHost && member.id !== ownerA.id && member.id !== ownerB.id) {
        sendJson(sess.ws, { type: 'room_error', message: 'Only match participants or Host can start broadcast.' });
        return;
      }
    } else {
      const soloOwner = ownerA || ownerB!;
      if (member.id !== soloOwner.id && !member.isHost) {
        sendJson(sess.ws, { type: 'room_error', message: `Only ${soloOwner.name} can start their match.` });
        return;
      }
    }

    room.liveMatch = {
      matchN: cur.n,
      mode: 'watch_ai',
      status: 'watching',
      controllerId: member.id,
      teamA: cur.a,
      teamB: cur.b,
      watchState: {
        matchN: cur.n,
        result: msg.result,
        stream: msg.stream,
        i: 0,
        speed: msg.speed ?? 240,
        balls: [],
        log: [],
        breakCard: null
      },
      updatedAt: Date.now()
    };
    schedulePersistRooms();
    broadcastRoom(room, 'room_state', { watchStarted: true, toast: `📺 Live Broadcast: ${cur.a} vs ${cur.b}` });
    return;
  }

  if (msg.type === 'watch_ctrl') {
    if (!room.liveMatch || room.liveMatch.mode !== 'watch_ai') return;
    if (room.liveMatch.controllerId !== member.id) return;
    if (msg.action === 'stop') {
      room.liveMatch = null;
      schedulePersistRooms();
      broadcastRoom(room, 'room_state', { watchStopped: true });
      return;
    }
    if (msg.action === 'finish') {
      const mN = room.liveMatch.matchN;
      room.liveMatch = null;
      if (msg.nextState) {
        room.gameState = msg.nextState;
        room.lastCompletedMatchN = mN;
      }
      schedulePersistRooms(true);
      broadcastRoom(room, 'room_state', { watchFinished: true, simMatchN: mN });
      return;
    }
    if (room.liveMatch.watchState && msg.watchState) {
      room.liveMatch.watchState = {
        ...room.liveMatch.watchState,
        i: msg.watchState.i,
        speed: msg.watchState.speed,
        balls: msg.watchState.balls || [],
        log: msg.watchState.log || [],
        breakCard: msg.watchState.breakCard || null
      };
      room.liveMatch.updatedAt = Date.now();
      const set = socketsByRoom.get(room.code);
      if (set) {
        for (const s of set) {
          if (s !== sess) {
            sendJson(s.ws, { type: 'watch_sync', watchState: room.liveMatch.watchState });
          }
        }
      }
    }
    return;
  }

  if (msg.type === 'solo_match_start') {
    if (room.status !== 'active' || !room.gameState) return;
    const cur = findNextFixture(room.gameState);
    if (!cur || cur.n !== msg.matchN) return;
    const hTeams = humanTeamMap(room);
    if (cur.a !== member.teamId && cur.b !== member.teamId) {
      sendJson(sess.ws, { type: 'room_error', message: 'Not your team match.' });
      return;
    }
    const otherTid = cur.a === member.teamId ? cur.b : cur.a;
    if (hTeams.has(otherTid)) {
      sendJson(sess.ws, { type: 'room_error', message: 'Opponent is human-controlled — use Live H2H!' });
      return;
    }
    if (msg.rosterIds) {
      const fmtKey = room.kind === 'cup' && room.cupMode === 'WTC' ? 'TEST' : 'T20';
      if (!room.gameState.rosters) room.gameState.rosters = {};
      if (!room.gameState.rosters[member.teamId!]) room.gameState.rosters[member.teamId!] = {};
      room.gameState.rosters[member.teamId!][fmtKey] = msg.rosterIds;
    }
    room.liveMatch = {
      matchN: cur.n,
      mode: 'user_cpu',
      status: 'playing',
      controllerId: member.id,
      teamA: cur.a,
      teamB: cur.b,
      snapshot: msg.snapshot || null,
      updatedAt: Date.now()
    };
    schedulePersistRooms();
    broadcastRoom(room, 'room_state', { toast: `🔴 ${member.name} started LIVE Match #${cur.n}` }, sess);
    return;
  }

  if (msg.type === 'live_snapshot_sync') {
    if (!room.liveMatch || room.liveMatch.matchN !== msg.matchN) return;
    if (room.liveMatch.controllerId !== member.id && member.teamId !== room.liveMatch.teamA && member.teamId !== room.liveMatch.teamB) return;
    room.liveMatch.snapshot = msg.snapshot;
    room.liveMatch.updatedAt = Date.now();
    const set = socketsByRoom.get(room.code);
    if (set) {
      for (const s of set) {
        if (s !== sess) {
          sendJson(s.ws, { type: 'live_spectate_sync', matchN: room.liveMatch.matchN, snapshot: msg.snapshot });
        }
      }
    }
    return;
  }

  if (msg.type === 'live_match_commit') {
    if (room.status !== 'active' || !room.gameState) return;
    const cur = findNextFixture(room.gameState);
    if (!cur || cur.n !== msg.matchN) {
      // Already committed (e.g., by other H2H player a moment earlier)
      sendJson(sess.ws, { type: 'room_state', room: sanitizeRoomForWire(room, member.id) });
      return;
    }
    if (cur.a !== member.teamId && cur.b !== member.teamId) return;
    if (room.liveMatch && room.liveMatch.committed) {
      sendJson(sess.ws, { type: 'room_state', room: sanitizeRoomForWire(room, member.id) });
      return;
    }
    if (room.liveMatch) room.liveMatch.committed = true;
    room.liveMatch = null;
    if (msg.nextState) {
      room.gameState = msg.nextState;
    }
    room.lastCompletedMatchN = cur.n;
    schedulePersistRooms(true);
    broadcastRoom(room, 'room_state', { simMatchN: cur.n, matchCommitted: true, toast: msg.toast || `Match #${cur.n} completed!` });
    return;
  }

  if (msg.type === 'h2h_ready') {
    if (room.status !== 'active' || !room.gameState) return;
    const cur = findNextFixture(room.gameState);
    if (!cur || cur.n !== msg.matchN) return;
    const hTeams = humanTeamMap(room);
    if (!hTeams.has(cur.a) || !hTeams.has(cur.b)) return;
    const myTid = member.teamId;
    if (!myTid || (myTid !== cur.a && myTid !== cur.b)) return;

    if (msg.rosterIds) {
      const fmtKey = room.kind === 'cup' && room.cupMode === 'WTC' ? 'TEST' : 'T20';
      if (!room.gameState.rosters) room.gameState.rosters = {};
      if (!room.gameState.rosters[myTid]) room.gameState.rosters[myTid] = {};
      room.gameState.rosters[myTid][fmtKey] = msg.rosterIds;
    }

    if (!room.liveMatch || room.liveMatch.matchN !== cur.n || room.liveMatch.mode !== 'h2h') {
      const ownerA = hTeams.get(cur.a)!;
      room.liveMatch = {
        matchN: cur.n,
        mode: 'h2h',
        status: 'tactics',
        controllerId: ownerA.id,
        teamA: cur.a,
        teamB: cur.b,
        readyTeams: { [myTid]: true },
        updatedAt: Date.now()
      };
    } else {
      room.liveMatch.readyTeams = room.liveMatch.readyTeams || {};
      room.liveMatch.readyTeams[myTid] = true;
      room.liveMatch.updatedAt = Date.now();
    }

    const bothReady = !!(room.liveMatch.readyTeams?.[cur.a] && room.liveMatch.readyTeams?.[cur.b]);
    if (bothReady && room.liveMatch.status === 'tactics') {
      const caller = hTeams.get(cur.a)!;
      room.liveMatch.status = 'toss';
      room.liveMatch.toss = {
        callerTeam: cur.a,
        callerName: caller.name
      };
      schedulePersistRooms();
      broadcastRoom(room, 'room_state', { h2hTossReady: true, toast: 'Both captains ready — Coin Toss!' });
    } else {
      schedulePersistRooms();
      const oppTid = member.teamId === cur.a ? cur.b : cur.a;
      const oppMem = hTeams.get(oppTid);
      broadcastRoom(room, 'room_state', { toast: `${member.name} is READY for H2H Match #${cur.n}${oppMem ? ` (waiting for ${oppMem.name})` : ''}` });
    }
    return;
  }

  if (msg.type === 'h2h_toss_call') {
    const lm = room.liveMatch;
    if (!lm || lm.mode !== 'h2h' || lm.status !== 'toss' || !lm.toss) return;
    if (member.teamId !== lm.toss.callerTeam) return;
    const call: 'HEADS' | 'TAILS' = msg.call === 'TAILS' ? 'TAILS' : 'HEADS';
    const coin: 'HEADS' | 'TAILS' = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
    lm.toss.call = call;
    lm.toss.coin = coin;
    lm.toss.winnerTeam = call === coin ? lm.teamA : lm.teamB;
    lm.updatedAt = Date.now();
    schedulePersistRooms();
    broadcastRoom(room, 'room_state');
    return;
  }

  if (msg.type === 'h2h_toss_choice') {
    const lm = room.liveMatch;
    if (!lm || lm.mode !== 'h2h' || lm.status !== 'toss' || !lm.toss || !lm.toss.winnerTeam) return;
    if (member.teamId !== lm.toss.winnerTeam) return;
    const choice: 'BAT' | 'BOWL' = msg.choice === 'BOWL' ? 'BOWL' : 'BAT';
    lm.toss.choice = choice;
    const otherTeam = lm.toss.winnerTeam === lm.teamA ? lm.teamB : lm.teamA;
    const batFirst = choice === 'BAT' ? lm.toss.winnerTeam : otherTeam;
    const fmt = room.kind === 'cup' ? (room.cupMode === 'WTC' ? 'TEST' : (room.cupMode === 'ODI' ? 'ODI' : 'OV20')) : 'OV20';
    const seed = Math.floor(Math.random() * 1e9);
    const STADIUM_IDS = ['mcg', 'lords', 'wankhede', 'lahore'];
    const stadiumId = STADIUM_IDS[Math.abs((lm.matchN || 1) - 1) % STADIUM_IDS.length];
    lm.status = 'playing';
    lm.startData = {
      matchN: lm.matchN,
      p1: lm.teamA,
      p2: lm.teamB,
      fmt,
      batFirst,
      seed,
      stadiumId,
      involved: false
    };
    lm.updatedAt = Date.now();
    schedulePersistRooms(true);
    broadcastRoom(room, 'h2h_match_start', { startData: lm.startData });
    return;
  }

  if (msg.type === 'h2h_abort') {
    const lm = room.liveMatch;
    if (!lm) return;
    if (member.teamId !== lm.teamA && member.teamId !== lm.teamB && !member.isHost) return;
    if (lm.status === 'playing') return;
    room.liveMatch = null;
    schedulePersistRooms();
    broadcastRoom(room, 'room_state');
    return;
  }

  if (msg.type === 'h2h_ball_ev') {
    const lm = room.liveMatch;
    if (!lm || lm.mode !== 'h2h' || lm.status !== 'playing') return;
    if (member.teamId !== lm.teamA && member.teamId !== lm.teamB) return;
    if (msg.snapshot) lm.snapshot = msg.snapshot;
    lm.updatedAt = Date.now();
    const set = socketsByRoom.get(room.code);
    if (set) {
      for (const s of set) {
        if (s !== sess) {
          sendJson(s.ws, {
            type: 'h2h_ball_ev',
            matchN: lm.matchN,
            ev: msg.ev,
            data: msg.data,
            snapshot: msg.snapshot || null
          });
        }
      }
    }
    return;
  }

  if (msg.type === 'voice_join') {
    member.voiceActive = true;
    member.voiceMuted = !!msg.muted;
    broadcastRoom(room, 'room_state', { voiceOnly: true });
    return;
  }

  if (msg.type === 'voice_leave') {
    member.voiceActive = false;
    member.voiceMuted = false;
    broadcastRoom(room, 'room_state', { voiceOnly: true });
    return;
  }

  if (msg.type === 'voice_mute') {
    if (member.voiceActive) {
      member.voiceMuted = !!msg.muted;
      broadcastRoom(room, 'room_state', { voiceOnly: true });
    }
    return;
  }

  if (msg.type === 'rtc_signal') {
    const targetId = String(msg.targetId || '');
    const signalType = String(msg.signalType || '');
    if (!targetId || !['offer', 'answer', 'ice'].includes(signalType)) return;
    const targetMember = room.members.find((m) => m.id === targetId);
    if (!targetMember) return;
    const set = socketsByRoom.get(room.code);
    if (set) {
      for (const s of set) {
        if (s !== sess && s.memberId === targetId) {
          sendJson(s.ws, {
            type: 'rtc_signal',
            fromId: member.id,
            fromName: member.name,
            signalType,
            payload: msg.payload ?? null
          });
        }
      }
    }
    return;
  }
}

async function startServer() {
  loadRoomsFromDisk();

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ ok: false, message: 'Room not found' });
      return;
    }
    res.json({
      ok: true,
      code: room.code,
      kind: room.kind,
      leagueId: room.leagueId,
      cupMode: room.cupMode,
      mode: room.mode,
      status: room.status,
      members: room.members.map((m) => ({ name: m.name, teamId: m.teamId, isHost: m.isHost, connected: m.connected }))
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const now = Date.now();
    const sess: ClientSession = { ws, roomCode: null, memberId: null, alive: true, lastSeen: now };
    sessions.add(sess);

    ws.on('pong', () => {
      sess.alive = true;
      sess.lastSeen = Date.now();
      if (sess.roomCode && sess.memberId) {
        const r = rooms.get(sess.roomCode);
        const mem = r?.members.find((m) => m.id === sess.memberId);
        if (mem) {
          mem.lastSeen = sess.lastSeen;
          if (!mem.connected) {
            mem.connected = true;
            broadcastRoom(r!);
          }
        }
      }
    });

    ws.on('message', (buf) => {
      sess.alive = true;
      sess.lastSeen = Date.now();
      handleMessage(sess, String(buf));
    });

    ws.on('close', () => {
      sessions.delete(sess);
      detachSession(sess);
    });

    ws.on('error', () => {
      sessions.delete(sess);
      detachSession(sess);
    });
  });

  const heartbeat = setInterval(() => {
    const now = Date.now();
    for (const sess of Array.from(sessions)) {
      // Allow up to 90s of total silence before dropping so background/throttled mobile tabs don't false-offline
      if (!sess.alive && now - sess.lastSeen > 90000) {
        try {
          sess.ws.terminate();
        } catch {
          // ignore
        }
        sessions.delete(sess);
        detachSession(sess);
        continue;
      }
      sess.alive = false;
      try {
        if (sess.ws.readyState === WebSocket.OPEN) {
          sess.ws.ping();
        }
      } catch {
        // ignore
      }
    }
  }, 20000);

  server.on('close', () => {
    clearInterval(heartbeat);
    schedulePersistRooms(true);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use('/world-clash-2026.html', (_req, res, next) => {
      try {
        execSync('npm run build', { cwd: __dirname, stdio: 'ignore' });
        const builtFile = path.join(__dirname, 'dist', 'world-clash-2026.html');
        if (fs.existsSync(builtFile)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(fs.readFileSync(builtFile));
          return;
        }
      } catch {
        // Fall back to static file
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    const publicDir = path.join(__dirname, 'public');
    app.use('/world-clash-2026.html', (_req, res) => {
      const distHtml = path.join(distDir, 'world-clash-2026.html');
      const pubHtml = path.join(publicDir, 'world-clash-2026.html');
      const target = fs.existsSync(distHtml) ? distHtml : pubHtml;
      if (fs.existsSync(target)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(fs.readFileSync(target));
        return;
      }
      res.status(404).send('Offline build not found');
    });
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`World Clash 2026 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
