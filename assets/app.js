{
// ── Einstellungen für den Livegang ─────────────────────────────
// endpoint: Adresse, die das Formular als JSON per POST annimmt.
// mail: öffentliche Kontaktadresse. Ohne endpoint übergibt das Formular an das Mailprogramm.
const CONFIG = { endpoint: '', mail: '' };
// Preise kommen aus build.py, damit Texte und Rechner immer übereinstimmen.
const PR = {"launch": 1190, "audit": 2990, "adv": 7490, "monitor": 349, "protect": 749, "managed": 1990, "fixS": 690, "fixM": 1490, "fixL": 3490, "retest": 390, "pilotL": 690, "pilotA": 1790};
const SINGLE = false;
const mem = {}, put = (k, v) => { mem[k] = v; try { sessionStorage.setItem('rb-' + k, v); } catch {} }, take = k => { let v = mem[k]; try { v = v || sessionStorage.getItem('rb-' + k); sessionStorage.removeItem('rb-' + k); } catch {} delete mem[k]; return v; };

function init() {
const EN = document.documentElement.lang === 'en', L = (d, e) => EN ? e : d;
const $ = i => document.getElementById(i), all = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const eur = n => EN ? '€' + n.toLocaleString('en-GB') : n.toLocaleString('de-DE') + ' €';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const roving = (tabs, pick) => tabs.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const s = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (s) { const k = (i + s + tabs.length) % tabs.length; pick(k); tabs[k].focus(); } }; });

// ── Seiten und Menü ────────────────────────────────────────────
const menu = on => { $('nav').classList.toggle('on', on); $('mb').setAttribute('aria-expanded', on); $('mb').textContent = on ? L('Schließen', 'Close') : L('Menü', 'Menu'); };
$('mb').onclick = () => menu(!$('nav').classList.contains('on'));
document.onkeydown = e => { if (e.key === 'Escape') menu(false); };
all('[data-mail]').forEach(a => { if (CONFIG.mail) { a.href = 'mailto:' + CONFIG.mail; a.textContent = CONFIG.mail; } else a.textContent = L('(Adresse noch einzutragen)', '(address to be added)'); });
let prefill = () => {};
if (SINGLE) {
  const T = {}, NOCTA = ['anfrage', 'impressum', 'datenschutz', 'meldeweg', 'selbsttest'];
  const show = start => {
    let p = location.hash.slice(1); if (p === 'inhalt') return $('inhalt').focus();
    if (!T[p]) p = 'start';
    all('.page').forEach(s => s.hidden = s.dataset.p !== p);
    all('nav a:not([data-lang])').forEach(a => a.hash === '#' + p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('cta').hidden = NOCTA.includes(p); document.title = T[p][EN ? 1 : 0]; menu(false);
    if (p === 'anfrage') prefill();
    if (start !== true) { scrollTo(0, 0); $('inhalt').focus({preventScroll: true}); }
  };
  window.onhashchange = show; queueMicrotask(() => show(true));
} else queueMicrotask(() => prefill());
all('[data-pre]').forEach(a => a.addEventListener('click', () => put('art', a.dataset.pre)));

// ── Hero: Farbeindringprüfung ──────────────────────────────────
if ($('plate')) {
  const box = $('plate'), cv = $('cv'), x = cv.getContext('2d');
  const mk = () => document.createElement('canvas'), M = mk(), A = mk(), B = mk(), T = mk();
  const P = [
    {x:.30,y:.13,t:L('Admin-Seite nur ausgeblendet','Admin page is only hidden'),s:L('Adresse eintippen genügt','Typing the address is enough')},
    {x:.05,y:.47,t:L('Geheimer Schlüssel im Seitencode','Secret key in the page source'),s:L('Lesbar für jeden Besucher','Readable by every visitor')},
    {x:.58,y:.36,t:L('Kundentabelle ohne Zugriffsregel','Customer table has no access rule'),s:L('2.911 Datensätze offen','2,911 records exposed')},
    {x:.50,y:.72,t:L('Preis kommt aus dem Browser','Price comes from the browser'),s:L('Tagesmiete auf 1 € gesetzt','Day rental set to €1')}];
  $('pins').innerHTML = P.map(p => `<div class="pin" style="left:${p.x*100}%;top:${p.y*100}%">${p.t}<small>${p.s}</small></div>`).join('');
  const pins = [...$('pins').children];
  let W, H, d, bleed = 0, run = 0, cover = [];
  const crack = () => {
    const r = rng(77), segs = [], walk = (px, py, a, len, w, dep) => {
      while (len > 0 && w > .25) {
        const l = 7 + r() * 20, na = a + (r() - .5) * 1.5, nx = px + Math.cos(na) * l, ny = py + Math.sin(na) * l;
        segs.push([px, py, nx, ny, w]); px = nx; py = ny; len -= l; w *= .985; a += (r() - .5) * .22;
        if (dep < 3 && r() < .16) walk(px, py, a + (r() < .5 ? -1 : 1) * (.5 + r() * .8), len * (.25 + r() * .35), w * .6, dep + 1);
      }
    };
    walk(-5, H * .30, .22, W * 1.25, 4.2, 0); walk(W * .42, -5, 1.25, H * 1.2, 3.4, 0); walk(W + 5, H * .62, 3.0, W * .8, 3.2, 0); walk(W * .1, H + 5, -1.0, H * .6, 2.6, 1);
    [[A, 1, 0], [B, 2.1, 9]].forEach(([c, k, blur]) => {
      const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.strokeStyle = '#d6063f'; g.lineCap = 'round';
      if (blur) { g.globalAlpha = .1; segs.forEach(s => { g.lineWidth = s[4] * 7; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); }); g.globalAlpha = 1; }
      segs.forEach(s => { g.lineWidth = s[4] * k * (.7 + r() * .6); g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); });
    });
  };
  const paint = () => {
    const t = T.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, T.width, T.height);
    t.fillStyle = 'rgba(255,255,255,.86)'; t.fillRect(0, 0, T.width, T.height); t.drawImage(A, 0, 0); t.globalAlpha = bleed; t.drawImage(B, 0, 0); t.globalAlpha = 1;
    t.globalCompositeOperation = 'destination-in'; t.drawImage(M, 0, 0);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(T, 0, 0);
  };
  const spray = (px, py) => {
    const g = M.getContext('2d'), R = Math.max(70, W * .15); g.setTransform(d, 0, 0, d, 0, 0);
    const q = g.createRadialGradient(px, py, R * .25, px, py, R); q.addColorStop(0, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(px - R, py - R, 2 * R, 2 * R);
    P.forEach((p, i) => { if (Math.hypot(p.x * W + 60 - px, p.y * H + 20 - py) < R * .75) pins[i].classList.add('on'); });
  };
  const loop = () => { bleed = Math.min(1, bleed + .012); paint(); run = bleed < 1 ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!run) run = requestAnimationFrame(loop); };
  const full = () => { cover = 'all'; const g = M.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, M.width, M.height); pins.forEach(p => p.classList.add('on')); if (calm) bleed = 1; kick(); };
  const wipe = () => { cover = []; bleed = 0; M.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); M.getContext('2d').clearRect(0, 0, M.width, M.height); pins.forEach(p => p.classList.remove('on')); paint(); };
  const at = (u, v) => { if (cover !== 'all') cover.push([u, v]); spray(u * W, v * H); if (bleed > .7) bleed = .7; kick(); };
  let sweep = 0;
  const auto = () => { let i = 0; const N = 46; const st = () => { const k = i / N; at(.02 + k * .56, .32 + Math.sin(k * 15) * .3); if (++i <= N) sweep = requestAnimationFrame(st); }; if (calm) full(); else st(); };
  const size = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || (w === W && h === H)) return;
    const fresh = !W; W = w; H = h; d = Math.min(2, devicePixelRatio || 1);
    [cv, M, A, B, T].forEach(c => { c.width = W * d; c.height = H * d; }); crack();
    if (fresh) auto(); else if (cover === 'all') full(); else { cover.forEach(c => spray(c[0] * W, c[1] * H)); paint(); }
  };
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); at((e.clientX - r.left) / W, (e.clientY - r.top) / H); });
  box.addEventListener('pointerdown', e => { const r = box.getBoundingClientRect(); at((e.clientX - r.left) / W, (e.clientY - r.top) / H); });
  $('all').onclick = () => { cancelAnimationFrame(sweep); full(); }; $('wipe').onclick = () => { cancelAnimationFrame(sweep); wipe(); };
  const ro = new ResizeObserver(size); ro.observe(box);
}

