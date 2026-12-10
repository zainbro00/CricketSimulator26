import { INTL_RAW, PlayerRole } from './intlTeams';
import { PSLTier } from './pslData';

export type FcCompactPlayer =
  | string // Name resolved from INTL_RAW[domesticCode]
  | [string, PlayerRole, number, number, number];

export interface FcRawTeamSpec {
  id: string;
  name: string;
  short: string;
  c1: string;
  c2: string;
  group?: string;
  squad: FcCompactPlayer[];
}

export interface BuiltFcTeam {
  id: string;
  name: string;
  short: string;
  c1: string;
  c2: string;
  group?: string;
  maxRetain: number;
  retainPool: string[];
  officialSquad: string[];
}

export interface BuiltFcLeagueBundle {
  teams: Record<string, BuiltFcTeam>;
  players: {
    id: string;
    name: string;
    role: PlayerRole;
    bat: number;
    bowl: number;
    pwr: number;
    country: string;
    natCode: string;
    tier: PSLTier;
    priceCr: number;
  }[];
  directPool: {
    id: string;
    name: string;
    role: PlayerRole;
    bat: number;
    bowl: number;
    pwr: number;
    country: string;
    natCode: string;
    tier: PSLTier;
    priceCr: number;
  }[];
}

function slugifyId(prefix: string, name: string): string {
  return `${prefix}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
}

function inferTier(role: PlayerRole, bat: number, bowl: number, pwr: number): PSLTier {
  const score = role === 'AR'
    ? bat * 0.5 + bowl * 0.5 + pwr * 0.1
    : (role === 'BWL' || role === 'STK')
      ? bowl * 0.9 + bat * 0.1
      : bat * 0.8 + pwr * 0.2;
  if (score >= 82) return 'PLATINUM';
  if (score >= 73) return 'DIAMOND';
  if (score >= 65) return 'GOLD';
  if (score >= 56) return 'SILVER';
  return 'EMERGING';
}

function inferPrice(tier: PSLTier): number {
  if (tier === 'PLATINUM') return 4.5;
  if (tier === 'DIAMOND') return 3.2;
  if (tier === 'GOLD') return 2.2;
  if (tier === 'SILVER') return 1.4;
  return 0.8;
}

export function buildFcLeagueBundle(
  leaguePrefix: string,
  domesticCode: string,
  specs: FcRawTeamSpec[]
): BuiltFcLeagueBundle {
  const intlByName = new Map<string, [string, PlayerRole, number, number, number]>();
  const rawIntl = INTL_RAW[domesticCode];
  if (rawIntl) {
    rawIntl.p.forEach(([name, role, _tB, _tW, _tP, testBat, testBowl, testPwr]) => {
      intlByName.set(name, [name, role, testBat, testBowl, testPwr]);
    });
  }

  const playersMap = new Map<string, BuiltFcLeagueBundle['players'][number]>();
  const teams: Record<string, BuiltFcTeam> = {};

  for (const spec of specs) {
    const squadIds: string[] = [];
    for (const item of spec.squad) {
      let tuple: [string, PlayerRole, number, number, number];
      if (typeof item === 'string') {
        const found = intlByName.get(item);
        if (found) {
          tuple = found;
        } else {
          // Fallback scan across all nations in case of overseas star
          let alt: [string, PlayerRole, number, number, number] | null = null;
          for (const k of Object.keys(INTL_RAW)) {
            const m = INTL_RAW[k].p.find(r => r[0] === item);
            if (m) {
              alt = [m[0], m[1], m[5], m[6], m[7]];
              break;
            }
          }
          tuple = alt || [item, 'MID', 62, 18, 56];
        }
      } else {
        tuple = item;
      }

      const [name, role, bat, bowl, pwr] = tuple;
      let pid = slugifyId(leaguePrefix, name);
      // Guard rare exact-name collisions across teams by keeping shared unique id or disambiguating if ratings differ
      if (playersMap.has(pid)) {
        const ex = playersMap.get(pid)!;
        if (ex.name !== name) pid = slugifyId(`${leaguePrefix}_${spec.short}`, name);
      }
      if (!playersMap.has(pid)) {
        const tier = inferTier(role, bat, bowl, pwr);
        playersMap.set(pid, {
          id: pid,
          name,
          role,
          bat,
          bowl,
          pwr,
          country: domesticCode,
          natCode: domesticCode,
          tier,
          priceCr: inferPrice(tier)
        });
      }
      if (!squadIds.includes(pid)) squadIds.push(pid);
    }

    teams[spec.id] = {
      id: spec.id,
      name: spec.name,
      short: spec.short,
      c1: spec.c1,
      c2: spec.c2,
      group: spec.group,
      maxRetain: 5,
      retainPool: squadIds.slice(0, 6),
      officialSquad: squadIds
    };
  }

  const players = Array.from(playersMap.values());
  const directPool = [...players]
    .sort((a, b) => (b.bat + b.bowl) - (a.bat + a.bowl))
    .slice(0, Math.min(24, players.length));

  return { teams, players, directPool };
}
