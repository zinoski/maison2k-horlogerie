import { useState } from 'react';
import { Plus, SquareKanban, GripVertical, ChevronRight, CalendarClock } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { Bouton, Carte, Liste, Montant, Titre, Vide, ICONE } from '../components/ui.jsx';
import { ETAPES, dateHeure, depuis, nomPiece } from '../lib/format.js';
import { FormAcquisition } from './formulaires.jsx';

export default function Pipeline({ aller }) {
  const { acquisitions, act } = useStore();
  const [creer, setCreer] = useState(false);
  const [survol, setSurvol] = useState(null);
  const [mode, setMode] = useState('kanban');

  const deplacer = (id, etape) => {
    const a = acquisitions.find(x => x.id === id);
    if (!a || a.etape === etape) return;
    if (etape === 'vendu' && !confirm(`Confirmer la vente : ${a.demande} ?${a.piece_id ? '\nLa pièce liée sera marquée vendue.' : ''}`)) return;
    act('acquisition/etape', { id, etape });
  };

  return (
    <>
      <Titre surtitre="Ventes et commandes spéciales" action={
        <div className="flex gap-2">
          <div role="group" aria-label="Affichage" className="hidden xl:flex">
            {[['kanban', 'Colonnes'], ['liste', 'Liste']].map(([k, l]) => (
              <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} className={`min-h-11 px-4 text-[12.5px] border first:rounded-l-[2px] last:rounded-r-[2px] -ml-px first:ml-0 transition-all duration-300 ${mode === k ? 'border-rouge text-rouge z-10' : 'border-encre/10 text-gris hover:text-encre'}`}>{l}</button>
            ))}
          </div>
          <Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Nouvelle demande</Bouton>
        </div>
      }>Acquisitions</Titre>

      {!acquisitions.length ? (
        <Carte><Vide icone={SquareKanban} titre="Aucune demande en cours" texte="Chaque recherche de pièce suit cinq étapes, de la demande à la livraison." action={<Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Nouvelle demande</Bouton>} /></Carte>
      ) : (
        <>
          {/* Colonnes : ordinateur. Glisser-déposer ou menu de chaque carte. */}
          <div className={`${mode === 'kanban' ? 'hidden xl:grid' : 'hidden'} grid-cols-5 gap-4 min-w-0`}>
            {ETAPES.map((e, i) => {
              const cartes = acquisitions.filter(a => a.etape === e.id);
              return (
                <section key={e.id} aria-label={e.label}
                  onDragOver={ev => { ev.preventDefault(); setSurvol(e.id); }} onDragLeave={() => setSurvol(null)}
                  onDrop={ev => { ev.preventDefault(); setSurvol(null); deplacer(ev.dataTransfer.getData('text/plain'), e.id); }}
                  className={`min-w-0 rounded-[3px] p-3 transition-all duration-300 ease-out ${survol === e.id ? 'bg-rouge/5 outline outline-1 outline-rouge/40' : 'bg-papier/40'}`}>
                  <header className="flex items-baseline justify-between gap-2 px-1 pt-1 pb-4">
                    <h2 className="text-[12px] tracking-[0.08em] text-encre/85"><span className="chiffres text-rouge mr-2">{i + 1}</span>{e.label}</h2>
                    <span className="chiffres text-[12px] text-gris">{cartes.length}</span>
                  </header>
                  <ul className="grid gap-3">
                    {cartes.map(a => <li key={a.id}><CarteAcquisition a={a} deplacer={deplacer} aller={aller} glissable /></li>)}
                    {!cartes.length && <li className="text-[12px] text-gris-c px-1 py-6 text-center border border-dashed border-encre/10 rounded-[2px]">Déposez une carte ici</li>}
                  </ul>
                </section>
              );
            })}
          </div>

          {/* Liste par étape : mobile, et mode « Liste » sur ordinateur */}
          <div className={mode === 'kanban' ? 'xl:hidden grid gap-8' : 'grid gap-8'}>
            {ETAPES.map((e, i) => {
              const cartes = acquisitions.filter(a => a.etape === e.id);
              return (
                <section key={e.id} aria-label={e.label}>
                  <h2 className="flex items-baseline gap-3 pb-3 mb-3 filet-b"><span className="chiffres text-rouge text-[13px]">{i + 1}</span><span className="font-titre text-[22px]">{e.label}</span><span className="chiffres text-gris text-[13px] ml-auto">{cartes.length}</span></h2>
                  {cartes.length ? <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">{cartes.map(a => <li key={a.id}><CarteAcquisition a={a} deplacer={deplacer} aller={aller} /></li>)}</ul> : <p className="text-gris text-[13px]">Aucune demande à cette étape.</p>}
                </section>
              );
            })}
          </div>
        </>
      )}

      <FormAcquisition ouvert={creer} fermer={() => setCreer(false)} />
    </>
  );
}

