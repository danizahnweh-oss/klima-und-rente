"use strict";
/* ---------- Speicher ---------- */
const KEY = "kur:";
const store = {
  get(k, d) { try { const v = localStorage.getItem(KEY + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* privat */ } }
};

/* ---------- Format ---------- */
const nf = (n, d = 0) => n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- Bausteine ---------- */
function material(tag, title, body, source, kind = "official") {
  const k = kind === "model" ? `<span class="model">Modellrechnung</span>` : kind === "book" ? `<span class="model">Buchdaten</span>` : kind === "own" ? `<span class="official">eigener Text</span>` : kind === "none" ? "" : `<span class="official">amtliche Daten</span>`;
  return `<section class="card material"><h3><span class="mtag">${tag}</span>${title}${k}</h3>${body}<p class="source">${source}</p></section>`;
}
function bookRef(txt) { return `<p class="bookref">Im Buch: ${txt}</p>`; }

/* ---------- Sachtexte mit Markieren und Notizen ---------- */
const SCHEME = [
  ["i", "Inhalt", "Thema, Kernaussagen, Sinnabschnitte"],
  ["p", "Position", "Standpunkt, Thesen, Absicht"],
  ["a", "Argumentation", "Argumente, Belege, Beispiele, Gegenpositionen"],
  ["s", "Sprache", "Stilmittel, Satzbau, Wortwahl, Leserlenkung"]
];
const TEXTS = {
  tk: { tag: "M1", title: "Klimapolitik zwischen Preis und Prämie", source: "Eigener Text, Stand 3.12.2026, nach: Umweltbundesamt, Treibhausgas-Emissionen 2025 (2026); Deutscher Bundestag, Beschluss zum CO₂-Preis 2027 (15.10.2026); BAFA und Bundesumweltministerium zur E-Auto-Förderung 2026; startup.WR 11, M2 und M3, S. 42 f.", lines: [
    "Deutschland stieß 2025 rund 649 Millionen Tonnen Treibhausgase aus,",
    "fast die Hälfte weniger als 1990. Doch der Rückgang ist ins Stocken geraten:",
    "Gegenüber 2024 sanken die Emissionen nur um 0,1 Prozent, weil Verkehr und",
    "Gebäude mehr ausstießen und so die Einsparungen der Industrie fast aufzehrten.",
    "Um das Ziel für 2030 zu erreichen, minus 65 Prozent gegenüber 1990,",
    "müssten die Emissionen jedes Jahr um gut 40 Millionen Tonnen sinken.",
    "Der Staat kann dafür drei Arten von Instrumenten nutzen. Er kann verbieten",
    "und Grenzwerte setzen (Ordnungsrecht), er kann klimafreundliches Verhalten",
    "fördern (Subventionen), oder er kann Emissionen einen Preis geben.",
    "Ökonomen halten den Preis für das effizienteste Mittel: Wer billig vermeiden",
    "kann, vermeidet zuerst, und der Staat muss nicht wissen, wo das ist.",
    "Die Politik scheut aber hohe Preise. Der nationale CO₂-Preis für Benzin,",
    "Diesel, Heizöl und Erdgas bleibt auch 2027 bei 55 bis 65 Euro je Tonne;",
    "der europäische Emissionshandel für Verkehr und Gebäude startet erst 2028.",
    "Das versprochene Klimageld, eine Rückzahlung pro Kopf, gibt es bisher nicht.",
    "Stattdessen fördert der Bund seit 2026 den Kauf neuer Elektroautos mit",
    "1.500 bis 6.000 Euro, abhängig von Einkommen und Familiengröße; Haushalte",
    "mit mehr als 80.000 Euro zu versteuerndem Einkommen gehen leer aus.",
    "Damit reagiert die Regierung auf eine alte Kritik (Buch M2): Von früheren",
    "Prämien profitierten vor allem Gutverdienende, bezahlt von allen Steuerzahlern.",
    "Ob eine gezielte Prämie aber pro Euro so viel CO₂ spart wie ein höherer",
    "Preis mit sozialem Ausgleich, ist unter Fachleuten umstritten."
  ] },
  tr: { tag: "M3", title: "Der Generationenvertrag unter Druck", source: "Eigener Text, Stand 3.12.2026, nach: Bundesregierung, Rentenpaket 2025; startup.WR 11, M1 bis M4, S. 40 f.", lines: [
    "Die gesetzliche Rente funktioniert im Umlageverfahren: Was Beschäftigte",
    "und Arbeitgeber heute einzahlen, wird sofort an die heutigen Rentner ausgezahlt.",
    "Ein Kapitalstock wird nicht angespart. Die Jüngeren finanzieren die Älteren",
    "und erwerben dafür den Anspruch, später selbst von den dann Jüngeren",
    "versorgt zu werden. Diesen ungeschriebenen Pakt nennt man Generationenvertrag.",
    "Das System ist effizient, solange viele Beitragszahler auf wenige Rentner",
    "kommen: Es kostet wenig Verwaltung und hängt nicht von Börsenkursen ab.",
    "Genau dieses Verhältnis verschiebt sich. Die geburtenstarken Jahrgänge",
    "der Babyboomer gehen bis Mitte der 2030er-Jahre in Rente, zugleich",
    "beziehen Menschen ihre Rente heute rund doppelt so lange wie 1960.",
    "Die Politik hat im Kern drei Stellschrauben: höhere Beiträge,",
    "ein niedrigeres Rentenniveau oder einen späteren Renteneintritt.",
    "Eine vierte Quelle sind Steuermittel: Der Bund überweist der Rentenkasse",
    "jedes Jahr deutlich mehr als 100 Milliarden Euro, Geld, das an anderer",
    "Stelle fehlt, etwa für Bildung oder Klimaschutz. Das Rentenpaket 2025",
    "hält das Rentenniveau bis 2031 bei 48 Prozent; die Mehrkosten trägt",
    "der Bund. Ökonomen wie der Beirat beim Wirtschaftsministerium (Buch M3)",
    "halten das für nicht finanzierbar und fordern, den Renteneintritt an die",
    "Lebenserwartung zu koppeln. Andere wollen Beamte und Selbstständige",
    "einbeziehen oder, wie der Ökonom Martin Werding, eine Aktienrente aufbauen."
  ] },
  tf: { tag: "M5", title: "Reform mit Rücksicht", source: "Eigener Text, Stand 3.12.2026, nach: Bundesministerium für Arbeit und Soziales, Abschlussbericht der Rentenkommission (23.6.2026); Berichte zum Referentenentwurf vom 27.11.2026 (dpa/Tagesspiegel, 3.12.2026; vorwaerts.de, 2.12.2026; buerger-geld.org, 29.11.2026). Einzelheiten des Entwurfs können sich noch ändern.", lines: [
    "Im Juni 2026 legte die Rentenkommission 33 Empfehlungen vor. Ihr Kern:",
    "Ab 2031 soll das Rentenalter an die Lebenserwartung gekoppelt werden,",
    "die abschlagsfreie Rente für besonders langjährig Versicherte soll entfallen,",
    "und alle Beschäftigten sollen zusätzlich zwei Prozent ihres Lohns in eine",
    "kapitalgedeckte Rente nach schwedischem Vorbild einzahlen.",
    "Der Ende November vorgelegte Gesetzentwurf übernimmt vieles, aber nicht alles.",
    "Das Rentenalter soll für Jahrgänge ab 1968 schrittweise mit der Lebenserwartung",
    "steigen, nach heutigen Annahmen bis etwa 2041 auf 67,5 Jahre. Die Rente nach",
    "45 Beitragsjahren bleibt abschlagsfrei, wird aber eingeschränkt. Wer nach",
    "35 Jahren vorzeitig gehen will, kann das frühestens mit 64 statt mit 63,",
    "und ab Juli 2028 kostet jeder Monat früher 0,4 statt 0,3 Prozent Rente.",
    "Bei Minijobs soll die Befreiung von der Rentenversicherung weitgehend entfallen,",
    "neu gegründete Selbstständige sollen ab 2030 einbezogen werden. Die Kapitalrente",
    "startet 2028 mit einem Zusatzbeitrag von 0,5 Prozent, der auf zwei Prozent steigt.",
    "Das Rentenniveau bleibt bis 2031 bei 48 Prozent; danach dürfte es nach",
    "Berechnungen zum Entwurf leicht unter 47 Prozent sinken.",
    "Bei der Rente nach 45 Jahren fanden Union und SPD erst nach langem Streit",
    "einen Kompromiss. Kritik kommt unter anderem vom arbeitgebernahen Institut",
    "der deutschen Wirtschaft: Die Babyboomer blieben weitgehend verschont,",
    "weil die meisten Einschnitte erst spätere Jahrgänge treffen.",
    "Ob die Reform die Rentenkasse dauerhaft stabilisiert oder Lasten nur",
    "in die Zukunft verschiebt, ist die zentrale Frage der kommenden Debatte."
  ] },
  tc: { tag: "Kommentar", title: "Ein Preis ohne Ausgleich ist nur halb gerecht (aus dem Beispiel-Newsletter)", source: "Kommentar aus dem Beispiel-Newsletter „Klima-Kompass“ (fiktive Beispielredaktion, Stand 3.12.2026).", lines: [
    "Wer Klimaschutz effizient will, kommt am CO₂-Preis nicht vorbei.",
    "Er sorgt dafür, dass Emissionen dort vermieden werden, wo es am wenigsten kostet,",
    "ohne dass der Staat jede Heizung und jedes Auto einzeln regeln muss.",
    "Dass die Regierung den Preis für 2027 einfriert, ist deshalb ein Fehler:",
    "Wer heute nicht vermeidet, verschiebt die Kosten auf meine Generation,",
    "die mit schärferen Einschnitten und höheren Schäden leben muss.",
    "Doch ein höherer Preis allein wäre ungerecht. Er trifft Haushalte mit kleinem",
    "Einkommen und Pendler auf dem Land relativ am stärksten, weil sie einen",
    "größeren Teil ihres Geldes für Heizung und Sprit ausgeben.",
    "Genau dafür war das Klimageld gedacht, das bis heute fehlt.",
    "Die neue E-Auto-Prämie ist kein Ersatz. Zwar ist sie sozialer als frühere",
    "Prämien, weil Gutverdienende leer ausgehen. Aber sie hilft nur denen, die sich",
    "überhaupt einen Neuwagen leisten können, und bezahlt wird sie von allen.",
    "Pro eingesetztem Euro spart sie vermutlich weniger CO₂ als ein Preissignal.",
    "Man kann einwenden, ein höherer CO₂-Preis überfordere gerade jetzt viele",
    "Haushalte. Das stimmt, wenn das Geld im Staatshaushalt verschwindet.",
    "Fließt es pro Kopf zurück, stehen Haushalte mit kleinem Einkommen im Schnitt",
    "sogar besser da, während Vielfahrer und Großverbraucher mehr zahlen.",
    "Mein Urteil: Der Preis sollte schrittweise und vorhersehbar steigen,",
    "die Einnahmen sollten als Klimageld zurückfließen, und die Prämie sollte",
    "auslaufen, sobald gebrauchte E-Autos günstig zu haben sind. Das wäre",
    "effizienter und gerechter als der jetzige Kurs, der beides verfehlt."
  ] }
};
const OPENNOTE = {};                 /* textId -> {l, inst}: Zeile und Textinstanz, deren Notiz bearbeitet wird */
let INST = 0;
const tool = () => store.get("tool", "read");
function lineStyle(m) {
  if (!m || !m.length) return "";
  const bars = m.map((c, k) => `inset ${(k + 1) * 4}px 0 0 var(--mk-${c}-b)`).join(",");
  const bg = m.length === 1 ? `var(--mk-${m[0]})` : `linear-gradient(90deg,${m.map(c => `var(--mk-${c})`).join(",")})`;
  return ` style="background:${bg};box-shadow:${bars};padding-left:${m.length * 4}px"`;
}
function linesHtml(id, inst) {
  const T = TEXTS[id], mk = store.get("mk:" + id, {}), nt = store.get("mn:" + id, {});
  return T.lines.map((l, i) => {
    const m = mk[i] || [], n = nt[i] || "", o = OPENNOTE[id], editing = !!o && o.l === i && o.inst === inst;
    const chips = m.map(c => `<span class="sw ${c}" title="${SCHEME.find(s => s[0] === c)[1]}">${c.toUpperCase()}</span>`).join("");
    const num = (i + 1) % 5 === 0 || i === 0 ? i + 1 : "";
    return `<div class="mline"${lineStyle(m)}><span class="ln" aria-hidden="true">${num}</span><span class="chips">${chips}</span><button type="button" class="lt" data-lt="${id}" data-l="${i}" aria-label="Zeile ${i + 1}${m.length ? ", markiert: " + m.map(c => SCHEME.find(s => s[0] === c)[1]).join(", ") : ""}: ${esc(l)}">${esc(l)}</button><button type="button" class="pen${n ? " has" : ""}" data-pen="${id}" data-l="${i}" aria-label="Notiz zu Zeile ${i + 1}${n ? " (vorhanden)" : ""}" aria-expanded="${editing}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>
      ${editing ? `<div class="mnote"><label class="fl" for="mn-${inst}-${i}">Notiz zu Zeile ${i + 1}</label><textarea id="mn-${inst}-${i}" data-mnote="${id}" data-l="${i}">${esc(n)}</textarea></div>` : n ? `<div class="mnote-show">${esc(n)}</div>` : ""}</div>`;
  }).join("");
}
function toolsHtml() {
  const t = tool();
  return `<div class="mk-tools" role="group" aria-label="Markierwerkzeug">${SCHEME.map(s => `<button type="button" data-tool="${s[0]}" aria-pressed="${t === s[0]}"><span class="sw ${s[0]}">${s[0].toUpperCase()}</span>${s[1]}</button>`).join("")}<button type="button" data-tool="read" aria-pressed="${t === "read"}">Nur lesen</button><button type="button" data-tool="erase" aria-pressed="${t === "erase"}">Radierer</button></div>
  <p class="mk-legend">${SCHEME.map(s => `<b>${s[0].toUpperCase()} ${s[1]}:</b> ${s[2]}`).join(" · ")}. Farbe wählen, dann auf eine Zeile tippen. Mehrere Farben pro Zeile sind möglich. Stift: Notiz zur Zeile.</p>`;
}
function markBlock(id) {
  const inst = "b" + (++INST);
  return `<div class="mkbox" data-mkbox="${id}">${toolsHtml()}<div class="mk-text${tool() === "read" ? " read" : ""}" data-mktext="${id}" data-inst="${inst}">${linesHtml(id, inst)}</div></div>`;
}
function textMaterial(id) {
  const T = TEXTS[id];
  return `<section class="card material"><h3><span class="mtag">${T.tag}</span>${T.title}<span class="official">eigener Text</span></h3>${markBlock(id)}<p class="source">${T.source}</p></section>`;
}
/* Dropdown „Text mit Markierungen und Notizen“: zu, erst beim Öffnen gerendert, Zustand bleibt erhalten */
const DD = {};
function textDD(id, where) {
  const k = id + "@" + where, st = DD[k], T = TEXTS[id];
  return `<details class="textdd" data-dd="${k}" data-ddtext="${id}"${st && st.open ? " open" : ""}><summary>Text mit Markierungen und Notizen: ${T.tag} ${T.title}</summary><div class="dd-body">${st && st.open ? `<p class="mtitle">${T.tag} ${T.title}</p>` + markBlock(id) + `<p class="source">${T.source}</p>` : ""}</div></details>`;
}
function restoreDD() {
  document.querySelectorAll("details.textdd[open]").forEach(d => { const st = DD[d.dataset.dd], box = d.querySelector(".mk-text"); if (st && box) box.scrollTop = st.scroll || 0; });
}
function refreshMarks(id, except) {
  document.querySelectorAll(`[data-mktext="${id}"]`).forEach(box => {
    if (except && box.contains(except)) return;
    const s = box.scrollTop; box.innerHTML = linesHtml(id, box.dataset.inst); box.scrollTop = s;
  });
}

/* ---------- Schreibaufgabe: Musterlösung ab realistischem Umfang (keine Anzeige) ---------- */
const WRITE = {};
const plain = s => s.replace(/<[^>]+>/g, "");
const needLen = id => Math.floor(plain(WRITE[id].solution).length * 0.5);
function writeTask(id, num, prompt, tip, solution, checks, texts = []) {
  WRITE[id] = { solution, checks };
  const val = store.get("w:" + id, "");
  const unlocked = val.trim().length >= needLen(id);
  return `<section class="card task" data-write="${id}">
    <div class="task-head"><span class="task-num">Aufgabe ${num}</span></div>
    <p>${prompt}</p>
    <details class="tip"><summary>Tipp</summary><div class="tip-body">${tip}</div></details>
    ${texts.map(t => textDD(t, id)).join("")}
    <label class="fl" for="ta-${id}">Deine Antwort</label>
    <textarea id="ta-${id}" data-id="${id}" spellcheck="true">${esc(val)}</textarea>
    <div class="saved" id="sv-${id}"></div>
    <div class="btnrow"><button type="button" class="btn" data-sol="${id}" ${unlocked ? "" : "disabled"}>Musterlösung anzeigen</button></div>
    <div id="sol-${id}" hidden></div>
  </section>`;
}
function solHtml(id) {
  const w = WRITE[id], done = store.get("c:" + id, []);
  return `<div class="solution"><h4>Musterlösung</h4>${w.solution}
    <h4 style="margin-top:12px">Selbstcheck: Hast du ...</h4>
    <ul class="checklist">${w.checks.map((c, i) => `<li><input type="checkbox" id="ck-${id}-${i}" data-ck="${id}" data-i="${i}" ${done.includes(i) ? "checked" : ""}><label for="ck-${id}-${i}">${c}</label></li>`).join("")}</ul></div>`;
}

/* Quiz */
const QUIZ = {};
function quiz(id, items) {
  QUIZ[id] = items;
  return `<div data-quiz="${id}">` + items.map((q, qi) => `<div class="q"><div class="q-text">${q.q}</div><div class="opts">${q.o.map((o, oi) => `<button type="button" class="opt" data-q="${id}" data-qi="${qi}" data-oi="${oi}">${o}</button>`).join("")}</div><div class="fb" id="fb-${id}-${qi}" aria-live="polite"></div></div>`).join("") + `</div>`;
}

/* Zuordnung */
const ASSIGN = {};
function assign(id, cats, items) {
  ASSIGN[id] = { cats, items };
  const st = store.get("a:" + id, {});
  return `<div class="assign-list" data-assign="${id}">` + items.map((it, i) => `<div class="assign" id="as-${id}-${i}"><span class="txt">${it[0]}</span><span class="seg" role="group" aria-label="Zuordnung">${cats.map((c, ci) => `<button type="button" data-as="${id}" data-i="${i}" data-c="${ci}" aria-pressed="${st[i] === ci}">${c}</button>`).join("")}</span></div>`).join("") +
    `</div><div class="btnrow"><button type="button" class="btn primary" data-ascheck="${id}">Zuordnung prüfen</button></div><div class="fb" id="asfb-${id}" aria-live="polite"></div>`;
}

/* Notizfeld ohne Musterlösung */
function note(id, label, ph = "") {
  return `<label class="fl" for="nt-${id}">${label}</label><textarea id="nt-${id}" data-note="${id}" placeholder="${esc(ph)}" class="short">${esc(store.get("n:" + id, ""))}</textarea>`;
}

/* ---------- Modelle ---------- */
/* Regelaltersgrenze: geltendes Recht bis Jahrgang 1967; ab 1968 Modell nach Entwurf:
   ab 2032 je zehn Kalenderjahre + 6 Monate (67,5 um 2041/42, 70 um 2092), abhängig von der Lebenserwartung */
function regelalterMonate(b) {
  const alt = { 1958: 792, 1959: 794, 1960: 796, 1961: 798, 1962: 800, 1963: 802 };
  if (b <= 1963) return alt[b] || 792;
  if (b <= 1967) return 804;
  return Math.max(804, Math.round((67 + 0.05 * (b - 2032)) / 0.95 * 12));
}
const diffTxt = d => { const y = Math.floor(d / 12), r = d % 12; return [y ? y + (y === 1 ? " Jahr" : " Jahre") : "", r ? r + (r === 1 ? " Monat" : " Monate") : ""].filter(Boolean).join(" und ") || "0 Monate"; };
const ym = m => `${Math.floor(m / 12)} Jahre${m % 12 ? " und " + (m % 12) + " Monat" + (m % 12 === 1 ? "" : "e") : ""}`;

/* Emissionen (Mio. t CO₂-Äquivalente), UBA; 2030 = Zielwert */
const EMIS = [["1990", 1253], ["2005", 985], ["2010", 932], ["2015", 897], ["2020", 731], ["2023", 674], ["2024", 650], ["2025", 649], ["Ziel 2030", 438, true]];
function emisChart() {
  return `<div class="bars" role="img" aria-label="Treibhausgasemissionen Deutschlands in Millionen Tonnen: 1990 1253, 2005 985, 2010 932, 2015 897, 2020 731, 2023 674, 2024 650, 2025 649; Zielwert 2030: 438">${EMIS.map(([l, v, goal]) =>
    `<div class="bar${goal ? " goal" : ""}" aria-hidden="true"><span class="lab">${l}</span><span class="track"><span class="fill" style="--w:${(v / 1253 * 100).toFixed(1)}"></span><span class="val">${nf(v)}</span></span></div>`).join("")}</div>`;
}

/* ---------- Stationen ---------- */
const S = [];

/* 0 Start */
S.push({ short: "Start", title: "Start", render: () => `
  <div class="hero single">
    <p class="kicker">Wirtschaft und Recht 11 · Kapitel 1.9 und 1.10</p>
    <h1>Wer zahlt die Zukunft?</h1>
    <p class="lead">Klimaschutz und Rente haben mehr gemeinsam, als es scheint. In beiden Fällen entscheiden die Älteren von heute über Lasten, die vor allem die Jüngeren tragen. Du prüfst beide Politikfelder mit demselben Raster, recherchierst die Rentenreform, über die gerade entschieden wird, und gestaltest am Ende einen eigenen Newsletter.</p>
  </div>
  <section class="card">
    <h3>Dein Prüfraster</h3>
    <p>Aus Kapitel 1.7 und 1.8 kennst du die Maßstäbe. Eine Maßnahme ist <b>effizient</b>, wenn sie ihr Ziel mit möglichst geringem Aufwand erreicht und keine Fehlanreize setzt. <b>Soziale Gerechtigkeit</b> hat vier Dimensionen, die miteinander in Konflikt stehen:</p>
    <div class="chips2"><span><b>Bedarf:</b> Jeder erhält das Nötige.</span><span><b>Leistung:</b> Wer mehr leistet, soll mehr haben; starke Schultern tragen mehr.</span><span><b>Chancen:</b> vergleichbare Startbedingungen</span><span><b>Generationen:</b> keine übermäßigen Lasten für Junge und Künftige</span></div>
    <p class="small muted">Zum Wiederholen: <a href="https://danizahnweh-oss.github.io/effizient-und-gerecht/" target="_blank" rel="noopener">Lernseite „Effizient und gerecht?“</a></p>
    ${quiz("raster", [
      { q: "Ein CO₂-Preis erreicht ein Einsparziel oft günstiger als viele Einzelverbote, weil ...", o: ["der Staat dadurch mehr Geld einnimmt.", "Emissionen dort vermieden werden, wo es am wenigsten kostet.", "alle Bürger gleich viel einsparen müssen."], a: 1, e: "Wer billig vermeiden kann, tut es zuerst. Der Staat muss nicht wissen, wo das ist." },
      { q: "Eine Reform erhöht heute die Renten und finanziert das über steigende Beiträge der Jüngeren. Welche Dimension wird vor allem geschwächt?", o: ["Bedarfsgerechtigkeit", "Chancengerechtigkeit", "Generationengerechtigkeit"], a: 2, e: "Die Lasten werden auf die nachfolgende Generation verschoben." },
      { q: "Ein Zuschuss, den nur Haushalte unter einer Einkommensgrenze erhalten, stärkt vor allem die ...", o: ["Bedarfsgerechtigkeit", "Leistungsgerechtigkeit", "Effizienz"], a: 0, e: "Er richtet sich danach, wer Unterstützung braucht. Ob er effizient ist, ist eine andere Frage." }
    ])}
  </section>
  <section class="card flat">
    <h3>So arbeitest du</h3>
    <p>Sieben Stationen führen dich vom Überblick zur eigenen Recherche. Wische nach links oder rechts oder nutze die Knöpfe unten. Deine Antworten, Markierungen und Notizen werden in diesem Browser gespeichert. Musterlösungen werden sichtbar, sobald du selbst ausführlich geantwortet hast.</p>
    <p class="small muted">Kennzeichnung: <span class="official">amtliche Daten</span> stammen von Behörden und Ministerien, <span class="official">eigener Text</span> fasst belegte Quellen zusammen, <span class="model">Modellrechnung</span> sind vereinfachte Rechnungen, <span class="model">Buchdaten</span> stammen aus startup.WR 11 (Stand 2023).</p>
  </section>`
});

/* 1 Klimapolitik */
S.push({ short: "Klima", title: "Klimapolitik kompakt", render: () => `
  <p class="kicker">Fall 1 · Kapitel 1.10</p>
  <h2>Klimapolitik: Preis, Prämie oder Verbot?</h2>
  <p class="lead">Klimaschutz kostet, und Nichtstun kostet später mehr. Die Frage ist, mit welchem Instrument man möglichst viel CO₂ pro Euro spart, ohne Haushalte mit kleinem Einkommen zu überfordern.</p>
  ${textMaterial("tk")}
  ${material("M2", "Treibhausgasemissionen in Deutschland, in Mio. t CO₂-Äquivalenten", emisChart() + `<div class="legend"><span><i style="background:var(--accent)"></i>gemessene Emissionen</span><span><i style="background:none;border:2px dashed var(--c-sv)"></i>Zielwert 2030 (−65 % gegenüber 1990)</span></div>`,
    "Umweltbundesamt, Treibhausgas-Emissionen in Deutschland (Daten 2025, veröffentlicht 2026); Werte gerundet. Zielwert nach Bundes-Klimaschutzgesetz, eigene Berechnung (1.253 × 0,35). Im Buch: M1, S. 42 (Daten bis 2022, nach Sektoren).")}
  <section class="card"><h3>Drei Instrumente</h3><p class="small muted">Ordne jede Maßnahme einem Instrumententyp zu.</p>
  ${assign("instr", ["Ordnungsrecht", "Preis", "Subvention"], [
    ["Für Neuwagen gelten Höchstwerte für den durchschnittlichen CO₂-Ausstoß der Flotte eines Herstellers.", 0],
    ["Auf jeden Liter Benzin wird ein Aufschlag je Tonne CO₂ erhoben.", 1],
    ["Haushalte unter einer Einkommensgrenze erhalten beim Kauf eines E-Autos einen Zuschuss.", 2],
    ["Kraftwerke und Industrie müssen für jede ausgestoßene Tonne CO₂ ein Zertifikat abgeben.", 1],
    ["Der Staat bezuschusst den Einbau von Wärmepumpen.", 2],
    ["Sehr alte Öl- und Gaskessel müssen ausgetauscht werden.", 0]
  ])}
  ${textDD("tk", "instr")}</section>
  <section class="card"><h3>Lies M1 und M2</h3>${quiz("klima", [
    { q: "Um wie viel Prozent lagen die Emissionen 2025 unter dem Wert von 1990?", o: ["um rund 25 %", "um rund 48 %", "um rund 65 %"], a: 1, e: "649 statt 1.253 Mio. t, also etwa −48 %. Die 65 % sind erst das Ziel für 2030." },
    { q: "Warum ist der Rückgang 2025 ins Stocken geraten?", o: ["Die Industrie stieß deutlich mehr aus.", "Verkehr und Gebäude stießen mehr aus und glichen die Einsparungen der Industrie fast aus.", "Der CO₂-Preis wurde abgeschafft."], a: 1, e: "Genau diese Sektoren sollen über den CO₂-Preis auf Benzin, Diesel, Heizöl und Gas erreicht werden." }
  ])}</section>
  ${writeTask("k1", "1 (Kap. 1.10)", `<span class="op">Beurteile</span> die einkommensabhängige E-Auto-Prämie 2026 im Vergleich zu einem steigenden CO₂-Preis mit Klimageld hinsichtlich Effizienz und sozialer Gerechtigkeit (M1, M2, Buch M2 und M3).`,
    `Prüfe beide Instrumente nacheinander mit dem Raster. Effizienz: Wie viel CO₂ pro Euro? Wer wird gefördert, der es ohnehin getan hätte (Mitnahmeeffekt)? Legt sich der Staat auf eine Technik fest? Gerechtigkeit: Wen belastet ein Preis relativ stark, was ändert ein Klimageld? Wer bekommt die Prämie, wer bezahlt sie? Schließe mit einem eigenen, begründeten Urteil.`,
    `<p><b>Effizienz:</b> Ein CO₂-Preis setzt für alle Emittenten denselben Anreiz. Emissionen werden zuerst dort vermieden, wo es am billigsten ist, und der Staat braucht kein Wissen über die beste Technik. Die E-Auto-Prämie fördert dagegen nur eine Technologie in einem Sektor und legt den Staat auf diesen Pfad fest (Buch M2). Sie erzeugt Mitnahmeeffekte, weil auch Käufer gefördert werden, die ohnehin elektrisch gefahren wären. Pro eingesetztem Euro dürfte sie deshalb weniger CO₂ einsparen. Für die Prämie spricht, dass sie Anschaffungshürden senkt, die ein moderater Preis allein kaum überwindet, und später einen günstigeren Gebrauchtwagenmarkt schafft.</p>
    <p><b>Soziale Gerechtigkeit:</b> Ohne Ausgleich wirkt ein CO₂-Preis regressiv: Haushalte mit kleinem Einkommen geben einen größeren Anteil für Heizen und Tanken aus, Pendler auf dem Land haben oft keine Alternative. Mit einem Klimageld pro Kopf stünden sie im Durchschnitt sogar besser da (Bedarfsgerechtigkeit), während Vielverbraucher mehr zahlen (Verursacherprinzip). Die Prämie ist durch Einkommensgrenze und Staffelung zielgenauer als frühere Prämien, von denen laut Buch M2 vor allem Gutverdienende profitierten. Sie erreicht aber nur Haushalte, die sich einen Neuwagen leisten können, und wird von allen Steuerzahlern finanziert. Für die Generationengerechtigkeit zählt, dass Emissionen tatsächlich sinken; das Stocken 2025 (M2) zeigt, dass die bisherigen Anreize nicht reichen.</p>
    <p><b>Urteil:</b> Aus Effizienzsicht ist ein verlässlich steigender CO₂-Preis überlegen, sozial vertretbar wird er aber erst mit einem Ausgleich wie dem Klimageld. Die Prämie ist politisch leichter durchsetzbar, aber ein teurer Umweg. Ein anderes Urteil ist möglich, wenn es kriteriengeleitet begründet ist, etwa wenn man die schnelle Marktdurchdringung höher gewichtet.</p>`,
    ["beide Instrumente auf ihre Effizienz geprüft?", "Mitnahmeeffekte oder die Festlegung auf eine Technologie angesprochen?", "die regressive Wirkung eines Preises und den Ausgleich durch ein Klimageld erklärt?", "die Einkommensgrenze der Prämie bewertet?", "ein eigenes, begründetes Urteil formuliert?"], ["tk"])}
  ${bookRef("1.10, S. 42 bis 45, besonders M2, M3 und M5")}`
});

/* 2 Rente: Grundlagen */
S.push({ short: "Rente", title: "Rente: Grundlagen", render: () => {
  const q = store.get("quot", 58);
  return `<p class="kicker">Fall 2 · Kapitel 1.9</p>
  <h2>Wie die Rente funktioniert und wo sie klemmt</h2>
  <p class="lead">Rund 21 Millionen Menschen beziehen in Deutschland eine Rente. Bezahlt wird sie nicht aus einem Sparbuch, sondern von denen, die heute arbeiten.</p>
  ${textMaterial("tr")}
  ${material("M4", "Simulator: Was passiert, wenn auf 100 Beitragszahler mehr Rentner kommen?", `
    <div class="kpis"><div class="kpi"><b>14,0 → 18,6 %</b><span>Beitragssatz 1960 → 2022</span></div><div class="kpi"><b>9,9 → 20,5</b><span>Jahre Rentenbezug 1960 → 2021</span></div><div class="kpi"><b>ca. 51</b><span>Rentner je 100 Beitragszahler 2022</span></div></div>
    <label class="fl" for="quot">Rentner je 100 Beitragszahler: <span id="quotOut">${q}</span></label>
    <input type="range" id="quot" min="40" max="80" step="1" value="${q}">
    <div class="kpis" id="quotRes"></div>
    <p class="small muted">Stark vereinfacht: Ausgangspunkt 51 Rentner je 100 Beitragszahler, Beitragssatz 18,6 %, Rentenniveau 48 %. Angenommen wird, dass Steuerzuschüsse im gleichen Verhältnis mitwachsen und sich sonst nichts ändert.</p>`,
    "Kennzahlen: Buchdaten nach DRV/BMAS (M4, S. 41; Quotient aus der Grafik abgelesen). Simulator: eigene Modellrechnung.", "model")}
  ${writeTask("k2", "2 (Kap. 1.9)", `<span class="op">Erkläre</span> mithilfe von M3 und Buch M1, warum man bei der Finanzierung der Rente von einem Umlageverfahren und einem Generationenvertrag spricht. <span class="op">Arbeite</span> anschließend mit dem Simulator M4 und Buch M2 bis M4 grundlegende Probleme der Rentenversicherung <span class="op">heraus</span>.`,
    `Unterscheide zwei Fragen: Wie fließt das Geld (Umlage statt Ansparen)? Und welche Verpflichtung entsteht über drei Generationen? Für die Probleme: Stelle den Regler auf 58 (Buchwert für 2036) und notiere, was mit Beitragssatz oder Rentenniveau passiert. Denke auch an die Steuermittel und an Gruppen, die nicht einzahlen.`,
    `<p>Die gesetzliche Rente ist <b>umlagefinanziert</b>: Die Beiträge der Beschäftigten und Arbeitgeber werden nicht angelegt, sondern unmittelbar als Renten ausgezahlt; in Buch M1 finanziert Generation 2 die Renten von Generation 1. Im Gegenzug erwirbt die zahlende Generation Ansprüche, die später von Generation 3 erfüllt werden müssen, die sie zuvor erzogen und versorgt hat. Diese Verpflichtung über drei Generationen ist nirgends unterschrieben, sie beruht auf Vertrauen; deshalb spricht man vom <b>Generationenvertrag</b>.</p>
    <p><b>Probleme:</b> Das Verfahren ist nur stabil, solange das Verhältnis von Beitragszahlern zu Rentnern günstig ist. Dieses verschlechtert sich, weil die Babyboomer in Rente gehen, zu wenige Kinder nachkommen und sich die Rentenbezugsdauer seit 1960 etwa verdoppelt hat (9,9 auf 20,5 Jahre). Der Simulator zeigt die Folgen: Steigt der Quotient von rund 51 auf 58, müsste der Beitragssatz bei gleichem Rentenniveau von 18,6 auf rund 21 Prozent steigen, oder das Niveau sänke bei gleichem Beitrag von 48 auf rund 42 Prozent. Höhere Beiträge verteuern Arbeit und belasten die Jüngeren, ein niedrigeres Niveau erhöht das Risiko der Altersarmut; schon heute liegen laut Buch M2 mehr als die Hälfte der Renten unter 1.000 Euro. Auch der Ausweg über Steuermittel ist begrenzt: Mehr als 100 Milliarden Euro im Jahr fehlen für andere Aufgaben. Schließlich zahlen Beamte und viele Selbstständige nicht ein, während Pensionen deutlich höher ausfallen (Buch M2); das schwächt die Solidarität und die Akzeptanz des Systems.</p>`,
    ["Umlageverfahren und Generationenvertrag getrennt erklärt?", "Buch M1 (drei Generationen) einbezogen?", "die demografische Ursache (Babyboomer, Geburten, Bezugsdauer) genannt?", "die drei Stellschrauben mit dem Simulator belegt?", "Steuermittel und nicht einbezogene Gruppen angesprochen?"], ["tr"])}
  ${bookRef("1.9, S. 40 f., M1 bis M4, Aufgaben 1 und 2")}`;
}, after: () => updateQuot() });
function updateQuot() {
  const i = document.getElementById("quot"); if (!i) return;
  const q = +i.value, b = 18.6 * q / 51, n = 48 * 51 / q;
  document.getElementById("quotOut").textContent = q;
  document.getElementById("quotRes").innerHTML = `<div class="kpi"><b>${nf(b, 1)} %</b><span>nötiger Beitragssatz bei Rentenniveau 48 %</span></div><div class="kpi"><b>${nf(n, 1)} %</b><span>mögliches Rentenniveau bei Beitragssatz 18,6 %</span></div>`;
}

/* 3 Reform 2026 */
S.push({ short: "Reform", title: "Die Rentenreform 2026", render: () => {
  const b = store.get("jahrgang", 2009);
  return `<p class="kicker">Aktuell · Stand 3. Dezember 2026</p>
  <h2>Die Rentenreform 2026: Was geplant ist</h2>
  <div class="update"><b>Achtung, laufendes Verfahren:</b> Der Gesetzentwurf ist noch kein Gesetz. Kabinett, Bundestag und Bundesrat können ihn verändern. Prüfe bei deiner Recherche immer den neuesten Stand und notiere das Datum deiner Quelle.</div>
  <section class="card"><h3>Zeitleiste</h3><ol class="timeline">
    <li><time>5.12.2025</time><span>Bundestag beschließt das <b>Rentenpaket 2025</b>: Rentenniveau bis 2031 bei 48 % (Haltelinie), Ausweitung der Mütterrente.</span></li>
    <li><time>1.1.2026</time><span><b>Aktivrente:</b> Wer nach Erreichen der Regelaltersgrenze weiterarbeitet, kann bis 2.000 € im Monat steuerfrei hinzuverdienen.</span></li>
    <li><time>23.6.2026</time><span>Die <b>Rentenkommission</b> legt 33 Empfehlungen vor.</span></li>
    <li><time>27.11.2026</time><span>Arbeitsminister Alexander Schweitzer (SPD) legt einen <b>Referentenentwurf</b> vor.</span></li>
    <li class="next"><time>Dezember 2026</time><span>Kabinettsbeschluss geplant, danach Beratung in Bundestag und Bundesrat.</span></li>
    <li class="next"><time>ab 2027</time><span>Frühstart-Rente (10 € im Monat für Kinder ab 6 Jahren) und Altersvorsorgedepot starten.</span></li>
  </ol></section>
  ${textMaterial("tf")}
  ${material("M6", "Wann würdest du nach dem Entwurf in Rente gehen?", `
    <div class="calc">
      <label class="fl" for="jg">Dein Geburtsjahr</label>
      <input type="range" id="jg" min="1958" max="2015" step="1" value="${b}" aria-describedby="jgRes">
      <div id="jgRes" aria-live="polite"></div>
    </div>`,
    "Eigene Modellrechnung. Bis Jahrgang 1967 geltendes Recht. Ab Jahrgang 1968 Annahme nach Berichten zum Entwurf: Ab 2032 steigt die Altersgrenze je zehn Kalenderjahre um sechs Monate (etwa 67,5 Jahre um 2041/42). Der tatsächliche Wert hängt von der künftigen Lebenserwartung und vom endgültigen Gesetz ab.", "model")}
  <section class="card"><h3>Welche Stellschraube?</h3><p class="small muted">Ordne die Maßnahmen aus M5 zu: Setzt sie am Rentenalter, an der Rentenhöhe oder an den Einnahmen der Rentenversicherung an?</p>
  ${assign("schraube", ["Rentenalter", "Rentenhöhe", "Einnahmen"], [
    ["Kopplung der Regelaltersgrenze an die Lebenserwartung ab Jahrgang 1968", 0],
    ["Frühester Rentenbeginn für langjährig Versicherte mit 64 statt 63", 0],
    ["Abschlag von 0,4 statt 0,3 % pro Monat bei vorzeitigem Rentenbeginn", 1],
    ["Rentenniveau bis 2031 bei 48 %", 1],
    ["Minijobs ohne Befreiung von der Rentenversicherung", 2],
    ["Neu gegründete Selbstständige werden einbezogen", 2]
  ])}
  ${textDD("tf", "schraube")}</section>
  ${writeTask("k3", "3 (Kap. 1.9)", `<span class="op">Arbeite</span> aus M5 <span class="op">heraus</span>, wo der Gesetzentwurf von den Empfehlungen der Rentenkommission abweicht. <span class="op">Erkläre</span> mögliche Gründe für diese Zurückhaltung und ihre Folgen für die Generationengerechtigkeit.`,
    `Vergleiche drei Punkte: Rente nach 45 Jahren, Beginn der Kopplung (Rechne: Jahrgang 1968 plus 67 Jahre), Höhe und Tempo der Kapitalrente. Gründe: Wer ist von Einschnitten betroffen, und wie viele Wählerinnen und Wähler sind das? Was bedeutet Vertrauensschutz? Was kostet eine Kapitalrente die heutigen Beitragszahler?`,
    `<p><b>Abweichungen:</b> Die Kommission wollte die abschlagsfreie Rente für besonders langjährig Versicherte streichen; der Entwurf behält sie und schränkt sie nur ein. Die Kopplung an die Lebenserwartung soll nach der Kommission ab 2031 greifen; nach dem Entwurf gilt sie für Jahrgänge ab 1968 und wirkt damit faktisch erst ab etwa 2035, wenn dieser Jahrgang 67 wird. Bei der Kapitalrente empfiehlt die Kommission sofort zwei Prozent Zusatzbeitrag; der Entwurf beginnt 2028 mit 0,5 Prozent und steigert schrittweise. Übernommen werden dagegen die Altersgrenze von 64 für langjährig Versicherte, die Einbeziehung neuer Selbstständiger und die strengere Versicherungspflicht bei Minijobs.</p>
    <p><b>Gründe:</b> Jede Stellschraube ist schmerzhaft, und Einschnitte beim Rentenalter treffen vor allem rentennahe Jahrgänge. Diese stellen einen großen und wachsenden Teil der Wählerschaft, während Kinder und künftige Generationen keine Stimme haben. Hinzu kommt der Vertrauensschutz: Wer kurz vor der Rente steht, hat sein Leben auf die geltenden Regeln eingestellt. Die Rente nach 45 Jahren gilt vielen, besonders in SPD und Gewerkschaften, als Frage der Leistungsgerechtigkeit für Menschen, die früh und körperlich hart gearbeitet haben; der Kompromiss spiegelt die Kräfteverhältnisse in der Koalition. Eine Kapitalrente schließlich bedeutet im Übergang eine Doppelbelastung, weil die Aktiven weiter die heutigen Renten finanzieren und zusätzlich für sich selbst ansparen; zudem steigen die Lohnnebenkosten.</p>
    <p><b>Folgen:</b> Die Zurückhaltung schont die Älteren und verschiebt Lasten auf spätere Jahrgänge. Genau das kritisiert das Institut der deutschen Wirtschaft. Je später die Reform wirkt, desto stärker müssen künftig Beiträge, Steuermittel oder das Rentenniveau angepasst werden; die Generationengerechtigkeit wird damit eher geschwächt, auch wenn der Einstieg in die Kapitaldeckung langfristig entlasten kann.</p>`,
    ["mindestens zwei Abweichungen genau benannt?", "politische Gründe (Wählerstruktur, Koalition) erklärt?", "Vertrauensschutz oder Doppelbelastung bei der Kapitalrente erläutert?", "die Folgen für die Generationengerechtigkeit beurteilt?"], ["tf"])}
  ${bookRef("1.9, S. 41, M3 und Aufgabe 3")}`;
}, after: () => updateJg() });
function updateJg() {
  const i = document.getElementById("jg"); if (!i) return;
  const b = +i.value, m = regelalterMonate(b), y = b + Math.floor(m / 12) + ((m % 12) >= 6 ? 1 : 0);
  document.getElementById("jgRes").innerHTML = `<div class="big">${b}: ${ym(m)}</div><p class="muted">Regelaltersgrenze nach Modell. Rentenbeginn etwa im Jahr ${y}.${b >= 1968 ? ` Nach heutigem Recht wären es 67 Jahre, also ${diffTxt(m - 804)} später.` : " Für diesen Jahrgang ändert der Entwurf die Regelaltersgrenze nicht."}</p>`;
}

/* 4 Recherche */
const RESS = [
  ["Rentenalter und Lebenserwartung", ["Wie stark steigt das Rentenalter für deinen Jahrgang?", "Ist eine Kopplung gerecht, wenn Menschen mit geringem Einkommen im Schnitt kürzer leben?", "Was passiert mit Berufen mit hoher körperlicher Belastung?"], "Rentenalter Lebenserwartung Kopplung 2026, Altersgrenze 64 langjährig Versicherte", "Arbeitgeberverbände, Gewerkschaften, Sozialverbände, Sachverständigenrat"],
  ["Rente nach 45 Jahren", ["Wer nutzt die abschlagsfreie Rente heute tatsächlich?", "Wer verliert durch die Einschränkungen den Anspruch?", "Leistungsgerechtigkeit oder teures Privileg?"], "Rente nach 45 Jahren Gesetzentwurf Einschränkung, besonders langjährig Versicherte Studie", "SPD, Union, Gewerkschaften, Wirtschaftsforschungsinstitute"],
  ["Kapitalrente und Frühstart-Rente", ["Wie funktioniert das schwedische Vorbild?", "Wer zahlt den Zusatzbeitrag, und was passiert bei einem Börsencrash?", "Was bringt die Frühstart-Rente von 10 € im Monat?"], "Kapitalrente Zusatzbeitrag 2028, Schweden Prämienrente, Frühstart-Rente 2027", "Rentenkommission, Verbraucherschützer, Finanzbranche, Gewerkschaften"],
  ["Rentenniveau, Haltelinie und Steuergeld", ["Was bedeutet ein Rentenniveau von 48 Prozent genau?", "Wie entwickeln sich Beitragssatz und Bundesmittel bis 2040?", "Was fehlt im Haushalt, wenn mehr Steuergeld in die Rente fließt?"], "Rentenniveau nach 2031 Prognose, Bundeszuschuss Rentenversicherung 2026, Beitragssatz 2027", "Bundesregierung, Deutsche Rentenversicherung, Bundesrechnungshof, Sozialverbände"],
  ["Wer zahlt ein? Selbstständige, Minijobs, Beamte", ["Warum sollen neue Selbstständige einbezogen werden?", "Was ändert sich für Minijobberinnen und Minijobber, auch für Schüler?", "Warum sind Beamte nicht dabei, und wie macht es Österreich?"], "Selbstständige Rentenversicherungspflicht 2030, Minijob Befreiung Rente Gesetzentwurf, Beamte Rentenversicherung Österreich", "Selbstständigenverbände, Beamtenbund, Gewerkschaften, Rentenkommission"]
];
const RSHORT = ["Rentenalter", "Rente nach 45", "Kapitalrente", "Rentenniveau", "Wer zahlt ein?"];
S.push({ short: "Recherche", title: "Recherche: Eure Redaktion", render: () => {
  const r = store.get("ressort", -1);
  return `<h2>Recherche: Eure Redaktion</h2>
  <p class="lead">Ihr arbeitet in Zweierteams als Redaktion. Jedes Team übernimmt ein Ressort und wird dort zu Expertinnen und Experten. Euer Ziel ist ein Newsletter, der Gleichaltrigen erklärt, was die Reform für sie bedeutet, und sie beurteilt.</p>
  <div class="ressorts">${RESS.map((x, i) => `<article class="ressort"><h3><span class="num">${i + 1}</span>${x[0]}</h3><ul>${x[1].map(f => `<li>${f}</li>`).join("")}</ul><p class="who"><b>Suchbegriffe:</b> ${x[2]}</p><p class="who"><b>Wer streitet hier?</b> ${x[3]}</p></article>`).join("")}</div>
  <section class="card" style="margin-top:18px"><h3>Euer Recherchebogen</h3>
    <div class="seg" role="group" aria-label="Ressort wählen">${RESS.map((x, i) => `<button type="button" data-ress="${i}" aria-pressed="${r === i}">${i + 1} ${RSHORT[i]}</button>`).join("")}</div>
    <div id="ressBox">${ressHtml(r)}</div>
  </section>
  <section class="card"><h3>Seriöse Quellen und ihre Interessen</h3>
    <ul class="srclist">
      <li><a href="https://www.bmas.de" target="_blank" rel="noopener">Bundesministerium für Arbeit und Soziales</a><small>Regierung: Gesetzentwurf, Bericht der Rentenkommission</small></li>
      <li><a href="https://www.deutsche-rentenversicherung.de" target="_blank" rel="noopener">Deutsche Rentenversicherung</a><small>Träger: Zahlen, Rentenalter, Beitragssatz</small></li>
      <li><a href="https://www.bundestag.de" target="_blank" rel="noopener">Deutscher Bundestag</a><small>Drucksachen, Debatten, Abstimmungen</small></li>
      <li><a href="https://www.tagesschau.de" target="_blank" rel="noopener">tagesschau.de</a> · <a href="https://www.deutschlandfunk.de" target="_blank" rel="noopener">Deutschlandfunk</a><small>öffentlich-rechtliche Nachrichten</small></li>
      <li><a href="https://www.bpb.de" target="_blank" rel="noopener">Bundeszentrale für politische Bildung</a><small>Hintergrund und Grafiken</small></li>
      <li><a href="https://www.sachverstaendigenrat-wirtschaft.de" target="_blank" rel="noopener">Sachverständigenrat (Wirtschaftsweise)</a><small>unabhängige Politikberatung</small></li>
      <li><a href="https://www.iwkoeln.de" target="_blank" rel="noopener">Institut der deutschen Wirtschaft</a><small>arbeitgebernah</small></li>
      <li><a href="https://www.diw.de" target="_blank" rel="noopener">DIW Berlin</a> · <a href="https://www.ifo.de" target="_blank" rel="noopener">ifo Institut</a><small>Wirtschaftsforschungsinstitute</small></li>
      <li><a href="https://www.dgb.de" target="_blank" rel="noopener">DGB</a> · <a href="https://www.vdk.de" target="_blank" rel="noopener">Sozialverband VdK</a><small>Arbeitnehmer- und Sozialverbände</small></li>
      <li><a href="https://arbeitgeber.de" target="_blank" rel="noopener">BDA</a><small>Arbeitgeberverband</small></li>
    </ul>
  </section>
  <section class="card"><h3>Quellencheck</h3>${quiz("quellen", [
    { q: "Ein KI-Chatbot nennt dir das neue Renteneintrittsalter. Wie gehst du vor?", o: ["Ich übernehme die Angabe, sie klingt plausibel.", "Ich prüfe sie an einer datierten Primärquelle, weil KI veraltete oder erfundene Angaben machen kann.", "Ich frage einen zweiten Chatbot."], a: 1, e: "Gerade bei einem Gesetz, das sich noch ändert, sind KI-Angaben oft veraltet." },
    { q: "Eine Studie zur Rente stammt von einem arbeitgebernahen Institut. Was folgt daraus?", o: ["Die Studie ist wertlos.", "Sie kann seriös sein, du solltest aber die Interessenlage nennen und mit Quellen anderer Seite vergleichen.", "Sie ist automatisch neutral, weil es ein Institut ist."], a: 1, e: "Interessen offenlegen und mehrere Perspektiven vergleichen, das gilt für Arbeitgeber- wie Gewerkschaftsquellen." },
    { q: "Womit belegst du am besten, was genau im Gesetzentwurf steht?", o: ["Mit einem Social-Media-Video", "Mit dem Entwurf selbst oder einer Mitteilung von Ministerium oder Bundestag", "Mit einem Leserkommentar"], a: 1, e: "Die Primärquelle ist der Maßstab, Medienberichte helfen beim Verstehen." }
  ])}</section>
  ${bookRef("1.9, S. 41, Aufgabe 3: Stellung nehmen zu den Vorschlägen in M3")}`;
}});
function ressHtml(r) {
  if (r < 0) return `<p class="muted" style="margin-top:12px">Wählt zuerst euer Ressort.</p>`;
  return `<p style="margin-top:12px"><b>Ressort ${r + 1}: ${RESS[r][0]}</b></p>
    ${note("r" + r + "-f", "Fakten mit Quelle und Datum", "Was ist geplant? Welche Zahlen gelten? Quelle, Datum")}
    ${note("r" + r + "-p", "Positionen: Wer ist dafür, wer dagegen, mit welchem Argument?", "Akteur, Position, Argument, Quelle")}
    ${note("r" + r + "-u", "Erste Einschätzung nach dem Raster", "Effizient? Welche Gerechtigkeit gewinnt, welche verliert?")}`;
}

/* 5 Newsletter */
S.push({ short: "Newsletter", title: "Euer Newsletter", render: () => `
  <h2>Euer Produkt: der Renten-Newsletter</h2>
  <p class="lead">Aus eurer Recherche wird ein Newsletter für Gleichaltrige, im A4-Format, digital gestaltet und als PDF abgegeben. Er wird bewertet. Jeder Beitrag trägt den Namen seiner Autorin oder seines Autors.</p>
  <section class="card"><h3>Sechs Pflichtbausteine</h3>
    <ol class="bricks">
      <li><span><b>Leitartikel</b>Was ist geplant, was ist schon beschlossen? Mit Datum des Stands.</span></li>
      <li><span><b>Erklärstück</b>Euer Ressort verständlich erklärt, mit Beispiel und Fachbegriffen.</span></li>
      <li><span><b>Eigene Grafik</b>Aus echten Daten selbst erstellt, mit Quelle. Modellwerte und Prognosen klar von gemessenen Daten unterscheiden.</span></li>
      <li><span><b>Stimmen</b>Ein Gespräch mit einer Person aus einer anderen Generation und die Positionen zweier Interessengruppen.</span></li>
      <li><span><b>Kommentar</b>Jede Person schreibt einen eigenen Kommentar mit begründetem Urteil nach Effizienz und Gerechtigkeit.</span></li>
      <li><span><b>Quellenverzeichnis</b>Mit Datum, darunter eine Primärquelle und Quellen mit unterschiedlicher Interessenlage.</span></li>
    </ol>
    <div class="btnrow"><a class="btn primary" href="beispiel.html" target="_blank" rel="noopener">Beispiel-Newsletter ansehen (Klimapolitik)</a><a class="btn" href="auftrag.html" target="_blank" rel="noopener">Arbeitsauftrag und Bewertungsraster</a></div>
  </section>
  <section class="card flat"><h3>Spielregeln</h3><p><b>KI:</b> KI-Werkzeuge dürft ihr zur Ideensuche und zum Korrekturlesen nutzen, eure Texte schreibt ihr selbst. Jede Nutzung gebt ihr am Ende in einer kurzen KI-Erklärung an. <b>Kolloquium:</b> Nach der Abgabe sprecht ihr einzeln kurz mit eurer Lehrkraft über euren Kommentar und eure Recherche.</p></section>
  ${writeTask("k4", 4, `<span class="op">Prüfe</span> den Kommentar aus dem Beispiel-Newsletter mit dem Bewertungsraster: Welche Kriterien nutzt er, wie geht er mit Gegenargumenten um, und wo ist er angreifbar? <span class="op">Formuliere</span> zwei konkrete Verbesserungsvorschläge.`,
    `Markiere im Text zuerst Position (P) und Argumente (A). Prüfe dann: Welche Dimension von Gerechtigkeit steckt in welchem Abschnitt? Wo stehen Behauptungen ohne Beleg? Welche Gegenposition fehlt?`,
    `<p><b>Stärken:</b> Der Kommentar hat eine klare These und baut sein Urteil sichtbar auf Kriterien auf: Effizienz des CO₂-Preises (Z. 1 bis 3), Generationengerechtigkeit beim Einfrieren des Preises (Z. 4 bis 6), Bedarfsgerechtigkeit und regressive Wirkung (Z. 7 bis 10) sowie Verteilungs- und Effizienzfragen bei der Prämie (Z. 11 bis 14). Er greift ein Gegenargument auf und entkräftet es mit dem Klimageld (Z. 15 bis 18) und endet mit einem eindeutigen Urteil samt konkreten Forderungen (Z. 19 bis 22).</p>
    <p><b>Angreifbar:</b> Zentrale Behauptungen bleiben unbelegt, etwa dass die Prämie pro Euro weniger CO₂ spart („vermutlich“, Z. 14) oder dass Haushalte mit kleinem Einkommen durch ein Klimageld im Schnitt gewinnen (Z. 17 f.). Die Effizienz des Klimageldes selbst (Auszahlungsweg, Verwaltungskosten) wird nicht geprüft. Gegenpositionen aus der Wirtschaft, etwa zur Wettbewerbsfähigkeit oder zur Abwanderung von Produktion, fehlen ebenso wie die europäische Ebene, auf der der Emissionshandel ab 2028 ohnehin den Preis bestimmt. Chancengerechtigkeit, zum Beispiel fehlender Nahverkehr auf dem Land, wird nur angedeutet.</p>
    <p><b>Verbesserungsvorschläge:</b> 1. Die beiden Kernbehauptungen mit einer Studie oder Zahl belegen und die Quelle nennen. 2. Eine starke Gegenposition (Wirtschaft, ländliche Regionen) ausführlicher darstellen und abwägen, bevor das Urteil fällt; außerdem sagen, wie hoch der Preis steigen und wie das Klimageld ausgezahlt werden soll.</p>`,
    ["die verwendeten Kriterien mit Zeilen belegt?", "den Umgang mit dem Gegenargument beschrieben?", "unbelegte Behauptungen erkannt?", "fehlende Perspektiven benannt?", "zwei konkrete, umsetzbare Verbesserungen formuliert?"], ["tc"])}`
});

/* 6 Bilanz */
const REQUIRED = ["k1", "k2", "k3", "k4", "k5"];
const WHERE = { k1: 1, k2: 2, k3: 3, k4: 5, k5: 6 };
function openTasks() { return REQUIRED.filter(id => !WRITE[id] || store.get("w:" + id, "").trim().length < Math.floor(needLen(id) * 0.6)); }
S.push({ short: "Bilanz", title: "Bilanz", render: () => `
  <h2>Bilanz: Zwei Fälle, ein Muster</h2>
  ${writeTask("k5", 5, `<span class="op">Vergleiche</span> Klima- und Rentenpolitik: <span class="op">Erläutere</span>, warum beide Politikfelder Fragen der Generationengerechtigkeit aufwerfen, und <span class="op">erkläre</span>, warum Lösungen, die Ökonomen für effizient halten, etwa ein steigender CO₂-Preis oder die Kopplung des Rentenalters an die Lebenserwartung, politisch schwer durchsetzbar sind.`,
    `Achte auf die Zeit: Wann entstehen Kosten, wann Nutzen, und für wen? Wer kann bei Wahlen mitentscheiden, wer nicht? Welche Auswege wählt die Politik stattdessen (M1, M5)? Nenne am Schluss einen Weg, wie man effiziente Lösungen akzeptabler machen könnte.`,
    `<p><b>Gemeinsamkeit:</b> In beiden Feldern fallen Kosten und Nutzen zeitlich auseinander. Emissionen von heute verursachen Schäden in der Zukunft; wer heute zu wenig vermeidet, zwingt spätere Generationen zu schnelleren und teureren Einschnitten. In der Rente werden Versprechen von heute, etwa die Haltelinie oder die Rente nach 45 Jahren, von künftigen Beitrags- und Steuerzahlern finanziert. Beide Male geht es also darum, ob die heute Lebenden Lasten auf Jüngere und Ungeborene verschieben.</p>
    <p><b>Effiziente Lösungen:</b> Ein CO₂-Preis und eine Kopplung des Rentenalters an die Lebenserwartung setzen breit an, sind transparent und vermeiden teure Sonderregeln. Durchsetzbar sind sie schwer, weil ihre Kosten sofort, sichtbar und bei bestimmten Gruppen anfallen (Pendler, Heizölkunden, rentennahe Jahrgänge), während der Nutzen spät und verteilt eintritt. Wahlperioden sind kurz, Ältere stellen einen großen Teil der Wählerschaft, und Betroffene sind gut organisiert, künftige Generationen dagegen gar nicht. Deshalb weicht die Politik auf sichtbare, aber weniger effiziente Maßnahmen aus, etwa Kaufprämien oder Bestandsschutz, und verschiebt Entscheidungen: Der CO₂-Preis bleibt 2027 eingefroren, die Kopplung greift erst ab Jahrgang 1968.</p>
    <p><b>Auswege:</b> Akzeptanz entsteht durch Ausgleich und Verlässlichkeit: ein Klimageld, das den CO₂-Preis sozial abfedert, Ausnahmen für körperlich belastende Berufe bei der Rente, langfristig angekündigte Preispfade und Regeln, die automatisch greifen, statt jedes Jahr neu verhandelt zu werden.</p>`,
    ["den zeitlichen Auseinanderfall von Kosten und Nutzen in beiden Feldern erläutert?", "für beide Felder ein konkretes Beispiel genutzt?", "Gründe für die schwere Durchsetzbarkeit erklärt (Wähler, Interessen, Sichtbarkeit)?", "einen Weg zu mehr Akzeptanz genannt?"], ["tk", "tf"])}
  <section class="card"><h3>Teste dich</h3>${quiz("final", [
    { q: "Was bedeutet Umlageverfahren?", o: ["Jeder spart für die eigene Rente an.", "Die Beiträge von heute finanzieren die Renten von heute.", "Der Staat zahlt alle Renten aus Steuern."], a: 1, e: "Ein Kapitalstock wird nicht aufgebaut." },
    { q: "Was sieht der Gesetzentwurf vom November 2026 vor?", o: ["Die Rente nach 45 Jahren wird abgeschafft.", "Langjährig Versicherte können frühestens mit 64 statt mit 63 in Rente gehen.", "Das Rentenniveau steigt dauerhaft auf 50 %."], a: 1, e: "Die Rente nach 45 Jahren bleibt, wird aber eingeschränkt." },
    { q: "Warum wirkt ein CO₂-Preis ohne Rückerstattung regressiv?", o: ["Weil Reiche mehr Auto fahren.", "Weil Haushalte mit kleinem Einkommen einen größeren Anteil ihres Einkommens für Energie ausgeben.", "Weil er nur für Unternehmen gilt."], a: 1, e: "Ein Klimageld pro Kopf würde das ausgleichen." },
    { q: "Was ist das Problem beim Einstieg in eine Kapitalrente?", o: ["Die Aktiven zahlen im Übergang doppelt: für heutige Renten und für die eigene Vorsorge.", "Kapitalrenten sind verboten.", "Rentner verlieren ihre Ansprüche."], a: 0, e: "Deshalb startet der Entwurf mit einem kleinen Zusatzbeitrag." },
    { q: "Was gilt für den CO₂-Preis auf Benzin, Diesel, Heizöl und Erdgas 2027?", o: ["Er steigt auf 80 €.", "Er bleibt bei 55 bis 65 € je Tonne.", "Er wird durch das Klimageld ersetzt."], a: 1, e: "Der europäische Emissionshandel für Verkehr und Gebäude startet erst 2028." }
  ])}</section>
  <section class="card summary" id="summary">${summaryHtml()}</section>
  <section class="card flat"><h3>Quellen</h3><ul class="sources">
    <li>Umweltbundesamt: Treibhausgas-Emissionen in Deutschland, Daten 2025 (veröffentlicht 2026)</li>
    <li>Deutscher Bundestag: Beschluss zum nationalen CO₂-Preis 2027 (15.10.2026); EU-Klimagesetz mit Ziel 2040 (2026)</li>
    <li>Bundesumweltministerium und BAFA: E-Auto-Förderung 2026 (Einkommensgrenze 80.000 €, 1.500 bis 6.000 €)</li>
    <li>Bundesregierung: Rentenpaket 2025 und Aktivrente</li>
    <li>Bundesministerium für Arbeit und Soziales: Abschlussbericht der Rentenkommission (23.6.2026)</li>
    <li>Berichte zum Referentenentwurf vom 27.11.2026: dpa/Tagesspiegel (3.12.2026), vorwaerts.de (2.12.2026), buerger-geld.org (29.11.2026), cash-online.de (18.11.2026)</li>
    <li>startup.WR 11 Gymnasium Bayern, Kapitel 1.9 und 1.10, S. 40 bis 45; Buchdaten gekennzeichnet</li>
    <li>Rentenrechner und Simulator sind vereinfachte Modellrechnungen.</li>
  </ul><div class="btnrow"><button type="button" class="btn ghost" id="resetAll">Alle meine Eingaben löschen</button></div></section>`
});
function summaryHtml() {
  const open = openTasks();
  if (open.length) {
    const st = [...new Set(open.map(id => WHERE[id]))].sort((a, b) => a - b);
    return `<h3>Zusammenfassung</h3><p class="muted">Die Zusammenfassung erscheint, wenn du alle Aufgaben bearbeitet hast. Schau noch einmal hier vorbei: ${st.map(i => `<button type="button" class="linkbtn" data-go="${i}">${esc(S[i].title)}</button>`).join(", ")}.</p>`;
  }
  return `<h3>Zusammenfassung</h3>
    <p>In der <b>Klimapolitik</b> gilt ein CO₂-Preis als effizientestes Instrument, weil Emissionen dort vermieden werden, wo es am wenigsten kostet. Ohne Ausgleich wie ein Klimageld wirkt er aber regressiv. Die einkommensabhängige E-Auto-Prämie ist zielgenauer als frühere Prämien, spart pro Euro aber vermutlich weniger CO₂. 2025 sanken die Emissionen kaum, der CO₂-Preis bleibt 2027 eingefroren.</p>
    <p>Die gesetzliche Rente beruht auf dem <b>Umlageverfahren</b> und dem Generationenvertrag. Steigt die Zahl der Rentner je Beitragszahler, müssen Beiträge, Rentenniveau, Rentenalter oder Steuermittel angepasst werden. Der <b>Gesetzentwurf vom November 2026</b> koppelt das Rentenalter ab Jahrgang 1968 an die Lebenserwartung, hebt die Grenze für langjährig Versicherte auf 64, erweitert den Kreis der Versicherten und steigt schrittweise in eine Kapitalrente ein. Hinter den Empfehlungen der Rentenkommission bleibt er zurück.</p>
    <p>In beiden Feldern sind effiziente Lösungen schwer durchsetzbar, weil die Kosten sofort und sichtbar anfallen, der Nutzen aber später und verteilt eintritt. Das ist im Kern eine Frage der <b>Generationengerechtigkeit</b>.</p>`;
}

/* ---------- Navigation ---------- */
let cur = Math.min(Math.max(+store.get("station", 0) || 0, 0), S.length - 1);
const main = document.getElementById("main"), stepsEl = document.getElementById("steps");
function renderSteps() {
  const visited = store.get("visited", [0]);
  stepsEl.innerHTML = S.map((s, i) => `<button type="button" class="step${visited.includes(i) ? " done" : ""}" data-go="${i}" ${i === cur ? 'aria-current="step"' : ""} aria-label="${i + 1}: ${esc(s.title)}">${i === 0 ? "Start" : i}<span class="lbl">${i ? " " + esc(s.short) : ""}</span></button>`).join("");
  const a = stepsEl.querySelector("[aria-current]"); if (a) a.scrollIntoView({ block: "nearest", inline: "center" });
}
function go(i) {
  if (i < 0 || i >= S.length) return;
  cur = i; store.set("station", i);
  const v = store.get("visited", [0]); if (!v.includes(i)) { v.push(i); store.set("visited", v); }
  main.innerHTML = `<div class="station">${S[i].render()}</div>`;
  if (S[i].after) S[i].after();
  restoreDD();
  document.getElementById("prevBtn").disabled = i === 0;
  document.getElementById("nextBtn").disabled = i === S.length - 1;
  document.getElementById("pagerLabel").textContent = `${i + 1} von ${S.length}: ${S[i].title}`;
  renderSteps();
  window.scrollTo({ top: 0, behavior: "auto" });
  main.focus({ preventScroll: true });
}
document.getElementById("prevBtn").onclick = () => go(cur - 1);
document.getElementById("nextBtn").onclick = () => go(cur + 1);
/* Alle Schreibaufgaben einmal registrieren, damit die Zusammenfassung prüfen kann */
S.forEach(s => { try { s.render(); } catch (e) { } });

/* ---------- Ereignisse ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.go !== undefined) return go(+t.dataset.go);
  if (t.dataset.tool) { store.set("tool", t.dataset.tool);
    document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tool === t.dataset.tool));
    document.querySelectorAll(".mk-text").forEach(b => b.classList.toggle("read", t.dataset.tool === "read")); return; }
  if (t.dataset.lt) { const id = t.dataset.lt, l = +t.dataset.l, tl = tool(); if (tl === "read") return;
    const mk = store.get("mk:" + id, {}); let m = mk[l] || [];
    if (tl === "erase") m = []; else m = m.includes(tl) ? m.filter(c => c !== tl) : [...m, tl].sort((a, b) => "ipas".indexOf(a) - "ipas".indexOf(b));
    if (m.length) mk[l] = m; else delete mk[l]; store.set("mk:" + id, mk); refreshMarks(id);
    const nb = document.querySelector(`[data-lt="${id}"][data-l="${l}"]`); if (nb && e.detail === 0) nb.focus(); return; }
  if (t.dataset.pen) { const id = t.dataset.pen, l = +t.dataset.l, inst = t.closest("[data-inst]").dataset.inst, o = OPENNOTE[id];
    OPENNOTE[id] = o && o.l === l && o.inst === inst ? undefined : { l, inst }; refreshMarks(id);
    const ta = document.getElementById(`mn-${inst}-${l}`); if (ta) ta.focus({ preventScroll: true }); return; }
  if (t.dataset.ress !== undefined) { const i = +t.dataset.ress; store.set("ressort", i); t.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === t)); document.getElementById("ressBox").innerHTML = ressHtml(i); return; }
  if (t.dataset.sol) { const id = t.dataset.sol, box = document.getElementById("sol-" + id); if (box.hidden) { box.innerHTML = solHtml(id); box.hidden = false; t.textContent = "Musterlösung ausblenden"; } else { box.hidden = true; t.textContent = "Musterlösung anzeigen"; } return; }
  if (t.dataset.q) { const q = QUIZ[t.dataset.q][+t.dataset.qi], wrap = t.parentElement, fb = document.getElementById(`fb-${t.dataset.q}-${t.dataset.qi}`);
    wrap.querySelectorAll(".opt").forEach(b => b.classList.remove("correct", "wrong"));
    const ok = +t.dataset.oi === q.a; t.classList.add(ok ? "correct" : "wrong");
    fb.className = "fb " + (ok ? "ok" : "no"); fb.textContent = (ok ? "Richtig. " + q.e : "Noch nicht. Versuche es noch einmal."); return; }
  if (t.dataset.as) { const id = t.dataset.as, st = store.get("a:" + id, {}); st[t.dataset.i] = +t.dataset.c; store.set("a:" + id, st);
    t.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === t)); document.getElementById(`as-${id}-${t.dataset.i}`).classList.remove("correct", "wrong"); return; }
  if (t.dataset.ascheck) { const id = t.dataset.ascheck, A = ASSIGN[id], st = store.get("a:" + id, {}); let r = 0, open = 0;
    A.items.forEach((it, i) => { const el = document.getElementById(`as-${id}-${i}`); el.classList.remove("correct", "wrong"); if (st[i] === undefined) { open++; return; } const ok = st[i] === it[1]; if (ok) r++; el.classList.add(ok ? "correct" : "wrong"); });
    const fb = document.getElementById("asfb-" + id); fb.className = "fb " + (r === A.items.length ? "ok" : "no");
    fb.textContent = r === A.items.length ? "Alles richtig zugeordnet." : `${r} von ${A.items.length} richtig${open ? `, ${open} noch offen` : ""}. Rote Karten noch einmal überdenken.`; return; }
  if (t.id === "resetAll") { if (confirm("Wirklich alle Eingaben auf diesem Gerät löschen?")) { try { Object.keys(localStorage).filter(k => k.startsWith(KEY)).forEach(k => localStorage.removeItem(k)); } catch (er) { } go(0); } return; }
});
/* Dropdown geöffnet oder geschlossen: Inhalt erst beim Öffnen rendern */
document.addEventListener("toggle", e => {
  const d = e.target; if (!d.matches || !d.matches("details.textdd")) return;
  const k = d.dataset.dd, id = d.dataset.ddtext, st = DD[k] || (DD[k] = { open: false, scroll: 0 });
  st.open = d.open;
  if (d.open && !d.querySelector(".mkbox")) { const T = TEXTS[id]; d.querySelector(".dd-body").innerHTML = `<p class="mtitle">${T.tag} ${T.title}</p>` + markBlock(id) + `<p class="source">${T.source}</p>`; }
}, true);
document.addEventListener("scroll", e => {
  const b = e.target; if (!b.classList || !b.classList.contains("mk-text")) return;
  const d = b.closest("details.textdd"); if (d && DD[d.dataset.dd]) DD[d.dataset.dd].scroll = b.scrollTop;
}, true);
document.addEventListener("input", e => {
  const t = e.target;
  if (t.matches("textarea[data-id]")) { const id = t.dataset.id; store.set("w:" + id, t.value);
    const b = document.querySelector(`[data-sol="${id}"]`); if (b && t.value.trim().length >= needLen(id)) b.disabled = false;
    const sv = document.getElementById("sv-" + id); sv.textContent = "Gespeichert"; clearTimeout(sv._t); sv._t = setTimeout(() => sv.textContent = "", 1500);
    const sm = document.getElementById("summary"); if (sm) sm.innerHTML = summaryHtml(); }
  if (t.matches("textarea[data-note]")) store.set("n:" + t.dataset.note, t.value);
  if (t.matches("textarea[data-mnote]")) { const id = t.dataset.mnote, nt = store.get("mn:" + id, {}); if (t.value.trim()) nt[t.dataset.l] = t.value; else delete nt[t.dataset.l]; store.set("mn:" + id, nt); refreshMarks(id, t); }
  if (t.id === "quot") { store.set("quot", +t.value); updateQuot(); }
  if (t.id === "jg") { store.set("jahrgang", +t.value); updateJg(); }
});
document.addEventListener("change", e => {
  const t = e.target; if (!t.dataset.ck) return;
  const id = t.dataset.ck, d = new Set(store.get("c:" + id, [])); t.checked ? d.add(+t.dataset.i) : d.delete(+t.dataset.i); store.set("c:" + id, [...d]);
});

/* Wischen zwischen Stationen (nicht in Eingaben, Reglern, Texten zum Markieren) */
let sw = null;
main.addEventListener("touchstart", e => {
  if (e.touches.length !== 1) return;
  if (e.target.closest("input,textarea,select,.tbl-wrap,details[open] .tip-body,svg,.seg,.mk-text,.mk-tools")) { sw = null; return; }
  sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
}, { passive: true });
main.addEventListener("touchend", e => {
  if (!sw) return; const dx = e.changedTouches[0].clientX - sw.x, dy = e.changedTouches[0].clientY - sw.y;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - sw.t < 800) go(cur + (dx < 0 ? 1 : -1));
  sw = null;
}, { passive: true });
document.addEventListener("keydown", e => {
  if (e.target.closest("input,textarea")) return;
  if (e.key === "ArrowRight" && !e.altKey) go(cur + 1); if (e.key === "ArrowLeft" && !e.altKey) go(cur - 1);
});

go(cur);
