import { useState, useEffect, useRef } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');`;

const STYLES = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --bg: #0C0E14;
    --surface: #13161F;
    --surface2: #1A1E2A;
    --border: #252836;
    --border2: #2E3347;
    --accent: #F0A500;
    --accent2: #FF6B35;
    --text: #E8EAF0;
    --text2: #8B90A0;
    --text3: #5A5F72;
    --green: #22C55E;
    --red: #EF4444;
    --blue: #3B82F6;
    --purple: #A855F7;
    --font: 'Outfit', sans-serif;
    --mono: 'JetBrains Mono', monospace;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--font); }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }

  .layout { display: flex; height: 100vh; overflow: hidden; }

  /* Sidebar */
  .sidebar {
    width: 220px; min-width: 220px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    padding: 0;
  }
  .sidebar-logo {
    padding: 20px 20px 16px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 10px;
  }
  .logo-icon {
    width: 32px; height: 32px; border-radius: 8px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
  }
  .logo-text { font-size: 16px; font-weight: 700; letter-spacing: -0.3px; }
  .logo-text span { color: var(--accent); }
  .logo-badge {
    margin-left: auto; font-size: 9px; font-weight: 600;
    background: var(--accent); color: #000; padding: 2px 6px;
    border-radius: 4px; letter-spacing: 0.5px;
  }

  .sidebar-section { padding: 16px 12px 8px; }
  .sidebar-label {
    font-size: 10px; font-weight: 600; letter-spacing: 1.2px;
    color: var(--text3); text-transform: uppercase; padding: 0 8px; margin-bottom: 4px;
  }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 8px; border-radius: 8px;
    cursor: pointer; transition: all 0.15s;
    color: var(--text2); font-size: 13.5px; font-weight: 500;
    position: relative;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: rgba(240,165,0,0.1); color: var(--accent); }
  .nav-item.active::before {
    content: ''; position: absolute; left: 0; top: 50%;
    transform: translateY(-50%); width: 3px; height: 16px;
    background: var(--accent); border-radius: 0 2px 2px 0;
  }
  .nav-icon { font-size: 15px; width: 18px; text-align: center; }
  .nav-badge {
    margin-left: auto; font-size: 10px; font-weight: 600;
    background: var(--accent); color: #000; padding: 1px 6px;
    border-radius: 10px; min-width: 18px; text-align: center;
  }
  .nav-badge.red { background: var(--red); color: #fff; }

  .sidebar-footer {
    margin-top: auto;
    padding: 16px 12px;
    border-top: 1px solid var(--border);
  }
  .agent-status {
    display: flex; align-items: center; gap: 8px;
    padding: 10px; border-radius: 8px;
    background: var(--surface2); border: 1px solid var(--border);
  }
  .status-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--green);
    box-shadow: 0 0 6px var(--green);
    animation: pulse-dot 2s infinite;
  }
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  .status-dot.offline { background: var(--text3); box-shadow: none; animation: none; }
  .status-info { flex: 1; }
  .status-name { font-size: 12px; font-weight: 600; }
  .status-label { font-size: 10px; color: var(--text3); }
  .status-toggle {
    width: 28px; height: 16px; border-radius: 8px;
    background: var(--green); position: relative; cursor: pointer;
    transition: background 0.2s;
  }
  .status-toggle.off { background: var(--border2); }
  .status-toggle::after {
    content: ''; position: absolute; top: 2px; right: 2px;
    width: 12px; height: 12px; border-radius: 50%; background: #fff;
    transition: transform 0.2s;
  }
  .status-toggle.off::after { transform: translateX(-12px); }

  /* Main */
  .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

  .topbar {
    height: 56px; min-height: 56px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; padding: 0 24px;
    background: var(--surface); gap: 12px;
  }
  .topbar-title { font-size: 16px; font-weight: 600; flex: 1; }
  .topbar-search {
    display: flex; align-items: center; gap: 8px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; padding: 6px 12px;
    font-size: 13px; color: var(--text2); width: 200px;
    cursor: pointer;
  }
  .topbar-search input {
    background: none; border: none; outline: none;
    color: var(--text); font-family: var(--font); font-size: 13px; width: 100%;
  }
  .topbar-search input::placeholder { color: var(--text3); }
  .topbar-btn {
    display: flex; align-items: center; justify-content: center;
    width: 32px; height: 32px; border-radius: 8px;
    background: var(--surface2); border: 1px solid var(--border);
    cursor: pointer; font-size: 14px; position: relative;
    transition: all 0.15s; color: var(--text2);
  }
  .topbar-btn:hover { border-color: var(--accent); color: var(--accent); }
  .notif-dot {
    position: absolute; top: 5px; right: 5px;
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--accent); border: 1px solid var(--surface);
  }
  .avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700; color: #000; cursor: pointer;
  }

  .content { flex: 1; overflow-y: auto; padding: 24px; }

  /* Cards */
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; padding: 20px;
  }
  .card-sm { padding: 16px; }
  .card-title {
    font-size: 11px; font-weight: 600; letter-spacing: 0.8px;
    color: var(--text3); text-transform: uppercase; margin-bottom: 12px;
  }

  /* Stats grid */
  .stats-grid {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
    margin-bottom: 20px;
  }
  .stat-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; padding: 18px 20px;
    position: relative; overflow: hidden; transition: border-color 0.2s;
  }
  .stat-card:hover { border-color: var(--border2); }
  .stat-card::after {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, var(--accent-color, var(--accent)), transparent);
    opacity: 0.6;
  }
  .stat-label { font-size: 11px; color: var(--text3); font-weight: 500; margin-bottom: 10px; }
  .stat-value { font-size: 28px; font-weight: 700; letter-spacing: -1px; line-height: 1; }
  .stat-sub {
    font-size: 11px; color: var(--text3); margin-top: 6px;
    display: flex; align-items: center; gap: 4px;
  }
  .stat-change { font-weight: 600; }
  .stat-change.up { color: var(--green); }
  .stat-change.down { color: var(--red); }
  .stat-icon {
    position: absolute; right: 16px; top: 16px;
    font-size: 22px; opacity: 0.15;
  }

  /* Grid layout */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .col-span-2 { grid-column: span 2; }

  /* Call list */
  .call-list { display: flex; flex-direction: column; gap: 1px; }
  .call-item {
    display: flex; align-items: center; gap: 14px;
    padding: 12px 16px; border-radius: 8px;
    cursor: pointer; transition: background 0.15s;
    border: 1px solid transparent;
  }
  .call-item:hover { background: var(--surface2); border-color: var(--border); }
  .call-item.active { background: rgba(240,165,0,0.07); border-color: rgba(240,165,0,0.2); }
  .call-avatar {
    width: 36px; height: 36px; min-width: 36px;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 600;
  }
  .call-info { flex: 1; min-width: 0; }
  .call-name { font-size: 13.5px; font-weight: 500; }
  .call-preview {
    font-size: 11.5px; color: var(--text3); margin-top: 1px;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .call-meta { text-align: right; }
  .call-time { font-size: 11px; color: var(--text3); font-family: var(--mono); }
  .call-duration { font-size: 11px; color: var(--text2); font-family: var(--mono); margin-top: 2px; }
  .call-type {
    display: inline-flex; align-items: center; gap: 3px;
    font-size: 10px; font-weight: 600; padding: 2px 6px;
    border-radius: 4px; letter-spacing: 0.3px;
  }
  .call-type.new { background: rgba(240,165,0,0.15); color: var(--accent); }
  .call-type.completed { background: rgba(34,197,94,0.1); color: var(--green); }
  .call-type.missed { background: rgba(239,68,68,0.1); color: var(--red); }
  .call-type.voicemail { background: rgba(168,85,247,0.1); color: var(--purple); }

  /* Live call banner */
  .live-banner {
    display: flex; align-items: center; gap: 12px;
    background: rgba(240,165,0,0.08); border: 1px solid rgba(240,165,0,0.25);
    border-radius: 10px; padding: 14px 18px; margin-bottom: 20px;
  }
  .live-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--accent); flex-shrink: 0;
    animation: pulse-dot 1s infinite;
  }
  .live-info { flex: 1; }
  .live-label { font-size: 10px; font-weight: 700; letter-spacing: 1px; color: var(--accent); text-transform: uppercase; }
  .live-text { font-size: 13px; color: var(--text); margin-top: 1px; }
  .live-timer {
    font-family: var(--mono); font-size: 16px; font-weight: 500;
    color: var(--accent); min-width: 48px; text-align: right;
  }
  .waveform {
    display: flex; align-items: center; gap: 2px; height: 24px; margin-right: 12px;
  }
  .wave-bar {
    width: 3px; background: var(--accent); border-radius: 2px;
    animation: wave 0.8s ease-in-out infinite;
    opacity: 0.7;
  }
  @keyframes wave {
    0%, 100% { transform: scaleY(0.3); }
    50% { transform: scaleY(1); }
  }

  /* Transcript */
  .transcript { display: flex; flex-direction: column; gap: 10px; max-height: 320px; overflow-y: auto; }
  .transcript-msg { display: flex; gap: 10px; }
  .transcript-msg.agent { flex-direction: row-reverse; }
  .msg-avatar {
    width: 28px; height: 28px; min-width: 28px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700;
  }
  .msg-avatar.user { background: var(--surface2); color: var(--text2); }
  .msg-avatar.agent { background: linear-gradient(135deg, var(--accent), var(--accent2)); color: #000; }
  .msg-bubble {
    max-width: 80%; padding: 8px 12px; border-radius: 10px;
    font-size: 12.5px; line-height: 1.5;
  }
  .transcript-msg.user .msg-bubble { background: var(--surface2); color: var(--text); }
  .transcript-msg.agent .msg-bubble { background: rgba(240,165,0,0.1); color: var(--text); border: 1px solid rgba(240,165,0,0.15); }
  .msg-time { font-size: 10px; color: var(--text3); margin-top: 3px; font-family: var(--mono); }

  /* Task list */
  .task-list { display: flex; flex-direction: column; gap: 6px; }
  .task-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; background: var(--surface2);
    border-radius: 8px; font-size: 13px;
    border: 1px solid var(--border);
  }
  .task-check {
    width: 16px; height: 16px; border-radius: 4px;
    border: 2px solid var(--border2); flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 9px; cursor: pointer; transition: all 0.15s;
  }
  .task-check.done { background: var(--green); border-color: var(--green); color: #fff; }
  .task-check.pending { border-color: var(--accent); }
  .task-text { flex: 1; }
  .task-text.done { color: var(--text3); text-decoration: line-through; }
  .task-badge {
    font-size: 10px; font-weight: 600; padding: 2px 6px;
    border-radius: 4px;
  }

  /* Agent config */
  .config-section { margin-bottom: 24px; }
  .config-title {
    font-size: 13px; font-weight: 600; margin-bottom: 14px;
    padding-bottom: 10px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 8px;
  }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.full { grid-column: 1 / -1; }
  .form-label { font-size: 11px; font-weight: 600; color: var(--text2); letter-spacing: 0.3px; }
  .form-input {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; padding: 9px 12px;
    color: var(--text); font-family: var(--font); font-size: 13px;
    outline: none; transition: border-color 0.15s; width: 100%;
  }
  .form-input:focus { border-color: var(--accent); }
  .form-input::placeholder { color: var(--text3); }
  .form-textarea { resize: vertical; min-height: 80px; }
  .form-select {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 8px; padding: 9px 12px;
    color: var(--text); font-family: var(--font); font-size: 13px;
    outline: none; width: 100%; cursor: pointer;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%235A5F72' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
    padding-right: 32px;
  }
  .form-select:focus { border-color: var(--accent); outline: none; }

  /* Toggle */
  .toggle-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 0; border-bottom: 1px solid var(--border);
  }
  .toggle-row:last-child { border-bottom: none; }
  .toggle-info { }
  .toggle-name { font-size: 13px; font-weight: 500; }
  .toggle-desc { font-size: 11.5px; color: var(--text3); margin-top: 2px; }
  .toggle {
    width: 40px; height: 22px; border-radius: 11px; cursor: pointer;
    position: relative; transition: background 0.2s; flex-shrink: 0;
  }
  .toggle.on { background: var(--accent); }
  .toggle.off { background: var(--border2); }
  .toggle::after {
    content: ''; position: absolute; top: 3px;
    width: 16px; height: 16px; border-radius: 50%; background: #fff;
    transition: transform 0.2s; left: 3px;
  }
  .toggle.on::after { transform: translateX(18px); }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 9px 16px; border-radius: 8px; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.15s; border: none; font-family: var(--font);
  }
  .btn-primary { background: var(--accent); color: #000; }
  .btn-primary:hover { background: #fbb830; }
  .btn-secondary {
    background: var(--surface2); color: var(--text); border: 1px solid var(--border2);
  }
  .btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
  .btn-danger { background: rgba(239,68,68,0.1); color: var(--red); border: 1px solid rgba(239,68,68,0.2); }
  .btn-sm { padding: 6px 12px; font-size: 12px; }

  /* Tabs */
  .tabs { display: flex; gap: 2px; background: var(--surface2); border-radius: 10px; padding: 3px; margin-bottom: 20px; }
  .tab {
    flex: 1; padding: 7px 12px; border-radius: 7px; text-align: center;
    font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s;
    color: var(--text3);
  }
  .tab.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.3); }

  /* Table */
  .table { width: 100%; border-collapse: collapse; }
  .table th {
    text-align: left; font-size: 10.5px; font-weight: 600; letter-spacing: 0.8px;
    color: var(--text3); text-transform: uppercase; padding: 0 12px 10px;
    border-bottom: 1px solid var(--border);
  }
  .table td {
    padding: 11px 12px; border-bottom: 1px solid var(--border);
    font-size: 13px; vertical-align: middle;
  }
  .table tr:last-child td { border-bottom: none; }
  .table tr:hover td { background: var(--surface2); }
  .table tr { cursor: pointer; }

  /* Chips */
  .chip {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11px; font-weight: 600; padding: 3px 8px;
    border-radius: 6px;
  }
  .chip.green { background: rgba(34,197,94,0.1); color: var(--green); }
  .chip.red { background: rgba(239,68,68,0.1); color: var(--red); }
  .chip.amber { background: rgba(240,165,0,0.1); color: var(--accent); }
  .chip.blue { background: rgba(59,130,246,0.1); color: var(--blue); }
  .chip.purple { background: rgba(168,85,247,0.1); color: var(--purple); }
  .chip.grey { background: var(--surface2); color: var(--text2); }
  .chip-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }

  /* Chart */
  .mini-chart { display: flex; align-items: flex-end; gap: 3px; height: 48px; }
  .chart-bar {
    flex: 1; border-radius: 3px 3px 0 0; min-width: 6px;
    transition: opacity 0.2s;
  }
  .chart-bar:hover { opacity: 0.8; }

  /* Empty */
  .empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 40px 20px; color: var(--text3); font-size: 13px; text-align: center; gap: 8px;
  }
  .empty-icon { font-size: 32px; opacity: 0.4; }

  /* Routing rules */
  .routing-rule {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; background: var(--surface2); border-radius: 8px;
    border: 1px solid var(--border); margin-bottom: 6px;
    font-size: 12.5px;
  }
  .rule-icon { font-size: 14px; width: 20px; text-align: center; }
  .rule-condition { color: var(--text2); font-family: var(--mono); font-size: 11px; }
  .rule-arrow { color: var(--text3); font-size: 11px; }
  .rule-action { color: var(--accent); font-weight: 600; }
  .rule-remove {
    margin-left: auto; color: var(--text3); cursor: pointer; font-size: 12px;
    padding: 2px 6px; border-radius: 4px;
  }
  .rule-remove:hover { color: var(--red); background: rgba(239,68,68,0.1); }

  /* Phone number card */
  .phone-card {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; background: var(--surface2); border-radius: 10px;
    border: 1px solid var(--border); margin-bottom: 8px;
  }
  .phone-icon {
    width: 40px; height: 40px; border-radius: 10px;
    background: rgba(240,165,0,0.1); border: 1px solid rgba(240,165,0,0.2);
    display: flex; align-items: center; justify-content: center; font-size: 18px;
  }
  .phone-number { font-family: var(--mono); font-size: 14px; font-weight: 500; }
  .phone-label { font-size: 11px; color: var(--text3); margin-top: 2px; }
  .phone-actions { margin-left: auto; display: flex; gap: 6px; }

  /* Settings */
  .settings-section {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: 12px; margin-bottom: 16px; overflow: hidden;
  }
  .settings-header {
    padding: 16px 20px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
  }
  .settings-title { font-size: 14px; font-weight: 600; }
  .settings-desc { font-size: 12px; color: var(--text3); margin-top: 2px; }
  .settings-body { padding: 20px; }

  /* Tooltip / info */
  .info-box {
    background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.2);
    border-radius: 8px; padding: 12px 14px; font-size: 12.5px; color: var(--text2);
    display: flex; gap: 10px; margin-bottom: 16px;
  }
  .info-icon { font-size: 14px; flex-shrink: 0; color: var(--blue); }

  /* Voice picker */
  .voice-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .voice-card {
    padding: 12px; border-radius: 8px; border: 2px solid var(--border);
    cursor: pointer; transition: all 0.15s; text-align: center;
  }
  .voice-card:hover { border-color: var(--border2); }
  .voice-card.selected { border-color: var(--accent); background: rgba(240,165,0,0.06); }
  .voice-emoji { font-size: 22px; margin-bottom: 4px; }
  .voice-name { font-size: 12px; font-weight: 600; }
  .voice-lang { font-size: 10px; color: var(--text3); }

  /* Page header */
  .page-header { margin-bottom: 20px; }
  .page-title { font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
  .page-sub { font-size: 13px; color: var(--text3); margin-top: 4px; }
  .page-actions { display: flex; gap: 8px; margin-left: auto; }

  /* Header row */
  .header-row { display: flex; align-items: center; margin-bottom: 20px; }
`;

// ─── Mock Data ───────────────────────────────────────────────────────────────

const CALLS = [
  { id: 1, name: "Klaus Bauer", phone: "+49 172 3456789", time: "09:41", duration: "3:12", type: "completed", topic: "Heizung defekt, Notdienst angefragt", color: "#3B82F6", initials: "KB", summary: "Kunde meldet Heizungsausfall, Termin für Freitag 14 Uhr vereinbart.", tasks: ["Techniker benachrichtigen", "Termin in Kalender eintragen"], sentiment: "dringend" },
  { id: 2, name: "Martina Schulz", phone: "+49 151 9876543", time: "09:22", duration: "1:47", type: "completed", topic: "Kostenvoranschlag Badezimmer", color: "#22C55E", initials: "MS", summary: "Anfrage für Bad-Renovierung, Kosten- und Terminvoranschlag gewünscht.", tasks: ["KV erstellen", "Rückruf vereinbaren"], sentiment: "normal" },
  { id: 3, name: "Unbekannt", phone: "+49 30 1234567", time: "08:55", duration: "0:34", type: "missed", topic: "Keine Nachricht hinterlassen", color: "#EF4444", initials: "?", summary: "Anrufer hat aufgelegt ohne Nachricht.", tasks: ["Rückruf versuchen"], sentiment: "unklar" },
  { id: 4, name: "Thomas Richter", phone: "+49 176 5554433", time: "Gestern", duration: "2:58", type: "voicemail", topic: "Warmwasserproblem", color: "#A855F7", initials: "TR", summary: "Warmwasser fällt immer wieder aus, wäre für baldigen Termin dankbar.", tasks: ["Diagnose einplanen"], sentiment: "mittel" },
  { id: 5, name: "Anna Weber", phone: "+49 162 8877665", time: "Gestern", duration: "4:15", type: "completed", topic: "Thermostat tauschen", color: "#F59E0B", initials: "AW", summary: "Altes Thermostat zeigt falschen Wert, Austausch gewünscht. Materialkosten OK.", tasks: ["Thermostat bestellen", "Termin Di 10h"], sentiment: "normal" },
  { id: 6, name: "Bernd Meier", phone: "+49 175 2233445", time: "Mo", duration: "1:22", type: "completed", topic: "Jahreswartung Heizung", color: "#06B6D4", initials: "BM", summary: "Jahreswartung für nächsten Monat anfragen. Angebot zusenden.", tasks: ["Angebot erstellen"], sentiment: "normal" },
];

const CUSTOMERS = [
  { id: 1, name: "Klaus Bauer", phone: "+49 172 3456789", city: "Berlin", calls: 8, lastCall: "Heute", status: "aktiv", type: "Privat" },
  { id: 2, name: "Martina Schulz", phone: "+49 151 9876543", city: "Hamburg", calls: 3, lastCall: "Heute", status: "aktiv", type: "Privat" },
  { id: 3, name: "Thomas Richter", phone: "+49 176 5554433", city: "München", calls: 12, lastCall: "Gestern", status: "aktiv", type: "Gewerbe" },
  { id: 4, name: "Anna Weber", phone: "+49 162 8877665", city: "Frankfurt", calls: 5, lastCall: "Gestern", status: "aktiv", type: "Privat" },
  { id: 5, name: "Bernd Meier", phone: "+49 175 2233445", city: "Köln", calls: 2, lastCall: "Montag", status: "neu", type: "Gewerbe" },
  { id: 6, name: "Gmbh Heinz & Co.", phone: "+49 30 9988776", city: "Berlin", calls: 21, lastCall: "Letzte Woche", status: "aktiv", type: "Gewerbe" },
];

const TRANSCRIPT = [
  { role: "agent", text: "Guten Tag, hier ist Petra vom Heizungsservice Müller. Wie kann ich Ihnen helfen?", time: "09:41:02" },
  { role: "user", text: "Ja hallo, meine Heizung funktioniert nicht mehr. Es ist wirklich kalt hier drin.", time: "09:41:10" },
  { role: "agent", text: "Das tut mir leid! Ich nehme das als Notfall auf. Darf ich kurz fragen, seit wann das Problem besteht?", time: "09:41:14" },
  { role: "user", text: "Seit heute Morgen, ungefähr 7 Uhr. Die Heizung springt gar nicht mehr an.", time: "09:41:22" },
  { role: "agent", text: "Verstanden. Ich trage das als dringenden Notdienst ein. Wäre Freitag, 14 Uhr, für Sie erreichbar?", time: "09:41:28" },
  { role: "user", text: "Ja, das würde passen. Und was kostet der Notdienst?", time: "09:41:40" },
  { role: "agent", text: "Für den Notdienst fällt eine Anfahrtspauschale von 89 € an, zuzüglich Material. Unser Techniker wird die genauen Kosten vor Ort mitteilen. Soll ich den Termin so festhalten?", time: "09:41:46" },
  { role: "user", text: "Ja bitte, danke!", time: "09:41:58" },
  { role: "agent", text: "Perfekt! Termin ist gesetzt für Freitag 14 Uhr. Sie erhalten gleich eine SMS-Bestätigung. Noch etwas?", time: "09:42:02" },
];

const CHART_DATA = [18, 24, 31, 22, 28, 35, 29, 41, 38, 33, 45, 52, 48, 39];

// ─── Components ──────────────────────────────────────────────────────────────

function LiveTimer() {
  const [s, setS] = useState(197);
  useEffect(() => { const t = setInterval(() => setS(x => x+1), 1000); return () => clearInterval(t); }, []);
  return <div className="live-timer">{Math.floor(s/60)}:{String(s%60).padStart(2,'0')}</div>;
}

function Waveform() {
  return (
    <div className="waveform">
      {[0.3,0.6,1,0.8,0.5,0.9,0.4,0.7,1,0.6].map((h, i) => (
        <div key={i} className="wave-bar" style={{
          height: `${h * 24}px`,
          animationDelay: `${i * 80}ms`
        }} />
      ))}
    </div>
  );
}

function MiniChart({ data, color = "var(--accent)" }) {
  const max = Math.max(...data);
  return (
    <div className="mini-chart">
      {data.map((v, i) => (
        <div key={i} className="chart-bar" style={{
          height: `${(v/max)*100}%`,
          background: i === data.length-1 ? color : `${color}50`,
        }} />
      ))}
    </div>
  );
}

function CallTypeChip({ type }) {
  const map = { completed: "Angenommen", missed: "Verpasst", voicemail: "Voicemail", new: "Neu" };
  return <span className={`call-type ${type}`}>{map[type] || type}</span>;
}

// ─── Pages ───────────────────────────────────────────────────────────────────

function Dashboard({ setPage }) {
  const [selectedCall, setSelectedCall] = useState(CALLS[0]);
  const [tasks, setTasks] = useState({ 0: false, 1: false });

  return (
    <div className="content">
      <div className="live-banner">
        <div className="live-dot" />
        <div className="live-info">
          <div className="live-label">Live Gespräch</div>
          <div className="live-text">Klaus Bauer — Heizung defekt, Notdienst angefragt</div>
        </div>
        <Waveform />
        <LiveTimer />
      </div>

      <div className="stats-grid">
        {[
          { label: "Anrufe heute", val: "23", sub: "+5 vs. gestern", dir: "up", icon: "📞", color: "var(--accent)" },
          { label: "Angenommen", val: "21", sub: "91% Quote", dir: "up", icon: "✅", color: "var(--green)" },
          { label: "Verpasst", val: "2", sub: "−1 vs. gestern", dir: "up", icon: "⚠️", color: "var(--red)" },
          { label: "Ø Gesprächsdauer", val: "2:34", sub: "+0:22 min", dir: "up", icon: "⏱", color: "var(--blue)" },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{"--accent-color": s.color}}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.val}</div>
            <div className="stat-sub">
              <span className={`stat-change ${s.dir}`}>↑</span> {s.sub}
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Recent Calls */}
        <div className="card">
          <div className="card-title">Aktuelle Anrufe</div>
          <div className="call-list">
            {CALLS.slice(0,5).map(call => (
              <div
                key={call.id}
                className={`call-item ${selectedCall?.id === call.id ? 'active' : ''}`}
                onClick={() => setSelectedCall(call)}
              >
                <div className="call-avatar" style={{background: call.color + '20', color: call.color}}>{call.initials}</div>
                <div className="call-info">
                  <div className="call-name">{call.name}</div>
                  <div className="call-preview">{call.topic}</div>
                </div>
                <div className="call-meta">
                  <div className="call-time">{call.time}</div>
                  <div style={{marginTop: '4px', display: 'flex', justifyContent: 'flex-end'}}>
                    <CallTypeChip type={call.type} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{marginTop: '12px'}}>
            <button className="btn btn-secondary btn-sm" style={{width: '100%'}} onClick={() => setPage('calls')}>
              Alle Anrufe anzeigen →
            </button>
          </div>
        </div>

        {/* Call Detail */}
        <div className="card">
          {selectedCall ? <>
            <div style={{display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px'}}>
              <div className="call-avatar" style={{
                width:42, height:42, borderRadius:'50%',
                background: selectedCall.color + '20', color: selectedCall.color,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize: 15, fontWeight: 700
              }}>{selectedCall.initials}</div>
              <div>
                <div style={{fontWeight:600, fontSize:14}}>{selectedCall.name}</div>
                <div style={{fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)'}}>{selectedCall.phone}</div>
              </div>
              <div style={{marginLeft:'auto', display:'flex', gap:'6px'}}>
                <CallTypeChip type={selectedCall.type} />
              </div>
            </div>

            <div style={{fontSize:12, color:'var(--text3)', marginBottom:'8px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.8px'}}>Zusammenfassung</div>
            <div style={{fontSize:13, color:'var(--text)', lineHeight:1.6, background:'var(--surface2)', borderRadius:8, padding:'10px 12px', marginBottom:14, border:'1px solid var(--border)'}}>
              {selectedCall.summary}
            </div>

            <div style={{fontSize:12, color:'var(--text3)', marginBottom:'8px', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.8px'}}>Aufgaben</div>
            <div className="task-list">
              {selectedCall.tasks.map((t, i) => (
                <div key={i} className="task-item">
                  <div
                    className={`task-check ${tasks[i] ? 'done' : 'pending'}`}
                    onClick={() => setTasks(prev => ({...prev, [i]: !prev[i]}))}
                  >{tasks[i] ? '✓' : ''}</div>
                  <span className={`task-text ${tasks[i] ? 'done' : ''}`}>{t}</span>
                </div>
              ))}
            </div>
          </> : <div className="empty"><div className="empty-icon">📋</div>Anruf auswählen</div>}
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <div style={{display:'flex', alignItems:'center', marginBottom:16}}>
          <div className="card-title" style={{marginBottom:0}}>Anrufe (letzte 14 Tage)</div>
          <div style={{marginLeft:'auto', display:'flex', gap:6}}>
            {['7T','14T','30T'].map((l,i) => (
              <button key={i} className={`btn btn-sm ${i===1?'btn-primary':'btn-secondary'}`} style={{padding:'4px 10px'}}>{l}</button>
            ))}
          </div>
        </div>
        <MiniChart data={CHART_DATA} />
        <div style={{display:'flex', justifyContent:'space-between', marginTop:6}}>
          {['Mo','Di','Mi','Do','Fr','Sa','So','Mo','Di','Mi','Do','Fr','Sa','So'].map((d,i) => (
            <div key={i} style={{flex:1, textAlign:'center', fontSize:9, color:'var(--text3)'}}>{d}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Calls() {
  const [selected, setSelected] = useState(CALLS[0]);
  const [tab, setTab] = useState(0);

  return (
    <div className="content">
      <div className="header-row">
        <div>
          <div className="page-title">Anrufe</div>
          <div className="page-sub">Alle Gespräche, Zusammenfassungen & Transkripte</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm">⬇ Export</button>
          <button className="btn btn-primary btn-sm">+ Manuell hinzufügen</button>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'360px 1fr', gap:16, height:'calc(100vh - 200px)'}}>
        {/* Left: Call list */}
        <div className="card" style={{padding:0, overflow:'hidden', display:'flex', flexDirection:'column'}}>
          <div style={{padding:'12px 16px', borderBottom:'1px solid var(--border)'}}>
            <input className="form-input" placeholder="🔍  Suchen..." style={{fontSize:12}} />
          </div>
          <div style={{overflowY:'auto', flex:1}}>
            {CALLS.map(call => (
              <div
                key={call.id}
                className={`call-item ${selected?.id === call.id ? 'active' : ''}`}
                style={{borderRadius:0, borderLeft: selected?.id===call.id ? '3px solid var(--accent)' : '3px solid transparent'}}
                onClick={() => setSelected(call)}
              >
                <div className="call-avatar" style={{background: call.color+'20', color: call.color, borderRadius:'50%', width:36, height:36, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700}}>
                  {call.initials}
                </div>
                <div className="call-info">
                  <div style={{display:'flex', alignItems:'center', gap:6}}>
                    <span className="call-name">{call.name}</span>
                    <CallTypeChip type={call.type} />
                  </div>
                  <div className="call-preview">{call.topic}</div>
                </div>
                <div className="call-meta">
                  <div className="call-time">{call.time}</div>
                  <div className="call-duration">{call.duration}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Detail */}
        <div className="card" style={{overflow:'hidden', display:'flex', flexDirection:'column'}}>
          {selected ? <>
            <div style={{display:'flex', alignItems:'center', gap:12, paddingBottom:16, borderBottom:'1px solid var(--border)', marginBottom:16}}>
              <div style={{width:44, height:44, borderRadius:'50%', background:selected.color+'20', color:selected.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:700}}>{selected.initials}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600, fontSize:15}}>{selected.name}</div>
                <div style={{fontSize:12, color:'var(--text3)', fontFamily:'var(--mono)'}}>{selected.phone} · {selected.time} · {selected.duration}</div>
              </div>
              <CallTypeChip type={selected.type} />
              <button className="btn btn-secondary btn-sm">📞 Rückruf</button>
            </div>

            <div className="tabs" style={{marginBottom:16}}>
              {['Zusammenfassung','Transkript','Aufgaben'].map((t,i) => (
                <div key={i} className={`tab ${tab===i?'active':''}`} onClick={() => setTab(i)}>{t}</div>
              ))}
            </div>

            <div style={{overflowY:'auto', flex:1}}>
              {tab === 0 && (
                <div>
                  <div className="info-box">
                    <span className="info-icon">🤖</span>
                    <div>KI-Zusammenfassung automatisch erstellt · Sentiment: <strong style={{color:'var(--accent)'}}>{selected.sentiment}</strong></div>
                  </div>
                  <div style={{fontSize:14, lineHeight:1.7, color:'var(--text)', background:'var(--surface2)', borderRadius:10, padding:'14px 16px', border:'1px solid var(--border)'}}>
                    {selected.summary}
                  </div>
                  <div style={{marginTop:16, fontSize:12, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:8}}>Thema</div>
                  <div style={{fontSize:13, color:'var(--text)'}}>{selected.topic}</div>
                </div>
              )}
              {tab === 1 && (
                <div className="transcript">
                  {TRANSCRIPT.map((m, i) => (
                    <div key={i} className={`transcript-msg ${m.role}`}>
                      <div className={`msg-avatar ${m.role}`}>{m.role === 'agent' ? 'P' : selected.initials}</div>
                      <div>
                        <div className={`msg-bubble`}>{m.text}</div>
                        <div className="msg-time">{m.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {tab === 2 && (
                <div className="task-list">
                  {selected.tasks.map((t, i) => (
                    <div key={i} className="task-item">
                      <div className="task-check pending"></div>
                      <span className="task-text">{t}</span>
                      <span className="task-badge chip amber">offen</span>
                    </div>
                  ))}
                  <button className="btn btn-secondary" style={{marginTop:8, width:'100%'}}>+ Aufgabe hinzufügen</button>
                </div>
              )}
            </div>
          </> : <div className="empty"><div className="empty-icon">📞</div>Anruf auswählen</div>}
        </div>
      </div>
    </div>
  );
}

function Agent() {
  const [name, setName] = useState("Petra");
  const [voice, setVoice] = useState(1);
  const [toggles, setToggles] = useState({ tasks: true, calendar: true, sms: true, routing: false, quiet: false });
  const [greeting, setGreeting] = useState("Guten Tag, hier ist {name} vom {company}. Wie kann ich Ihnen helfen?");
  const [rules] = useState([
    { condition: "topic == 'Notfall'", action: "Weiterleiten → Chef-Handy", icon: "🔴" },
    { condition: "time > 18:00", action: "Voicemail aufnehmen", icon: "🌙" },
    { condition: "topic == 'Termin'", action: "Kalender öffnen", icon: "📅" },
  ]);

  return (
    <div className="content">
      <div className="header-row">
        <div>
          <div className="page-title">Agent konfigurieren</div>
          <div className="page-sub">Passe Petra an deinen Betrieb an</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary">Vorschau</button>
          <button className="btn btn-primary">💾 Speichern</button>
        </div>
      </div>

      <div className="grid-2">
        {/* Left */}
        <div>
          <div className="card" style={{marginBottom:16}}>
            <div className="config-title">🤖 Identität</div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name des Agenten</label>
                <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="z.B. Petra, Emma, Lisa..." />
              </div>
              <div className="form-group">
                <label className="form-label">Firma</label>
                <input className="form-input" defaultValue="Heizungsservice Müller" />
              </div>
            </div>
            <div className="form-group full" style={{marginBottom:14}}>
              <label className="form-label">Begrüßungstext</label>
              <textarea className="form-input form-textarea" value={greeting} onChange={e => setGreeting(e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Branche</label>
                <select className="form-select">
                  <option>SHK (Sanitär, Heizung, Klima)</option>
                  <option>Elektrotechnik</option>
                  <option>Kälte & Klima</option>
                  <option>Tischler</option>
                  <option>Reinigung</option>
                  <option>Andere</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sprache</label>
                <select className="form-select">
                  <option>Deutsch</option>
                  <option>Englisch</option>
                  <option>Türkisch</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="config-title">🔀 Routing-Regeln</div>
            {rules.map((r, i) => (
              <div key={i} className="routing-rule">
                <span className="rule-icon">{r.icon}</span>
                <code className="rule-condition">{r.condition}</code>
                <span className="rule-arrow">→</span>
                <span className="rule-action">{r.action}</span>
                <span className="rule-remove">✕</span>
              </div>
            ))}
            <button className="btn btn-secondary btn-sm" style={{width:'100%', marginTop:8}}>+ Regel hinzufügen</button>
          </div>
        </div>

        {/* Right */}
        <div>
          <div className="card" style={{marginBottom:16}}>
            <div className="config-title">🎙 Stimme wählen</div>
            <div className="voice-grid">
              {[
                { e: "👩", name: "Clara", lang: "Deutsch, freundlich", id: 0 },
                { e: "👩‍🦱", name: "Petra", lang: "Deutsch, professionell", id: 1 },
                { e: "👩‍💼", name: "Sophie", lang: "Deutsch, neutral", id: 2 },
                { e: "🧑", name: "Max", lang: "Deutsch, männlich", id: 3 },
                { e: "👩", name: "Emma", lang: "Deutsch, warm", id: 4 },
                { e: "🧑‍💼", name: "Lukas", lang: "Deutsch, sachlich", id: 5 },
              ].map(v => (
                <div key={v.id} className={`voice-card ${voice===v.id?'selected':''}`} onClick={() => setVoice(v.id)}>
                  <div className="voice-emoji">{v.e}</div>
                  <div className="voice-name">{v.name}</div>
                  <div className="voice-lang">{v.lang}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="config-title">⚙️ Funktionen</div>
            {[
              { key: 'tasks', name: 'Aufgaben erstellen', desc: 'Erstellt automatisch To-dos aus Anrufen' },
              { key: 'calendar', name: 'Termine buchen', desc: 'Bucht Termine direkt im Kalender' },
              { key: 'sms', name: 'SMS-Bestätigung', desc: 'Sendet Terminsbestätigungen per SMS' },
              { key: 'routing', name: 'Intelligentes Routing', desc: 'Leitet Notfälle direkt weiter' },
              { key: 'quiet', name: 'Ruhezeiten', desc: 'Voicemail außerhalb der Öffnungszeiten' },
            ].map(t => (
              <div key={t.key} className="toggle-row">
                <div className="toggle-info">
                  <div className="toggle-name">{t.name}</div>
                  <div className="toggle-desc">{t.desc}</div>
                </div>
                <div
                  className={`toggle ${toggles[t.key]?'on':'off'}`}
                  onClick={() => setToggles(p => ({...p, [t.key]: !p[t.key]}))}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Customers() {
  return (
    <div className="content">
      <div className="header-row">
        <div>
          <div className="page-title">Kunden</div>
          <div className="page-sub">{CUSTOMERS.length} Kontakte gespeichert</div>
        </div>
        <div className="page-actions">
          <input className="form-input" placeholder="🔍  Suchen..." style={{width:200, fontSize:12}} />
          <button className="btn btn-primary">+ Importieren</button>
        </div>
      </div>

      <div className="card" style={{padding:0, overflow:'hidden'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Telefon</th>
              <th>Stadt</th>
              <th>Typ</th>
              <th>Anrufe</th>
              <th>Letzter Anruf</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {CUSTOMERS.map(c => (
              <tr key={c.id}>
                <td>
                  <div style={{display:'flex', alignItems:'center', gap:10}}>
                    <div style={{width:30, height:30, borderRadius:'50%', background:'var(--surface2)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'var(--text2)'}}>
                      {c.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                    </div>
                    <span style={{fontWeight:500}}>{c.name}</span>
                  </div>
                </td>
                <td><span style={{fontFamily:'var(--mono)', fontSize:12, color:'var(--text2)'}}>{c.phone}</span></td>
                <td style={{color:'var(--text2)'}}>{c.city}</td>
                <td><span className={`chip ${c.type==='Gewerbe'?'blue':'grey'}`}>{c.type}</span></td>
                <td><span style={{fontFamily:'var(--mono)', color:'var(--text2)'}}>{c.calls}</span></td>
                <td style={{color:'var(--text2)', fontSize:12}}>{c.lastCall}</td>
                <td><span className={`chip ${c.status==='aktiv'?'green':'amber'} chip-dot`}><span className="chip-dot" />{c.status}</span></td>
                <td>
                  <div style={{display:'flex', gap:6}}>
                    <button className="btn btn-secondary btn-sm">📞</button>
                    <button className="btn btn-secondary btn-sm">✏️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Settings() {
  const [twilioKey, setTwilioKey] = useState("AC••••••••••••••••••••••••••••••");
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="content">
      <div className="header-row">
        <div>
          <div className="page-title">Einstellungen</div>
          <div className="page-sub">Twilio, Integrationen & Konto</div>
        </div>
        <button className="btn btn-primary">Speichern</button>
      </div>

      {/* Twilio */}
      <div className="settings-section">
        <div className="settings-header">
          <div>
            <div className="settings-title">📡 Twilio Konfiguration</div>
            <div className="settings-desc">Verbinde dein Twilio-Konto für die Telefonie</div>
          </div>
          <span className="chip green"><span className="chip-dot" />Verbunden</span>
        </div>
        <div className="settings-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Account SID</label>
              <input className="form-input" value="AC9f3c2a1b4e5d6f7890abcdef12345678" readOnly style={{fontFamily:'var(--mono)', fontSize:12}} />
            </div>
            <div className="form-group">
              <label className="form-label">Auth Token</label>
              <div style={{display:'flex', gap:6}}>
                <input className="form-input" value={showKey ? "sk_live_abc123xyz789" : twilioKey} onChange={e => setTwilioKey(e.target.value)} style={{fontFamily:'var(--mono)', fontSize:12}} />
                <button className="btn btn-secondary btn-sm" onClick={() => setShowKey(x=>!x)}>{showKey ? '🙈' : '👁'}</button>
              </div>
            </div>
          </div>
          <div className="card-title">Telefonnummern</div>
          {[
            { number: "+49 30 83791694", label: "Hauptnummer", status: "aktiv" },
            { number: "+49 30 12345678", label: "Notdienst", status: "aktiv" },
          ].map((p, i) => (
            <div key={i} className="phone-card">
              <div className="phone-icon">📱</div>
              <div>
                <div className="phone-number">{p.number}</div>
                <div className="phone-label">{p.label}</div>
              </div>
              <div style={{marginLeft:'auto', display:'flex', gap:8, alignItems:'center'}}>
                <span className="chip green"><span className="chip-dot" />{p.status}</span>
                <button className="btn btn-secondary btn-sm">Konfigurieren</button>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" style={{marginTop:4}}>+ Nummer hinzufügen</button>
        </div>
      </div>

      {/* Webhook */}
      <div className="settings-section">
        <div className="settings-header">
          <div>
            <div className="settings-title">🔗 Webhook URLs</div>
            <div className="settings-desc">Trage diese URLs in deinem Twilio Dashboard ein</div>
          </div>
        </div>
        <div className="settings-body">
          <div className="info-box">
            <span className="info-icon">💡</span>
            Trage diese URLs unter deiner Twilio-Nummer → Voice → Webhook ein.
          </div>
          {[
            { label: "Voice Webhook (POST)", url: "https://yourapp.com/twilio/voice" },
            { label: "Status Callback", url: "https://yourapp.com/twilio/status" },
            { label: "Recording Callback", url: "https://yourapp.com/twilio/recording" },
          ].map((w, i) => (
            <div key={i} className="form-group" style={{marginBottom:10}}>
              <label className="form-label">{w.label}</label>
              <div style={{display:'flex', gap:6}}>
                <input className="form-input" value={w.url} readOnly style={{fontFamily:'var(--mono)', fontSize:12}} />
                <button className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard?.writeText(w.url)}>Kopieren</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Integrations */}
      <div className="settings-section">
        <div className="settings-header">
          <div>
            <div className="settings-title">🔌 Integrationen</div>
            <div className="settings-desc">Verbinde weitere Tools</div>
          </div>
        </div>
        <div className="settings-body">
          {[
            { name: "Google Calendar", desc: "Termine automatisch eintragen", status: true, icon: "📅" },
            { name: "OpenAI GPT-4o", desc: "KI-Engine für Gespräche", status: true, icon: "🤖" },
            { name: "ElevenLabs", desc: "Hochwertige Stimmsynthese", status: false, icon: "🎙" },
            { name: "Slack", desc: "Benachrichtigungen senden", status: false, icon: "💬" },
          ].map((int, i) => (
            <div key={i} className="toggle-row">
              <div style={{display:'flex', gap:12, alignItems:'center'}}>
                <span style={{fontSize:18}}>{int.icon}</span>
                <div>
                  <div className="toggle-name">{int.name}</div>
                  <div className="toggle-desc">{int.desc}</div>
                </div>
              </div>
              <div style={{display:'flex', alignItems:'center', gap:8}}>
                {int.status
                  ? <span className="chip green"><span className="chip-dot" />Verbunden</span>
                  : <button className="btn btn-secondary btn-sm">Verbinden</button>
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [agentOn, setAgentOn] = useState(true);

  const pages = {
    dashboard: <Dashboard setPage={setPage} />,
    calls: <Calls />,
    agent: <Agent />,
    customers: <Customers />,
    settings: <Settings />,
  };

  const pageTitle = {
    dashboard: "Übersicht", calls: "Anrufe", agent: "Agent", customers: "Kunden", settings: "Einstellungen"
  };

  return (
    <>
      <style>{FONTS}</style>
      <style>{STYLES}</style>
      <div className="layout">
        <div className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-icon">📞</div>
            <div className="logo-text"><span>Hallo</span>Agent</div>
            <div className="logo-badge">BETA</div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Haupt</div>
            {[
              { id: "dashboard", icon: "⊞", label: "Übersicht" },
              { id: "calls", icon: "📞", label: "Anrufe", badge: "3", badgeClass: "red" },
              { id: "customers", icon: "👥", label: "Kunden" },
            ].map(n => (
              <div key={n.id} className={`nav-item ${page===n.id?'active':''}`} onClick={() => setPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
                {n.badge && <span className={`nav-badge ${n.badgeClass||''}`}>{n.badge}</span>}
              </div>
            ))}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">Konfiguration</div>
            {[
              { id: "agent", icon: "🤖", label: "Agent" },
              { id: "settings", icon: "⚙️", label: "Einstellungen" },
            ].map(n => (
              <div key={n.id} className={`nav-item ${page===n.id?'active':''}`} onClick={() => setPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </div>

          <div className="sidebar-footer">
            <div className="agent-status">
              <div className={`status-dot ${agentOn?'':'offline'}`} />
              <div className="status-info">
                <div className="status-name">Petra</div>
                <div className="status-label">{agentOn ? 'Aktiv · nimmt Anrufe an' : 'Inaktiv'}</div>
              </div>
              <div className={`status-toggle ${agentOn?'':'off'}`} onClick={() => setAgentOn(x=>!x)} />
            </div>
          </div>
        </div>

        <div className="main">
          <div className="topbar">
            <div className="topbar-title">{pageTitle[page]}</div>
            <div className="topbar-search">
              <span>🔍</span>
              <input placeholder="Suchen…" />
            </div>
            <div className="topbar-btn">
              🔔
              <div className="notif-dot" />
            </div>
            <div className="avatar">JM</div>
          </div>

          {pages[page]}
        </div>
      </div>
    </>
  );
}
