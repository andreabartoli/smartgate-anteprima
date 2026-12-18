import os

# Dove finiscono le pagine generate: lo decide costruisci.sh
OUT = os.environ.get('SG_OUT', '../_site')
# Finché è un'anteprima, i motori di ricerca non devono indicizzarla
T = '<meta name="robots" content="noindex,nofollow"><script>document.documentElement.classList.add("js")</script><link rel="stylesheet" href="5.css">'
I16 = '<i></i>' * 16
_P = [(40, 60), (130, 30), (225, 70), (60, 150), (140, 130), (220, 165), (95, 230), (185, 235)]
_L = [(0, 1), (1, 2), (0, 3), (1, 4), (2, 4), (2, 5), (3, 4), (4, 5), (3, 6), (4, 6), (4, 7), (5, 7), (6, 7)]
RETE = ''.join(f'<path d="M{_P[a][0]} {_P[a][1]}L{_P[b][0]} {_P[b][1]}"/>' for a, b in _L) + ''.join(f'<circle cx="{x}" cy="{y}" r="{20 if i == 4 else 11}"/>' for i, (x, y) in enumerate(_P))
MAIL = 'smartgate.portale@gmail.com'


def testa(titolo, pre, corrente=''):
    voci = [('5-company-brain.html', 'Company brain', 'brain'), (pre + '#agente', 'Agenti AI', ''), ('5-formazione.html', 'Formazione', 'form'), (pre + '#lavori', 'Lavori', ''), (pre + '#noi', 'Chi siamo', 'noi')]
    def lk(u, t, k):
        c = '' if not k or k != corrente else ' aria-current="%s"' % ('true' if k == 'noi' else 'page')
        return f'<a href="{u}"{c}>{t}</a>'
    link = ''.join(lk(*v) for v in voci)
    return f'''<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{titolo}</title>{T}</head><body><a class="salta" href="#contenuto">Vai al contenuto</a>
<header><div><a href="5-home.html"><b><img src="img/star.png" alt="">SmartGate</b></a><nav aria-label="Principale">{link}</nav><a class="btn" href="#contatti">Parliamone</a><details class="menu"><summary aria-label="Menu"><i></i><i></i></summary><nav aria-label="Menu">{link}</nav></details></div></header><main id="contenuto">'''


def fine(h, p, script):
    return f'''<section class="fine" id="contatti"><canvas class="sc" data-scena="soglia" aria-hidden="true"></canvas><div class="w su"><h2>{h}</h2><p class="gr">{p}</p><a class="btn" href="mailto:{MAIL}">{MAIL}</a></div></section></main>
<footer><div class="w"><span>SmartGate di Fabrizio e Andrea Bartoli</span><nav aria-label="Pagine del sito"><a href="5-company-brain.html">Company brain</a><a href="5-formazione.html">Formazione</a><a href="5-fabrizio.html">Fabrizio</a><a href="5-andrea.html">Andrea</a></nav></div></footer>{script}</body></html>'''


def passo(t, d, via=False):
    return f'<li{" class=via" if via else ""}><b>{t}</b><span>{d}</span></li>'


PASSI = ''.join(passo(*p) for p in [
    ('L’ordine arriva per email', 'Lo legge l’ufficio commerciale'), ('Qualcuno lo stampa', 'Una copia per ogni ufficio', True),
    ('Si ricopia nel gestionale', 'Riga per riga, a mano', True), ('La produzione lo mette in programma', 'Con materiali e date davanti'),
    ('Telefonata per sapere a che punto è', 'Due o tre volte per ordine', True), ('Si aggiorna il foglio Excel delle consegne', 'Ognuno ha il suo', True),
    ('Il magazzino spedisce', 'Etichette e packing list già pronte')])
ORE = ''.join(f'<button aria-pressed="{"true" if i == 0 else "false"}"><b>{o}</b>{t}</button>' for i, (o, t) in enumerate(
    [('7:30', 'Il punto del mattino'), ('11:15', 'Un vocale dall’auto'), ('14:30', 'Mezz’ora prima'), ('22:30', 'La chiusura')]))

