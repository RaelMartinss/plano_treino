import React, { useEffect, useMemo, useState } from "react";
import Progresso from "./src/Progresso";

const STORAGE_KEY = "rael-plano-treino-dieta-v3";

const defaultState = {
  profile: {
    nome: "Rael",
    idade: 30,
    alturaCm: 167,
    pesoInicialKg: 89.1,
    pesoAtualKg: 89.1,
    pesoMetaKg: 75,
    sexo: "masculino",
    fatorAtividade: 1.55,
    deficitKcal: 500,
    deficitEstrito: true,
  },
  weightHistory: [{ date: todayISO(), weight: 89.1, note: "Peso inicial" }],
  dailyLogs: [],
};

const ICONS = {
  activity: "M22 12h-4l-3 7L9 5l-3 7H2",
  apple: "M12 7c-2.4-2.1-5.7-.8-6.8 2.2-1.7 4.6 1.4 10.6 4.6 10.6 1.1 0 1.7-.5 2.2-.5s1.1.5 2.2.5c3.2 0 6.3-6 4.6-10.6C17.7 6.2 14.4 4.9 12 7Zm0 0c.1-2.2 1.2-4 3.1-5",
  barChart: "M4 19V5m0 14h16M8 16v-5m4 5V8m4 8V6",
  calendar: "M7 3v4m10-4v4M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  check: "M20 6 9 17l-5-5",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-14v5l4 2",
  dumbbell: "M4 10v4m4-6v8m8-8v8m4-6v4M8 12h8M2 12h2m16 0h2",
  flame: "M12 22c4.4 0 7-3.2 7-7.1 0-3.7-2.4-6.3-5-9.2-.4 3-2.1 4.4-4.2 5.2.5-3.2-1.1-6.1-3.8-8.9.2 4.7-3 7-3 11.6C3 18.6 6.8 22 12 22Z",
  gauge: "M4 14a8 8 0 1 1 16 0M12 14l4-4M7 17h10",
  heartPulse: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8ZM3 12h4l2-3 3 6 2-3h3",
  moon: "M21 12.5A8.5 8.5 0 1 1 11.5 3 7 7 0 0 0 21 12.5Z",
  salad: "M5 12c1 5 4 8 7 8s6-3 7-8H5Zm3-3c0-3 2-5 4-5s4 2 4 5M9 9c0-2-2-4-4-4 0 3 1 4 4 4Zm6 0c0-2 2-4 4-4 0 3-1 4-4 4Z",
  scale: "M12 3v18M5 7h14M6 7l-3 6h6L6 7Zm12 0l-3 6h6l-3-6Z",
  settings: "M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5Zm0-13v3m0 13v3m8.5-8.5h-3m-11 0h-3m14.1-6.1-2.1 2.1M8.5 15.5l-2.1 2.1m0-11.2 2.1 2.1m7 7 2.1 2.1",
  target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm0-3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  trendingDown: "M4 7l6 6 4-4 6 6m0 0v-5m0 5h-5",
  zap: "M13 2 4 14h7l-1 8 10-13h-7l0-7Z",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z",
  chartLine: "M4 19V5m0 14h16M7 15l4-4 3 3 5-7",
  warning: "M12 3 2 21h20L12 3Zm0 6v5m0 3h.01",
  pin: "M12 17v5m5-13 3-3-2-2-3 3-4-4-4 4 3 3-4 4 6 6 4-4 3 3 4-4-4-4Z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function safeNumber(value, fallback = 0) {
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : fallback;
}

function Icon({ name, size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONS[name] || ICONS.check} />
    </svg>
  );
}

