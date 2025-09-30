import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Brain, Settings, RefreshCw, Play, Upload, Download } from "lucide-react";

// --- Segéd függvények ---
const shuffle = (arr) => arr.map(v => [Math.random(), v]).sort((a,b)=>a[0]-b[0]).map(([,v])=>v);
const lsKey = "art_quiz_bank_v1";

// --- Alap kérdésbank (bármikor bővíthető) ---
const defaultQuestions = {
  "Ókor": [
    { id: "okor1", type: "mc", question: "Melyik civilizáció építette a piramisokat Gízában?", options: ["Római", "Görög", "Egyiptomi", "Mezopotámiai"], answer: "Egyiptomi", explanation: "A gízai piramisok az Ókori Egyiptom ikonikus építményei (Óbirodalom)." },
    { id: "okor2", type: "tf", question: "A görög szobrászatban gyakori a kontraposzt állás.", answer: true, explanation: "A klasszikus görög szobrok testtartása gyakran kontraposzt, dinamikus egyensúllyal." },
    { id: "okor3", type: "mc", question: "Melyik az ókori görög építészeti rend NEM típusa?", options: ["Dór", "Jón", "Korinthoszi", "Gótikus"], answer: "Gótikus", explanation: "A gótika középkori stílus; az ókori rendek: dór, jón, korinthoszi." },
    { id: "okor4", type: "tf", question: "A rómaiak boltíveket és kupolákat is használtak.", answer: true, explanation: "A római építészet fejlett boltozati rendszereket alkalmazott (pl. Pantheon)." },
    { id: "okor5", type: "mc", question: "Melyik anyag jellemző az ókori szobrászatra?", options: ["Márvány", "Akril", "Alumínium", "Beton"], answer: "Márvány", explanation: "Az ókorban gyakori volt a márvány és a bronz." }
  ],
  "Reneszánsz": [
    { id: "ren1", type: "mc", question: "Ki festette a Mona Lisát?", options: ["Michelangelo", "Raffaello", "Leonardo da Vinci", "Botticelli"], answer: "Leonardo da Vinci", explanation: "A Mona Lisa Leonardo híres műve (16. sz. eleje)." },
    { id: "ren2", type: "tf", question: "A reneszánszban jelenik meg a központi perspektíva következetes használata.", answer: true, explanation: "Brunelleschi és Alberti elméletei alapján terjedt el." },
    { id: "ren3", type: "mc", question: "Ki készítette a Sixtus-kápolna mennyezeti freskóit?", options: ["Leonardo da Vinci", "Michelangelo", "Tiziano", "Giotto"], answer: "Michelangelo", explanation: "Michelangelo 1508–1512 közt festette a mennyezetet." },
    { id: "ren4", type: "mc", question: "Melyik város a kora reneszánsz egyik központja?", options: ["Párizs", "Firenze", "Madrid", "Amszterdam"], answer: "Firenze", explanation: "Firenze a Medici család támogatásával központi szerepet játszott." },
    { id: "ren5", type: "tf", question: "A reneszánszban háttérbe szorul az emberábrázolás.", answer: false, explanation: "Éppen ellenkezőleg: az ember és a természet tanulmányozása központi." }
  ],
  "Barokk": [
    { id: "bar1", type: "mc", question: "Melyik jellemző NEM barokk?", options: ["Dinamika", "Erős fény-árnyék", "Mértani egyszerűség", "Mozgalmasság"], answer: "Mértani egyszerűség", explanation: "A barokk összetett, mozgalmas, erős chiaroscuro-val." },
    { id: "bar2", type: "mc", question: "Ki híres barokk festő?", options: ["Caravaggio", "Monet", "Picasso", "Dürer"], answer: "Caravaggio", explanation: "Caravaggio drámai fénykezelése mintaszerű barokk vonás." },
    { id: "bar3", type: "tf", question: "A barokk építészet kedveli az ovális alaprajzot és a gazdag díszítést.", answer: true, explanation: "Különösen a jezsuita templomoknál és Rómában jellemző." },
    { id: "bar4", type: "mc", question: "Melyik szobrász neve kötődik a Szent Péter tér oszlopcsarnokához?", options: ["Bernini", "Donatello", "Rodin", "Canova"], answer: "Bernini", explanation: "Gian Lorenzo Bernini tervezte a kolonnádát." },
    { id: "bar5", type: "tf", question: "A barokk művészet gyakran vallásos és reprezentatív célokat szolgált.", answer: true, explanation: "Az ellenreformáció és az udvari reprezentáció fontos megrendelők voltak." }
  ],
  "Impresszionizmus": [
    { id: "imp1", type: "mc", question: "Ki NEM tartozik az impresszionisták közé?", options: ["Monet", "Renoir", "Degas", "Van Gogh"], answer: "Van Gogh", explanation: "Van Gogh posztimpresszionista, nem az impresszionista csoport tagja." },
    { id: "imp2", type: "tf", question: "Az impresszionisták gyakran plein air, azaz szabadban festettek.", answer: true, explanation: "A fény és pillanatnyi hatás megragadása miatt." },
    { id: "imp3", type: "mc", question: "Melyik mű címe kapcsolódik az irányzat nevéhez?", options: ["Napraforgók", "Impresszió, a napfelkelte", "Csillagos éj", "Kiáltás"], answer: "Impresszió, a napfelkelte", explanation: "Monet 1874-es képe adta az elnevezést (kritikusból lett név)." },
    { id: "imp4", type: "tf", question: "Az impresszionizmus erős kontúrvonalakat alkalmaz.", answer: false, explanation: "Inkább laza ecsetkezelés, vibráló színek jellemzik." },
    { id: "imp5", type: "mc", question: "Melyik technika jellemző?", options: ["Pontozásos nyomtatás", "Rövid, tördelő ecsetvonások", "Szürrealista kollázs", "Kubista síktörések"], answer: "Rövid, tördelő ecsetvonások", explanation: "A festők a fény rezgését ilyen vonásokkal érzékeltették." }
  ],
  "Modern": [
    { id: "mod1", type: "mc", question: "Ki a kubizmus egyik alapítója?", options: ["Picasso", "Matisse", "Turner", "Raphael"], answer: "Picasso", explanation: "Picasso és Braque indították a kubizmust 1907 körül." },
    { id: "mod2", type: "tf", question: "A Bauhaus az ipari formatervezést és a funkcionalizmust hangsúlyozta.", answer: true, explanation: "" },
    { id: "mod3", type: "mc", question: "Melyik irányzat NEM modernista?", options: ["Futurizmus", "Szürrealizmus", "Impresszionizmus", "Konstruktivizmus"], answer: "Impresszionizmus", explanation: "Az impresszionizmus 19. századi előfutár; a modernizmus 20. századi." },
    { id: "mod4", type: "tf", question: "A szürrealisták az álom és a tudattalan képeit kutatták.", answer: true, explanation: "Breton köré szerveződött mozgalom, pszichoanalitikus hatásokkal." },
    { id: "mod5", type: "mc", question: "Ki NEM modern építész?", options: ["Le Corbusier", "Frank Lloyd Wright", "Gaudí", "Vitruvius"], answer: "Vitruvius", explanation: "Vitruvius ókori római építész; a többiek 19–20. századiak." }
  ]
};

