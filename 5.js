const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches, $$ = s => [...document.querySelectorAll(s)];

const io = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('si'); io.unobserve(x.target); } }), { threshold: 0.14 });
$$('.su').forEach(e => io.observe(e));

$$('.card').forEach(c => c.addEventListener('pointermove', e => {
  const b = c.getBoundingClientRect();
  c.style.setProperty('--x', e.clientX - b.left + 'px'); c.style.setProperty('--y', e.clientY - b.top + 'px');
}));

// Piani: la costruzione segue lo scorrimento in modo continuo. Ogni piano scende dall'alto e si posa,
// la «camera» gira attorno alla pila, il puntatore la inclina, un clic su un passo o su un piano porta lì.
const P = document.querySelector('.piani');
if (P) {
  const voci = $$('.voci div'), piani = $$('.pia'), n = voci.length, iso = P.querySelector('.iso'), gruppo = iso.firstElementChild;
  const av = document.createElement('div'); av.className = 'avanz'; av.setAttribute('aria-hidden', 'true'); av.innerHTML = '<span></span><i><b></b></i>'; iso.after(av);
  const meta = () => { const b = P.getBoundingClientRect(); return Math.min(0.9999, Math.max(0, -b.top / (b.height - innerHeight))); };
  const facile = x => 1 - Math.pow(1 - x, 3);
  let q = meta(), mx = 0, my = 0, tx = 0, ty = 0, ultimo = -1, vis = false, giro = 0;
  const disegna = () => {
    const s = q * n, i = Math.min(n - 1, Math.floor(s));
    piani.forEach((e, k) => {
      const f = facile(k ? Math.min(1, Math.max(0, (s - k + 0.6) / 0.6)) : 1);
      e.style.setProperty('--z', ((k - 2) * 56 + (k === i ? 22 : 0) + (1 - f) * 280).toFixed(1) + 'px');
      e.style.setProperty('--o', f.toFixed(3)); e.style.pointerEvents = f > 0.5 ? '' : 'none';
    });
    gruppo.style.setProperty('--rx', (63 - 9 * q + my * 6).toFixed(2) + 'deg');
    gruppo.style.setProperty('--rz', (-62 + 34 * q - mx * 12).toFixed(2) + 'deg');
    iso.style.setProperty('--gl', (0.35 + 0.65 * q).toFixed(3));
    av.lastChild.firstChild.style.transform = 'scaleX(' + q.toFixed(4) + ')';
    if (i === ultimo) return; ultimo = i;
    voci.forEach((e, k) => { e.classList.toggle('on', k === i); e.setAttribute('aria-pressed', k === i); });
    piani.forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('st', k <= i); });
    av.firstChild.textContent = '0' + (i + 1) + ' / 0' + n;
  };
  const passo = () => {
    giro = 0; const m = meta(); q += (m - q) * 0.1; if (Math.abs(m - q) < 0.0004) q = m;
    mx += (tx - mx) * 0.07; my += (ty - my) * 0.07; disegna();
    if (vis && (q !== m || Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002)) giro = requestAnimationFrame(passo);
  };
  const sveglia = () => { if (fermo) { q = meta(); disegna(); } else if (!giro) giro = requestAnimationFrame(passo); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) sveglia(); }).observe(P);
  addEventListener('scroll', sveglia, { passive: true });
  if (!fermo) P.addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; sveglia(); });
  const vai = k => scrollTo({ top: P.offsetTop + (k + 0.5) / n * (P.offsetHeight - innerHeight), behavior: fermo ? 'auto' : 'smooth' });
  [voci, piani].forEach(l => l.forEach((e, k) => e.addEventListener('click', () => vai(k))));
  voci.forEach((e, k) => { e.tabIndex = 0; e.setAttribute('role', 'button'); e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); vai(k); } }); });
  const scala = () => gruppo.style.setProperty('--sc', Math.min(1.1, iso.clientHeight / 430).toFixed(3));
  addEventListener('resize', scala); scala(); disegna();
}

const F = document.getElementById('flusso');
if (F) {
  const m = [
    ['ok', 'Tutto regolare', 'Portale, presenze e gestionale rispondono.'],
    ['', 'Controllo le timbrature di ieri', 'Confronto presenze, commesse e lettori delle sedi.'],
    ['av', 'Manca un’uscita', 'Squadra manutenzione, martedì. Giornata ancora aperta.'],
    ['in', 'Riepilogo inviato all’ufficio', 'Una giornata da sistemare, con l’indicazione di cosa fare.'],
    ['av', 'Un lettore non risponde', 'Sede nord, ultimo contatto mezz’ora fa.'],
    ['in', 'Tecnici avvisati', 'Con la causa probabile e il rimedio proposto.'],
    ['ok', 'Lettore di nuovo attivo', 'Le timbrature in sospeso sono arrivate.']];
  let i = 0;
  const aggiungi = () => {
    const [c, t, d] = m[i++ % m.length], e = document.createElement('div'), b = document.createElement('b');
    e.className = c; b.textContent = t; dispatchEvent(new CustomEvent('sg:agente', { detail: c })); e.append(b, d); F.append(e);
    while (F.children.length > 6) F.firstChild.remove();
  };
  for (let k = 0; k < 5; k++) aggiungi();
  if (!fermo) setInterval(() => { if (!document.hidden) aggiungi(); }, 2600);
}