// ── 1.645 Punkte ───────────────────────────────────────────────
if ($('dots')) {
  const c = $('dots'), r = rng(4242), ix = [...Array(1645).keys()];
  for (let i = 1644; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; }
  const hot = new Set(ix.slice(0, 170));
  let last = 0;
  const draw = () => {
    const w = c.clientWidth; if (!w || w === last) return; last = w;
    const n = w > 900 ? 70 : w > 560 ? 47 : 35, s = w / n, h = Math.ceil(1645 / n) * s, d = Math.min(2, devicePixelRatio || 1);
    c.width = w * d; c.height = h * d; c.style.height = h + 'px';
    const g = c.getContext('2d'); g.scale(d, d);
    for (let i = 0; i < 1645; i++) { const q = hot.has(i); g.fillStyle = q ? '#d6063f' : '#f3cdd7'; g.beginPath(); g.arc((i % n + .5) * s, (Math.floor(i / n) + .5) * s, s * (q ? .44 : .26), 0, 7); g.fill(); }
  };
  const ro2 = new ResizeObserver(draw); ro2.observe(c);
}


// ── Vier Lücken ────────────────────────────────────────────────
if ($('gt')) {
  const G = [
    [L('Kundenliste', 'Customer list'), L('Jeder darf alles lesen', 'Anyone may read everything'), L('Die Regel heißt „Zugriff erlaubt, wenn wahr“. Wahr ist immer. Die App zeigt trotzdem nur eigene Buchungen an, darum merkt es keiner.', 'The rule says “allow access if true”. True is always true. The app still shows users only their own bookings, so nobody notices.'), L('Wer die Datenbank direkt fragt, bekommt alle Kunden. Dafür reicht ein Browser.', 'Ask the database directly and you get every customer. A browser is all it takes.'),
     L('create policy "lesen" on kunden\n  for select using (true);', 'create policy "read" on customers\n  for select using (true);'), L('create policy "nur eigene" on kunden\n  for select to authenticated\n  using (auth.uid() = nutzer_id);', 'create policy "own rows only" on customers\n  for select to authenticated\n  using (auth.uid() = user_id);')],
    [L('Schlüssel', 'Keys'), L('Der Generalschlüssel liegt auf der Fußmatte', 'The master key is on the doormat'), L('Alles, was mit VITE_ beginnt, landet im Code, den jeder Besucher herunterlädt. Die KI nimmt den Namen, weil es dann funktioniert.', 'Anything starting with VITE_ ends up in code every visitor downloads. The AI picks that name because it makes things work.'), L('Mit diesem Schlüssel gelten die Regeln der Datenbank nicht mehr. Lesen, ändern, löschen: alles offen.', 'With this key, the database rules no longer apply. Read, change, delete: all open.'),
     '// .env\nVITE_SUPABASE_SERVICE_ROLE_KEY=...', L('// .env, nur auf dem Server\nSUPABASE_SERVICE_ROLE_KEY=...\n\n// alter Schlüssel: sofort ersetzen', '// .env, server only\nSUPABASE_SERVICE_ROLE_KEY=...\n\n// old key: replace immediately')],
    [L('Preis', 'Price'), L('Der Kunde schreibt sein Preisschild selbst', 'Customers write their own price tag'), L('Der Betrag kommt aus dem Browser und wird ungeprüft an den Zahlungsanbieter gereicht. Im Test stimmt er immer, weil Sie ehrlich sind.', 'The amount comes from the browser and goes to the payment provider unchecked. In tests it’s always right, because you’re honest.'), L('Jahrespaket für einen Euro. Die Zahlung geht durch, die Bestellung auch.', 'A yearly plan for one euro. The payment goes through, and so does the order.'),
     L('const { preis } = await req.json();\nawait bezahlen({ betrag: preis });', 'const { price } = await req.json();\nawait charge({ amount: price });'), L('const { produktId } = await req.json();\nconst p = await produktAusDb(produktId);\nawait bezahlen({ betrag: p.preis });', 'const { productId } = await req.json();\nconst p = await productFromDb(productId);\nawait charge({ amount: p.price });')],
    ['Admin', L('Der Knopf ist weg, die Tür steht offen', 'The button is gone, the door is open'), L('Der Admin-Knopf wird für normale Nutzer ausgeblendet. Die Funktion dahinter antwortet weiterhin jedem, der sie direkt aufruft.', 'The admin button is hidden from regular users. The function behind it still answers anyone who calls it directly.'), L('Ein angemeldeter Testnutzer löscht Konten, ohne den Knopf je gesehen zu haben.', 'A logged-in test user deletes accounts without ever having seen the button.'),
     L("{user.role === 'admin' &&\n  <LoeschKnopf />}", "{user.role === 'admin' &&\n  <DeleteButton />}"), L('// auf dem Server, vor jeder Aktion\nconst user = await sitzung(req);\nif (!(await istAdmin(user.id)))\n  return verboten();', '// on the server, before every action\nconst user = await session(req);\nif (!(await isAdmin(user.id)))\n  return forbidden();')]];
  $('gt').innerHTML = G.map((g, i) => `<button role="tab" id="gt${i}" aria-controls="gp">${g[0]}</button>`).join('');
  const tabs = [...$('gt').children];
  const pick = i => { tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); const g = G[i]; $('gp').setAttribute('aria-labelledby', 'gt' + i);
    $('gp').innerHTML = `<div class="s"><h3 class="gh">${g[1]}</h3><p>${g[2]}</p><p><b>${L('Folge:', 'Result:')}</b> ${g[3]}</p></div><div class="c"><b>${L('So kommt es aus der KI', 'How the AI wrote it')}</b><pre>${esc(g[4])}</pre><b>${L('So gehört es', 'How it should be')}</b><pre class="x">${esc(g[5])}</pre></div>`; };
  roving(tabs, pick); pick(0);
}