const eras = Object.keys(defaultQuestions);

function useQuestionBank() {
  const [bank, setBank] = useState(() => {
    try {
      const saved = localStorage.getItem(lsKey);
      return saved ? JSON.parse(saved) : defaultQuestions;
    } catch {
      return defaultQuestions;
    }
  });
  useEffect(() => {
    localStorage.setItem(lsKey, JSON.stringify(bank));
  }, [bank]);
  return [bank, setBank];
}

function Badge({ children }) {
  return <span className="text-xs px-2 py-1 rounded-full bg-slate-200 dark:bg-slate-700">{children}</span>;
}

function PillButton({ children, onClick, icon:Icon, variant="primary", disabled }) {
  const base = "inline-flex items-center gap-2 px-4 py-2 rounded-2xl shadow-sm transition active:scale-[.98]";
  const styles = variant === "ghost"
    ? "bg-transparent border border-slate-300 hover:bg-slate-50"
    : variant === "danger"
    ? "bg-rose-600 text-white hover:bg-rose-700"
    : "bg-indigo-600 text-white hover:bg-indigo-700";
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styles} disabled:opacity-50`}>
      {Icon && <Icon size={18} />}
      <span className="font-medium">{children}</span>
    </button>
  );
}

function ProgressBar({ value }) {
  return (
    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
      <div className="h-full bg-indigo-600" style={{ width: `${value}%` }} />
    </div>
  );
}

function Header() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-2xl bg-indigo-600 text-white shadow">
          <BookOpen size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Művészettörténet Kvíz</h1>
          <p className="text-slate-500 text-sm">Középiskolásoknak – egyszerű kérdések, gyors tanulás</p>
        </div>
      </div>
      <Badge>Prototípus</Badge>
    </div>
  );
}

function EraPicker({ eras, onPick }) {
  return (
    <div className="grid md:grid-cols-3 gap-3">
      {eras.map((e) => (
        <button key={e} onClick={() => onPick(e)} className="w-full text-left p-4 rounded-2xl border shadow-sm hover:shadow-md transition bg-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">{e}</h3>
              <p className="text-slate-500 text-sm">Válassz korszakot és kezdheted a kvízt!</p>
            </div>
            <Play className="text-indigo-600"/>
          </div>
        </button>
      ))}
    </div>
  );
}

function QuestionCard({ q, onAnswer, selected, showSolution }) {
  return (
    <div className="p-5 rounded-2xl border bg-white shadow-sm">
      <h3 className="font-semibold text-lg mb-2">{q.question}</h3>
      {q.type === "mc" ? (
        <div className="grid gap-2">
          {q.options.map((opt) => {
            const isCorrect = showSolution && opt === q.answer;
            const isWrong = showSolution && selected === opt && opt !== q.answer;
            return (
              <label key={opt} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition hover:bg-slate-50 ${isCorrect ? "border-green-500 bg-green-50" : ""} ${isWrong ? "border-rose-500 bg-rose-50" : ""}`}>
                <input
                  type="radio"
                  name={q.id}
                  className="accent-indigo-600"
                  checked={selected === opt}
                  onChange={() => onAnswer(opt)}
                  disabled={showSolution}
                />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      ) : (
        <div className="flex gap-3">
          {[{label:"Igaz", val:true},{label:"Hamis", val:false}].map(({label,val})=>{
            const isCorrect = showSolution && val === q.answer;
            const isWrong = showSolution && selected === val && val !== q.answer;
            return (
              <button key={label} onClick={()=>onAnswer(val)} disabled={showSolution} className={`flex-1 p-3 rounded-xl border shadow-sm hover:shadow-md transition ${selected===val?"ring-2 ring-indigo-500": ""} ${isCorrect?"border-green-500 bg-green-50":""} ${isWrong?"border-rose-500 bg-rose-50":""}`}>{label}</button>
            );
          })}
        </div>
      )}
      {showSolution && (
        <p className="mt-3 text-sm text-slate-600"><span className="font-medium">Magyarázat:</span> {q.explanation || "—"}</p>
      )}
    </div>
  );
}

