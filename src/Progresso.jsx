import { useEffect, useMemo, useState } from "react";
import {
  Scale,
  CheckSquare,
  Ruler,
  NotebookPen,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "./supabase";

const todayIso = () => new Date().toISOString().slice(0, 10);

const Card = ({ icon: Icon, title, subtitle, iconClass = "text-emerald-300", children }) => (
  <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur">
    <div className="mb-5 flex items-center gap-3">
      <Icon className={iconClass} />
      <div>
        {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
        <h3 className="text-2xl font-bold">{title}</h3>
      </div>
    </div>
    {children}
  </div>
);

const Input = (props) => (
  <input
    {...props}
    className={`w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-300/40 focus:bg-black/40 ${
      props.className || ""
    }`}
  />
);

const Button = ({ children, ...props }) => (
  <button
    {...props}
    className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-bold text-slate-950 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
  >
    {children}
  </button>
);

function WeightSparkline({ data }) {
  if (!data?.length) return null;
  const points = [...data].reverse();
  const w = 280;
  const h = 70;
  const min = Math.min(...points.map((p) => Number(p.weight_kg)));
  const max = Math.max(...points.map((p) => Number(p.weight_kg)));
  const span = Math.max(0.1, max - min);
  const stepX = points.length === 1 ? 0 : w / (points.length - 1);
  const path = points
    .map((p, i) => {
      const x = i * stepX;
      const y = h - ((Number(p.weight_kg) - min) / span) * h;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-16 w-full">
      <path d={path} fill="none" stroke="rgb(110, 231, 183)" strokeWidth="2" />
    </svg>
  );
}

function WeightPanel() {
  const [logs, setLogs] = useState([]);
  const [date, setDate] = useState(todayIso());
  const [weight, setWeight] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await supabase
      .from("weight_logs")
      .select("*")
      .order("date", { ascending: false })
      .limit(30);
    setLogs(data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!weight) return;
    setBusy(true);
    await supabase
      .from("weight_logs")
      .insert({ date, weight_kg: Number(weight) });
    setWeight("");
    await load();
    setBusy(false);
  };

  const remove = async (id) => {
    await supabase.from("weight_logs").delete().eq("id", id);
    await load();
  };

  const delta = useMemo(() => {
    if (logs.length < 2) return null;
    return (Number(logs[0].weight_kg) - Number(logs[logs.length - 1].weight_kg)).toFixed(1);
  }, [logs]);

  return (
    <Card icon={Scale} title="Peso" subtitle="Histórico de pesagens" iconClass="text-emerald-300">
      <form onSubmit={submit} className="mb-4 grid grid-cols-[1fr_1fr_auto] gap-2">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input
          type="number"
          step="0.1"
          placeholder="kg"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
        />
        <Button disabled={busy}>Salvar</Button>
      </form>
      {delta !== null && (
        <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200">
          <TrendingDown size={14} />
          Variação nas últimas {logs.length} pesagens: {delta} kg
        </p>
      )}
      <WeightSparkline data={logs} />
      <ul className="mt-3 max-h-56 space-y-1 overflow-auto pr-1 text-sm">
        {logs.map((l) => (
          <li
            key={l.id}
            className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2"
          >
            <span className="text-slate-300">{l.date}</span>
            <span className="font-bold text-white">{Number(l.weight_kg).toFixed(1)} kg</span>
            <button
              onClick={() => remove(l.id)}
              className="text-xs text-slate-500 hover:text-rose-300"
            >
              remover
            </button>
          </li>
        ))}
        {logs.length === 0 && (
          <li className="text-sm text-slate-500">Nenhuma pesagem registrada.</li>
        )}
      </ul>
    </Card>
  );
}

function ChecksPanel() {
  const [date, setDate] = useState(todayIso());
  const [row, setRow] = useState({ workout_done: false, run_done: false, diet_done: false });
  const [history, setHistory] = useState([]);

  const loadForDate = async (d) => {
    const { data } = await supabase
      .from("daily_checks")
      .select("*")
      .eq("date", d)
      .maybeSingle();
    setRow(
      data || { workout_done: false, run_done: false, diet_done: false }
    );
  };

  const loadHistory = async () => {
    const { data } = await supabase
      .from("daily_checks")
      .select("*")
      .order("date", { ascending: false })
      .limit(10);
    setHistory(data || []);
  };

  useEffect(() => {
    loadForDate(date);
  }, [date]);

  useEffect(() => {
    loadHistory();
  }, []);

  const toggle = async (field) => {
    const next = { ...row, [field]: !row[field] };
    setRow(next);
    await supabase.from("daily_checks").upsert(
      {
        date,
        workout_done: next.workout_done,
        run_done: next.run_done,
        diet_done: next.diet_done,
      },
      { onConflict: "date" }
    );
    loadHistory();
  };

  const item = (key, label) => (
    <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-black/20 px-4 py-3">
      <span className="text-sm text-slate-200">{label}</span>
      <input
        type="checkbox"
        checked={row[key]}
        onChange={() => toggle(key)}
        className="h-5 w-5 accent-emerald-400"
      />
    </label>
  );

  return (
    <Card icon={CheckSquare} title="Check do dia" subtitle="Treino, corrida e dieta" iconClass="text-cyan-300">
      <Input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="mb-4"
      />
      <div className="space-y-2">
        {item("workout_done", "Treino feito")}
        {item("run_done", "Corrida feita")}
        {item("diet_done", "Dieta seguida")}
      </div>
      <div className="mt-5">
        <p className="mb-2 text-xs uppercase tracking-wide text-slate-400">Últimos 10 dias</p>
        <ul className="space-y-1 text-sm">
          {history.map((h) => (
            <li
              key={h.id}
              className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2"
            >
              <span className="text-slate-300">{h.date}</span>
              <span className="text-xs">
                {h.workout_done ? "🏋️" : "·"} {h.run_done ? "🏃" : "·"}{" "}
                {h.diet_done ? "🥗" : "·"}
              </span>
            </li>
          ))}
          {history.length === 0 && (
            <li className="text-slate-500">Sem registros ainda.</li>
          )}
        </ul>
      </div>
    </Card>
  );
}

function MeasurementsPanel() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({
    date: todayIso(),
    waist_cm: "",
    abdomen_cm: "",
    hip_cm: "",
  });

  const load = async () => {
    const { data } = await supabase
      .from("body_measurements")
      .select("*")
      .order("date", { ascending: false })
      .limit(20);
    setList(data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await supabase.from("body_measurements").insert({
      date: form.date,
      waist_cm: form.waist_cm ? Number(form.waist_cm) : null,
      abdomen_cm: form.abdomen_cm ? Number(form.abdomen_cm) : null,
      hip_cm: form.hip_cm ? Number(form.hip_cm) : null,
    });
    setForm({ date: todayIso(), waist_cm: "", abdomen_cm: "", hip_cm: "" });
    load();
  };

  const remove = async (id) => {
    await supabase.from("body_measurements").delete().eq("id", id);
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Card icon={Ruler} title="Medidas corporais" subtitle="Cintura, abdomen, quadril" iconClass="text-lime-300">
      <form onSubmit={submit} className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Input type="date" value={form.date} onChange={set("date")} />
        <Input
          type="number"
          step="0.1"
          placeholder="Cintura"
          value={form.waist_cm}
          onChange={set("waist_cm")}
        />
        <Input
          type="number"
          step="0.1"
          placeholder="Abdomen"
          value={form.abdomen_cm}
          onChange={set("abdomen_cm")}
        />
        <Input
          type="number"
          step="0.1"
          placeholder="Quadril"
          value={form.hip_cm}
          onChange={set("hip_cm")}
        />
        <div className="col-span-2 md:col-span-4">
          <Button>Salvar medida</Button>
        </div>
      </form>
      <ul className="max-h-60 space-y-1 overflow-auto pr-1 text-sm">
        {list.map((m) => (
          <li
            key={m.id}
            className="flex items-center justify-between rounded-lg bg-black/20 px-3 py-2"
          >
            <span className="text-slate-300">{m.date}</span>
            <span className="text-xs text-slate-200">
              C {m.waist_cm ?? "-"} • A {m.abdomen_cm ?? "-"} • Q {m.hip_cm ?? "-"} cm
            </span>
            <button
              onClick={() => remove(m.id)}
              className="text-xs text-slate-500 hover:text-rose-300"
            >
              remover
            </button>
          </li>
        ))}
        {list.length === 0 && (
          <li className="text-slate-500">Nenhuma medida registrada.</li>
        )}
      </ul>
    </Card>
  );
}

function NotesPanel() {
  const [date, setDate] = useState(todayIso());
  const [form, setForm] = useState({
    energy: "",
    sleep_hours: "",
    mood: "",
    note: "",
  });
  const [recent, setRecent] = useState([]);

  const loadForDate = async (d) => {
    const { data } = await supabase
      .from("daily_notes")
      .select("*")
      .eq("date", d)
      .maybeSingle();
    setForm(
      data
        ? {
            energy: data.energy ?? "",
            sleep_hours: data.sleep_hours ?? "",
            mood: data.mood ?? "",
            note: data.note ?? "",
          }
        : { energy: "", sleep_hours: "", mood: "", note: "" }
    );
  };

  const loadRecent = async () => {
    const { data } = await supabase
      .from("daily_notes")
      .select("*")
      .order("date", { ascending: false })
      .limit(7);
    setRecent(data || []);
  };

  useEffect(() => {
    loadForDate(date);
  }, [date]);

  useEffect(() => {
    loadRecent();
  }, []);

  const save = async () => {
    await supabase.from("daily_notes").upsert(
      {
        date,
        energy: form.energy ? Number(form.energy) : null,
        sleep_hours: form.sleep_hours ? Number(form.sleep_hours) : null,
        mood: form.mood || null,
        note: form.note || null,
      },
      { onConflict: "date" }
    );
    loadRecent();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Card icon={NotebookPen} title="Diário" subtitle="Sono, energia, humor, notas" iconClass="text-amber-300">
      <Input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="mb-3"
      />
      <div className="mb-3 grid grid-cols-3 gap-2">
        <Input
          type="number"
          min="1"
          max="10"
          placeholder="Energia 1-10"
          value={form.energy}
          onChange={set("energy")}
        />
        <Input
          type="number"
          step="0.5"
          placeholder="Sono (h)"
          value={form.sleep_hours}
          onChange={set("sleep_hours")}
        />
        <Input
          placeholder="Humor"
          value={form.mood}
          onChange={set("mood")}
        />
      </div>
      <textarea
        rows={3}
        placeholder="Observações do dia"
        value={form.note}
        onChange={set("note")}
        className="mb-3 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-300/40"
      />
      <Button onClick={save}>Salvar diário</Button>
      <div className="mt-5">
        <p className="mb-2 text-xs uppercase tracking-wide text-slate-400">Últimos 7 dias</p>
        <ul className="space-y-1 text-sm">
          {recent.map((r) => (
            <li
              key={r.id}
              className="rounded-lg bg-black/20 px-3 py-2 text-slate-300"
            >
              <div className="flex justify-between">
                <strong className="text-white">{r.date}</strong>
                <span className="text-xs">
                  energia {r.energy ?? "-"} • sono {r.sleep_hours ?? "-"}h
                </span>
              </div>
              {r.note && <p className="mt-1 text-xs text-slate-400">{r.note}</p>}
            </li>
          ))}
          {recent.length === 0 && (
            <li className="text-slate-500">Sem entradas ainda.</li>
          )}
        </ul>
      </div>
    </Card>
  );
}

function NotConfigured() {
  return (
    <section className="mt-12 rounded-[2rem] border border-amber-300/30 bg-amber-300/10 p-6 backdrop-blur">
      <div className="mb-3 flex items-center gap-3">
        <AlertTriangle className="text-amber-300" />
        <h3 className="text-2xl font-bold">Configure o Supabase para salvar progresso</h3>
      </div>
      <ol className="ml-5 list-decimal space-y-2 text-sm leading-7 text-amber-50">
        <li>Crie conta grátis em <strong>supabase.com</strong> e um novo projeto.</li>
        <li>No painel: <strong>SQL Editor</strong> → cole o conteúdo de <code>supabase/schema.sql</code> e rode.</li>
        <li>Em <strong>Project Settings → API</strong>, copie <code>Project URL</code> e <code>anon public key</code>.</li>
        <li>Cole esses dois valores no arquivo <code>.env.local</code> da raiz e reinicie <code>npm run dev</code>.</li>
      </ol>
    </section>
  );
}

export default function Progresso() {
  if (!isSupabaseConfigured) return <NotConfigured />;
  return (
    <section id="progresso" className="mt-12 grid gap-6 lg:grid-cols-2">
      <WeightPanel />
      <ChecksPanel />
      <MeasurementsPanel />
      <NotesPanel />
    </section>
  );
}