// sul telefono il riquadro che cambia sta sotto i pulsanti: lo portiamo in vista
const inVista = e => { if (innerWidth <= 900) e.closest('.vetro').scrollIntoView({ block: 'nearest', behavior: fermo ? 'auto' : 'smooth' }); };

const D = document.getElementById('domande');
if (D) {
  const r = [
    ['Il legno è arrivato con quattro giorni di ritardo. Il fornitore aveva avvisato per email, ma la produzione non lo ha saputo. È già successo a novembre.', ['Email acquisti, 3 marzo', 'Ordine 1049', 'Verbale di novembre']],
    ['Si apre una richiesta al responsabile qualità, con foto e numero d’ordine. Sotto i 200 euro decide l’ufficio assistenza, sopra serve la direzione.', ['Procedura resi, versione 4', 'Nota della direzione']],
    ['Marta, in ufficio acquisti, lo ha seguito per due anni. Nei suoi appunti condivisi segnala tempi affidabili e imballi da controllare.', ['Note dell’ufficio acquisti', 'Storico ordini']]];
  const R = document.getElementById('risposta'), b = [...D.children];
  const mostra = i => {
    b.forEach((e, k) => e.setAttribute('aria-pressed', k === i)); R.replaceChildren();
    const p = document.createElement('p'), d = document.createElement('div'); p.textContent = r[i][0];
    r[i][1].forEach((f, k) => { const s = document.createElement('span'); s.textContent = f; s.style.animationDelay = 0.25 + k * 0.12 + 's'; d.append(s); });
    R.append(p, d);
  };
  b.forEach((e, i) => e.onclick = () => { mostra(i); inVista(R); dispatchEvent(new Event('sg:domanda')); }); mostra(0);
}

// Metodo: lo stesso ordine, prima e dopo
const PS = document.getElementById('passi');
if (PS) {
  const b = [...document.getElementById('scelta').children], conto = document.getElementById('conto');
  const mostra = i => {
    b.forEach((e, k) => e.setAttribute('aria-pressed', k === i)); PS.classList.toggle('dopo', i === 1);
    dispatchEvent(new CustomEvent('sg:dopo', { detail: i === 1 }));
    conto.textContent = i ? 'Tre passaggi. Ognuno vede lo stesso ordine, aggiornato.' : 'Sette passaggi, quattro da togliere.';
  };
  b.forEach((e, i) => e.onclick = () => mostra(i)); mostra(0);
}

// La giornata di un manager con il second brain
const OR = document.getElementById('ore');
if (OR) {
  const g = [
    [['', 'Buongiorno. Oggi tre appuntamenti, il primo alle 10 con la produzione.'], ['', 'Resta aperto da ieri il preventivo per il nuovo lettore. Scade venerdì.'], ['io', 'Spostalo a domani mattina.'], ['', 'Fatto. Domani alle 9.']],
    [['io', 'Vocale, 0:12'], ['', 'Ho capito: «Visita dal cliente, chiede la consegna due settimane prima. Ricordami di sentire la produzione».'], ['', 'Ho salvato la nota sul cliente e messo un promemoria per oggi alle 18.'], ['', 'Se qualcosa non torna, tocca Annulla.']],
    [['', 'Fra mezz’ora: riunione sul magazzino.'], ['io', 'Che cosa avevamo deciso l’ultima volta?'], ['', 'Partire dal reparto spedizioni. Mancava la data di avvio.'], ['io', 'E il costo dei lettori?'], ['', 'Non lo trovo nei tuoi appunti.']],
    [['', 'Oggi hai chiuso quattro impegni su cinque. Resta la risposta a Marco sui lettori.'], ['', 'Domani il primo impegno è alle 9. Vuoi aggiungere qualcosa?'], ['io', 'Il cliente vuole provare l’app in reparto già a gennaio.'], ['', 'Salvato negli appunti del progetto.']]];
  const C = document.getElementById('chat'), b = [...OR.children];
  const mostra = i => {
    b.forEach((e, k) => e.setAttribute('aria-pressed', k === i));
    C.replaceChildren(...g[i].map(([c, t], k) => { const d = document.createElement('div'); d.className = c; d.textContent = t; d.style.animationDelay = k * 0.28 + 's'; return d; }));
  };
  b.forEach((e, i) => e.onclick = () => { mostra(i); inVista(C); }); mostra(0);
}

// il menu del telefono si chiude quando si sceglie una voce o si preme Esc
const M = document.querySelector('.menu');
M.addEventListener('click', e => { if (e.target.closest('a')) M.open = false; });
addEventListener('keydown', e => { if (e.key === 'Escape' && M.open) { M.open = false; M.firstElementChild.focus(); } });