home = testa('SmartGate · La porta tra il gestionale e l’intelligenza artificiale', '') + f'''
<div class="hero"><canvas data-scena="porta" aria-hidden="true"></canvas><div class="w"><h1>La porta tra il gestionale e <span class="c">l’intelligenza artificiale</span></h1><p class="gr">Riprogettiamo i processi di tutta la vostra azienda, li informatizziamo e costruiamo il vostro company brain.</p><div class="due"><a class="btn" href="#contatti">Parliamone</a><a class="btn v" href="#brain">Che cos’è un company brain</a></div></div></div>

<section class="piani" id="sistema"><div class="fisso"><div class="w"><div><h2>Dalla carta al company brain, <span class="c">un piano alla volta</span></h2><div class="voci">
<div class="on"><h3>I vostri dati</h3><p>Raccogliamo carta, fogli Excel e vecchi programmi in un’unica base ordinata.</p></div>
<div><h3>Il gestionale</h3><p>Se lo avete, lo teniamo. Se manca, scegliamo insieme quello giusto e lo avviamo.</p></div>
<div><h3>SmartGate</h3><p>Le applicazioni su misura per uffici, reparti e squadre esterne, in un solo portale.</p></div>
<div><h3>Gli agenti AI</h3><p>Controllano, preparano e avvisano. Le persone decidono.</p></div>
<div><h3>Il company brain</h3><p>Tutta la conoscenza dell’azienda in un posto solo, pronta a rispondere.</p></div></div></div>
<div class="iso" aria-hidden="true"><div><div class="pia p0" style="--k:-2">{I16}</div><div class="pia p1" style="--k:-1">{I16}</div><div class="pia p2" style="--k:0"><img src="img/star.png" alt=""></div><div class="pia p3" style="--k:1">{I16}</div><div class="pia p4" style="--k:2"><svg viewBox="0 0 270 270" aria-hidden="true">{RETE}</svg></div></div></div></div></div></section>

<section id="brain" class="brain"><div class="w"><div class="due-col su"><h2>L’azienda ha una memoria. <span class="c">Ora potete interrogarla</span></h2><div class="def"><p><b>Company brain</b> Il posto unico dove l’AI trova tutto ciò che l’azienda sa: documenti, dati del gestionale, procedure, esperienza delle persone. Chiedete, e risponde citando la fonte.</p><p><b>Second brain</b> La stessa cosa per una persona sola: i suoi appunti, le sue email, i suoi progetti.</p></div></div>
<canvas id="cervello" role="img" aria-label="Il company brain al centro risponde a commerciale, produzione, acquisti e direzione"></canvas>
<div class="sotto su"><p>Servono tutti e due a <b>trovare in fretta ciò che vi serve sapere</b>. Li costruiamo entrambi e ognuno lavora anche da solo. Quando è utile, li colleghiamo.</p><a class="btn v" href="5-company-brain.html">Scoprite come funziona</a></div></div></section>

<section id="manager"><div class="w ag"><div class="vetro su"><div class="testa"><span>Second brain di Laura, direzione operativa</span><small>Esempio dimostrativo</small></div><div class="brief">
<p class="io">Preparami la riunione delle 10 con la produzione.</p>
<p><b>Da decidere</b>Il secondo turno al reparto taglio. Ne avete parlato il 4, mancava il costo.</p>
<p><b>Dal company brain</b>Il costo ora c’è: lo ha caricato ieri il controllo di gestione.</p>
<p><b>Promesse in sospeso</b>Avevi promesso a Marco una risposta sui nuovi lettori entro venerdì.</p></div></div>
<div class="su" style="--i:1"><h2>Second brain <span class="c">per manager</span></h2><p class="gr">Ogni giorno passano da voi riunioni, email, decisioni e promesse. Costruiamo la vostra seconda memoria: ritrova tutto, prepara gli incontri e vi ricorda ciò che resta aperto.</p><p class="gr">È anche il modo più semplice per cominciare: una persona sola, sul suo lavoro vero.</p><div class="due"><a class="btn" href="#contatti">Parliamo del vostro</a><a class="btn v" href="5-company-brain.html#second-brain">Guardate una giornata tipo</a></div></div></div></section>

<section id="agente" class="conscena"><canvas class="sc" data-scena="guardia" aria-hidden="true"></canvas><div class="w ag"><div class="su"><h2>Un agente <span class="c">in servizio 24 ore su 24</span></h2><p class="gr">Controlla le presenze, trova gli errori e dice all’ufficio come sistemarli. Sorveglia anche i sistemi: se uno si ferma, avvisa i tecnici.</p><div class="fatti"><div><b>24 ore</b><span>in servizio, tutti i giorni</span></div><div><b>Puntuale</b><span>il riepilogo del mattino in ufficio</span></div><div><b>Subito</b><span>l’avviso ai tecnici se un sistema si ferma</span></div></div></div>
<div class="vetro su" style="--i:1"><div class="testa"><span>Agente Time &amp; Attendance</span><small>Esempio dimostrativo</small></div><div class="fl" id="flusso"></div></div></div></section>

<section id="servizi"><div class="w"><h2 class="su">Quattro modi <span class="c">per lavorare insieme</span></h2><div class="cards quattro">
<article class="card su"><svg viewBox="0 0 320 190" fill="none" aria-hidden="true"><path d="M10 60C60 0 70 150 110 80S150 10 170 95 120 170 90 120 190 40 200 95" stroke="#4d5d72" stroke-width="2"/><path class="filo" d="M200 95H310" stroke="#5fd4f3" stroke-width="4"/><circle cx="200" cy="95" r="9" fill="#04070d" stroke="#5fd4f3" stroke-width="3"/><circle cx="310" cy="95" r="7" fill="#5fd4f3"/></svg><h3>Processi e sistema informativo</h3><p>Riprogettiamo il lavoro di tutta l’azienda e lo informatizziamo con SmartGate, anche da zero.</p><a class="lk" href="#metodo">Guardate come lavoriamo</a></article>
<article class="card su" style="--i:1"><svg class="rete" viewBox="0 0 270 270" aria-hidden="true">{RETE}</svg><h3>Company brain</h3><p>Raccogliamo la conoscenza dell’azienda e la colleghiamo a persone e agenti AI.</p><a class="lk" href="5-company-brain.html">Che cos’è</a></article>
<article class="card su" style="--i:2"><svg viewBox="0 0 320 190" fill="none" aria-hidden="true"><g stroke="#5fd4f3" stroke-width="2"><path class="filo" d="M160 95L70 40M160 95L250 40M160 95L60 130M160 95L262 132M160 95V172"/></g><circle cx="160" cy="95" r="34" fill="#14506b" stroke="#5fd4f3" stroke-width="3"/><circle cx="160" cy="87" r="9" fill="#f2f7fb"/><path d="M143 113a17 15 0 0 1 34 0z" fill="#f2f7fb"/><g fill="#8da2b8"><rect x="46" y="26" width="48" height="28" rx="7"/><rect x="226" y="26" width="48" height="28" rx="7"/><rect x="36" y="116" width="48" height="28" rx="7"/><rect x="238" y="118" width="48" height="28" rx="7"/><rect x="136" y="158" width="48" height="28" rx="7"/></g></svg><h3>Second brain per manager</h3><p>La vostra memoria di lavoro: riunioni, decisioni e impegni sempre a portata di domanda.</p><a class="lk" href="#manager">Guardate un esempio</a></article>
<article class="card su" style="--i:3"><svg viewBox="0 0 320 190" fill="none" aria-hidden="true"><rect x="10" y="20" width="190" height="44" rx="14" fill="#1b2a40"/><rect x="28" y="38" width="120" height="8" rx="4" fill="#8da2b8"/><rect x="110" y="78" width="200" height="44" rx="14" fill="#f2f7fb"/><rect x="128" y="96" width="140" height="8" rx="4" fill="#1b4a63"/><rect x="10" y="136" width="230" height="44" rx="14" fill="#14506b"/><rect x="28" y="154" width="170" height="8" rx="4" fill="#aeeafb"/></svg><h3>Formazione in azienda</h3><p>Le vostre persone imparano a usare i sistemi di intelligenza artificiale più avanzati sul proprio lavoro, fino a costruire il primo agente.</p><a class="lk" href="5-formazione.html">Come funziona</a></article></div></div></section>

<section id="metodo"><div class="w"><div class="due-col su"><h2>Reingegnerizzazione <span class="c">dei processi</span></h2><p class="gr">Prima di scrivere software rivediamo il lavoro. Un processo ridisegnato chiede meno passaggi, meno controlli e meno applicazioni.</p></div><div class="lav">
<article class="su"><h3>Osserviamo</h3><p>Seguiamo il lavoro com’è oggi insieme a chi lo fa, dal primo documento all’ultimo.</p></article>
<article class="su"><h3>Misuriamo</h3><p>Contiamo i passaggi, le attese e i dati ricopiati a mano.</p></article>
<article class="su"><h3>Ridisegniamo</h3><p>Togliamo ciò che non serve a nessuno. Decidiamo con voi chi fa che cosa, e con quali informazioni.</p></article>
<article class="su"><h3>Informatizziamo</h3><p>Il processo nuovo diventa un’applicazione SmartGate collegata al gestionale. Dove serve, ci lavora un agente AI.</p></article></div></div></section>

<section id="lavori"><div class="w"><h2 class="su">Sistemi <span class="c">in produzione</span></h2><div class="lav">
<article class="su"><h3>Time &amp; Attendance</h3><p>Presenze dal telefono, anche senza rete, collegate al gestionale. Un agente AI le controlla e dice all’ufficio che cosa sistemare.</p></article>
<article class="su"><h3>Order to Shipping</h3><p>Dall’ordine alla spedizione in una sola applicazione: rilascio in produzione, etichette, packing list.</p></article>
<article class="su"><h3>AI Tendering</h3><p>Gare pubbliche preparate con l’aiuto dell’intelligenza artificiale.</p></article></div></div></section>

<section id="noi"><div class="w"><h2 class="su">Chi <span class="c">siamo</span></h2><div class="noi">
<article class="per su"><img src="img/fabrizio-scuro.jpg" alt="Ritratto di Fabrizio Bartoli"><div><h3>Fabrizio Bartoli</h3><p>Ingegnere elettronico, Politecnico di Milano. Da trentacinque anni lavora su processi e sistemi informativi, e conosce bene gli strumenti di intelligenza artificiale.</p><div class="lkk"><a href="5-fabrizio.html">Profilo</a><a href="https://www.linkedin.com/in/fabrizio-bartoli-6aa739/" target="_blank" rel="noopener" aria-label="LinkedIn di Fabrizio Bartoli">LinkedIn</a></div></div></article>
<article class="per su" style="--i:1"><img src="img/andrea-scuro.jpg" alt="Ritratto di Andrea Bartoli"><div><h3>Andrea Bartoli</h3><p>Studia Engineering Management al Politecnico di Torino. Sviluppa SmartGate, costruisce gli agenti AI e segue da vicino i modelli più recenti.</p><div class="lkk"><a href="5-andrea.html">Profilo</a><a href="https://www.linkedin.com/in/andreabartoli/" target="_blank" rel="noopener" aria-label="LinkedIn di Andrea Bartoli">LinkedIn</a></div></div></article></div></div></section>
''' + fine('Da dove <span class="c">cominciamo?</span>', 'Raccontateci come lavorate oggi, anche se usate ancora carta e fogli Excel. Vi rispondiamo noi, di persona.', '<script src="5.js" defer></script><script src="5-cervello.js" defer></script><script src="5-scena.js" defer></script>')

