import { useState, useEffect, useRef } from "react";

// ─── STORAGE HELPERS ───────────────────────────────────────────────────────────
const STORAGE_KEY = "stone_leads_v1";
const ADMIN_PASS = "stone2025";

function getLeads() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch { return []; }
}
function saveLeads(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
}

// ─── CONSTANTS ─────────────────────────────────────────────────────────────────
const KANBAN_COLS = ["Novo", "Em Contato", "Reunião Agendada", "Negociação", "Convertido", "Perdido"];
const REGIOES = ["NORDESTE","CN","Sul","PR","SP","ESP","RJ","MINAS","Não identificado"];
const PLATAFORMAS = ["Shopify","Nuvemshop","WooCommerce","Loja Integrada","Yampi","Tray","Wbuy","VTEX","Desenvolvimento Próprio","Outro"];
const ANTECIPACOES = ["D0","D+1","D+2","D+7","D+15","D+30","Spot","Não Antecipa","Outro"];
const DIAS = ["Segunda","Terça","Quarta","Quinta","Sexta"];
const TIPO_NEG = ["Franquia","Associação","Grupo Econômico"];
const FASES = ["Mapeado","Prospecção","Apresentação","Proposta"];
const TPV_RANGES = ["3M - 5M","5M - 10M","10M - 20M","20M - 50M",">50M"];

const COL_COLORS = {
  "Novo": "#00A868",
  "Em Contato": "#0070E0",
  "Reunião Agendada": "#F59E0B",
  "Negociação": "#8B5CF6",
  "Convertido": "#10B981",
  "Perdido": "#EF4444",
};