// ── Preisfinder ────────────────────────────────────────────────
if ($('cf')) {
  const N = {1: 'Launch Review', 2: 'Security Audit', 3: 'Advanced Assessment'}, P = {1: PR.launch, 2: PR.audit, 3: PR.adv}, PI = {1: PR.pilotL, 2: PR.pilotA};
  const W = {1: L('Bericht in 3 bis 5 Werktagen', 'Report in 3 to 5 working days'), 2: L('Bericht in 5 bis 10 Werktagen', 'Report in 5 to 10 working days'), 3: L('Termin nach Umfang', 'Schedule depends on scope')};
  const TX = {1: L('Mehr brauchen Sie dafür nicht. Kommen Zahlungen oder Firmenkunden dazu, wächst die Prüfung mit.', 'You don’t need more than this. If payments or business customers come along, the review grows with them.'), 2: L('Hier entscheidet, ob Rechte und Trennung halten. Das prüft man von Hand.', 'What matters here is whether permissions and separation hold. That takes hands-on testing.'), 3: L('Diesen Umfang legen wir gemeinsam fest und holen einen Senior-Spezialisten dazu.', 'We define this scope together and bring in a senior specialist.')};
  let text = '';
  const upd = () => {
    const on = all('#cf input').filter(b => b.checked), r = +$('c-rollen').value, lv = Math.max(1, r > 3 ? 3 : r === 3 ? 2 : 1, ...on.map(b => +b.dataset.l));
    const name = b => b.nextElementSibling.firstChild.textContent.trim();
    const why = on.filter(b => +b.dataset.l === lv && lv > 1).map(name);
    if (r === 3 && lv === 2) why.unshift(L('Drei Nutzerrollen', 'Three user roles'));
    if (r > 3 && lv === 3) why.unshift(L('Mehr als drei Nutzerrollen', 'More than three user roles'));
    $('o-n').textContent = N[lv]; $('o-p').textContent = (lv === 3 ? L('ab ', 'from ') : '') + eur(P[lv]); $('o-w').textContent = W[lv]; $('o-t').textContent = TX[lv];
    $('o-i').innerHTML = why.map(w => '<li>' + esc(w) + '</li>').join('');
    $('o-pi').textContent = PI[lv] ? L('Für die ersten fünf Pilotkunden: ', 'For the first five pilot clients: ') + eur(PI[lv]) + '.' : L('Der endgültige Preis steht im Angebot, vor jeder Arbeit.', 'The final price is in the offer, before any work starts.');
    text = L('Ergebnis Preisfinder: ', 'Price finder result: ') + N[lv] + ', ' + $('o-p').textContent + '. ' + $('c-rollen').selectedOptions[0].textContent + (on.length ? '; ' + on.map(name).join('; ') : '') + '.\n\n';
  };
  $('cf').addEventListener('change', upd); upd(); $('o-go').addEventListener('click', () => put('text', text));
}

// ── Agenturrechner ─────────────────────────────────────────────
if ($('a-n')) {
  const num = n => n.toLocaleString(EN ? 'en-GB' : 'de-DE', {maximumFractionDigits: 1});
  const upd = () => { const n = +$('a-n').value, q = +$('a-q').value, m = +$('a-m').value, k = n * q / 100, a = Math.round(k * PR[$('a-p').value]), b = m * PR[$('a-w').value];
    $('a-no').textContent = n; $('a-qo').textContent = q + (EN ? '%' : ' %'); $('a-mo').textContent = m; $('a-o').textContent = eur(a + b);
    $('a-d').textContent = L(`${eur(a)} aus ${num(k)} ${k === 1 ? 'Prüfung' : 'Prüfungen'}, ${eur(b)} wiederkehrend aus Betreuung.`, `${eur(a)} from ${num(k)} ${k === 1 ? 'review' : 'reviews'}, ${eur(b)} recurring from ongoing care.`); };
  ['a-n', 'a-q', 'a-m', 'a-p', 'a-w'].forEach(i => $(i).addEventListener('input', upd)); upd();
}