form = testa('Formazione AI in azienda · SmartGate', '5-home.html', 'form') + '''
<div class="hero"><canvas data-scena="arco" aria-hidden="true"></canvas><div class="w"><h1>Le vostre persone, <span class="c">con l’AI in mano</span></h1><p class="gr">Veniamo in azienda e insegniamo a usare i sistemi di intelligenza artificiale più avanzati sul lavoro di tutti i giorni. Alla fine il vostro gruppo sa costruire un agente.</p><a class="btn" href="#contatti">Chiedete un incontro</a></div></div>
<section class="sez1"><div class="w"><div class="vetro conv"><div class="testa"><span>Un esercizio del primo giorno</span><small>Dati inventati</small></div><div class="fl"><div class="io su">Confronta queste due offerte: dove cambiano le condizioni di consegna?</div><div class="su" style="--i:3">La prima prevede 20 giorni con trasporto incluso. La seconda 12 giorni, trasporto a vostro carico.</div><div class="io su" style="--i:6">Da quale pagina lo hai preso?</div><div class="su" style="--i:9">Pagina 3 della prima offerta, pagina 2 della seconda.</div></div></div></div></section>
<section><div class="w"><h2 class="su">Dalla prima domanda <span class="c">al primo agente</span></h2><div class="cards">
<article class="card su"><h3 class="g">Le basi</h3><ul><li>Scrivere richieste chiare</li><li>Riconoscere gli errori dell’AI</li><li>Sapere quali dati non inserire</li></ul><p class="alla">Tutti usano l’AI con le stesse regole.</p></article>
<article class="card su" style="--i:1"><h3 class="g">Il proprio lavoro</h3><ul><li>Scegliere un’attività ripetitiva</li><li>Provarla su documenti veri</li><li>Confrontarla con il metodo di oggi</li></ul><p class="alla">Ogni persona ha un lavoro che ora fa più in fretta.</p></article>
<article class="card su" style="--i:2"><h3 class="g">Il primo agente</h3><ul><li>Disegnare il processo</li><li>Costruire l’agente insieme a noi</li><li>Decidere dove approva una persona</li></ul><p class="alla">L’azienda ha il suo agente e chi sa farlo crescere.</p></article></div></div></section>
<section><div class="w"><h2 class="su">In azienda <span class="c">veniamo noi</span></h2><div class="noi"><article class="per su"><img src="img/fabrizio-scuro.jpg" alt="Ritratto di Fabrizio Bartoli"><div><h3>Fabrizio, i processi</h3><p>Vi aiuta a capire da quale attività conviene cominciare e come cambia il lavoro intorno.</p><a href="5-fabrizio.html">Profilo</a></div></article><article class="per su" style="--i:1"><img src="img/andrea-scuro.jpg" alt="Ritratto di Andrea Bartoli"><div><h3>Andrea, l’AI</h3><p>Insegna a usare gli strumenti e costruisce con voi automazioni e agenti.</p><a href="5-andrea.html">Profilo</a></div></article></div></div></section>
''' + fine('Su quale processo <span class="c">volete partire?</span>', 'Sceglietene uno che oggi vi costa tempo. Costruiamo la formazione intorno a quello, con le persone che ci lavorano.', '<script src="5.js" defer></script><script src="5-scena.js" defer></script>')

