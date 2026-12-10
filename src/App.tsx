import { useEffect, type CSSProperties } from 'react';
import { initWorldClash } from './game/engine';
import { UiIcon } from './game/uiIcons';

export default function App() {
  useEffect(() => {
    const cleanup = initWorldClash();
    return cleanup;
  }, []);

  return (
    <>
      <div id="app">
        <header>
          <div className="brand">
            <span className="brand-badge">INTL 2026</span>
            <span>TEXT BROADCAST</span>
          </div>
          <button className="icon-pill" id="btn-back">
            <UiIcon name="back" size={12} /> MENU
          </button>
          <div id="hdr-title" />
          <nav className="nav-tabs">
            <button className="nav-btn active" data-view="home" data-action="switch-view">
              <UiIcon name="home" size={12} /> HOME
            </button>
            <button
              className="nav-btn"
              id="nav-match"
              data-view="match"
              data-action="switch-view"
              style={{ display: 'none' }}
            >
              LIVE
            </button>
            <button className="nav-btn" data-view="leaders" data-action="switch-view">
              <UiIcon name="chart" size={12} /> LEADERS
            </button>
            <button className="nav-btn" data-view="squads" data-action="switch-view">
              <UiIcon name="shirt" size={12} /> SQUADS
            </button>
            <button className="nav-btn" data-view="pvp" data-action="switch-view">
              <UiIcon name="lock" size={12} /> PRIVATE ROOM
            </button>
            <button className="nav-btn" data-view="journey" data-action="open-top-teams">
              <UiIcon name="trophy" size={12} /> TOP TEAMS
            </button>
          </nav>
          <button
            className="icon-pill online-room-hdr-pill"
            id="hdr-room-pill"
            data-action="copy-active-room-code"
            style={{ display: 'none' }}
          />
          <div className="hdr-actions">
            <button className="icon-pill" data-action="open-save">
              <UiIcon name="save" size={12} /> SAVE
            </button>
            <button className="icon-pill" id="btn-sfx" data-action="toggle-sfx">
              <UiIcon name="soundOn" size={12} /> SFX ON
            </button>
            <button className="icon-pill" id="btn-fs" title="Full screen">
              <UiIcon name="fullscreen" size={12} />
            </button>
          </div>
        </header>

        <div className="stage">
          {/* 0. MAIN MENU VIEW */}
          <section id="view-menu" className="view active">
            <div className="menu-wrap">
              <div className="menu-hero">
                <div className="menu-kicker">EDITION 2026 • BROADCAST ENGINE</div>
                <h1>
                  WORLD <em>CLASH</em>
                </h1>
                <div className="yr">2026</div>
                <div className="menu-sub">INTL CRICKET • LEAGUES • WORLD JOURNEY</div>
                <div id="menu-stats" />
                <div id="menu-room-bar" style={{ display: 'none' }} />
                <div className="menu-hero-acts">
                  <button
                    className="btn btn-green btn-sm menu-dl-btn"
                    id="btn-dl-offline"
                    data-action="download-offline-html"
                  >
                    <UiIcon name="download" size={12} /> DOWNLOAD OFFLINE (.HTML)
                  </button>
                  <button
                    className="btn btn-dark btn-sm"
                    data-action="toggle-fs"
                    title="Toggle Fullscreen"
                  >
                    <UiIcon name="fullscreen" size={12} /> FULL SCREEN
                  </button>
                </div>
              </div>
              <div className="menu-list-panel">
                <div className="menu-list-hdr">
                  <span>MODES &amp; TOOLS</span>
                  <span>ONE-CLICK LIST</span>
                </div>
                <div className="menu-list">
                  <button
                    className="menu-row resume"
                    id="tile-resume"
                    data-go="match"
                    style={{ display: 'none' }}
                  >
                    <div className="menu-row-main">
                      <span className="menu-row-name">RESUME MATCH</span>
                      <span className="menu-row-sub" id="tile-resume-sub" />
                    </div>
                    <span className="menu-row-go">RESUME &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#22e5a0' } as CSSProperties} data-go="home">
                    <div className="menu-row-main">
                      <span className="menu-row-name">QUICK MATCH</span>
                      <span className="menu-row-sub">5 OV · 10 OV · 20 OV · 50 OV ODI · TEST</span>
                    </div>
                    <span className="menu-row-go">PLAY &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#fbbf24' } as CSSProperties} data-go="cup">
                    <div className="menu-row-main">
                      <span className="menu-row-name">TOURNAMENTS</span>
                      <span className="menu-row-sub">T20 WORLD CUP · ODI WORLD CUP (50 OV) · WTC TEST</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#c084fc' } as CSSProperties} data-go="league">
                    <div className="menu-row-main">
                      <span className="menu-row-name">LEAGUES</span>
                      <span className="menu-row-sub">12-NATION FIRST-CLASS · IPL · PSL · BBL</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#38bdf8' } as CSSProperties} data-go="journey">
                    <div className="menu-row-main">
                      <span className="menu-row-name">WORLD JOURNEY</span>
                      <span className="menu-row-sub">JAN 2027+ · BILATERAL TEST · ODI · T20I CALENDAR</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#38bdf8' } as CSSProperties} data-go="quick">
                    <div className="menu-row-main">
                      <span className="menu-row-name">ONLINE MATCHMAKING</span>
                      <span className="menu-row-sub">FIND AN OPPONENT ONLINE + VOICE</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#818cf8' } as CSSProperties} data-go="pvp">
                    <div className="menu-row-main">
                      <span className="menu-row-name">PRIVATE ROOM</span>
                      <span className="menu-row-sub">MULTIPLAYER LEAGUES / CUPS &amp; 1V1 DUEL</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#fbbf24' } as CSSProperties} data-action="open-top-teams">
                    <div className="menu-row-main">
                      <span className="menu-row-name">TOP TEAMS &amp; ICC RATINGS</span>
                      <span className="menu-row-sub">LIVE TEAM RANKINGS ACROSS TEST · ODI · T20I</span>
                    </div>
                    <span className="menu-row-go">VIEW &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#64748b' } as CSSProperties} data-go="squads">
                    <div className="menu-row-main">
                      <span className="menu-row-name">SQUADS &amp; LINEUPS</span>
                      <span className="menu-row-sub">EDIT T20 / ODI &amp; TEST PLAYING XI</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#64748b' } as CSSProperties} data-go="leaders">
                    <div className="menu-row-main">
                      <span className="menu-row-name">LEADERBOARDS</span>
                      <span className="menu-row-sub">ALL-TIME BATTING, BOWLING &amp; MVP STATS</span>
                    </div>
                    <span className="menu-row-go">VIEW &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#2dd4bf' } as CSSProperties} data-go="lab">
                    <div className="menu-row-main">
                      <span className="menu-row-name">MATCHUP LAB</span>
                      <span className="menu-row-sub">BATTER VS BOWLER PROBABILITY CALCULATOR</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#64748b' } as CSSProperties} data-go="save">
                    <div className="menu-row-main">
                      <span className="menu-row-name">SAVE &amp; BACKUP</span>
                      <span className="menu-row-sub">BROWSER SAVE · EXPORT JSON · BACKUP CODE</span>
                    </div>
                    <span className="menu-row-go">OPEN &rsaquo;</span>
                  </button>
                  <button className="menu-row" style={{ '--accent': '#94a3b8' } as CSSProperties} data-go="help">
                    <div className="menu-row-main">
                      <span className="menu-row-name">HELP &amp; MECHANICS GUIDE</span>
                      <span className="menu-row-sub">SHOT ENGINE · LEAGUE RULES · TOURNAMENT FORMATS</span>
                    </div>
                    <span className="menu-row-go">READ &rsaquo;</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 1. QUICK MATCH SETUP VIEW */}
          <section id="view-home" className="view">
            <div className="home-list-shell">
              <div className="wc-list">
                <div className="home-sec-hdr">
                  <span>MATCH TEAMS (CLICK ROW TO CHANGE)</span>
                  <span>QUICK MATCH SETUP</span>
                </div>
                <button className="wc-row on" data-action="open-picker" data-slot="p1">
                  <div className="wc-row-left" id="home-p1-body" />
                  <div className="wc-row-right">
                    <span className="wc-row-stats" id="home-p1-meta" />
                    <span className="wc-row-act">CHANGE P1 &rsaquo;</span>
                  </div>
                </button>
                <button className="wc-row" data-action="open-picker" data-slot="p2">
                  <div className="wc-row-left" id="home-p2-body" />
                  <div className="wc-row-right">
                    <span className="wc-row-stats" id="home-p2-meta" />
                    <span className="wc-row-act">CHANGE P2 &rsaquo;</span>
                  </div>
                </button>
              </div>

              <div className="home-fmt-row">
                <div className="seg-pills">
                  <button className="seg-btn" data-fmt="OV5" data-action="set-format">
                    5 OV
                  </button>
                  <button className="seg-btn" data-fmt="OV10" data-action="set-format">
                    10 OV
                  </button>
                  <button className="seg-btn active" data-fmt="OV20" data-action="set-format">
                    20 OV
                  </button>
                  <button className="seg-btn" data-fmt="ODI" data-action="set-format">
                    50 OV
                  </button>
                  <button className="seg-btn" data-fmt="TEST" data-action="set-format">
                    TEST
                  </button>
                </div>
                <div className="home-act-row">
                  <button className="btn btn-green btn-sm" data-action="play-match">
                    PLAY MATCH
                  </button>
                  <button className="btn btn-blue btn-sm" data-action="watch-ai-sim">
                    WATCH AI SIM
                  </button>
                  <button className="btn btn-dark btn-sm" data-action="swap-teams">
                    SWAP TEAMS
                  </button>
                </div>
              </div>

              <div className="home-recent-wrap">
                <div className="home-sec-hdr">
                  <span>RECENT RESULTS &amp; SCORECARDS (CLICK TO OPEN)</span>
                  <span id="lbl-match-count">0 Played</span>
                </div>
                <div id="recent-strip" />
              </div>
            </div>
          </section>

          {/* 2. LIVE TEXT BROADCAST MATCH VIEW */}
          <section id="view-match" className="view">
            <div className="match-hdr">
              <div id="m-hdr-bat" className="mh-bat" />
              <div id="m-hdr-ctx" className="mh-ctx" />
              <div id="m-hdr-over">
                <div className="ho-info">
                  <span id="m-over-num">OVER 1 OF 20</span>
                  <span id="m-over-runs">0 RUNS</span>
                </div>
                <div className="tiles-6grid" id="m-ball-tiles" />
              </div>
              <div id="m-hdr-bowl" className="mh-bowl" />
            </div>

            <div className="match-body-3col">
              <div className="col-left">
                <div className="panel sb-crease-panel">
                  <div className="sb-sec-hdr">
                    <span className="sb-sec-title ui-lbl"><UiIcon name="bat" size={11} /> AT THE CREASE</span>
                    <span className="sb-pship-pill" id="m-pship">
                      P&apos;SHIP 0 (0)
                    </span>
                  </div>
                  <div className="batter-card striker" id="m-striker" />
                  <div className="batter-card" id="m-nonstriker" />
                </div>

                <div id="m-last-info">
                  <div>
                    <span>LAST OVER</span>
                    <b id="m-prev-over">--</b>
                  </div>
                  <div>
                    <span>LAST WKT</span>
                    <b id="m-last-wkt">None</b>
                  </div>
                </div>

                <div className="bowler-card" id="m-bowler" />
              </div>

              <div className="col-center" style={{ position: 'relative' }}>
                <div className="hero-banner" id="m-hero-box">
                  <div id="m-hero-title">READY FOR 1ST BALL</div>
                  <div id="m-hero-sub">Choose a shot on the right</div>
                  <div id="m-last-shot" />
                </div>

                <div id="m-guess-box" role="status" style={{ display: 'none' }}>
                  <div className="gs-slots">
                    <div className="gs-slot gs-bowl" id="gs-bowl">
                      <small className="ui-lbl"><UiIcon name="bowl" size={10} /> BOWLER</small>
                      <b />
                    </div>
                    <div className="gs-vs" id="gs-roll" />
                    <div className="gs-slot gs-bat" id="gs-bat">
                      <small className="ui-lbl"><UiIcon name="bat" size={10} /> BATTER</small>
                      <b />
                    </div>
                  </div>
                  <div id="gs-verdict" />
                  <div id="gs-ranges" />
                </div>
              </div>

              <div className="col-right">
                <div className="shots-grid" id="m-shots-grid" />
                <div id="m-wait">OPPONENT IS BATTING…</div>
                <div id="m-pick-row">
                  <button className="btn" id="m-pick-go" data-action="pick-go" />
                  <button className="btn btn-dark btn-sm" id="m-sim-toggle" data-action="toggle-sim-view" />
                </div>

                <div className="ai-sim-box" id="m-ai-box">
                  <div className="ai-sim-hdr">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="badge b-stk">LIVE SIM</span>
                        <span className="ai-sim-title" id="m-ai-title">
                          BOWLING IN PROGRESS
                        </span>
                      </div>
                      <div className="ai-sim-proj" id="m-ai-proj">
                        Projected: --
                      </div>
                    </div>
                  </div>

                  <div className="ai-comm-feed" id="m-ai-comm">
                    <div className="ai-comm-empty">Press 1 BALL, 1 OVER, or choose AUTOPLAY speed to watch live.</div>
                  </div>

                  <div className="ai-sim-actions">
                    <button className="btn btn-dark btn-sm" data-action="sim-ai-ball">
                      <UiIcon name="play" size={11} /> 1 BALL
                    </button>
                    <button className="btn btn-blue btn-sm" data-action="sim-ai-over">
                      <UiIcon name="bolt" size={11} /> 1 OVER
                    </button>
                    <button className="btn btn-purple btn-sm" id="m-ai-5ov" data-action="sim-ai-5overs">
                      5 OV
                    </button>
                    <button className="btn btn-amber btn-sm" data-action="sim-ai-innings">
                      <UiIcon name="flame" size={11} /> INNINGS
                    </button>
                    <button className="btn btn-green btn-sm" id="m-ai-finish" data-action="sim-ai-finish" style={{ display: 'none' }}>
                      <UiIcon name="check" size={11} /> FINISH
                    </button>
                  </div>

                  <div className="ai-sim-spd-row">
                    <span className="ai-spd-lbl">AUTO</span>
                    <div className="seg-pills">
                      <button className="seg-btn active" data-spd="0" data-action="set-auto-speed">
                        PAUSE
                      </button>
                      <button className="seg-btn" data-spd="500" data-action="set-auto-speed">
                        1X
                      </button>
                      <button className="seg-btn" data-spd="180" data-action="set-auto-speed">
                        3X
                      </button>
                      <button className="seg-btn" data-spd="55" data-action="set-auto-speed">
                        MAX
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. TOURNAMENTS VIEW (T20 WC, ODI WC & TEST CHAMPIONSHIP) */}
          <section id="view-cup" className="view">
            <div className="cup-wrap" id="cup-root" />
            <div id="cup-modal" className="cup-modal" />
          </section>

          {/* 3A. LEAGUES VIEW (12-NATION DOMESTIC FIRST-CLASS + IPL 2026, PSL 11 & BBL 15) */}
          <section id="view-league" className="view">
            <div className="lg-wrap" id="league-root" />
          </section>

          {/* 3B. CONTINUED WORLD JOURNEY & TOP TEAMS ICC RATINGS VIEW */}
          <section id="view-journey" className="view">
            <div className="car-wrap" id="journey-root" />
          </section>

          {/* 4. LEADERBOARDS VIEW */}
          <section id="view-leaders" className="view">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="ui-lbl" style={{ fontWeight: 900, fontSize: '11px', color: '#e2e8f0' }}>
                <UiIcon name="chart" size={13} /> WORLD CLASH 2026 ALL-TIME LEADERBOARDS
              </span>
              <span id="lb-journey-summary" style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8' }} />
            </div>
            <div className="leaders-3col">
              <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflow: 'hidden' }}>
                <div className="ui-lbl" style={{ fontWeight: 900, color: '#fbbf24', fontSize: '10.5px' }}>
                  <UiIcon name="cap" size={12} /> GOLDEN BAT CAP
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  <table className="tbl">
                    <thead>
                      <tr><th>#</th><th>PLAYER</th><th className="num">WKTS</th><th className="num">RUNS</th></tr>
                    </thead>
                    <tbody id="lb-bat" />
                  </table>
                </div>
              </div>
              <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflow: 'hidden' }}>
                <div className="ui-lbl" style={{ fontWeight: 900, color: '#c084fc', fontSize: '10.5px' }}>
                  <UiIcon name="bowl" size={12} /> GOLDEN BALL CAP
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  <table className="tbl">
                    <thead>
                      <tr><th>#</th><th>PLAYER</th><th className="num">RUNS</th><th className="num">WKTS</th></tr>
                    </thead>
                    <tbody id="lb-bowl" />
                  </table>
                </div>
              </div>
              <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflow: 'hidden' }}>
                <div className="ui-lbl" style={{ fontWeight: 900, color: '#34d399', fontSize: '10.5px' }}>
                  <UiIcon name="star" size={12} /> MVP POINTS INDEX
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  <table className="tbl">
                    <thead>
                      <tr><th>#</th><th>PLAYER</th><th className="num">R / W</th><th className="num">PTS</th></tr>
                    </thead>
                    <tbody id="lb-mvp" />
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* 5. SQUADS VIEW (PC CONSOLE LIST + SEE MORE PLAYER MODAL) */}
          <section id="view-squads" className="view">
            <div className="sq-console-root" id="squads-root" />
            <div id="squad-detail-modal" className="cup-modal" />
          </section>

          {/* 6. QUICK ONLINE MATCHMAKING VIEW */}
          <section id="view-quick" className="view">
            <div className="lobby">
              <div className="lobby-card">
                <div className="lobby-title">
                  ONLINE <em>MATCH</em>
                </div>
                <div id="qm-team-card" className="ol-team-box" data-action="open-picker" data-slot="online" />
                <div className="seg-pills" id="qm-fmt-pills">
                  <button className="seg-btn" data-fmt="OV5" data-action="set-format">
                    5 OV
                  </button>
                  <button className="seg-btn" data-fmt="OV10" data-action="set-format">
                    10 OV
                  </button>
                  <button className="seg-btn active" data-fmt="OV20" data-action="set-format">
                    20 OV
                  </button>
                  <button className="seg-btn" data-fmt="TEST" data-action="set-format">
                    TEST
                  </button>
                </div>
                <div id="qm-status" className="ol-status" aria-live="polite">
                  Pick your international team and find an opponent online.
                </div>
                <div className="voice-row" id="qm-voice-row" style={{ display: 'none' }}>
                  <button className="btn btn-purple voice-join-btn" id="qm-mic" data-action="toggle-voice">
                    <UiIcon name="mic" size={12} /> JOIN VOICE
                  </button>
                  <button
                    className="btn btn-dark voice-mute-btn"
                    id="qm-mute"
                    data-action="toggle-mute"
                    style={{ display: 'none' }}
                  >
                    <UiIcon name="micOff" size={12} /> MUTE
                  </button>
                </div>
                <div className="lobby-actions">
                  <button className="btn btn-green big" id="qm-find">
                    <UiIcon name="globe" size={13} /> FIND OPPONENT
                  </button>
                  <button className="btn btn-dark big" id="qm-cancel" style={{ display: 'none' }}>
                    <UiIcon name="close" size={13} /> CANCEL SEARCH
                  </button>
                </div>
                <div className="lobby-note">
                  Tap your team card above to switch nations before searching. If both players pick the same team, the
                  joining player gets an alternate nation.
                </div>
              </div>
            </div>
          </section>

          {/* 7. PRIVATE ROOM VIEW (MULTIPLAYER LEAGUES / TOURNAMENTS + 1V1 DUEL) */}
          <section id="view-pvp" className="view">
            <div className="lobby">
              <div className="lobby-card multi-mode" id="pvp-lobby-card">
                <div className="pvp-mode-tabs" id="pvp-mode-tabs">
                  <button className="pvp-mode-tab on ui-lbl" data-multi-tab="multi">
                    <UiIcon name="trophy" size={11} /> MULTIPLAYER LEAGUE / CUP
                  </button>
                  <button className="pvp-mode-tab ui-lbl" data-multi-tab="duel">
                    <UiIcon name="mic" size={11} /> 1V1 DUEL + VOICE
                  </button>
                </div>

                <div id="pvp-multi-pane" />

                <div id="pvp-1v1-pane" style={{ display: 'none', flexDirection: 'column', gap: '8px' }}>
                  <div className="lobby-title">
                    1V1 PRIVATE <em>DUEL</em>
                  </div>
                  <div id="pvp-matchup-preview" className="pvp-dual-teams" />
                  <div className="seg-pills" id="pvp-fmt-pills">
                    <button className="seg-btn" data-fmt="OV5" data-action="set-format">
                      5 OV
                    </button>
                    <button className="seg-btn" data-fmt="OV10" data-action="set-format">
                      10 OV
                    </button>
                    <button className="seg-btn active" data-fmt="OV20" data-action="set-format">
                      20 OV
                    </button>
                    <button className="seg-btn" data-fmt="TEST" data-action="set-format">
                      TEST
                    </button>
                  </div>
                  <div id="ol-idle" className="lobby-actions">
                    <button className="btn btn-green big" id="ol-create">
                      + CREATE ROOM
                    </button>
                    <div className="join-row">
                      <input id="ol-code" maxLength={6} placeholder="CODE" autoComplete="off" />
                      <button className="btn btn-blue big" id="ol-join">
                        JOIN
                      </button>
                    </div>
                    <button className="btn btn-dark btn-sm" data-action="start-pvp">
                      Local pass &amp; play instead
                    </button>
                  </div>
                  <div id="ol-room" className="lobby-actions" style={{ display: 'none' }}>
                    <div className="room-code-bar">
                      <span>ROOM CODE</span>
                      <b id="ol-room-code">----</b>
                      <button className="btn btn-dark btn-sm" data-action="copy-room-code">
                        <UiIcon name="copy" size={11} /> COPY
                      </button>
                    </div>
                    <div id="ol-status" className="ol-status">
                      Waiting for opponent…
                    </div>
                    <div className="voice-row" id="ol-voice-row">
                      <button className="btn btn-purple voice-join-btn" id="ol-mic" data-action="toggle-voice">
                        <UiIcon name="mic" size={12} /> JOIN VOICE
                      </button>
                      <button
                        className="btn btn-dark voice-mute-btn"
                        id="ol-mute"
                        data-action="toggle-mute"
                        style={{ display: 'none' }}
                      >
                        <UiIcon name="micOff" size={12} /> MUTE
                      </button>
                    </div>
                    <button className="btn btn-amber big" id="ol-start" style={{ display: 'none' }}>
                      <UiIcon name="play" size={13} /> START MATCH
                    </button>
                    <button className="btn btn-dark btn-sm" id="ol-leave">
                      Leave room
                    </button>
                  </div>
                  <div className="lobby-note" id="pvp-note">
                    Host picks P1 team &amp; overs. Guest picks P2 team once connected. Both players can use live voice chat.
                  </div>
                </div>
              </div>
            </div>
          </section>
          {/* 8. FULL-SCREEN VIEW: TEAM PICKER */}
          <section id="view-picker" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-action="close-fs">
                  <UiIcon name="back" size={12} /> BACK
                </button>
                <span id="picker-title" className="fs-title">SELECT INTERNATIONAL TEAM</span>
              </div>
            </div>
            <div className="fs-body">
              <div className="wc-list scroll" id="picker-grid" />
            </div>
          </section>

          {/* 9. FULL-SCREEN VIEW: PRE-MATCH SQUAD TACTICS */}
          <section id="view-tactics" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-action="close-fs">
                  <UiIcon name="back" size={12} /> BACK
                </button>
                <span id="tac-hdr" className="fs-title ui-lbl">
                  <UiIcon name="target" size={13} /> PRE-MATCH SQUAD TACTICS
                </span>
              </div>
              <div className="fs-top-actions">
                <button className="btn btn-amber btn-sm" data-action="tac-best-xi">
                  <UiIcon name="bolt" size={11} /> BEST FIT XI
                </button>
                <button className="btn btn-blue btn-sm" data-action="tac-order-xi">
                  <UiIcon name="sparkles" size={11} /> CRICKET ORDER
                </button>
                <button className="btn btn-dark btn-sm" data-action="tac-reset-xi">
                  <UiIcon name="refresh" size={11} /> DEFAULT
                </button>
              </div>
            </div>
            <div className="fs-body tac-fs-body">
              <div id="tac-swap-bar" />
              <div className="tac-body-2col">
                <div className="panel tac-left-panel">
                  <div className="tac-panel-hdr">
                    <span id="tac-xi-title" className="ui-lbl">
                      <UiIcon name="bat" size={11} /> PLAYING XI (#1–#11) &amp; BENCH (#12–#15)
                    </span>
                    <span id="tac-xi-note" className="tac-sub-note">
                      Tap two players to reorder batting or swap Bench
                    </span>
                  </div>
                  <div className="tac-xi-scroll" id="tac-xi-grid" />
                </div>
                <div className="tac-right-col">
                  <div className="panel tac-strat-panel">
                    <div className="tac-panel-hdr">
                      <span className="ui-lbl"><UiIcon name="chart" size={11} /> MATCHUP PREVIEW</span>
                      <span id="tac-fmt-tag" className="tac-sub-note" />
                    </div>
                    <div id="tac-matchup-box" />
                  </div>
                  <div className="panel tac-strat-panel">
                    <div className="tac-panel-hdr">
                      <span className="ui-lbl"><UiIcon name="list" size={11} /> XI BALANCE &amp; ORDER</span>
                    </div>
                    <div id="tac-summary-box" />
                  </div>
                  <div id="tac-warn" />
                  <button className="btn btn-green big tac-proceed-btn" id="tac-proceed-btn" data-action="tac-proceed">
                    <UiIcon name="coin" size={13} /> PROCEED TO COIN TOSS
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 10. FULL-SCREEN VIEW: COIN TOSS */}
          <section id="view-toss" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-action="close-fs">
                  <UiIcon name="back" size={12} /> BACK
                </button>
                <span className="fs-title ui-lbl"><UiIcon name="coin" size={13} /> MATCH COIN TOSS</span>
              </div>
            </div>
            <div className="fs-body toss-fs-body">
              <div className="toss-fs-card">
                <div
                  id="toss-banner"
                  style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '14px', fontWeight: 900 }}
                />
                <div id="toss-msg" style={{ fontSize: '13px', color: '#cbd5e1', fontWeight: 700 }}>
                  Call Heads or Tails!
                </div>
                <div id="toss-call-row" style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button className="btn btn-amber big" data-action="toss-call" data-call="HEADS">
                    <UiIcon name="coin" size={13} /> HEADS
                  </button>
                  <button className="btn btn-blue big" data-action="toss-call" data-call="TAILS">
                    <UiIcon name="coin" size={13} /> TAILS
                  </button>
                </div>
                <div id="toss-choice-row" style={{ display: 'none', gap: '12px', justifyContent: 'center' }}>
                  <button className="btn btn-green big" data-action="toss-choice" data-choice="BAT">
                    <UiIcon name="bat" size={13} /> BAT FIRST
                  </button>
                  <button className="btn btn-purple big" data-action="toss-choice" data-choice="BOWL">
                    <UiIcon name="bowl" size={13} /> BOWL FIRST
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 11. FULL-SCREEN VIEW: CRICKET BROADCAST SCORECARD */}
          <section id="view-scorecard" className="view fs-view">
            <div className="fs-topbar sc-modal-top">
              <div className="sc-top-left">
                <span id="sc-hdr" className="ui-lbl"><UiIcon name="chart" size={13} /> SCORECARD</span>
                <div className="sc-inn-bar" id="sc-inn-bar">
                  <button className="sc-inn-pill on" id="sc-btn-0" data-action="sc-inn" data-inn="0">
                    1ST INN
                  </button>
                  <button className="sc-inn-pill" id="sc-btn-1" data-action="sc-inn" data-inn="1">
                    2ND INN
                  </button>
                  <button className="sc-inn-pill" id="sc-btn-2" data-action="sc-inn" data-inn="2" style={{ display: 'none' }}>
                    3RD INN
                  </button>
                  <button className="sc-inn-pill" id="sc-btn-3" data-action="sc-inn" data-inn="3" style={{ display: 'none' }}>
                    4TH INN
                  </button>
                </div>
              </div>
              <div id="sc-footer-actions" className="fs-top-actions">
                <button className="btn btn-dark btn-sm" data-action="close-scorecard">
                  <UiIcon name="back" size={11} /> BACK
                </button>
              </div>
            </div>
            <div className="fs-body sc-modal-content">
              <div id="sc-win-banner" className="sc-status-bar st-neutral" />
              <div id="sc-summary-strip" style={{ display: 'none' }} />
              <div className="sc-2col">
                <div className="panel sc-card-panel">
                  <div className="sc-card-hdr" id="sc-bat-hdr">
                    <span className="ui-lbl"><UiIcon name="bat" size={11} /> BATTING</span>
                    <span id="sc-bat-tot" />
                  </div>
                  <div className="sc-tbl-wrap">
                    <table className="sc-tbl">
                      <thead>
                        <tr>
                          <th>BATTER</th>
                          <th>HOW OUT</th>
                          <th className="num">R</th>
                          <th className="num">B</th>
                          <th className="num">4s</th>
                          <th className="num">6s</th>
                          <th className="num">SR</th>
                        </tr>
                      </thead>
                      <tbody id="sc-bat" />
                    </table>
                    <div className="sc-yet-row" id="sc-yet-bat" />
                  </div>
                  <div className="sc-card-foot" id="sc-bat-foot" />
                </div>
                <div className="sc-right-col">
                  <div className="panel sc-card-panel sc-bowl-panel">
                    <div className="sc-card-hdr" id="sc-bowl-hdr">
                      <span className="ui-lbl"><UiIcon name="bowl" size={11} /> BOWLING</span>
                      <span id="sc-bowl-tot" />
                    </div>
                    <div className="sc-tbl-wrap">
                      <table className="sc-tbl">
                        <thead>
                          <tr>
                            <th>BOWLER</th>
                            <th className="num">O</th>
                            <th className="num">M</th>
                            <th className="num">R</th>
                            <th className="num">W</th>
                            <th className="num">0s</th>
                            <th className="num">ECON</th>
                          </tr>
                        </thead>
                        <tbody id="sc-bowl" />
                      </table>
                    </div>
                  </div>
                  <div className="panel sc-fow-panel" id="sc-potm" />
                </div>
              </div>
            </div>
          </section>

          {/* 12. FULL-SCREEN VIEW: SAVE MANAGER */}
          <section id="view-save" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-action="close-fs">
                  <UiIcon name="back" size={12} /> BACK
                </button>
                <span className="fs-title ui-lbl"><UiIcon name="save" size={13} /> OFFLINE SAVE MANAGER &amp; STATS</span>
              </div>
            </div>
            <div className="fs-body save-fs-body">
              <div className="save-fs-card">
                <div
                  id="save-summary"
                  style={{ background: '#162033', padding: '10px 12px', borderRadius: '8px', fontSize: '11.5px', lineHeight: 1.55 }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                  <button className="btn btn-green" data-action="manual-save">
                    <UiIcon name="save" size={12} /> SAVE IN BROWSER
                  </button>
                  <button className="btn btn-purple" data-action="export-html">
                    <UiIcon name="file" size={12} /> SAVE GAME AS .HTML
                  </button>
                  <button className="btn btn-blue" data-action="export-json">
                    <UiIcon name="download" size={12} /> EXPORT .JSON
                  </button>
                  <button className="btn btn-amber" data-action="import-json">
                    <UiIcon name="upload" size={12} /> IMPORT .JSON
                  </button>
                </div>
                <div
                  style={{
                    background: '#0b1222',
                    border: '1px solid #26334d',
                    borderRadius: '8px',
                    padding: '9px 11px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="ui-lbl" style={{ fontSize: '9.5px', fontWeight: 900, color: '#94a3b8' }}>
                      <UiIcon name="copy" size={11} /> BACKUP SAVE CODE (WORKS EVEN IF FILE DOWNLOAD IS BLOCKED)
                    </span>
                    <button className="btn btn-dark btn-sm" data-action="copy-save-code">
                      <UiIcon name="copy" size={11} /> COPY CODE
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      id="save-code-input"
                      placeholder="Paste backup code here to restore..."
                      style={{
                        flex: 1,
                        minWidth: 0,
                        background: '#162033',
                        color: '#f8fafc',
                        border: '1px solid #334155',
                        borderRadius: '6px',
                        padding: '6px 9px',
                        fontSize: '11px',
                        userSelect: 'text'
                      }}
                    />
                    <button className="btn btn-green btn-sm" data-action="load-save-code">
                      <UiIcon name="check" size={11} /> LOAD
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button className="btn btn-red btn-sm" data-action="reset-all">
                    <UiIcon name="trash" size={11} /> RESET PROGRESS
                  </button>
                </div>
                <input
                  type="file"
                  id="file-import"
                  accept=".json,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => (window as unknown as { handleImportJson?: (ev: unknown) => void }).handleImportJson?.(e)}
                />
              </div>
            </div>
          </section>

          {/* 13. FULL-SCREEN VIEW: HELP & MECHANICS GUIDE */}
          <section id="view-help" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-go="menu">
                  <UiIcon name="back" size={12} /> MENU
                </button>
                <span className="fs-title ui-lbl">
                  <UiIcon name="book" size={13} /> WORLD CLASH 2026 • HELP &amp; GAMEPLAY GUIDE
                </span>
              </div>
            </div>
            <div className="fs-body help-fs-body">
              <div className="help-root" id="help-root" />
            </div>
          </section>

          {/* 14. FULL-SCREEN VIEW: MATCHUP LAB (BATTER VS BOWLER ODDS) */}
          <section id="view-lab" className="view fs-view">
            <div className="fs-topbar">
              <div className="fs-top-left">
                <button className="btn btn-dark btn-sm" data-go="menu">
                  <UiIcon name="back" size={12} /> MENU
                </button>
                <span className="fs-title ui-lbl">
                  <UiIcon name="target" size={13} /> MATCHUP LAB • BATTER VS BOWLER ODDS
                </span>
              </div>
            </div>
            <div className="fs-body help-fs-body">
              <div className="help-root" id="lab-root" />
            </div>
          </section>
        </div>
        <div id="popLayer" />
        <div id="toast" />
      </div>
    </>
  );
}