// ── Sicherheitspass ────────────────────────────────────────────
if ($('rt')) {
  const S = [[L('Kritisch', 'Critical'), '#d6063f'], [L('Hoch', 'High'), '#8f0a30'], [L('Mittel', 'Medium'), '#5c2a39'], [L('Niedrig', 'Low'), '#80666d']];
  const A = [[L('Login und Konten', 'Login and accounts'), 10], [L('Datenbank', 'Database'), 8], [L('Schnittstellen', 'APIs'), 9], [L('Server', 'Servers'), 7], [L('Bibliotheken', 'Libraries'), 12]];
  const F = [
    [0, 1, L('Kundentabelle ohne Anmeldung lesbar', 'Customer table readable without login'), L('Die Leseregel der Tabelle „kunden“ gilt für jeden. Eine Anfrage mit dem öffentlichen Schlüssel liefert alle Zeilen.', 'The read rule on the “customers” table applies to everyone. One request with the public key returns every row.'), L('2.911 Namen, Adressen und Telefonnummern liegen offen. Ein Abruf durch Fremde kann ein meldepflichtiger Vorfall sein.', '2,911 names, addresses and phone numbers are exposed. If a stranger fetches them, it may be a reportable incident.'), L('Leseregel auf eigene Datensätze begrenzen, Zugriffsprotokolle rückwirkend auswerten.', 'Limit the read rule to a user’s own records and review past access logs.')],
    [0, 2, L('Mietpreis kommt aus dem Browser', 'Rental price comes from the browser'), L('Die Buchungsschnittstelle übernimmt den Betrag aus der Anfrage. Eine Tagesmiete ließ sich für 1 € bezahlen.', 'The booking API accepts the amount from the request. A day’s rental could be paid for with €1.'), L('Buchungen zum Wunschpreis, die in der Buchhaltung korrekt aussehen.', 'Bookings at any price, which look correct in the accounts.'), L('Preis auf dem Server aus Boot und Dauer berechnen.', 'Calculate the price on the server from boat and duration.')],
    [1, 1, L('Ausweisfotos über erratbare Adressen abrufbar', 'ID photos available at guessable addresses'), L('Der Speicher für Kautionsnachweise ist öffentlich, die Dateinamen sind fortlaufend nummeriert.', 'The storage for deposit documents is public and files are numbered in sequence.'), L('Ausweisdaten eignen sich für Identitätsbetrug.', 'ID data lends itself to identity fraud.'), L('Speicher schließen, zeitlich begrenzte Links ausgeben, alte Fotos löschen.', 'Close the storage, issue time-limited links, delete old photos.')],
    [1, 2, L('Fremde Buchungen stornierbar', 'Other people’s bookings can be cancelled'), L('Die Stornierung prüft, ob jemand angemeldet ist, aber nicht, wem die Buchung gehört.', 'Cancellation checks that someone is logged in but not whose booking it is.'), L('Ein einziges Konto kann einen ganzen Sommertag absagen.', 'A single account could cancel an entire summer’s day.'), L('Eigentümer der Buchung vor jeder Änderung prüfen.', 'Check the booking’s owner before every change.')],
    [1, 4, L('PDF-Bibliothek mit bekannter Schwachstelle', 'PDF library with a known vulnerability'), L('Die eingesetzte Version führt beim Erzeugen von Rechnungen fremden Code aus, wenn Namen präpariert sind.', 'When creating invoices, the installed version executes foreign code if a name has been crafted for it.'), L('Möglicher Zugriff auf den Server.', 'Possible access to the server.'), L('Auf die korrigierte Version aktualisieren, Eingaben bereinigen.', 'Update to the fixed version and sanitise input.')],
    [2, 0, L('Unbegrenzte Anmeldeversuche', 'Unlimited login attempts'), L('Nach 500 falschen Passwörtern antwortet die Anmeldung unverändert.', 'After 500 wrong passwords the login still responds as before.'), L('Schwache Passwörter lassen sich durchprobieren.', 'Weak passwords can be guessed by trial.'), L('Versuche je Konto und Herkunft begrenzen.', 'Limit attempts per account and origin.')],
    [2, 1, L('Mitarbeitende sehen Notizen aller Standorte', 'Staff can see notes from every location'), L('Die Regel unterscheidet Rollen, aber keine Standorte.', 'The rule distinguishes roles but not locations.'), L('Interne Vermerke verlassen den Kreis, für den sie gedacht sind.', 'Internal notes reach people they weren’t meant for.'), L('Standort in die Zugriffsregel aufnehmen.', 'Add location to the access rule.')],
    [2, 2, L('Schnittstelle liefert mehr, als die App zeigt', 'API returns more than the app shows'), L('Die Bootsliste enthält Einkaufspreise und interne Kommentare.', 'The boat list contains purchase prices and internal comments.'), L('Wettbewerber lesen die Kalkulation mit.', 'Competitors can read the margins.'), L('Nur benötigte Felder ausgeben.', 'Return only the fields that are needed.')],
    [2, 4, L('Zwei Pakete ohne Pflege seit Jahren', 'Two packages unmaintained for years'), L('Kalender und Bildbearbeitung erhalten keine Updates mehr.', 'Calendar and image editing no longer receive updates.'), L('Künftige Lücken bleiben offen.', 'Future vulnerabilities will stay open.'), L('Durch gepflegte Alternativen ersetzen.', 'Replace with maintained alternatives.')],
    [3, 0, L('Sitzung bleibt nach Passwortwechsel aktiv', 'Sessions survive a password change'), L('Andere Geräte bleiben angemeldet.', 'Other devices stay logged in.'), L('Wer schon drin ist, bleibt drin.', 'Whoever is already in stays in.'), L('Bei Passwortwechsel alle Sitzungen beenden.', 'End all sessions when the password changes.')],
    [3, 3, L('Alte Testumgebung erreichbar', 'Old test environment still reachable'), L('Eine Vorschauversion vom Frühjahr läuft weiter, mit Spieldaten.', 'A preview version from spring is still running, with dummy data.'), L('Zusätzliche Angriffsfläche ohne Nutzen.', 'Extra attack surface with no benefit.'), L('Abschalten.', 'Switch it off.')],
    [3, 4, L('Lizenzhinweise fehlen', 'Licence notices missing'), L('Drei Bibliotheken verlangen die Nennung ihrer Urheber.', 'Three libraries require attribution.'), L('Formaler Verstoß, der bei Käufern oder Investoren auffällt.', 'A formal breach that buyers or investors will notice.'), L('Hinweisseite ergänzen, Stückliste (SBOM) pflegen.', 'Add a notice page and maintain the bill of materials (SBOM).')]];
  const later = [8, 9, 10, 11], every = F.map((_, i) => i), dev = L('Entwickler des Verleihs', 'the rental’s developers');
  const V = [
    {n: 'v1.8.0', s: L('Erste Prüfung', 'First review'), open: every, h: L('So nicht freigeben', 'Don’t release this'), t: L('Wer die Adresse der Datenbank kennt, liest alle 2.911 Kunden mit. Die zwei kritischen Befunde gehören heute geschlossen.', 'Anyone who knows the database address can read all 2,911 customers. The two critical findings need closing today.'), by: L('noch offen', 'still open')},
    {n: 'v1.8.2', s: L('Nach der Reparatur', 'After the repair'), open: later, h: L('Freigabe mit offenen Punkten', 'Release with open items'), t: L('Acht Befunde sind behoben, jeder wurde noch einmal versucht. Vier weniger dringende bleiben sichtbar offen.', 'Eight findings are fixed, and each was tried again. Four less urgent ones remain visibly open.'), by: dev},
    {n: 'v1.9.0', s: L('Neue KI-Funktion', 'New AI feature'), open: later, stale: [2, 4], h: L('Nachweis unvollständig', 'Evidence incomplete'), t: L('Ein KI-Assistent beantwortet jetzt Buchungsfragen. Er bringt neue Schnittstellen und Bibliotheken mit, deren alte Prüfung nicht mehr gilt. Login, Datenbank und Server sind unverändert.', 'An AI assistant now answers booking questions. It brings new APIs and libraries, so their earlier checks no longer apply. Login, database and servers are unchanged.'), by: dev}];
  let v = 0, fs = null, fa = null;
  $('rt').innerHTML = V.map((x, i) => `<button role="tab" id="rt${i}" aria-controls="rp">${x.n}<br><span style="font-weight:500">${x.s}</span></button>`).join('');
  const tabs = [...$('rt').children];
  const draw = () => {
    const R = V[v], open = R.open.map(i => F[i]), done = every.filter(i => !R.open.includes(i)).map(i => F[i]);
    tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === v); b.tabIndex = k === v ? 0 : -1; }); $('rp').setAttribute('aria-labelledby', 'rt' + v);
    $('v-h').textContent = R.h; $('v-t').textContent = R.t;
    $('v-d').innerHTML = [['App', L('Kahnfahrt, Buchungssystem', 'Rowhouse, booking system')], ['Version', R.n], [L('Prüfung', 'Review'), 'Security Audit'], [L('Geprüft von', 'Reviewed by'), 'Redbleed'], [L('Repariert von', 'Repaired by'), R.by], [L('Stückliste', 'SBOM'), v === 2 ? L('155 Teile, 3 neu', '155 components, 3 new') : L('152 Teile erfasst', '152 components listed')]].map(d => `<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('');
    $('sev').innerHTML = S.map((s, i) => `<button data-i="${i}" aria-pressed="${i === fs}" style="background:${s[1]}"><b>${open.filter(f => f[0] === i).length}</b>${s[0]}</button>`).join('');
    const tag = t => `<em class="st" style="font-style:normal">${t}</em>`;
    $('ar').innerHTML = A.map((a, i) => { const bad = open.filter(f => f[1] === i).length, ok = a[1] - bad, st = R.stale && R.stale.includes(i); return `<button data-i="${i}" aria-pressed="${i === fa}"><span><em style="font-style:normal">${a[0]}</em>${st ? tag(L('erneut prüfen', 're-check')) : L(`${ok} von ${a[1]}`, `${ok} of ${a[1]}`)}</span><i style="--v:${st ? 0 : ok / a[1] * 100}%;--c:${bad > 2 ? 'var(--red)' : 'var(--ink)'}"></i></button>`; }).join('') + (R.stale ? `<button disabled style="cursor:default"><span><em style="font-style:normal">${L('KI-Funktion', 'AI feature')}</em>${tag(L('noch nicht geprüft', 'not yet reviewed'))}</span><i style="--v:0%"></i></button>` : '');
    const X = open.filter(f => (fs === null || f[0] === fs) && (fa === null || f[1] === fa));
    $('fh').textContent = (X.length === 1 ? L('1 offener Befund', '1 open finding') : X.length + L(' offene Befunde', ' open findings')) + (fs !== null ? ', ' + S[fs][0].toLowerCase() : '') + (fa !== null ? ', ' + A[fa][0] : ''); $('fr').hidden = fs === null && fa === null;
    $('fi').innerHTML = X.map((f, i) => `<details${i ? '' : ' open'}><summary><span class="tag" style="background:${S[f[0]][1]}">${S[f[0]][0]}</span><span>${f[2]}</span></summary><dl><div><dt>${L('Was wir gesehen haben', 'What we saw')}</dt><dd>${f[3]}</dd></div><div><dt>${L('Was es bedeutet', 'What it means')}</dt><dd>${f[4]}</dd></div><div><dt>${L('Was zu tun ist', 'What to do')}</dt><dd>${f[5]}</dd></div><div><dt>${L('Stand', 'Status')}</dt><dd>${L('Von Hand nachgestellt und bestätigt, offen in ', 'Reproduced by hand and confirmed, open in ')}${R.n}</dd></div></dl></details>`).join('') || `<p style="padding:20px 0">${L('Hier ist nichts offen.', 'Nothing open here.')}</p>`;
    $('fx').innerHTML = done.length ? `<h3 style="margin-top:32px">${L('Behoben, nachgeprüft in v1.8.2', 'Fixed, retested in v1.8.2')}</h3><ul class="fixed">${done.map(f => `<li>${f[2]}</li>`).join('')}</ul>` : '';
  };
  const hit = (box, fn) => $(box).onclick = e => { const b = e.target.closest('button[data-i]'); if (b) { fn(+b.dataset.i); draw(); $(box).querySelector(`[data-i="${b.dataset.i}"]`).focus(); } };
  hit('sev', i => fs = fs === i ? null : i); hit('ar', i => fa = fa === i ? null : i);
  $('fr').onclick = () => { fs = fa = null; draw(); $('fh').tabIndex = -1; $('fh').focus(); };
  roving(tabs, i => { v = i; fs = fa = null; draw(); }); draw();
}

// ── Selbsttest, läuft vollständig lokal ────────────────────────
if ($('code-secret')) {
  const K = L('Kritisch', 'Critical'), H = L('Hoch', 'High'), I = L('Hinweis', 'Note'), C = {[K]: '#d6063f', [H]: '#8f0a30', [I]: '#80666d'};
  const amt = [L('Betrag kommt aus der Anfrage', 'Amount comes from the request'), L('Preis auf dem Server aus der Datenbank holen.', 'Fetch the price from the database on the server.')];
  const RU = [
    [/\bsk_live_\w{8,}/g, K, L('Geheimer Stripe-Schlüssel', 'Secret Stripe key'), L('Damit lassen sich Zahlungen auslösen und Kundendaten abrufen. Bei Stripe ersetzen und nur auf dem Server ablegen.', 'It can trigger payments and fetch customer data. Replace it at Stripe and keep it on the server only.'), 1],
    [/\bsb_secret_\w{6,}/g, K, L('Geheimer Supabase-Schlüssel', 'Secret Supabase key'), L('Umgeht alle Zugriffsregeln. Sofort ersetzen.', 'Bypasses every access rule. Replace immediately.'), 1],
    [/\bsk-(?:ant-|proj-)?[\w-]{20,}/g, K, L('Schlüssel eines KI-Anbieters', 'AI provider key'), L('Fremde rechnen auf Ihre Kosten. Ersetzen und Ausgabelimit setzen.', 'Strangers can run up your bill. Replace it and set a spending limit.'), 1],
    [/\bAKIA[0-9A-Z]{16}\b/g, K, L('AWS-Zugangsschlüssel', 'AWS access key'), L('Zugriff auf Ihre Cloud. Deaktivieren und Protokolle prüfen.', 'Access to your cloud. Deactivate it and check the logs.'), 1],
    [/\bgh[pousr]_\w{20,}|\bgithub_pat_\w{20,}/g, K, L('GitHub-Token', 'GitHub token'), L('Öffnet Ihren Quellcode. Bei GitHub widerrufen.', 'Opens your source code. Revoke it at GitHub.'), 1],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, K, L('Privater Schlüssel', 'Private key'), L('Gilt ab jetzt als bekannt. Neu erzeugen.', 'Consider it known. Generate a new one.')],
    [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:@'"]+:[^\s@'"]+@[^\s'"]+/g, K, L('Datenbank-Adresse mit Passwort', 'Database address with password'), L('Passwort ändern und aus dem Code entfernen.', 'Change the password and remove it from the code.'), 1],
    [/\b(?:VITE|NEXT_PUBLIC|REACT_APP|EXPO_PUBLIC|PUBLIC)_\w*(?:SECRET|SERVICE_ROLE|PRIVATE)\w*/g, K, L('Geheimnis mit öffentlichem Präfix', 'Secret with a public prefix'), L('Variablen mit diesem Präfix werden an jeden Browser ausgeliefert. Präfix entfernen, Wert austauschen.', 'Variables with this prefix ship to every browser. Remove the prefix and replace the value.')],
    [/disable\s+row\s+level\s+security/gi, K, L('Zugriffsschutz ausgeschaltet', 'Row security switched off'), L('Die Tabelle steht ohne Regeln da. Wieder einschalten und Regeln anlegen.', 'The table has no rules. Switch it back on and add some.')],
    [/with\s+check\s*\(\s*true\s*\)/gi, K, L('Jeder darf schreiben', 'Anyone can write'), L('Die Regel lässt jede Eingabe durch. An die Nutzerkennung binden.', 'The rule accepts any input. Tie it to the user ID.')],
    [/using\s*\(\s*true\s*\)/gi, H, L('Regel winkt jeden durch', 'Rule waves everyone through'), L('Nur für wirklich öffentliche Inhalte richtig. Bei Kundendaten an die Nutzerkennung binden.', 'Right only for truly public content. For customer data, tie it to the user ID.')],
    [/(?:user_metadata|raw_user_meta_data)\b[^\n]{0,40}(?:role|admin)/gi, K, L('Rolle steht in Daten, die der Nutzer selbst ändern kann', 'Role stored where users can edit it'), L('Rollen gehören in eine eigene Tabelle oder in app_metadata.', 'Roles belong in their own table or in app_metadata.')],
    [/\beval\s*\(|new\s+Function\s*\(/g, H, L('Text wird als Code ausgeführt', 'Text is executed as code'), L('Fast immer vermeidbar. Gelangt eine Eingabe hierher, übernimmt sie die Seite.', 'Almost always avoidable. If user input gets here, it takes over the page.')],
    [/dangerouslySetInnerHTML|\.innerHTML\s*\+?=(?!=)/g, H, L('Inhalt wird ungeprüft als HTML eingesetzt', 'Content inserted as raw HTML'), L('Kommt der Inhalt von Nutzern, bringen sie eigenen Code mit. Bereinigen oder als Text ausgeben.', 'If it comes from users, they can bring their own code. Sanitise it or output as text.')],
    [/`\s*(?:select|insert|update|delete)\b[^`]*\$\{/gi, H, L('Eingabe direkt in der Datenbankabfrage', 'Input placed directly in a database query'), L('Parameter verwenden statt Text zusammenzusetzen, sonst schreibt der Nutzer die Abfrage mit.', 'Use parameters instead of joining text, or users get to co-write your query.')],
    [/rejectUnauthorized\s*:\s*false|verify\s*=\s*False/g, H, L('Zertifikatsprüfung abgeschaltet', 'Certificate check disabled'), L('Verbindungen lassen sich mitlesen. Prüfung wieder einschalten.', 'Connections can be intercepted. Turn it back on.')],
    [/Access-Control-Allow-Origin['"]?\s*[:,]\s*['"]\*|origin\s*:\s*['"]\*['"]/g, I, L('Jede Website darf zugreifen', 'Any website may connect'), L('Bei öffentlichen Daten in Ordnung, sonst auf eigene Adressen begrenzen.', 'Fine for public data. Otherwise limit it to your own addresses.')],
    [/\b(?:price|preis|amount|betrag|total)\b[^\n;]{0,40}(?:req\.body|await\s+req(?:uest)?\.json)/gi, H, ...amt],
    [/\{[^}\n]*\b(?:price|preis|amount|betrag)\b[^}\n]*\}\s*=\s*(?:req\.body|await\s+req(?:uest)?\.json)/gi, H, ...amt],
    [/\brole\s*===?\s*['"]admin['"]|\bisAdmin\s*&&/g, I, L('Admin-Prüfung im Code', 'Admin check in the code'), L('Läuft diese Stelle im Browser, ist sie nur Optik. Die Prüfung muss zusätzlich auf dem Server stehen.', 'If this runs in the browser, it’s cosmetic. The check must also exist on the server.')],
    [/\b(?:password|passwort|passwd)\s*[:=]\s*['"][^'"\s]{4,}['"]/gi, H, L('Passwort im Klartext', 'Password in plain text'), L('In eine Umgebungsvariable verschieben und ändern.', 'Move it to an environment variable and change it.'), 1]];
  const demo = [L('-- Beispiel aus einer erfundenen App', '-- example from a made-up app'), L('create table kunden (id uuid, name text, telefon text);', 'create table customers (id uuid, name text, phone text);'), L('alter table buchungen enable row level security;', 'alter table bookings enable row level security;'), L('create policy "lesen" on buchungen for select using (true);', 'create policy "read" on bookings for select using (true);'), '', '# .env', 'VITE_SUPABASE_SERVICE_ROLE_KEY=' + L('hier-stand-der-schluessel', 'the-key-was-here'), 'STRIPE_KEY=sk_' + 'live_' + L('ERFUNDENESBEISPIEL', 'MADEUPEXAMPLE'), '', L('// api/bezahlen.ts', '// api/charge.ts'), L('const { preis } = await req.json();', 'const { price } = await req.json();'), L('await bezahlen({ betrag: preis });', 'await charge({ amount: price });'), '', L('// Seite.tsx', '// Page.tsx'), L("{user.role === 'admin' && <LoeschKnopf />}", "{user.role === 'admin' && <DeleteButton />}")].join('\n');
  const mask = s => s.slice(0, 8) + '•••' + (s.length > 14 ? s.slice(-2) : '');
  const run = () => {
    const src = $('code-secret').value, hits = [], line = i => src.slice(0, i).split('\n').length, seen = new Set();
    const add = (i, sev, t, fix, show) => { const k = line(i) + t; if (!seen.has(k)) { seen.add(k); hits.push({l: line(i), sev, t, fix, show}); } };
    RU.forEach(([re, sev, t, fix, m]) => { for (const x of src.matchAll(re)) add(x.index, sev, t, fix, m ? mask(x[0]) : x[0].replace(/\s+/g, ' ').slice(0, 90)); });
    const nm = s => s.toLowerCase().replace(/"/g, '').replace(/^public\./, ''), safe = new Set([...src.matchAll(/alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?([\w."]+)\s+enable\s+row\s+level\s+security/gi)].map(x => nm(x[1])));
    for (const x of src.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)) if (!safe.has(nm(x[1]))) add(x.index, H, L('Tabelle ohne eingeschalteten Zugriffsschutz', 'Table without row security enabled'), L('In diesem Ausschnitt fehlt „enable row level security“. Bei Supabase ist die Tabelle damit über die Schnittstelle erreichbar, wenn die Rechte es zulassen.', '“enable row level security” is missing in this snippet. On Supabase, that leaves the table reachable through the API if permissions allow.'), x[0]);
    for (const x of src.matchAll(/\beyJ[\w-]{8,}\.([\w-]{8,})\.[\w-]*/g)) {
      let r = ''; try { r = JSON.parse(atob(x[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch {}
      if (r === 'service_role') add(x.index, K, L('Generalschlüssel für Supabase', 'Supabase master key'), L('Umgeht alle Zugriffsregeln. Sofort ersetzen.', 'Bypasses every access rule. Replace immediately.'), mask(x[0]));
      else if (r === 'anon') add(x.index, I, L('Öffentlicher Supabase-Schlüssel', 'Public Supabase key'), L('Darf hier stehen. Entscheidend ist, dass jede Tabelle Zugriffsregeln hat.', 'It’s allowed here. What matters is that every table has access rules.'), mask(x[0]));
      else add(x.index, I, L('Anmelde-Token im Code', 'Login token in the code'), L('Tokens gehören nicht in Dateien. Prüfen, wem er gehört.', 'Tokens don’t belong in files. Find out whose it is.'), mask(x[0]));
    }
    const o = [K, H, I]; hits.sort((a, b) => o.indexOf(a.sev) - o.indexOf(b.sev) || a.l - b.l);
    const k = hits.filter(h => h.sev === K).length;
    $('c-h').textContent = !src.trim() ? L('Code einfügen, Ergebnis lesen', 'Paste code, read the result') : !hits.length ? L('Nichts Offensichtliches', 'Nothing obvious') : (hits.length === 1 ? L('Eine Auffälligkeit', 'One issue') : hits.length + L(' Auffälligkeiten', ' issues')) + (k ? ', ' + k + L(' kritisch', ' critical') : '');
    $('c-out').innerHTML = hits.map(h => `<div class="hit"><h3><span class="tag" style="background:${C[h.sev]}">${h.sev}</span>${esc(h.t)}</h3><code>${L('Zeile', 'Line')} ${h.l}: ${esc(h.show)}</code><p>${esc(h.fix)}</p></div>`).join('') || '<p>' + (src.trim() ? L('In diesem Ausschnitt steht keines der Muster, die wir hier suchen. Versuchen Sie es mit Ihren Datenbankregeln oder der Datei, die Zahlungen auslöst.', 'This snippet contains none of the patterns we look for here. Try your database rules or the file that triggers payments.') : L('Am ergiebigsten sind die Datenbank-Migrationen, die .env-Datei und alles, was mit Zahlungen zu tun hat.', 'Database migrations, the .env file and anything to do with payments tend to be the most revealing.')) + '</p>';
  };
  $('code-secret').value = demo; $('code-secret').addEventListener('input', run);
  $('c-clear').onclick = () => { $('code-secret').value = ''; run(); $('code-secret').focus(); }; $('c-demo').onclick = () => { $('code-secret').value = demo; run(); }; run();
}

// ── Anfrage ────────────────────────────────────────────────────
if ($('form')) {
  const f = $('form'), val = i => $(i).value.trim();
  prefill = () => { const a = take('art'), t = take('text'); if (a && $('r-' + a)) $('r-' + a).checked = true; if (t && (!val('f-text') || /^(Ergebnis Preisfinder|Price finder result)/.test(val('f-text')))) $('f-text').value = t; };
  const rules = {name: () => val('f-name'), mail: () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('f-mail')), text: () => val('f-text'), ok: () => $('f-ok').checked};
  const check = k => { const ok = !!rules[k](), el = $('f-' + k); $('e-' + k).hidden = ok; el.setAttribute('aria-invalid', !ok); el.setAttribute('aria-describedby', 'e-' + k); return ok; };
  Object.keys(rules).forEach(k => $('f-' + k).addEventListener('input', () => { if (!$('e-' + k).hidden) check(k); }));
  const finish = (h, t, m) => { f.hidden = true; $('done').hidden = false; $('d-h').textContent = h; $('d-t').textContent = t; $('d-m').textContent = m; $('d-m').hidden = $('d-b').hidden = !m; $('d-a').hidden = !CONFIG.mail; $('done').focus({preventScroll: true}); scrollTo(0, 0); };
  f.addEventListener('submit', async e => {
    e.preventDefault(); const bad = Object.keys(rules).filter(k => !check(k)); if (bad.length) return $('f-' + bad[0]).focus();
    if (val('f-web')) return;
    let src = mem.utm; try { src = src || sessionStorage.getItem('rb-utm'); } catch {}
    const D = [[L('Anliegen', 'Topic'), f.elements.art.value], ['Name', val('f-name')], [L('E-Mail', 'Email'), val('f-mail')], [L('Firma oder App', 'Company or app'), val('f-url') || L('keine Angabe', 'not given')], [L('Anlass', 'Reason'), val('f-anlass')], [L('Gebaut mit', 'Built with'), val('f-tool')], [L('Herkunft', 'Source'), src]].filter(d => d[1]);
    if (CONFIG.endpoint) {
      const b = f.querySelector('[type=submit]'); b.disabled = true; $('e-net').hidden = true;
      try {
        const r = await fetch(CONFIG.endpoint, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify({...Object.fromEntries(D), email: val('f-mail'), message: val('f-text')})}); if (!r.ok) throw 0;
        const n = val('f-name'), m = val('f-mail'); f.reset(); finish(L('Anfrage gesendet', 'Request sent'), L(`Danke, ${n}. Benjamin Krieg meldet sich unter ${m}.`, `Thank you, ${n}. Benjamin Krieg will get in touch at ${m}.`), '');
      } catch { $('e-net').textContent = L('Die Anfrage kam nicht durch. Ihre Eingaben sind noch da. Bitte versuchen Sie es erneut.', 'Your request didn’t go through. Your entries are still here. Please try again.'); $('e-net').hidden = false; }
      b.disabled = false; return;
    }
    const m = D.map(d => d[0] + ': ' + d[1]).join('\n') + '\n\n' + val('f-text');
    if (CONFIG.mail) $('d-a').href = 'mailto:' + CONFIG.mail + '?subject=' + encodeURIComponent('Redbleed: ' + D[0][1]) + '&body=' + encodeURIComponent(m);
    finish(CONFIG.mail ? L('Noch ein Klick', 'One more click') : L('Vorschau Ihrer Anfrage', 'Preview of your request'), CONFIG.mail ? L('Ihre Anfrage ist fertig formuliert. Schicken Sie sie jetzt per E-Mail an ', 'Your request is ready. Now send it by email to ') + CONFIG.mail + '.' : L('Der Versand ist auf dieser Vorschauseite noch nicht angeschlossen. So kommt Ihre Anfrage bei uns an, sobald die Seite live ist.', 'Sending isn’t connected on this preview site yet. This is how your request will reach us once the site is live.'), m);
  });
  $('d-c').onclick = async () => { try { await navigator.clipboard.writeText($('d-m').textContent); $('d-c').textContent = L('Kopiert', 'Copied'); } catch { $('d-c').textContent = L('Bitte von Hand markieren', 'Please select by hand'); } setTimeout(() => { if ($('d-c')) $('d-c').textContent = L('Text kopieren', 'Copy text'); }, 2500); };
  $('d-r').onclick = () => { $('done').hidden = true; f.hidden = false; $('f-name').focus(); };
}
}

{ const utm = new URLSearchParams(location.search).get('utm_source'); if (utm) put('utm', utm.slice(0, 60)); }
// ── Sprache (nur in der Ein-Datei-Fassung) ─────────────────────
if (SINGLE) {
  const root = document.getElementById('root'), tpl = {de: root.innerHTML, en: document.getElementById('tpl-en').textContent};
  const swap = l => {
    const keep = [...root.querySelectorAll('input,select,textarea')].filter(e => e.id && e.id !== 'code-secret').map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.tagName === 'SELECT' ? e.selectedIndex : e.value]);
    root.innerHTML = tpl[l]; document.documentElement.lang = l;
    keep.forEach(([i, x]) => { const e = document.getElementById(i); if (!e) return; if (/checkbox|radio/.test(e.type)) e.checked = x; else if (e.tagName === 'SELECT') e.selectedIndex = x; else e.value = x; });
    init(); try { localStorage.setItem('rb-lang', l); } catch {}
  };
  document.addEventListener('click', e => { const a = e.target.closest('[data-lang]'); if (a) { e.preventDefault(); const y = scrollY; swap(a.dataset.lang); scrollTo(0, y); } });
  let l = 'de'; try { l = localStorage.getItem('rb-lang') || 'de'; } catch {}
  if (l === 'en') swap('en'); else init();
} else init();
}