export default function App() {
  const [bank, setBank] = useQuestionBank();
  const [era, setEra] = useState(null);
  const [order, setOrder] = useState([]);
  const [i, setI] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);

  const questions = useMemo(()=> era ? bank[era] ?? [] : [], [era, bank]);
  const q = era && order.length ? questions[order[i]] : null;
  const progress = era ? Math.round(((i) / (order.length || 1)) * 100) : 0;

  function startEra(chosen) {
    setEra(chosen);
    const idx = shuffle(Array.from({length:(bank[chosen]?.length||0)}, (_,k)=>k));
    setOrder(idx);
    setI(0);
    setScore(0);
    setSelected(null);
    setChecked(false);
  }

  function checkAnswer() {
    if (checked || selected === null) return;
    const correct = q.type === "tf" ? selected === q.answer : selected === q.answer;
    if (correct) setScore(s => s + 1);
    setChecked(true);
  }

  function next() {
    if (!checked) return; // előbb ellenőrzés
    const last = i >= order.length - 1;
    if (last) {
      // vége – vissza a főmenübe kis késleltetéssel
      setEra(null);
    } else {
      setI(i + 1);
      setSelected(null);
      setChecked(false);
    }
  }

  // Admin JSON editor
  const [jsonText, setJsonText] = useState("");
  useEffect(()=>{
    if (adminOpen) setJsonText(JSON.stringify(bank, null, 2));
  }, [adminOpen]);

  function importJSON() {
    try {
      const obj = JSON.parse(jsonText);
      if (!obj || typeof obj !== "object") throw new Error("Hibás formátum");
      setBank(obj);
      alert("Kérdésbank frissítve.");
    } catch (e) {
      alert("Nem sikerült beolvasni: " + e.message);
    }
  }

  function downloadJSON() {
    const blob = new Blob([JSON.stringify(bank, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kerdesbank.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-4xl mx-auto p-6 md:p-10">
        <Header />

        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-600 text-sm">
            <Brain size={16} />
            <span>Válaszolj a kérdésekre és gyűjts pontokat!</span>
          </div>
          <div className="flex items-center gap-2">
            <PillButton icon={Settings} variant="ghost" onClick={()=>setAdminOpen(true)}>Kérdésbank kezelése</PillButton>
            <PillButton icon={RefreshCw} variant="ghost" onClick={()=>{setEra(null); setOrder([]); setI(0); setScore(0); setSelected(null); setChecked(false);}}>Vissza a főmenübe</PillButton>
          </div>
        </div>

        {/* Tartalom */}
        <div className="mt-6">
          {!era && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-white border shadow-sm">
                <p className="text-slate-700">Válaszd ki a tanulni kívánt korszakot, majd töltsd ki a rövid kvízt. A kérdésbank bármikor bővíthető az admin felületen.</p>
              </div>
              <EraPicker eras={Object.keys(bank)} onPick={startEra} />
              <div className="p-5 rounded-2xl bg-white border shadow-sm flex items-center justify-between">
                <div className="text-sm text-slate-600">Eddigi pontszám a legutóbbi menetből:</div>
                <div className="text-xl font-semibold">{score} pont</div>
              </div>
            </div>
          )}

          {era && q && (
            <AnimatePresence mode="wait">
              <motion.div key={q.id} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} transition={{duration:.2}} className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge>{era}</Badge>
                  <span className="text-sm text-slate-600">{i+1} / {order.length} kérdés</span>
                </div>
                <ProgressBar value={progress} />
                <QuestionCard q={q} onAnswer={setSelected} selected={selected} showSolution={checked} />
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-600">Pontszám: <span className="font-semibold">{score}</span></div>
                  <div className="flex gap-3">
                    {!checked && <PillButton onClick={checkAnswer}>Ellenőrzés</PillButton>}
                    {checked && <PillButton onClick={next}>Tovább</PillButton>}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Admin modal */}
        {adminOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl border overflow-hidden">
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2"><Settings size={18}/><span className="font-semibold">Kérdésbank kezelése</span></div>
                <button onClick={()=>setAdminOpen(false)} className="px-3 py-1 rounded-xl border hover:bg-slate-50">Bezár</button>
              </div>
              <div className="p-4 space-y-4">
                <p className="text-sm text-slate-600">Szerkeszd a JSON-t (korszak → kérdések tömb). Mentéskor a kérdésbank felülíródik és helyben (localStorage) tároljuk.</p>
                <textarea value={jsonText} onChange={e=>setJsonText(e.target.value)} className="w-full h-80 p-3 font-mono text-sm border rounded-xl"/>
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <PillButton icon={Upload} variant="primary" onClick={importJSON}>Mentés / Import</PillButton>
                    <PillButton icon={Download} variant="ghost" onClick={downloadJSON}>Export</PillButton>
                  </div>
                  <div className="text-xs text-slate-500">Formátum példa: {"{"}"Reneszánsz":[{{"{"}"id":"renX","type":"mc","question":"?","options":["A","B"],"answer":"A","explanation":""}{"}"}]{"}"}</div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