// ─── STYLES ────────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

  :root {
    --green: #00A868;
    --green-dark: #007A4C;
    --green-light: #E6F7F0;
    --green-mid: #00C97E;
    --black: #0A0F0D;
    --gray-900: #111816;
    --gray-800: #1C2620;
    --gray-700: #2A3530;
    --gray-600: #3D4D45;
    --gray-400: #7A9088;
    --gray-200: #D4E0DC;
    --gray-100: #EDF4F1;
    --gray-50: #F5FAF8;
    --white: #FFFFFF;
    --urgent: #EF4444;
    --urgent-light: #FEF2F2;
    --font-display: 'Inter', sans-serif;
    --font-body: 'Inter', sans-serif;
    --radius: 12px;
    --radius-sm: 8px;
    --shadow: 0 4px 24px rgba(0,168,104,0.08);
    --shadow-lg: 0 8px 40px rgba(0,0,0,0.15);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: var(--font-body); background: var(--gray-50); color: var(--black); }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  /* NAV */
  .nav {
    background: var(--black);
    padding: 0 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
    position: sticky;
    top: 0;
    z-index: 100;
    border-bottom: 1px solid var(--gray-700);
  }
  .nav-logo {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 800;
    color: var(--white);
    letter-spacing: -0.5px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .nav-logo span { color: var(--green-mid); }
  .nav-tabs { display: flex; gap: 4px; }
  .nav-tab {
    padding: 8px 16px;
    border-radius: var(--radius-sm);
    border: none;
    background: transparent;
    color: var(--gray-400);
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }
  .nav-tab:hover { color: var(--white); background: var(--gray-700); }
  .nav-tab.active { color: var(--white); background: var(--green); }

  /* PAGE */
  .page { flex: 1; padding: 40px 32px; max-width: 1200px; margin: 0 auto; width: 100%; }
  .page-title {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 800;
    color: var(--black);
    margin-bottom: 8px;
  }
  .page-sub { color: var(--gray-400); font-size: 15px; margin-bottom: 32px; }

  /* CHANNEL SELECTOR */
  .channel-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 40px; }
  .channel-card {
    background: var(--white);
    border: 2px solid var(--gray-200);
    border-radius: var(--radius);
    padding: 28px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .channel-card:hover, .channel-card.selected {
    border-color: var(--green);
    background: var(--green-light);
    box-shadow: var(--shadow);
  }
  .channel-card .ch-icon { font-size: 32px; }
  .channel-card .ch-title {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 700;
    color: var(--black);
  }
  .channel-card .ch-desc { font-size: 13px; color: var(--gray-400); line-height: 1.5; }
  .channel-card.selected .ch-title { color: var(--green-dark); }

  /* FORM */
  .form-card {
    background: var(--white);
    border: 1px solid var(--gray-200);
    border-radius: var(--radius);
    padding: 32px;
    box-shadow: var(--shadow);
  }
  .form-section-title {
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 700;
    color: var(--green);
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-bottom: 20px;
    margin-top: 32px;
    padding-bottom: 8px;
    border-bottom: 2px solid var(--green-light);
  }
  .form-section-title:first-child { margin-top: 0; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-grid.cols-3 { grid-template-columns: 1fr 1fr 1fr; }
  .form-grid.cols-1 { grid-template-columns: 1fr; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-group.span-2 { grid-column: span 2; }
  .form-group.span-3 { grid-column: span 3; }
  .form-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--gray-600);
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .form-label .req { color: var(--urgent); }
  .form-input, .form-select, .form-textarea {
    padding: 10px 14px;
    border: 1.5px solid var(--gray-200);
    border-radius: var(--radius-sm);
    font-family: var(--font-body);
    font-size: 14px;
    color: var(--black);
    background: var(--white);
    transition: border-color 0.2s;
    outline: none;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus {
    border-color: var(--green);
    box-shadow: 0 0 0 3px rgba(0,168,104,0.1);
  }
  .form-textarea { resize: vertical; min-height: 80px; }
  .form-hint { font-size: 11px; color: var(--gray-400); }

  /* RADIO GROUP */
  .radio-group { display: flex; flex-wrap: wrap; gap: 8px; }
  .radio-option {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border: 1.5px solid var(--gray-200);
    border-radius: 99px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    color: var(--gray-600);
    transition: all 0.15s;
    user-select: none;
  }
  .radio-option:hover { border-color: var(--green); color: var(--green-dark); }
  .radio-option.selected { border-color: var(--green); background: var(--green-light); color: var(--green-dark); }
  .radio-option input { display: none; }

  /* SCHEDULE MATRIX */
  .schedule-matrix { border: 1.5px solid var(--gray-200); border-radius: var(--radius-sm); overflow: hidden; width: 100%; }
  .schedule-header { display: grid; grid-template-columns: 2fr 1fr 1fr; background: var(--gray-100); }
  .schedule-header div { padding: 10px 16px; font-size: 13px; font-weight: 700; color: var(--gray-600); text-align: center; }
  .schedule-header div:first-child { text-align: left; }
  .schedule-row { display: grid; grid-template-columns: 2fr 1fr 1fr; border-top: 1px solid var(--gray-200); }
  .schedule-row:hover { background: var(--gray-50); }
  .schedule-cell { padding: 12px 16px; display: flex; align-items: center; justify-content: center; }
  .schedule-cell:first-child { justify-content: flex-start; font-size: 14px; font-weight: 500; color: var(--gray-600); }
  .sched-toggle {
    width: 32px; height: 32px;
    border: 2px solid var(--gray-200);
    border-radius: 8px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
    transition: all 0.15s;
    background: white;
    user-select: none;
    flex-shrink: 0;
  }
  .sched-toggle:hover { border-color: var(--green); background: var(--green-light); }
  .sched-toggle.on { background: var(--green); border-color: var(--green-dark); color: white; }

  /* PRIORITY BANNER */
  .priority-banner {
    background: linear-gradient(135deg, #FEF2F2, #fff5f5);
    border: 2px solid var(--urgent);
    border-radius: var(--radius);
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    animation: pulse 2s infinite;
  }
  @keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.3); } 50% { box-shadow: 0 0 0 6px rgba(239,68,68,0); } }
  .priority-banner .pb-icon { font-size: 24px; }
  .priority-banner .pb-text strong { font-size: 14px; font-weight: 700; color: var(--urgent); display: block; }
  .priority-banner .pb-text span { font-size: 13px; color: #7f1d1d; }

  /* BTN */
  .btn {
    padding: 12px 28px;
    border-radius: var(--radius-sm);
    border: none;
    font-family: var(--font-body);
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .btn-primary { background: var(--green); color: white; }
  .btn-primary:hover { background: var(--green-dark); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,168,104,0.3); }
  .btn-ghost { background: transparent; color: var(--gray-600); border: 1.5px solid var(--gray-200); }
  .btn-ghost:hover { border-color: var(--green); color: var(--green); }
  .btn-sm { padding: 7px 14px; font-size: 13px; }

  /* SUCCESS */
  .success-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 80px 40px;
    text-align: center;
    gap: 16px;
  }
  .success-icon { font-size: 64px; animation: bounce 0.5s ease; }
  @keyframes bounce { 0% { transform: scale(0); } 70% { transform: scale(1.2); } 100% { transform: scale(1); } }
  .success-title { font-family: var(--font-display); font-size: 28px; font-weight: 800; color: var(--green-dark); }
  .success-sub { color: var(--gray-400); font-size: 15px; max-width: 400px; }

  /* KANBAN */
  .kanban-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
  .kanban-filter { display: flex; gap: 8px; }
  .filter-btn { padding: 7px 16px; border-radius: 99px; border: 1.5px solid var(--gray-200); background: white; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; color: var(--gray-600); }
  .filter-btn.active { background: var(--green); color: white; border-color: var(--green); }
  .kanban-board { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; overflow-x: auto; }
  .kanban-col { min-width: 180px; }
  .kanban-col-header {
    padding: 10px 12px;
    border-radius: var(--radius-sm) var(--radius-sm) 0 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  .kanban-col-title { font-size: 12px; font-weight: 700; letter-spacing: 0.5px; }
  .kanban-badge { font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 99px; background: rgba(255,255,255,0.3); }
  .kanban-cards { display: flex; flex-direction: column; gap: 8px; min-height: 100px; }
  .kanban-card {
    background: var(--white);
    border: 1.5px solid var(--gray-200);
    border-radius: var(--radius-sm);
    padding: 12px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .kanban-card:hover { box-shadow: var(--shadow); transform: translateY(-1px); }
  .kanban-card.urgent { border-left: 3px solid var(--urgent); }
  .kanban-card .kc-name { font-size: 13px; font-weight: 600; color: var(--black); margin-bottom: 4px; }
  .kanban-card .kc-channel { font-size: 11px; padding: 2px 6px; border-radius: 99px; display: inline-block; margin-bottom: 6px; }
  .kanban-card .kc-channel.digital { background: #EEF2FF; color: #4338CA; }
  .kanban-card .kc-channel.ka { background: #F0FDF4; color: var(--green-dark); }
  .kanban-card .kc-who { font-size: 11px; color: var(--gray-400); }
  .urgent-tag { font-size: 10px; font-weight: 700; color: var(--urgent); background: var(--urgent-light); padding: 2px 6px; border-radius: 4px; position: absolute; top: 8px; right: 8px; }

  /* MODAL */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200;
    display: flex; align-items: center; justify-content: center; padding: 20px;
  }
  .modal {
    background: white; border-radius: var(--radius); padding: 28px; width: 100%; max-width: 480px;
    box-shadow: var(--shadow-lg);
  }
  .modal-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 8px; }
  .modal-sub { font-size: 13px; color: var(--gray-400); margin-bottom: 20px; }
  .modal-detail { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }
  .modal-row { display: flex; gap: 8px; font-size: 13px; }
  .modal-row .mr-label { color: var(--gray-400); min-width: 120px; font-weight: 500; }
  .modal-row .mr-val { color: var(--black); font-weight: 400; }
  .status-select { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
  .status-opt { padding: 6px 14px; border-radius: 99px; border: 1.5px solid var(--gray-200); font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
  .status-opt.selected { color: white; border-color: transparent; }

  /* RANKING */
  .ranking-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .rank-card { background: white; border: 1px solid var(--gray-200); border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); }
  .rank-card-title { font-family: var(--font-display); font-size: 16px; font-weight: 700; margin-bottom: 4px; }
  .rank-card-sub { font-size: 13px; color: var(--gray-400); margin-bottom: 20px; }
  .rank-tabs { display: flex; gap: 8px; margin-bottom: 20px; }
  .rank-tab { padding: 5px 12px; border-radius: 99px; border: 1.5px solid var(--gray-200); font-size: 12px; font-weight: 600; cursor: pointer; background: white; color: var(--gray-600); transition: all 0.2s; }
  .rank-tab.active { background: var(--green); color: white; border-color: var(--green); }
  .rank-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--gray-100); }
  .rank-row:last-child { border-bottom: none; }
  .rank-pos { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; flex-shrink: 0; }
  .rank-pos.gold { background: #FEF3C7; color: #92400E; }
  .rank-pos.silver { background: #F3F4F6; color: #374151; }
  .rank-pos.bronze { background: #FEF3C7; color: #78350F; }
  .rank-pos.other { background: var(--gray-100); color: var(--gray-600); }
  .rank-name { flex: 1; font-size: 14px; font-weight: 600; color: var(--black); }
  .rank-email { font-size: 11px; color: var(--gray-400); }
  .rank-count { font-family: var(--font-display); font-size: 20px; font-weight: 800; color: var(--green); }
  .rank-bar { height: 4px; border-radius: 99px; background: var(--gray-100); margin-top: 4px; }
  .rank-bar-fill { height: 100%; border-radius: 99px; background: var(--green); transition: width 0.5s ease; }
  .empty-state { padding: 40px; text-align: center; color: var(--gray-400); font-size: 14px; }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }

  /* ADMIN PASSWORD MODAL */
  .admin-lock { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 60px 40px; text-align: center; }
  .lock-icon { font-size: 56px; }
  .lock-title { font-family: var(--font-display); font-size: 24px; font-weight: 800; }
  .lock-sub { color: var(--gray-400); font-size: 14px; max-width: 320px; }
  .lock-input { padding: 12px 16px; border: 1.5px solid var(--gray-200); border-radius: var(--radius-sm); font-size: 15px; width: 100%; max-width: 280px; text-align: center; letter-spacing: 4px; outline: none; transition: border-color 0.2s; }
  .lock-input:focus { border-color: var(--green); }
  .lock-error { color: var(--urgent); font-size: 13px; }

  /* TOAST */
  .toast {
    position: fixed; bottom: 24px; right: 24px; background: var(--black); color: white;
    padding: 12px 20px; border-radius: var(--radius-sm); font-size: 14px; font-weight: 500;
    z-index: 999; display: flex; align-items: center; gap: 8px;
    animation: slideIn 0.3s ease;
    box-shadow: var(--shadow-lg);
  }
  @keyframes slideIn { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
  .toast .toast-icon { font-size: 18px; }

  /* STATS BAR */
  .stats-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
  .stat-card { background: white; border: 1px solid var(--gray-200); border-radius: var(--radius); padding: 20px 24px; }
  .stat-num { font-family: var(--font-display); font-size: 32px; font-weight: 800; color: var(--green); }
  .stat-label { font-size: 13px; color: var(--gray-400); margin-top: 4px; }

  /* BASE TABLE */
  .base-controls { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
  .base-search { flex: 1; min-width: 200px; padding: 10px 14px; border: 1.5px solid var(--gray-200); border-radius: var(--radius-sm); font-family: var(--font-body); font-size: 14px; outline: none; transition: border-color 0.2s; }
  .base-search:focus { border-color: var(--green); }
  .base-table-wrap { overflow-x: auto; border: 1px solid var(--gray-200); border-radius: var(--radius); background: white; }
  .base-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .base-table th { background: var(--gray-100); padding: 11px 14px; text-align: left; font-weight: 700; color: var(--gray-600); font-size: 11px; letter-spacing: 0.5px; text-transform: uppercase; white-space: nowrap; border-bottom: 1px solid var(--gray-200); }
  .base-table td { padding: 11px 14px; border-bottom: 1px solid var(--gray-100); vertical-align: middle; }
  .base-table tr:last-child td { border-bottom: none; }
  .base-table tr:hover td { background: var(--gray-50); }
  .canal-badge { padding: 3px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; }
  .canal-badge.digital { background: #EEF2FF; color: #4338CA; }
  .canal-badge.ka { background: var(--green-light); color: var(--green-dark); }
  .status-badge { padding: 3px 8px; border-radius: 99px; font-size: 11px; font-weight: 600; }
  .btn-export { background: var(--gray-800); color: white; padding: 9px 18px; border-radius: var(--radius-sm); border: none; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: background 0.2s; white-space: nowrap; }
  .btn-export:hover { background: var(--green-dark); }

  @media (max-width: 768px) {
    .nav { padding: 0 16px; }
    .nav-logo { font-size: 16px; }
    .nav-tabs { gap: 2px; }
    .nav-tab { padding: 6px 8px; font-size: 11px; }
    .page { padding: 20px 16px; }
    .page-title { font-size: 24px; }
    .channel-grid { grid-template-columns: 1fr; }
    .form-grid { grid-template-columns: 1fr; }
    .form-grid.cols-3 { grid-template-columns: 1fr; }
    .form-group.span-2, .form-group.span-3 { grid-column: span 1; }
    .kanban-board { grid-template-columns: repeat(3, 200px); }
    .ranking-grid { grid-template-columns: 1fr; }
    .stats-bar { grid-template-columns: 1fr 1fr; }
    .base-table-wrap { overflow-x: auto; }
    .base-table { min-width: 600px; }
  }
`;

// ─── TOAST ──────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return <div className="toast"><span className="toast-icon">✅</span>{msg}</div>;
}

// ─── RADIO GROUP ─────────────────────────────────────────────────────────────
function RadioGroup({ options, value, onChange, multi = false }) {
  const toggle = (opt) => {
    if (multi) {
      const arr = value || [];
      onChange(arr.includes(opt) ? arr.filter(x => x !== opt) : [...arr, opt]);
    } else { onChange(opt); }
  };
  return (
    <div className="radio-group">
      {options.map(opt => {
        const sel = multi ? (value || []).includes(opt) : value === opt;
        return (
          <label key={opt} className={`radio-option${sel ? " selected" : ""}`} onClick={() => toggle(opt)}>
            {opt}
          </label>
        );
      })}
    </div>
  );
}

// ─── SCHEDULE MATRIX ──────────────────────────────────────────────────────────
function ScheduleMatrix({ value, onChange }) {
  const v = value || {};
  const toggle = (dia, turno) => {
    const key = dia + "_" + turno;
    onChange({ ...v, [key]: !v[key] });
  };
  return (
    <div className="schedule-matrix">
      <div className="schedule-header">
        <div>Dia</div><div>Manhã</div><div>Tarde</div>
      </div>
      {DIAS.map(dia => (
        <div key={dia} className="schedule-row">
          <div className="schedule-cell">{dia}</div>
          {["manha","tarde"].map(turno => {
            const key = dia + "_" + turno;
            const on = !!v[key];
            return (
              <div key={turno} className="schedule-cell">
                <div
                  className={"sched-toggle" + (on ? " on" : "")}
                  onClick={() => toggle(dia, turno)}
                  title={on ? "Clique para desmarcar" : "Clique para marcar"}
                  style={{minWidth:32}}
                >
                  {on ? "✓" : ""}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── FORM DIGITAL ─────────────────────────────────────────────────────────────
function FormDigital({ onSuccess }) {
  const [f, setF] = useState({
    nome_fantasia:"", cnpj:"", nome_dono:"", celular:"", email:"",
    cidade:"", estado:"", url_site:"", tpv_online:"",
    antecipacao:"", plataforma:"", plataforma_outro:"", concorrente:"",
    loja_fisica:"", janelas:{}, ddd_011:"", observacoes:"",
    indicado_por_nome:"", indicado_por_email:"",
    reuniao_agendada:"", data_reuniao:""
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!f.nome_fantasia || !f.cnpj || !f.nome_dono || !f.celular || !f.email || !f.indicado_por_nome || !f.indicado_por_email) {
      alert("Preencha os campos obrigatórios (*)"); return;
    }
    const lead = {
      id: Date.now().toString(),
      canal: "Digital",
      status: "Novo",
      data: new Date().toISOString(),
      urgente: f.reuniao_agendada === "Sim",
      nome: f.nome_fantasia,
      indicado_por: f.indicado_por_nome,
      indicado_por_email: f.indicado_por_email,
      dados: f
    };
    const leads = getLeads();
    leads.push(lead);
    saveLeads(leads);
    onSuccess();
  };

  return (
    <div>
      {f.reuniao_agendada === "Sim" && (
        <div className="priority-banner">
          <span className="pb-icon">🚨</span>
          <div className="pb-text">
            <strong>FAROL VERMELHO — ALTA PRIORIDADE</strong>
            <span>Esta indicação com reunião agendada terá prioridade no atendimento</span>
          </div>
        </div>
      )}
      <div className="form-card">
        <div className="form-section-title">👤 Quem está indicando</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Seu Nome <span className="req">*</span></label>
            <input className="form-input" value={f.indicado_por_nome} onChange={e => set("indicado_por_nome", e.target.value)} placeholder="João Silva" />
          </div>
          <div className="form-group">
            <label className="form-label">Seu Email <span className="req">*</span></label>
            <input className="form-input" type="email" value={f.indicado_por_email} onChange={e => set("indicado_por_email", e.target.value)} placeholder="joao@stone.com.br" />
          </div>
        </div>

        <div className="form-section-title">🏪 Dados da Loja</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Nome Fantasia <span className="req">*</span></label>
            <input className="form-input" value={f.nome_fantasia} onChange={e => set("nome_fantasia", e.target.value)} placeholder="Ex: Minha Loja" />
          </div>
          <div className="form-group">
            <label className="form-label">CNPJ <span className="req">*</span></label>
            <input className="form-input" value={f.cnpj} onChange={e => set("cnpj", e.target.value)} placeholder="Sem pontos ou barras" />
          </div>
          <div className="form-group">
            <label className="form-label">Nome do Dono/Responsável <span className="req">*</span></label>
            <input className="form-input" value={f.nome_dono} onChange={e => set("nome_dono", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Celular <span className="req">*</span></label>
            <input className="form-input" value={f.celular} onChange={e => set("celular", e.target.value)} placeholder="Apenas números" />
          </div>
          <div className="form-group span-2">
            <label className="form-label">E-mail <span className="req">*</span></label>
            <input className="form-input" type="email" value={f.email} onChange={e => set("email", e.target.value)} placeholder="loja@email.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Cidade <span className="req">*</span></label>
            <input className="form-input" value={f.cidade} onChange={e => set("cidade", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Estado</label>
            <input className="form-input" value={f.estado} onChange={e => set("estado", e.target.value)} placeholder="SP" maxLength={2} />
          </div>
        </div>

        <div className="form-section-title">🌐 Dados do E-commerce</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">URL do Site <span className="req">*</span></label>
            <input className="form-input" value={f.url_site} onChange={e => set("url_site", e.target.value)} placeholder="www.loja.com.br" />
          </div>
          <div className="form-group">
            <label className="form-label">TPV Online (R$) <span className="req">*</span></label>
            <input className="form-input" value={f.tpv_online} onChange={e => set("tpv_online", e.target.value)} placeholder="Mínimo R$ 50.000" />
          </div>
          <div className="form-group span-2">
            <label className="form-label">Plataforma Atual <span className="req">*</span></label>
            <RadioGroup options={PLATAFORMAS} value={f.plataforma} onChange={v => set("plataforma", v)} />
            {f.plataforma === "Outro" && <input className="form-input" style={{marginTop:8}} value={f.plataforma_outro} onChange={e => set("plataforma_outro", e.target.value)} placeholder="Qual plataforma?" />}
          </div>
          <div className="form-group span-2">
            <label className="form-label">Modelo de Antecipação Atual</label>
            <RadioGroup options={ANTECIPACOES} value={f.antecipacao} onChange={v => set("antecipacao", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Concorrente Atual</label>
            <input className="form-input" value={f.concorrente} onChange={e => set("concorrente", e.target.value)} placeholder="Adquirente / Gateway atual" />
          </div>
          <div className="form-group">
            <label className="form-label">Possui Loja Física?</label>
            <RadioGroup options={["Sim","Não"]} value={f.loja_fisica} onChange={v => set("loja_fisica", v)} />
          </div>
        </div>

        <div className="form-section-title">📅 Agendamento e Disponibilidade</div>
        <div className="form-grid cols-1">
          <div className="form-group">
            <label className="form-label">Já existe uma reunião agendada com o cliente? <span className="req">*</span></label>
            <RadioGroup options={["Sim","Não"]} value={f.reuniao_agendada} onChange={v => set("reuniao_agendada", v)} />
          </div>
          {f.reuniao_agendada === "Sim" && (
            <div className="form-group">
              <label className="form-label">Data da Reunião</label>
              <input className="form-input" type="datetime-local" value={f.data_reuniao} onChange={e => set("data_reuniao", e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Janelas de horário disponíveis para contato</label>
            <ScheduleMatrix value={f.janelas} onChange={v => set("janelas", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">DDD 011 alinhado com cliente? <span className="req">*</span></label>
            <RadioGroup options={["Sim! Está alinhado.","Não"]} value={f.ddd_011} onChange={v => set("ddd_011", v)} />
          </div>
        </div>

        <div className="form-section-title">📝 Observações</div>
        <div className="form-grid cols-1">
          <div className="form-group">
            <label className="form-label">Observações relevantes sobre a indicação</label>
            <textarea className="form-textarea" rows={4} value={f.observacoes} onChange={e => set("observacoes", e.target.value)} placeholder="Informações adicionais que aumentem a chance de conversão..." />
          </div>
        </div>

        <div style={{marginTop:28, display:"flex", justifyContent:"flex-end"}}>
          <button className="btn btn-primary" onClick={handleSubmit}>Enviar Indicação →</button>
        </div>
      </div>
    </div>
  );
}

// ─── FORM KA ──────────────────────────────────────────────────────────────────
function FormKA({ onSuccess }) {
  const [f, setF] = useState({
    regiao:"", nome_grupo:"", cnpj_grupo:"", tpv_grupo:"",
    esp_telefone:"", esp_email:"", esp_regional:"", esp_distrito:"",
    tipo_negociacao:"", fase_funil:"",
    contato_celular:"", email_td:"",
    qtd_unidades:"", concorrente_homologado:"", site:"", softwares:"",
    reuniao_agendada:"", data_reuniao:"", observacoes:""
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!f.nome_grupo || !f.cnpj_grupo || !f.esp_email || !f.regiao) {
      alert("Preencha os campos obrigatórios (*)"); return;
    }
    const lead = {
      id: Date.now().toString(),
      canal: "KA",
      status: "Novo",
      data: new Date().toISOString(),
      urgente: f.reuniao_agendada === "Sim",
      nome: f.nome_grupo,
      indicado_por: f.esp_email.split("@")[0],
      indicado_por_email: f.esp_email,
      dados: f
    };
    const leads = getLeads();
    leads.push(lead);
    saveLeads(leads);
    onSuccess();
  };

  return (
    <div>
      {f.reuniao_agendada === "Sim" && (
        <div className="priority-banner">
          <span className="pb-icon">🚨</span>
          <div className="pb-text">
            <strong>FAROL VERMELHO — ALTA PRIORIDADE</strong>
            <span>Esta indicação com reunião agendada terá prioridade no atendimento</span>
          </div>
        </div>
      )}
      <div className="form-card">
        <div className="form-section-title">👤 Dados do Especialista</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">E-mail do Especialista <span className="req">*</span></label>
            <input className="form-input" type="email" value={f.esp_email} onChange={e => set("esp_email", e.target.value)} placeholder="especialista@stone.com.br" />
          </div>
          <div className="form-group">
            <label className="form-label">Telefone do Especialista <span className="req">*</span></label>
            <input className="form-input" value={f.esp_telefone} onChange={e => set("esp_telefone", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Regional do Especialista <span className="req">*</span></label>
            <RadioGroup options={REGIOES} value={f.esp_regional} onChange={v => set("esp_regional", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Distrito do Especialista</label>
            <input className="form-input" value={f.esp_distrito} onChange={e => set("esp_distrito", e.target.value)} placeholder="Distrito" />
          </div>
        </div>

        <div className="form-section-title">🏢 Dados do Grupo</div>
        <div className="form-grid">
          <div className="form-group span-2">
            <label className="form-label">Onde fica a matriz? <span className="req">*</span></label>
            <RadioGroup options={REGIOES} value={f.regiao} onChange={v => set("regiao", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Nome do Grupo <span className="req">*</span></label>
            <input className="form-input" value={f.nome_grupo} onChange={e => set("nome_grupo", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">CNPJ Principal do Grupo <span className="req">*</span></label>
            <input className="form-input" value={f.cnpj_grupo} onChange={e => set("cnpj_grupo", e.target.value)} />
          </div>
          <div className="form-group span-2">
            <label className="form-label">TPV do Grupo (mês) <span className="req">*</span></label>
            <RadioGroup options={TPV_RANGES} value={f.tpv_grupo} onChange={v => set("tpv_grupo", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Quantidade de Unidades</label>
            <input className="form-input" value={f.qtd_unidades} onChange={e => set("qtd_unidades", e.target.value)} placeholder="Ex: 25" type="number" />
          </div>
          <div className="form-group">
            <label className="form-label">Site / Rede Social</label>
            <input className="form-input" value={f.site} onChange={e => set("site", e.target.value)} placeholder="www.grupo.com.br" />
          </div>
          <div className="form-group">
            <label className="form-label">Tipo de Negociação <span className="req">*</span></label>
            <RadioGroup options={TIPO_NEG} value={f.tipo_negociacao} onChange={v => set("tipo_negociacao", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Fase do Funil</label>
            <RadioGroup options={FASES} value={f.fase_funil} onChange={v => set("fase_funil", v)} />
          </div>
          <div className="form-group">
            <label className="form-label">Concorrente Homologado</label>
            <input className="form-input" value={f.concorrente_homologado} onChange={e => set("concorrente_homologado", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Software(s) Utilizado(s)</label>
            <input className="form-input" value={f.softwares} onChange={e => set("softwares", e.target.value)} placeholder="Ex: Totvs, SAP..." />
          </div>
        </div>

        <div className="form-section-title">📞 Contato do Lead</div>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Celular do Tomador de Decisão</label>
            <input className="form-input" value={f.contato_celular} onChange={e => set("contato_celular", e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">E-mail do TD do Grupo</label>
            <input className="form-input" type="email" value={f.email_td} onChange={e => set("email_td", e.target.value)} />
          </div>
        </div>

        <div className="form-section-title">📅 Reunião</div>
        <div className="form-grid cols-1">
          <div className="form-group">
            <label className="form-label">Já existe uma reunião agendada? <span className="req">*</span></label>
            <p className="form-hint">Uma reunião agendada é um grande diferencial e coloca a indicação no topo das prioridades!</p>
            <RadioGroup options={["Sim","Não"]} value={f.reuniao_agendada} onChange={v => set("reuniao_agendada", v)} />
          </div>
          {f.reuniao_agendada === "Sim" && (
            <div className="form-group">
              <label className="form-label">Data da Reunião</label>
              <input className="form-input" type="datetime-local" value={f.data_reuniao} onChange={e => set("data_reuniao", e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea className="form-textarea" rows={4} value={f.observacoes} onChange={e => set("observacoes", e.target.value)} placeholder="Contexto da conversa, dores mencionadas, histórico..." />
          </div>
        </div>

        <div style={{marginTop:28, display:"flex", justifyContent:"flex-end"}}>
          <button className="btn btn-primary" onClick={handleSubmit}>Enviar Indicação →</button>
        </div>
      </div>
    </div>
  );
}

// ─── INDICAR PAGE ────────────────────────────────────────────────────────────
function IndicarPage() {
  const [canal, setCanal] = useState(null);
  const [done, setDone] = useState(false);

  if (done) return (
    <div className="success-screen">
      <div className="success-icon">🎉</div>
      <div className="success-title">Indicação enviada com sucesso!</div>
      <div className="success-sub">Sua indicação foi registrada e aparecerá no painel de acompanhamento.</div>
      <div style={{display:"flex",gap:12,marginTop:8}}>
        <button className="btn btn-primary" onClick={() => { setDone(false); setCanal(null); }}>Nova Indicação</button>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-title">Nova Indicação</div>
      <div className="page-sub">Selecione o canal e preencha os dados do cliente</div>

      <div className="channel-grid">
        <div className={`channel-card${canal === "Digital" ? " selected" : ""}`} onClick={() => setCanal("Digital")}>
          <span className="ch-icon">💻</span>
          <div className="ch-title">Canal Digital</div>
          <div className="ch-desc">Clientes com site ou e-commerce como principal canal de vendas</div>
        </div>
        <div className={`channel-card${canal === "KA" ? " selected" : ""}`} onClick={() => setCanal("KA")}>
          <span className="ch-icon">👑</span>
          <div className="ch-title">Canal Key Account</div>
          <div className="ch-desc">Franquias, associações e grupos econômicos com TPV acima de R$ 3M/mês</div>
        </div>
      </div>

      {canal === "Digital" && <FormDigital onSuccess={() => setDone(true)} />}
      {canal === "KA" && <FormKA onSuccess={() => setDone(true)} />}
    </div>
  );
}

// ─── KANBAN PAGE ──────────────────────────────────────────────────────────────
function KanbanPage() {
  const [leads, setLeads] = useState(getLeads());
  const [filter, setFilter] = useState("Todos");
  const [selected, setSelected] = useState(null);
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [passErr, setPassErr] = useState(false);
  const [toast, setToast] = useState(null);

  const refresh = () => setLeads(getLeads());

  const displayed = leads.filter(l => filter === "Todos" || l.canal === filter)
    .sort((a, b) => (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0));

  const byStatus = (col) => displayed.filter(l => l.status === col);

  const updateStatus = (id, status) => {
    const updated = leads.map(l => l.id === id ? { ...l, status } : l);
    saveLeads(updated);
    setLeads(updated);
    setSelected(s => s ? { ...s, status } : s);
    setToast("Status atualizado!");
  };

  if (!authed) return (
    <div className="page">
      <div className="admin-lock">
        <div className="lock-icon">🔒</div>
        <div className="lock-title">Área Restrita</div>
        <div className="lock-sub">Para mover cards do funil, insira a senha do time</div>
        <input className="lock-input" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { if (pass === ADMIN_PASS) setAuthed(true); else setPassErr(true); }}}
        />
        {passErr && <div className="lock-error">Senha incorreta. Tente novamente.</div>}
        <button className="btn btn-primary" onClick={() => { if (pass === ADMIN_PASS) { setAuthed(true); setPassErr(false); } else setPassErr(true); }}>
          Entrar
        </button>
        <div style={{fontSize:13,color:"var(--gray-400)"}}>Você pode visualizar o painel sem senha</div>
        <button className="btn btn-ghost" onClick={() => setAuthed("view")}>Ver sem editar</button>
      </div>
    </div>
  );

  return (
    <div className="page" style={{maxWidth:"100%",paddingLeft:24,paddingRight:24}}>
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
      <div className="kanban-header">
        <div>
          <div className="page-title">Funil de Indicações</div>
          <div className="page-sub">{leads.length} indicações no total</div>
        </div>
        <div className="kanban-filter">
          {["Todos","Digital","KA"].map(f => (
            <button key={f} className={`filter-btn${filter === f ? " active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div className="kanban-board">
        {KANBAN_COLS.map(col => {
          const cards = byStatus(col);
          const bg = COL_COLORS[col];
          return (
            <div key={col} className="kanban-col">
              <div className="kanban-col-header" style={{background: bg + "22"}}>
                <span className="kanban-col-title" style={{color: bg}}>{col.toUpperCase()}</span>
                <span className="kanban-badge" style={{background: bg + "33", color: bg}}>{cards.length}</span>
              </div>
              <div className="kanban-cards">
                {cards.length === 0 && <div style={{fontSize:12,color:"var(--gray-400)",padding:"12px 8px",textAlign:"center"}}>—</div>}
                {cards.map(l => (
                  <div key={l.id} className={`kanban-card${l.urgente ? " urgent" : ""}`} onClick={() => setSelected(l)}>
                    {l.urgente && <span className="urgent-tag">🔴 URGENTE</span>}
                    <div className="kc-name" style={{paddingRight: l.urgente ? 60 : 0}}>{l.nome}</div>
                    <span className={`kc-channel ${l.canal === "Digital" ? "digital" : "ka"}`}>{l.canal}</span>
                    <div className="kc-who">por {l.indicado_por}</div>
                    <div className="kc-who">{new Date(l.data).toLocaleDateString("pt-BR")}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">{selected.nome}</div>
            <div className="modal-sub">
              {selected.canal === "KA" ? "🏢 Key Account" : "🛒 Digital"} • {selected.urgente ? "🔴 Urgente" : "🟢 Normal"}
            </div>
            <div className="modal-detail">
              <div className="modal-row"><span className="mr-label">Indicado por:</span><span className="mr-val">{selected.indicado_por_email}</span></div>
              <div className="modal-row"><span className="mr-label">Data:</span><span className="mr-val">{new Date(selected.data).toLocaleString("pt-BR")}</span></div>
              {selected.dados?.tpv_grupo && <div className="modal-row"><span className="mr-label">TPV Grupo:</span><span className="mr-val">{selected.dados.tpv_grupo}</span></div>}
              {selected.dados?.tpv_online && <div className="modal-row"><span className="mr-label">TPV Online:</span><span className="mr-val">R$ {selected.dados.tpv_online}</span></div>}
              {selected.dados?.tipo_negociacao && <div className="modal-row"><span className="mr-label">Tipo:</span><span className="mr-val">{selected.dados.tipo_negociacao}</span></div>}
              {selected.dados?.fase_funil && <div className="modal-row"><span className="mr-label">Fase:</span><span className="mr-val">{selected.dados.fase_funil}</span></div>}
              {selected.dados?.concorrente && <div className="modal-row"><span className="mr-label">Concorrente:</span><span className="mr-val">{selected.dados.concorrente}</span></div>}
              {selected.dados?.plataforma && <div className="modal-row"><span className="mr-label">Plataforma:</span><span className="mr-val">{selected.dados.plataforma}</span></div>}
              {selected.dados?.observacoes && <div className="modal-row"><span className="mr-label">Obs:</span><span className="mr-val">{selected.dados.observacoes}</span></div>}
            </div>
            {authed === true && (
              <>
                <div style={{fontSize:13,fontWeight:600,color:"var(--gray-600)",marginBottom:10}}>Atualizar status:</div>
                <div className="status-select">
                  {KANBAN_COLS.map(col => (
                    <div key={col} className={`status-opt${selected.status === col ? " selected" : ""}`}
                      style={selected.status === col ? {background: COL_COLORS[col]} : {}}
                      onClick={() => updateStatus(selected.id, col)}>{col}</div>
                  ))}
                </div>
              </>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── RANKING PAGE ─────────────────────────────────────────────────────────────
function RankingPage() {
  const [leads] = useState(getLeads());
  const [volFilter, setVolFilter] = useState("Todos");
  const [convFilter, setConvFilter] = useState("Todos");

  function buildRank(canalFilter, onlyConverted) {
    const filtered = leads.filter(l => {
      if (canalFilter !== "Todos" && l.canal !== canalFilter) return false;
      if (onlyConverted && l.status !== "Convertido") return false;
      return true;
    });
    const map = {};
    filtered.forEach(l => {
      const key = l.indicado_por_email || l.indicado_por || "Desconhecido";
      if (!map[key]) map[key] = { email: key, nome: l.indicado_por, count: 0 };
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 10);
  }

  const volRank = buildRank(volFilter, false);
  const convRank = buildRank(convFilter, true);
  const max = (arr) => arr[0]?.count || 1;

  const totalLeads = leads.length;
  const digital = leads.filter(l => l.canal === "Digital").length;
  const ka = leads.filter(l => l.canal === "KA").length;
  const convertidos = leads.filter(l => l.status === "Convertido").length;
  const urgentes = leads.filter(l => l.urgente).length;

  const posClass = (i) => i === 0 ? "gold" : i === 1 ? "silver" : i === 2 ? "bronze" : "other";
  const posLabel = (i) => i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1;

  return (
    <div className="page">
      <div className="page-title">Rankings & Métricas</div>
      <div className="page-sub">Acompanhe o desempenho do time em tempo real</div>

      <div className="stats-bar">
        <div className="stat-card">
          <div className="stat-num">{totalLeads}</div>
          <div className="stat-label">Total de Indicações</div>
        </div>
        <div className="stat-card">
          <div className="stat-num" style={{color:"#4338CA"}}>{digital}</div>
          <div className="stat-label">Canal Digital</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{ka}</div>
          <div className="stat-label">Canal KA</div>
        </div>
      </div>

      <div className="ranking-grid">
        {/* VOLUME */}
        <div className="rank-card">
          <div className="rank-card-title">🏆 Mais Indicações</div>
          <div className="rank-card-sub">Volume total de leads enviados por especialista</div>
          <div className="rank-tabs">
            {["Todos","Digital","KA"].map(f => (
              <button key={f} className={`rank-tab${volFilter === f ? " active" : ""}`} onClick={() => setVolFilter(f)}>{f}</button>
            ))}
          </div>
          {volRank.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div>Nenhuma indicação ainda</div>
          ) : volRank.map((r, i) => (
            <div key={r.email} className="rank-row">
              <div className={`rank-pos ${posClass(i)}`}>{posLabel(i)}</div>
              <div style={{flex:1}}>
                <div className="rank-name">{r.nome || r.email.split("@")[0]}</div>
                <div className="rank-email">{r.email}</div>
                <div className="rank-bar"><div className="rank-bar-fill" style={{width: `${(r.count/max(volRank))*100}%`}} /></div>
              </div>
              <div className="rank-count">{r.count}</div>
            </div>
          ))}
        </div>

        {/* CONVERSÕES */}
        <div className="rank-card">
          <div className="rank-card-title">⭐ Mais Conversões</div>
          <div className="rank-card-sub">Especialistas com mais leads convertidos em clientes</div>
          <div className="rank-tabs">
            {["Todos","Digital","KA"].map(f => (
              <button key={f} className={`rank-tab${convFilter === f ? " active" : ""}`} onClick={() => setConvFilter(f)}>{f}</button>
            ))}
          </div>
          {convRank.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🎯</div>Nenhuma conversão ainda</div>
          ) : convRank.map((r, i) => (
            <div key={r.email} className="rank-row">
              <div className={`rank-pos ${posClass(i)}`}>{posLabel(i)}</div>
              <div style={{flex:1}}>
                <div className="rank-name">{r.nome || r.email.split("@")[0]}</div>
                <div className="rank-email">{r.email}</div>
                <div className="rank-bar"><div className="rank-bar-fill" style={{width: `${(r.count/max(convRank))*100}%`, background:"#10B981"}} /></div>
              </div>
              <div className="rank-count" style={{color:"#10B981"}}>{r.count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CONVERSION RATE */}
      {totalLeads > 0 && (
        <div style={{marginTop:24, background:"white", border:"1px solid var(--gray-200)", borderRadius:"var(--radius)", padding:24}}>
          <div className="rank-card-title" style={{marginBottom:4}}>📊 Taxa de Conversão por Status</div>
          <div className="rank-card-sub">Distribuição do funil</div>
          <div style={{display:"flex", gap:12, flexWrap:"wrap", marginTop:16}}>
            {KANBAN_COLS.map(col => {
              const count = leads.filter(l => l.status === col).length;
              const pct = totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;
              return (
                <div key={col} style={{flex:"1 1 120px", minWidth:100}}>
                  <div style={{fontSize:12, fontWeight:600, color: COL_COLORS[col], marginBottom:6}}>{col}</div>
                  <div style={{fontSize:24, fontWeight:800, fontFamily:"var(--font-display)", color: COL_COLORS[col]}}>{count}</div>
                  <div style={{height:4, borderRadius:99, background:"var(--gray-100)", marginTop:4}}>
                    <div style={{height:"100%", borderRadius:99, background: COL_COLORS[col], width:`${pct}%`, transition:"width 0.5s"}} />
                  </div>
                  <div style={{fontSize:11, color:"var(--gray-400)", marginTop:4}}>{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── BASE PAGE ────────────────────────────────────────────────────────────────
function BasePage() {
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [passErr, setPassErr] = useState(false);
  const [leads, setLeads] = useState(getLeads());
  const [search, setSearch] = useState("");
  const [canal, setCanal] = useState("Todos");
  const [status, setStatus] = useState("Todos");
  const [selected, setSelected] = useState(null);

  if (!authed) return (
    <div className="page">
      <div className="admin-lock">
        <div className="lock-icon">🔒</div>
        <div className="lock-title">Base de Indicações</div>
        <div className="lock-sub">Esta área é restrita. Insira a senha para acessar a base completa de leads.</div>
        <input className="lock-input" type="password" placeholder="••••••••" value={pass}
          onChange={e => setPass(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { if (pass === ADMIN_PASS) { setAuthed(true); setPassErr(false); } else setPassErr(true); }}}
        />
        {passErr && <div className="lock-error">Senha incorreta. Tente novamente.</div>}
        <button className="btn btn-primary" onClick={() => { if (pass === ADMIN_PASS) { setAuthed(true); setPassErr(false); } else setPassErr(true); }}>
          Acessar Base
        </button>
      </div>
    </div>
  );

  const filtered = leads.filter(l => {
    if (canal !== "Todos" && l.canal !== canal) return false;
    if (status !== "Todos" && l.status !== status) return false;
    const q = search.toLowerCase();
    return !q || l.nome?.toLowerCase().includes(q) || l.indicado_por?.toLowerCase().includes(q) || l.indicado_por_email?.toLowerCase().includes(q);
  }).sort((a, b) => new Date(b.data) - new Date(a.data));

  const exportCSV = () => {
    const cols = ["Nome","Canal","Status","Urgente","Indicado Por","Email Indicador","Data","CNPJ","Cidade","Estado","TPV","Plataforma","Concorrente","Observações"];
    const rows = leads.map(l => [
      l.nome, l.canal, l.status, l.urgente ? "Sim" : "Não",
      l.indicado_por, l.indicado_por_email,
      new Date(l.data).toLocaleString("pt-BR"),
      l.dados?.cnpj || l.dados?.cnpj_grupo || "",
      l.dados?.cidade || "",
      l.dados?.estado || l.dados?.esp_regional || "",
      l.dados?.tpv_online || l.dados?.tpv_grupo || "",
      l.dados?.plataforma || l.dados?.tipo_negociacao || "",
      l.dados?.concorrente || l.dados?.concorrente_homologado || "",
      (l.dados?.observacoes || "").replace(/,/g, ";")
    ]);
    const csv = [cols, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "indicacoes_stone.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page">
      <div style={{display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:8, flexWrap:"wrap", gap:12}}>
        <div>
          <div className="page-title">Base de Indicações</div>
          <div className="page-sub">{filtered.length} de {leads.length} indicações</div>
        </div>
        <button className="btn-export" onClick={exportCSV}>⬇ Exportar CSV</button>
      </div>

      <div className="base-controls">
        <input className="base-search" placeholder="Buscar por nome, email ou indicador..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="kanban-filter">
          {["Todos","Digital","KA"].map(f => (
            <button key={f} className={"filter-btn" + (canal === f ? " active" : "")} onClick={() => setCanal(f)}>{f}</button>
          ))}
        </div>
        <div className="kanban-filter">
          {["Todos", ...KANBAN_COLS].map(f => (
            <button key={f} className={"filter-btn" + (status === f ? " active" : "")} onClick={() => setStatus(f)}
              style={status === f && f !== "Todos" ? {background: COL_COLORS[f], borderColor: COL_COLORS[f]} : {}}>{f}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state" style={{background:"white", borderRadius:"var(--radius)", border:"1px solid var(--gray-200)", padding:60}}>
          <div className="empty-icon">📭</div>
          <div>{leads.length === 0 ? "Nenhuma indicação cadastrada ainda." : "Nenhum resultado para os filtros aplicados."}</div>
        </div>
      ) : (
        <div className="base-table-wrap">
          <table className="base-table">
            <thead>
              <tr>
                <th>Nome / Empresa</th>
                <th>Canal</th>
                <th>Status</th>
                <th>Prioridade</th>
                <th>Indicado por</th>
                <th>Data</th>
                <th>TPV</th>
                <th>Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id}>
                  <td style={{fontWeight:600}}>{l.nome}</td>
                  <td><span className={"canal-badge " + (l.canal === "Digital" ? "digital" : "ka")}>{l.canal}</span></td>
                  <td><span className="status-badge" style={{background: COL_COLORS[l.status] + "22", color: COL_COLORS[l.status]}}>{l.status}</span></td>
                  <td>{l.urgente ? <span style={{color:"var(--urgent)", fontWeight:700, fontSize:12}}>🔴 Urgente</span> : <span style={{color:"var(--gray-400)", fontSize:12}}>Normal</span>}</td>
                  <td>
                    <div style={{fontSize:13, fontWeight:500}}>{l.indicado_por}</div>
                    <div style={{fontSize:11, color:"var(--gray-400)"}}>{l.indicado_por_email}</div>
                  </td>
                  <td style={{color:"var(--gray-400)", fontSize:12, whiteSpace:"nowrap"}}>{new Date(l.data).toLocaleDateString("pt-BR")}</td>
                  <td style={{fontSize:12}}>{l.dados?.tpv_online ? "R$ " + l.dados.tpv_online : l.dados?.tpv_grupo || "—"}</td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={() => setSelected(l)}>Ver</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{maxHeight:"80vh", overflowY:"auto"}}>
            <div className="modal-title">{selected.nome}</div>
            <div className="modal-sub">{selected.canal === "KA" ? "🏢 Key Account" : "🛒 Digital"} • {selected.urgente ? "🔴 Urgente" : "Normal"}</div>
            <div className="modal-detail">
              {Object.entries(selected.dados || {}).filter(([k,v]) => v && typeof v === "string" && k !== "janelas").map(([k, v]) => (
                <div key={k} className="modal-row">
                  <span className="mr-label">{k.replace(/_/g," ")}</span>
                  <span className="mr-val">{v}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("indicar");

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <nav className="nav">
          <div className="nav-logo">
            <span>●</span> Repassa <span>Especialistas</span>
          </div>
          <div className="nav-tabs">
            <button className={"nav-tab" + (tab === "indicar" ? " active" : "")} onClick={() => setTab("indicar")}>+ Indicar</button>
            <button className={"nav-tab" + (tab === "kanban" ? " active" : "")} onClick={() => setTab("kanban")}>Funil</button>
            <button className={"nav-tab" + (tab === "base" ? " active" : "")} onClick={() => setTab("base")}>Base</button>
            <button className={"nav-tab" + (tab === "ranking" ? " active" : "")} onClick={() => setTab("ranking")}>Rankings</button>
          </div>
        </nav>
        {tab === "indicar" && <IndicarPage />}
        {tab === "kanban" && <KanbanPage />}
        {tab === "base" && <BasePage />}
        {tab === "ranking" && <RankingPage />}
      </div>
    </>
  );
}