function CarteAcquisition({ a, deplacer, aller, glissable }) {
  const { clients, pieces } = useStore();
  const c = clients.find(x => x.id === a.client_id);
  const p = pieces.find(x => x.id === a.piece_id);
  const idx = ETAPES.findIndex(e => e.id === a.etape);
  const suivante = ETAPES[idx + 1];
  return (
    <article draggable={glissable} onDragStart={ev => { ev.dataTransfer.setData('text/plain', a.id); ev.dataTransfer.effectAllowed = 'move'; }}
      className={`bg-papier filet rounded-[3px] p-4 grid gap-3 transition-all duration-300 ease-out hover:border-rouge/40 ${glissable ? 'cursor-grab active:cursor-grabbing' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={() => aller('clients', a.client_id)} className="text-left font-titre text-[19px] leading-tight hover:text-rouge transition-colors duration-300">{c?.nom || 'Client supprimé'}</button>
        {glissable && <GripVertical {...ICONE} size={14} className="text-gris-c shrink-0 mt-1" aria-hidden="true" />}
      </div>
      <p className="text-[13px] text-encre/85 leading-snug">{a.demande}</p>
      {p && <p className="text-[12px] text-gris">Pièce : <span className="text-encre/80">{nomPiece(p)}</span></p>}
      {a.rdv_le && <p className="text-[12px] text-rouge flex items-center gap-1.5"><CalendarClock {...ICONE} size={13} /><span className="first-letter:uppercase">{dateHeure(a.rdv_le)}</span></p>}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[12px] text-gris">
        {a.budget ? <Montant dzd={a.budget} /> : <span>Budget non précisé</span>}
        <span>{depuis(a.maj_le)}</span>
      </div>
      {a.etape !== 'vendu' && glissable && suivante && (
        // Colonnes étroites : une seule action, le reste se fait par glisser-déposer
        <button type="button" onClick={() => deplacer(a.id, suivante.id)} className="min-h-10 px-3 flex items-center justify-between gap-2 filet rounded-[2px] text-[12px] text-rouge hover:bg-blanc transition-colors duration-300">
          <span className="truncate">{suivante.label}</span><ChevronRight {...ICONE} size={14} className="shrink-0" />
        </button>
      )}
      {a.etape !== 'vendu' && !glissable && (
        <div className="grid grid-cols-[1fr_auto] gap-2 pt-1">
          <Liste aria-label="Étape" value={a.etape} onChange={e => deplacer(a.id, e.target.value)} className="min-h-10 text-[12.5px] py-1.5">
            {ETAPES.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
          </Liste>
          {suivante && <button type="button" onClick={() => deplacer(a.id, suivante.id)} aria-label={`Passer à : ${suivante.label}`} title={suivante.label} className="size-11 grid place-items-center filet rounded-[2px] text-rouge hover:bg-blanc transition-colors duration-300"><ChevronRight {...ICONE} size={16} /></button>}
        </div>
      )}
    </article>
  );
}