brain = testa('Company brain e second brain · SmartGate', '5-home.html', 'brain') + '''
<div class="hero"><canvas data-scena="nucleo" aria-hidden="true"></canvas><div class="w"><h1>Il company brain, <span class="c">la memoria dell’azienda</span></h1><p class="gr">Raccoglie in un solo posto ciò che l’azienda sa e lo mette a disposizione di persone e agenti AI. Gli fate una domanda per iscritto, come a un collega, e vi risponde.</p><a class="btn" href="#contatti">Parliamone</a></div></div>
<section class="sez1"><div class="w domanda"><div class="voci2 su" id="domande"><button aria-pressed="true">Perché l’ordine di marzo è uscito in ritardo?</button><button aria-pressed="false">Come si gestisce un reso fuori garanzia?</button><button aria-pressed="false">Chi ha già lavorato con questo fornitore?</button></div>
<div class="vetro su" style="--i:1"><div class="testa"><span>Company brain</span><small>Esempio con dati inventati</small></div><div id="risposta" aria-live="polite"><p>Il legno è arrivato con quattro giorni di ritardo. Il fornitore aveva avvisato per email, ma la produzione non lo ha saputo. È già successo a novembre.</p><div><span>Email acquisti, 3 marzo</span><span>Ordine 1049</span><span>Verbale di novembre</span></div></div></div></div></section>
<section><div class="w"><h2 class="su">Due strumenti per <span class="c">ritrovare ciò che sapete</span></h2><div class="noi">
<article class="card gr2 su"><h3 class="g">Company brain</h3><p class="gr">La conoscenza comune. Resta in azienda anche quando una persona cambia ruolo o va in pensione.</p><ul><li>Documenti, contratti, procedure</li><li>Dati del gestionale e delle applicazioni</li><li>Decisioni prese, con il loro perché</li></ul></article>
<article class="card gr2 su" style="--i:1"><h3 class="g">Second brain</h3><p class="gr">La memoria di lavoro di una persona. La aiuta a ritrovare, preparare, decidere.</p><ul><li>Appunti, email, riunioni</li><li>Progetti e scadenze</li><li>Il suo modo di lavorare</li></ul></article></div></div></section>
<section><div class="w"><div class="due-col su"><h2>Una sola conoscenza <span class="c">per tutti gli uffici</span></h2><p class="gr">Commerciale, produzione, acquisti e direzione interrogano la stessa base. Ognuno vede ciò che i suoi permessi consentono.</p></div>
<canvas id="cervello" role="img" aria-label="Il company brain al centro risponde a commerciale, produzione, acquisti e direzione"></canvas>
<div class="fatti largo su"><div><b>Una fonte</b><span>per documenti, dati e procedure</span></div><div><b>Permessi</b><span>ognuno vede solo ciò che gli spetta</span></div><div><b>Fonti citate</b><span>in ogni risposta, per poterla verificare</span></div></div></div></section>
<section id="second-brain"><div class="w"><div class="due-col su"><h2>Second brain: <span class="c">la giornata di un manager</span></h2><p class="gr">Sta nel telefono: gli scrivete, gli parlate, gli mandate una foto. Prepara le riunioni, tiene il filo delle decisioni e vi ricorda gli impegni presi. Lavora anche da solo: se un giorno serve, lo colleghiamo al company brain.</p></div>
<div class="domanda giorno"><div class="voci2 su" id="ore">''' + ORE + '''</div>
<div class="vetro su" style="--i:1"><div class="testa"><span>Second brain di Laura, direzione operativa</span><small>Esempio dimostrativo</small></div><div class="fl chat" id="chat" aria-live="polite"></div></div></div>
<div class="fatti largo su"><div><b>Scrive per primo</b><span>al mattino, la sera e prima di ogni appuntamento</span></div><div><b>Chiede conferma</b><span>quando ha un dubbio, e ogni inserimento si annulla con un tocco</span></div><div><b>Lo ammette</b><span>se un’informazione non c’è, invece di inventarla</span></div></div></div></section>
<section><div class="w"><h2 class="su">Come costruiamo <span class="c">il company brain</span></h2><div class="lav">
<article class="su"><h3>Raccogliamo</h3><p>Documenti, archivi, gestionale. E quello che sanno le persone, che spesso nessuno ha mai scritto.</p></article>
<article class="su"><h3>Ordiniamo</h3><p>Togliamo doppioni e versioni vecchie, poi colleghiamo le informazioni fra loro.</p></article>
<article class="su"><h3>Colleghiamo l’AI</h3><p>Persone e agenti interrogano la stessa conoscenza, ognuno con i propri permessi.</p></article>
<article class="su"><h3>Lo teniamo vivo</h3><p>Si aggiorna mentre lavorate. Formiamo le persone che se ne prendono cura.</p></article></div></div></section>
''' + fine('Quanto sa <span class="c">la vostra azienda?</span>', 'Partiamo da un ufficio e da dieci domande a cui oggi è difficile rispondere.', '<script src="5.js" defer></script><script src="5-cervello.js" defer></script><script src="5-scena.js" defer></script>')

os.makedirs(OUT, exist_ok=True)
for n, x in (('5-home', home), ('index', home), ('5-formazione', form), ('5-company-brain', brain)):
    open(os.path.join(OUT, n + '.html'), 'w', encoding='utf8', newline='\n').write(x)
