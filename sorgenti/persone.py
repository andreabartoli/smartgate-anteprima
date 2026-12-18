# Pagine personali: si appoggia a testa() e fine() di pagine.py
# Dal 2026-12-18 sono profili sobri: ruolo, competenze, percorso. Niente demo, niente scena sul ritratto.
import os
from pagine import testa, fine, OUT

CODA = '<script src="5.js" defer></script><script src="5-scena.js" defer></script>'


def anni(voci):
    return ''.join(f'<li class="su"><b>{a}</b><div><h3>{t}</h3><p>{d}</p></div></li>' for a, t, d in voci)


def eroe(nome, ruolo, testo, img, lin):
    return f'''<div class="ph"><div class="w"><div><h1>{nome}<span class="c">{ruolo}</span></h1><p class="gr">{testo}</p><div class="due"><a class="btn" href="#contatti">Parliamone</a><a class="btn v" href="{lin}" target="_blank" rel="noopener" aria-label="LinkedIn di {nome}">LinkedIn</a></div></div><div class="rit"><img src="img/{img}" alt="Ritratto di {nome}"></div></div></div>'''


def competenze(voci):
    return '<section><div class="w"><h2 class="su">Conoscenze <span class="c">e competenze</span></h2><div class="cards">' + ''.join(
        f'<article class="card su" style="--i:{i}"><h3 class="g">{t}</h3><p>{d}</p></article>' for i, (t, d) in enumerate(voci)) + '</div></div></section>'


fab = testa('Fabrizio Bartoli · SmartGate', '5-home.html', 'noi') + eroe(
    'Fabrizio Bartoli', 'Processi e sistemi informativi', 'Ingegnere elettronico, ha diretto uno stabilimento e da trentacinque anni lavora fra reparti e sistemi informativi. In SmartGate riprogetta i processi dei clienti.',
    'fabrizio-scuro.jpg', 'https://www.linkedin.com/in/fabrizio-bartoli-6aa739/') + competenze([
    ('Processi aziendali', 'Ha gestito impianti, energia e sicurezza, poi un intero stabilimento. Analizza un processo insieme a chi ci lavora e lo riprogetta.'),
    ('Sistemi informativi', 'Ha cominciato da programmatore. Sa che cosa chiedere a un gestionale e che cosa conviene costruire fuori.'),
    ('Intelligenza artificiale', 'Usa gli strumenti di AI nel proprio lavoro e sa in quale punto di un processo conviene inserirli.')]) + f'''
<section><div class="w storia"><h2 class="su">Il suo <span class="c">percorso</span></h2><ol class="anni">{anni([
    ('1990', 'Politecnico di Milano', 'Laurea in Ingegneria Elettronica, indirizzo sistemi informativi e gestionali.'),
    ('1991', 'Software per le imprese', 'Programmatore in Finsiel, poi consulente in Infor Group.'),
    ('1994', 'In stabilimento', 'Responsabile di impianti, energia e sicurezza per il Gruppo Radici, a Pistoia.'),
    ('2001', 'Direttore di stabilimento', 'Sempre nel Gruppo Radici, ad Asola.'),
    ('2003', 'Università di Perugia', 'Tre anni di lavoro nell’ateneo, fino al 2006.'),
    ('2006', 'Consulenza', 'IT Consulting Manager e, dal 2010, libero professionista.'),
    ('Oggi', 'SmartGate', 'Riprogetta i processi dei clienti e forma le persone che li useranno.')])}</ol></div></section>
<section class="altro"><div class="w su"><p class="gr">Lavora con Andrea Bartoli, che sviluppa le applicazioni e gli agenti AI.</p><a class="btn v" href="5-andrea.html">Il profilo di Andrea</a></div></section>
''' + fine('Parlate <span class="c">con Fabrizio</span>', 'Scriveteci del processo che volete rivedere. Vi risponde lui.', CODA)

andr = testa('Andrea Bartoli · SmartGate', '5-home.html', 'noi') + eroe(
    'Andrea Bartoli', 'Applicazioni e agenti AI', 'Studia Engineering Management al Politecnico di Torino e sviluppa SmartGate. Costruisce le applicazioni e gli agenti AI, e segue da vicino l’evoluzione dei modelli.',
    'andrea-scuro.jpg', 'https://www.linkedin.com/in/andreabartoli/') + competenze([
    ('Intelligenza artificiale', 'Segue i modelli più recenti e li prova sul lavoro vero. Costruisce agenti, company brain e second brain.'),
    ('Sviluppo software', 'Sviluppa SmartGate: applicazioni per uffici, reparti e squadre esterne, collegate al gestionale.'),
    ('Processi', 'Li ha studiati all’università, in Engineering Management. Con i clienti li riprogetta insieme a Fabrizio.')]) + f'''
<section><div class="w"><h2 class="su">Sistemi <span class="c">a cui ha lavorato</span></h2><div class="lav">
<article class="su"><h3>Time &amp; Attendance</h3><p>Presenze dal telefono, anche senza rete, con un agente AI che le controlla e dice all’ufficio che cosa sistemare.</p></article>
<article class="su"><h3>Order to Shipping</h3><p>Dall’ordine alla spedizione in una sola applicazione: rilascio in produzione, etichette, packing list.</p></article>
<article class="su"><h3>AI Tendering</h3><p>Gare pubbliche preparate con l’aiuto dell’intelligenza artificiale. È l’argomento della sua tesi di laurea.</p></article></div></div></section>
<section><div class="w storia"><h2 class="su">Il suo <span class="c">percorso</span></h2><ol class="anni">{anni([
    ('2023', 'Università di Perugia', 'Laurea triennale in Engineering Management, conclusa nel luglio 2026.'),
    ('2026', 'Tirocinio e tesi', 'Quattro mesi sulla digitalizzazione delle gare pubbliche.'),
    ('2026', 'SmartGate', 'Da giugno sviluppa le applicazioni e gli agenti AI per i clienti.'),
    ('Oggi', 'Politecnico di Torino', 'Da settembre frequenta la magistrale in Engineering Management, mentre lavora in SmartGate.')])}</ol></div></section>
<section class="altro"><div class="w su"><p class="gr">Lavora con Fabrizio Bartoli, che riprogetta i processi dei clienti.</p><a class="btn v" href="5-fabrizio.html">Il profilo di Fabrizio</a></div></section>
''' + fine('Parlate <span class="c">con Andrea</span>', 'Scriveteci che cosa vorreste affidare a un’applicazione o a un agente. Vi risponde lui.', CODA)

for n, x in (('fabrizio', fab), ('andrea', andr)):
    open(os.path.join(OUT, f'5-{n}.html'), 'w', encoding='utf8', newline='\n').write(x)