function IconBadge({ name, tone = "green", size = 23 }) {
  const tones = {
    green: "bg-emerald-400/15 text-emerald-300",
    cyan: "bg-cyan-400/15 text-cyan-300",
    lime: "bg-lime-400/15 text-lime-300",
    amber: "bg-amber-400/15 text-amber-300",
    purple: "bg-purple-400/15 text-purple-300",
    red: "bg-red-400/15 text-red-300",
    white: "bg-white/10 text-white",
  };

  return (
    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tones[tone] || tones.green}`}>
      <Icon name={name} size={size} />
    </div>
  );
}

function loadState() {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      profile: { ...defaultState.profile, ...(parsed.profile || {}) },
      weightHistory: parsed.weightHistory?.length ? parsed.weightHistory : defaultState.weightHistory,
      dailyLogs: parsed.dailyLogs || [],
    };
  } catch {
    return defaultState;
  }
}

const weekPlan = [
  {
    day: "Segunda",
    short: "SEG",
    title: "Push + corrida leve",
    gym: "Peito, tríceps e ombro",
    run: "Corrida leve Z2 — 25 a 30 min",
    runRequired: true,
    trainingTime: "06:30 - 07:30",
    runTime: "18:30",
    exercises: ["Supino inclinado", "Crucifixo reto", "Back decker", "Tríceps francês", "Tríceps polia", "Elevação lateral"],
  },
  {
    day: "Terça",
    short: "TER",
    title: "Pull + corrida técnica",
    gym: "Costas, bíceps e ombro",
    run: "Trote técnico — 20 a 25 min + 5 tiros leves",
    runRequired: true,
    trainingTime: "06:30 - 07:30",
    runTime: "18:30",
    exercises: ["Puxada aberta", "Pull down", "Remada halter", "Rosca direta", "Rosca Scott", "Elevação frontal"],
  },
  {
    day: "Quarta",
    short: "QUA",
    title: "Pernas — quadríceps",
    gym: "Quadríceps, posterior e panturrilha",
    run: "Sem corrida pesada — caminhada opcional 15 a 20 min",
    runRequired: false,
    trainingTime: "06:30 - 07:30",
    runTime: "Opcional",
    exercises: ["Agachamento Smith", "Leg press 45°", "Cadeira extensora", "Cadeira flexora", "Abdutora", "Panturrilhas"],
  },
  {
    day: "Quinta",
    short: "QUI",
    title: "Descanso + corrida principal",
    gym: "Recuperação muscular",
    run: "Intervalado moderado — 5 min leve + 6x 1 min forte/2 min leve",
    runRequired: true,
    trainingTime: "Descanso",
    runTime: "18:30",
    exercises: ["Mobilidade", "Alongamento leve", "Hidratação", "Sono como prioridade"],
  },
  {
    day: "Sexta",
    short: "SEX",
    title: "Superiores completo",
    gym: "Peito, costas e ombros",
    run: "Cardio opcional — caminhada leve 20 a 25 min",
    runRequired: false,
    trainingTime: "06:30 - 07:30",
    runTime: "Opcional",
    exercises: ["Supino reto", "Crucifixo inclinado", "Puxada unilateral", "Remada baixa", "Desenvolvimento", "Elevação lateral"],
  },
  {
    day: "Sábado",
    short: "SAB",
    title: "Pernas — posterior",
    gym: "Posterior, quadríceps e panturrilha",
    run: "Sem corrida pesada — caminhada opcional se estiver recuperado",
    runRequired: false,
    trainingTime: "06:30 - 07:30",
    runTime: "Opcional",
    exercises: ["Stiff", "Cadeira flexora", "Mesa flexora", "Cadeira extensora", "Abdutora", "Panturrilhas"],
  },
  {
    day: "Domingo",
    short: "DOM",
    title: "Corrida longa leve + organização",
    gym: "Descanso geral",
    run: "Longão leve Z2 — 35 a 45 min",
    runRequired: true,
    trainingTime: "Descanso",
    runTime: "18:00",
    exercises: ["Corrida leve", "Mobilidade", "Preparar marmitas", "Check-in de peso e cintura"],
  },
];

const mealPlan = [
  {
    id: "pre-treino",
    hour: "05:50",
    title: "Pré-treino",
    description: "Energia rápida antes da musculação, sem pesar no estômago.",
    items: [
      { name: "Banana prata", amount: "1 unidade média", grams: 90, kcal: 80, protein: 1, carbs: 21, fat: 0 },
      { name: "Café sem açúcar", amount: "1 xícara", grams: 200, kcal: 0, protein: 0, carbs: 0, fat: 0 },
    ],
  },
  {
    id: "pos-treino",
    hour: "07:45",
    title: "Pós-treino",
    description: "Proteína alta + carboidrato para recuperação e manutenção de massa muscular.",
    items: [
      { name: "Ovos inteiros", amount: "3 unidades", grams: 150, kcal: 210, protein: 18, carbs: 1, fat: 15 },
      { name: "Aveia", amount: "5 colheres de sopa", grams: 50, kcal: 190, protein: 7, carbs: 33, fat: 4 },
      { name: "Banana prata", amount: "1 unidade média", grams: 90, kcal: 80, protein: 1, carbs: 21, fat: 0 },
    ],
  },
  {
    id: "almoco",
    hour: "12:30",
    title: "Almoço",
    description: "Base custo-benefício: arroz, feijão, proteína magra e salada.",
    items: [
      { name: "Arroz cozido", amount: "6 colheres de sopa cheias", grams: 180, kcal: 230, protein: 5, carbs: 50, fat: 1 },
      { name: "Feijão cozido", amount: "1 concha média", grams: 120, kcal: 95, protein: 6, carbs: 16, fat: 1 },
      { name: "Peito de frango grelhado", amount: "1 filé grande", grams: 180, kcal: 300, protein: 55, carbs: 0, fat: 6 },
      { name: "Salada crua", amount: "1 prato de sobremesa", grams: 150, kcal: 40, protein: 2, carbs: 8, fat: 0 },
      { name: "Azeite", amount: "1 colher de chá", grams: 5, kcal: 45, protein: 0, carbs: 0, fat: 5 },
    ],
  },
  {
    id: "lanche",
    hour: "16:30",
    title: "Lanche",
    description: "Refeição prática para segurar fome até a corrida ou jantar.",
    items: [
      { name: "Iogurte natural", amount: "1 pote", grams: 170, kcal: 100, protein: 9, carbs: 12, fat: 2 },
      { name: "Aveia", amount: "3 colheres de sopa", grams: 30, kcal: 114, protein: 4, carbs: 20, fat: 2 },
      { name: "Tapioca", amount: "1 unidade pequena", grams: 60, kcal: 145, protein: 0, carbs: 36, fat: 0 },
      { name: "Ovo inteiro", amount: "1 unidade", grams: 50, kcal: 70, protein: 6, carbs: 0, fat: 5 },
    ],
  },
  {
    id: "jantar",
    hour: "20:00",
    title: "Jantar",
    description: "Refeição pós-corrida/noite com proteína, carboidrato controlado e legumes.",
    items: [
      { name: "Batata inglesa cozida", amount: "2 unidades médias", grams: 250, kcal: 215, protein: 5, carbs: 50, fat: 0 },
      { name: "Peito de frango grelhado", amount: "1 filé médio", grams: 150, kcal: 250, protein: 46, carbs: 0, fat: 5 },
      { name: "Legumes cozidos", amount: "1 prato pequeno", grams: 150, kcal: 70, protein: 3, carbs: 14, fat: 0 },
      { name: "Azeite", amount: "1 colher de chá", grams: 5, kcal: 45, protein: 0, carbs: 0, fat: 5 },
    ],
  },
  {
    id: "ceia",
    hour: "22:00",
    title: "Ceia opcional",
    description: "Use somente se faltar proteína no dia ou se a fome estiver atrapalhando o sono.",
    items: [
      { name: "Leite desnatado ou iogurte", amount: "1 copo", grams: 200, kcal: 90, protein: 7, carbs: 10, fat: 1 },
    ],
  },
];

function sumMacros(items) {
  return items.reduce(
    (acc, item) => ({
      kcal: acc.kcal + item.kcal,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

function formatMacro(value, suffix = "g") {
  return `${Math.round(value)}${suffix}`;
}

function calculateBmr(profile) {
  const sexConstant = profile.sexo === "feminino" ? -161 : 5;
  return Math.round(10 * profile.pesoAtualKg + 6.25 * profile.alturaCm - 5 * profile.idade + sexConstant);
}

function calculateImc(weight, heightCm) {
  return safeNumber((weight / Math.pow(heightCm / 100, 2)).toFixed(1));
}

function getWeightTrend(history) {
  if (history.length < 2) {
    return { kgLost: 0, ratePerWeek: 0, status: "Sem dados suficientes", advice: "Registre pelo menos 2 pesos para gerar tendência." };
  }

  const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = Math.max(1, (new Date(last.date) - new Date(first.date)) / 86400000);
  const kgLost = Number((first.weight - last.weight).toFixed(2));
  const ratePerWeek = Number(((kgLost / days) * 7).toFixed(2));

  if (days < 14) {
    return {
      kgLost,
      ratePerWeek,
      status: "Aguardar 14 dias",
      advice: "Na segunda semana, mantenha as calorias. Ajuste só depois de comparar a média de 14 dias.",
    };
  }

  if (ratePerWeek < 0.3) {
    return {
      kgLost,
      ratePerWeek,
      status: "Perda lenta",
      advice: "Mantenha déficit de 500 kcal recalculado pelo peso atual e revise pesagem dos alimentos. Se estiver tudo certo, adicione 10 min em uma corrida leve.",
    };
  }

  if (ratePerWeek > 1) {
    return {
      kgLost,
      ratePerWeek,
      status: "Perda rápida",
      advice: "A perda está agressiva. Se força, sono ou fome piorarem, aumente 100 kcal ou reduza cardio opcional.",
    };
  }

  return {
    kgLost,
    ratePerWeek,
    status: "Ritmo bom",
    advice: "Continue com a mesma estratégia. Só recalibre as calorias porque o gasto muda quando o peso muda.",
  };
}

function MiniWeightChart({ history, startWeight, goalWeight }) {
  const data = history.length ? [...history].sort((a, b) => a.date.localeCompare(b.date)) : [{ date: todayISO(), weight: startWeight }];
  const weights = data.map((item) => item.weight);
  const maxWeight = Math.max(startWeight, ...weights) + 1;
  const minWeight = Math.min(goalWeight, ...weights) - 1;
  const width = 720;
  const height = 220;
  const pad = 28;

  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : pad + (index / (data.length - 1)) * (width - pad * 2);
    const y = pad + ((maxWeight - item.weight) / (maxWeight - minWeight || 1)) * (height - pad * 2);
    return { x, y, ...item };
  });

  const path = points.map((point) => `${point.x},${point.y}`).join(" ");
  const goalY = pad + ((maxWeight - goalWeight) / (maxWeight - minWeight || 1)) * (height - pad * 2);

  return (
    <div className="rounded-3xl border border-white/10 bg-black/20 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <IconBadge name="chartLine" tone="cyan" />
          <div>
            <p className="text-sm text-slate-400">Gráfico de peso</p>
            <h3 className="text-xl font-black">Evolução até a meta</h3>
          </div>
        </div>
        <span className="rounded-full bg-emerald-300/15 px-3 py-1 text-xs font-bold text-emerald-200">Meta: {goalWeight}kg</span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full overflow-visible rounded-2xl bg-white/[0.03]">
        <line x1={pad} x2={width - pad} y1={goalY} y2={goalY} stroke="rgba(132,204,22,0.45)" strokeDasharray="8 8" strokeWidth="2" />
        <polyline points={path} fill="none" stroke="rgb(52,211,153)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point) => (
          <g key={`${point.date}-${point.weight}`}>
            <circle cx={point.x} cy={point.y} r="6" fill="rgb(34,211,238)" />
            <text x={point.x} y={point.y - 12} textAnchor="middle" fill="white" fontSize="12" fontWeight="700">
              {point.weight}kg
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Field({ label, value, onChange, suffix, min, max, step = "0.1" }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{label}</span>
      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 px-3 py-2">
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(safeNumber(event.target.value, value))}
          className="w-full bg-transparent text-lg font-black text-white outline-none"
        />
        {suffix ? <span className="text-sm text-slate-400">{suffix}</span> : null}
      </div>
    </label>
  );
}

function Card({ children, className = "" }) {
  return <div className={`rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur ${className}`}>{children}</div>;
}

function Stat({ label, value, detail, icon, tone = "green" }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-5 transition hover:-translate-y-1 hover:bg-white/[0.1]">
      <IconBadge name={icon} tone={tone} />
      <p className="mt-4 text-sm text-slate-400">{label}</p>
      <h3 className="mt-1 text-2xl font-black text-white">{value}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
    </div>
  );
}

function Pill({ children, tone = "default" }) {
  const tones = {
    default: "border-white/10 bg-white/10 text-slate-200",
    green: "border-emerald-300/20 bg-emerald-300/10 text-emerald-100",
    cyan: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100",
    amber: "border-amber-300/20 bg-amber-300/10 text-amber-100",
  };
  return <span className={`rounded-full border px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

function Progress({ label, value, max, suffix = "" }) {
  const pct = Math.min(100, Math.max(0, Math.round((safeNumber(value) / (safeNumber(max) || 1)) * 100)));
  return (
    <div>
      <div className="mb-2 flex justify-between gap-3 text-sm">
        <span className="text-slate-300">{label}</span>
        <strong>{value}{suffix}</strong>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-lime-300 to-cyan-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MacroAccordion({ meal, isOpen, onToggle }) {
  const total = sumMacros(meal.items);

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/15">
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-white/[0.04]">
        <div>
          <p className="text-sm font-black text-white">{meal.hour} — {meal.title}</p>
          <p className="mt-1 text-sm text-slate-400">{meal.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-bold text-emerald-100 sm:inline-flex">
            {total.kcal} kcal • {formatMacro(total.protein)} prot
          </span>
          <span className={`text-slate-300 transition ${isOpen ? "rotate-180" : ""}`}>⌄</span>
        </div>
      </button>

      {isOpen ? (
        <div className="border-t border-white/10 p-4">
          <div className="mb-4 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-white/[0.06] p-3"><p className="text-xs text-slate-500">Calorias</p><p className="text-lg font-black">{total.kcal} kcal</p></div>
            <div className="rounded-2xl bg-white/[0.06] p-3"><p className="text-xs text-slate-500">Proteína</p><p className="text-lg font-black">{formatMacro(total.protein)}</p></div>
            <div className="rounded-2xl bg-white/[0.06] p-3"><p className="text-xs text-slate-500">Carboidrato</p><p className="text-lg font-black">{formatMacro(total.carbs)}</p></div>
            <div className="rounded-2xl bg-white/[0.06] p-3"><p className="text-xs text-slate-500">Gordura</p><p className="text-lg font-black">{formatMacro(total.fat)}</p></div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.06] text-xs uppercase tracking-[0.14em] text-slate-500">
                <tr>
                  <th className="p-3">Item</th>
                  <th className="p-3">Qtd.</th>
                  <th className="p-3">Peso</th>
                  <th className="p-3">Kcal</th>
                  <th className="p-3">P</th>
                  <th className="p-3">C</th>
                  <th className="p-3">G</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {meal.items.map((item) => (
                  <tr key={`${meal.id}-${item.name}`} className="text-slate-300">
                    <td className="p-3 font-semibold text-white">{item.name}</td>
                    <td className="p-3">{item.amount}</td>
                    <td className="p-3">{item.grams}g</td>
                    <td className="p-3">{item.kcal}</td>
                    <td className="p-3">{item.protein}g</td>
                    <td className="p-3">{item.carbs}g</td>
                    <td className="p-3">{item.fat}g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SectionHeader({ icon, tone = "green", eyebrow, title }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <IconBadge name={icon} tone={tone} />
      <div>
        <p className="text-sm text-slate-400">{eyebrow}</p>
        <h2 className="text-2xl font-black">{title}</h2>
      </div>
    </div>
  );
}

export default function PlanoTreinoDietaComAjustes() {
  const [app, setApp] = useState(loadState);
  const [selectedDay, setSelectedDay] = useState("Segunda");
  const [newWeight, setNewWeight] = useState(app.profile.pesoAtualKg);
  const [logForm, setLogForm] = useState({ gymDone: true, runDone: true, reason: "" });
  const [openMealId, setOpenMealId] = useState("almoco");

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(app));
    }
  }, [app]);

  const profile = app.profile;
  const activeDay = weekPlan.find((item) => item.day === selectedDay) || weekPlan[0];

  const metrics = useMemo(() => {
    const currentBmr = calculateBmr(profile);
    const currentTdee = Math.round(currentBmr * profile.fatorAtividade);
    const targetCalories = Math.max(1500, currentTdee - profile.deficitKcal);
    const protein = Math.round(profile.pesoAtualKg * 1.9);
    const fat = 65;
    const carbs = Math.max(80, Math.round((targetCalories - protein * 4 - fat * 9) / 4));
    const currentImc = calculateImc(profile.pesoAtualKg, profile.alturaCm);
    const remainingKg = Number((profile.pesoAtualKg - profile.pesoMetaKg).toFixed(1));
    const totalGoal = Math.max(0.1, profile.pesoInicialKg - profile.pesoMetaKg);
    const lost = Math.max(0, profile.pesoInicialKg - profile.pesoAtualKg);
    const progress = Math.min(100, Math.round((lost / totalGoal) * 100));

    return { currentBmr, currentTdee, targetCalories, protein, fat, carbs, currentImc, remainingKg, progress };
  }, [profile]);

  const trend = useMemo(() => getWeightTrend(app.weightHistory), [app.weightHistory]);

  const completedGym = app.dailyLogs.filter((log) => log.gymDone).length;
  const missedGym = app.dailyLogs.filter((log) => !log.gymDone).length;
  const completedRuns = app.dailyLogs.filter((log) => log.runDone).length;
  const missedRuns = app.dailyLogs.filter((log) => !log.runDone && weekPlan.find((day) => day.day === log.day)?.runRequired).length;

  function updateProfile(patch) {
    setApp((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }

  function registerWeight() {
    const weight = safeNumber(newWeight, profile.pesoAtualKg);
    const entry = { date: todayISO(), weight, note: "Check-in manual" };

    setApp((prev) => {
      const withoutToday = prev.weightHistory.filter((item) => item.date !== entry.date);
      return {
        ...prev,
        profile: { ...prev.profile, pesoAtualKg: weight },
        weightHistory: [...withoutToday, entry].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
  }

  function resetInitialWeightToCurrent() {
    setApp((prev) => ({
      ...prev,
      profile: { ...prev.profile, pesoInicialKg: prev.profile.pesoAtualKg },
      weightHistory: [{ date: todayISO(), weight: prev.profile.pesoAtualKg, note: "Novo peso inicial" }],
    }));
  }

  function addExampleProgress() {
    const base = profile.pesoInicialKg;
    const example = [
      { date: "2026-05-11", weight: base, note: "Peso inicial" },
      { date: "2026-05-18", weight: Number((base - 0.7).toFixed(1)), note: "Semana 1" },
      { date: "2026-05-25", weight: Number((base - 1.4).toFixed(1)), note: "Semana 2" },
      { date: "2026-06-01", weight: Number((base - 2.1).toFixed(1)), note: "Semana 3" },
      { date: "2026-06-08", weight: 86.2, note: "Exemplo" },
      { date: "2026-06-15", weight: 84.8, note: "Exemplo" },
      { date: "2026-06-22", weight: 83.3, note: "Exemplo" },
      { date: "2026-06-29", weight: 81.5, note: "Exemplo" },
      { date: "2026-07-06", weight: 80, note: "Exemplo de 80kg" },
    ];

    setApp((prev) => ({
      ...prev,
      profile: { ...prev.profile, pesoAtualKg: 80 },
      weightHistory: example,
    }));
    setNewWeight(80);
  }

  function registerDailyLog() {
    const entry = {
      id: `${todayISO()}-${selectedDay}`,
      date: todayISO(),
      day: selectedDay,
      gymDone: logForm.gymDone,
      runDone: activeDay.runRequired ? logForm.runDone : Boolean(logForm.runDone),
      reason: logForm.reason.trim(),
    };

    setApp((prev) => ({
      ...prev,
      dailyLogs: [...prev.dailyLogs.filter((item) => item.id !== entry.id), entry],
    }));
  }

  function clearData() {
    setApp(defaultState);
    setNewWeight(defaultState.profile.pesoAtualKg);
    if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
  }

  const mealTotals = useMemo(() => {
    return mealPlan.reduce(
      (acc, meal) => {
        const total = sumMacros(meal.items);
        return {
          kcal: acc.kcal + total.kcal,
          protein: acc.protein + total.protein,
          carbs: acc.carbs + total.carbs,
          fat: acc.fat + total.fat,
        };
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, []);

  return (
    <main className="min-h-screen bg-[#06100c] text-white">
      <section className="relative overflow-hidden px-5 py-8 md:px-10 lg:px-16">
        <div className="absolute left-1/2 top-[-220px] h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute right-[-160px] top-40 h-[360px] w-[360px] rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <nav className="mb-10 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-300 text-slate-950 shadow-lg shadow-emerald-500/20">
                <Icon name="heartPulse" size={26} />
              </div>
              <div>
                <p className="text-sm text-slate-400">Plano com progresso editável</p>
                <h1 className="text-xl font-black">Treino • Corrida • Dieta • Ajustes</h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill tone="green">Déficit {profile.deficitKcal} kcal</Pill>
              <Pill>Treino 06:30</Pill>
              <Pill>Corrida após 18h</Pill>
              <Pill tone="cyan">Salvo no navegador</Pill>
            </div>
          </nav>

          <header className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="mb-4 inline-flex rounded-full border border-emerald-300/20 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">Agora com peso editável, gráfico e recalculo automático</p>
              <h2 className="text-4xl font-black tracking-tight md:text-6xl">Seu plano muda junto com seu peso.</h2>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
                O peso inicial fica gravado para medir o progresso. Quando você registra um novo peso, o IMC, calorias, proteína, meta restante e gráfico são recalculados automaticamente.
              </p>
            </div>

            <Card>
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Dashboard principal</p>
                  <h3 className="text-2xl font-black">Resumo atual</h3>
                </div>
                <IconBadge name="barChart" tone="green" />
              </div>
              <div className="space-y-5">
                <Progress label="Progresso até a meta" value={metrics.progress} max={100} suffix="%" />
                <Progress label="Peso atual" value={profile.pesoAtualKg} max={profile.pesoInicialKg} suffix=" kg" />
                <Progress label="Proteína alvo" value={metrics.protein} max={210} suffix=" g" />
                <Progress label="Calorias alvo" value={metrics.targetCalories} max={3200} suffix=" kcal" />
              </div>
            </Card>
          </header>

          <section className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Stat icon="scale" tone="cyan" label="Peso inicial" value={`${profile.pesoInicialKg} kg`} detail="Fica salvo para calcular o progresso real." />
            <Stat icon="trendingDown" tone="green" label="Peso atual" value={`${profile.pesoAtualKg} kg`} detail={`IMC atual: ${metrics.currentImc}`} />
            <Stat icon="target" tone="lime" label="Meta" value={`${profile.pesoMetaKg} kg`} detail={`Faltam ${metrics.remainingKg} kg para a meta.`} />
            <Stat icon="flame" tone="amber" label="Calorias" value={`${metrics.targetCalories} kcal`} detail={`TDEE ${metrics.currentTdee} - déficit ${profile.deficitKcal}.`} />
          </section>

          <section className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <Card>
              <SectionHeader icon="settings" tone="green" eyebrow="Configurações" title="Editar dados e recalcular tudo" />

              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Peso atual" value={profile.pesoAtualKg} onChange={(pesoAtualKg) => { updateProfile({ pesoAtualKg }); setNewWeight(pesoAtualKg); }} suffix="kg" min="40" max="200" />
                <Field label="Peso meta" value={profile.pesoMetaKg} onChange={(pesoMetaKg) => updateProfile({ pesoMetaKg })} suffix="kg" min="40" max="200" />
                <Field label="Altura" value={profile.alturaCm} onChange={(alturaCm) => updateProfile({ alturaCm })} suffix="cm" min="120" max="230" step="1" />
                <Field label="Idade" value={profile.idade} onChange={(idade) => updateProfile({ idade })} suffix="anos" min="15" max="90" step="1" />
                <Field label="Fator atividade" value={profile.fatorAtividade} onChange={(fatorAtividade) => updateProfile({ fatorAtividade })} min="1.2" max="2" step="0.05" />
                <Field label="Déficit" value={profile.deficitKcal} onChange={(deficitKcal) => updateProfile({ deficitKcal })} suffix="kcal" min="100" max="1000" step="50" />
              </div>

              <div className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-4 text-sm leading-6 text-amber-100">
                Segunda semana: mantenha as mesmas calorias. O ajuste real deve ser feito depois de 14 dias usando a média do peso. Se mudar o peso atual, as calorias e IMC mudam automaticamente.
              </div>
            </Card>

            <Card>
              <SectionHeader icon="edit" tone="cyan" eyebrow="Check-in" title="Registrar peso de hoje" />

              <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                <Field label="Novo peso" value={newWeight} onChange={setNewWeight} suffix="kg" min="40" max="200" />
                <button onClick={registerWeight} className="rounded-2xl bg-emerald-400 px-5 py-3 font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:scale-[1.02]">Registrar</button>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <button onClick={resetInitialWeightToCurrent} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-bold text-white hover:bg-white/15">Usar atual como novo inicial</button>
                <button onClick={addExampleProgress} className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-4 py-3 text-sm font-bold text-cyan-100 hover:bg-cyan-300/15">Simular gráfico até 80kg</button>
                <button onClick={clearData} className="rounded-2xl border border-red-300/20 bg-red-300/10 px-4 py-3 text-sm font-bold text-red-100 hover:bg-red-300/15">Limpar dados salvos</button>
              </div>

              <div className="mt-5 rounded-2xl bg-black/20 p-4 text-sm leading-6 text-slate-300">
                O peso inicial fica salvo separadamente. Se você chegar em 80kg, o gráfico mostra a linha caindo desde o primeiro peso registrado até o peso atual.
              </div>
            </Card>
          </section>

          <section className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <MiniWeightChart history={app.weightHistory} startWeight={profile.pesoInicialKg} goalWeight={profile.pesoMetaKg} />

            <Card>
              <SectionHeader icon="gauge" tone="lime" eyebrow="Ajuste semanal" title="O que fazer agora?" />

              <div className="space-y-4">
                <div className="rounded-2xl bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Status</p>
                  <p className="mt-1 text-xl font-black text-white">{trend.status}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-black/20 p-4">
                    <p className="text-xs text-slate-400">Total perdido</p>
                    <p className="text-xl font-black">{trend.kgLost} kg</p>
                  </div>
                  <div className="rounded-2xl bg-black/20 p-4">
                    <p className="text-xs text-slate-400">Média semanal</p>
                    <p className="text-xl font-black">{trend.ratePerWeek} kg</p>
                  </div>
                </div>
                <p className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm leading-6 text-emerald-50">{trend.advice}</p>
              </div>
            </Card>
          </section>

          <section id="semana" className="mt-12 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <Card>
              <SectionHeader icon="calendar" tone="green" eyebrow="Agenda semanal" title="Escolha um dia" />
              <div className="grid gap-3">
                {weekPlan.map((item) => (
                  <button key={item.day} type="button" onClick={() => setSelectedDay(item.day)} className={`rounded-2xl border p-4 text-left transition hover:scale-[1.01] ${selectedDay === item.day ? "border-emerald-300/40 bg-emerald-300/15" : "border-white/10 bg-black/15 hover:bg-white/10"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-black text-emerald-300">{item.short}</p>
                        <h3 className="font-black">{item.day}</h3>
                        <p className="mt-1 text-sm text-slate-400">{item.title}</p>
                      </div>
                      <Pill tone={item.runRequired ? "cyan" : "default"}>{item.runRequired ? "Corrida" : "Opcional"}</Pill>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <Card>
              <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-bold text-emerald-300">{activeDay.day}</p>
                  <h2 className="text-3xl font-black">{activeDay.title}</h2>
                  <p className="mt-2 text-slate-300">{activeDay.gym}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Pill>{activeDay.trainingTime}</Pill>
                  <Pill>{activeDay.runTime}</Pill>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-3xl bg-black/20 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <IconBadge name="dumbbell" tone="green" />
                    <h3 className="text-xl font-black">Treino</h3>
                  </div>
                  <ul className="space-y-2 text-sm leading-6 text-slate-300">
                    {activeDay.exercises.map((exercise) => <li key={exercise} className="flex gap-2"><Icon name="check" size={16} className="mt-1 shrink-0 text-emerald-300" /> {exercise}</li>)}
                  </ul>
                </div>
                <div className="rounded-3xl bg-black/20 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <IconBadge name="activity" tone="cyan" />
                    <h3 className="text-xl font-black">Corrida</h3>
                  </div>
                  <p className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50">{activeDay.run}</p>
                </div>
              </div>
            </Card>
          </section>

          <section className="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
            <Card>
              <SectionHeader icon="warning" tone="amber" eyebrow="Controle de faltas" title="Não deu para treinar?" />

              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <button onClick={() => setLogForm((prev) => ({ ...prev, gymDone: !prev.gymDone }))} className={`rounded-2xl px-4 py-3 text-sm font-black ${logForm.gymDone ? "bg-emerald-300 text-slate-950" : "bg-red-300/15 text-red-100"}`}>Musculação: {logForm.gymDone ? "feita" : "perdida"}</button>
                  <button onClick={() => setLogForm((prev) => ({ ...prev, runDone: !prev.runDone }))} className={`rounded-2xl px-4 py-3 text-sm font-black ${logForm.runDone ? "bg-cyan-300 text-slate-950" : "bg-red-300/15 text-red-100"}`}>Corrida: {logForm.runDone ? "feita" : "perdida"}</button>
                </div>

                <textarea value={logForm.reason} onChange={(event) => setLogForm((prev) => ({ ...prev, reason: event.target.value }))} placeholder="Motivo opcional: trabalho, cansaço, dor, chuva..." className="min-h-24 w-full rounded-2xl border border-white/10 bg-black/25 p-4 text-sm text-white outline-none placeholder:text-slate-500" />

                <button onClick={registerDailyLog} className="w-full rounded-2xl bg-amber-300 px-5 py-3 font-black text-slate-950 transition hover:scale-[1.01]">Registrar dia</button>
              </div>
            </Card>

            <Card>
              <SectionHeader icon="pin" tone="purple" eyebrow="Reação inteligente" title="O que fazer se falhar?" />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-sm text-slate-400">Musculação feita</p><p className="mt-1 text-2xl font-black">{completedGym}</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-sm text-slate-400">Musculação perdida</p><p className="mt-1 text-2xl font-black">{missedGym}</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-sm text-slate-400">Corridas feitas</p><p className="mt-1 text-2xl font-black">{completedRuns}</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-sm text-slate-400">Corridas obrigatórias perdidas</p><p className="mt-1 text-2xl font-black">{missedRuns}</p></div>
              </div>
              <div className="mt-5 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50">
                Se perder um treino, não dobre volume no dia seguinte. Continue a agenda ou mova o treino perdido para um dia livre. Se perder corrida, compense com 10 a 15 minutos de caminhada leve em outro dia, sem atrapalhar pernas.
              </div>
            </Card>
          </section>

          <section id="dieta" className="mt-12">
            <Card>
              <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <SectionHeader icon="salad" tone="lime" eyebrow="Dieta custo-benefício" title="Base diária recalculada" />
                <div className="flex flex-wrap gap-2">
                  <Pill tone="green">Alvo: {metrics.targetCalories} kcal</Pill>
                  <Pill tone="cyan">Cardápio: {mealTotals.kcal} kcal</Pill>
                  <Pill>Déficit: {profile.deficitKcal} kcal</Pill>
                </div>
              </div>

              <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-xs text-slate-400">Calorias do cardápio</p><p className="text-xl font-black">{mealTotals.kcal} kcal</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-xs text-slate-400">Proteína</p><p className="text-xl font-black">{formatMacro(mealTotals.protein)}</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-xs text-slate-400">Carboidratos</p><p className="text-xl font-black">{formatMacro(mealTotals.carbs)}</p></div>
                <div className="rounded-2xl bg-black/20 p-4"><p className="text-xs text-slate-400">Gorduras</p><p className="text-xl font-black">{formatMacro(mealTotals.fat)}</p></div>
              </div>

              <div className="mb-5 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-4 text-sm leading-6 text-cyan-50">
                Clique em cada refeição para ver os macronutrientes, o peso em gramas e a quantidade sugerida de cada alimento. Os valores são aproximados e servem como base para ajustar no dia a dia.
              </div>

              <div className="space-y-3">
                {mealPlan.map((meal) => (
                  <MacroAccordion
                    key={meal.id}
                    meal={meal}
                    isOpen={openMealId === meal.id}
                    onToggle={() => setOpenMealId((current) => (current === meal.id ? "" : meal.id))}
                  />
                ))}
              </div>
            </Card>
          </section>

          <Progresso />
        </div>
      </section>
    </main>
  );
}
