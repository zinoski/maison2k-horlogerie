import { useMemo, useState } from 'react';
import { Plus, Search, Vault, ShieldCheck, ShieldAlert, ShieldQuestion, Pencil, Lock, EyeOff } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { Badge, Bouton, Carte, Donnee, Liste, Montant, Tiroir, Titre, Vide, ICONE } from '../components/ui.jsx';
import { AUTHENTIFICATION, ETATS, STATUTS_PIECE, dateCourte, marge, montant } from '../lib/format.js';
import { FormPiece } from './formulaires.jsx';

const TON_STATUT = { coffre: 'jade', reserve: 'or', sourcing: 'neutre', vendu: 'neutre' };
const ICONE_AUTH = { verifiee: ShieldCheck, en_cours: ShieldAlert, a_faire: ShieldQuestion };
const sansAccent = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Coffre() {
  const { pieces } = useStore();
  const [q, setQ] = useState('');
  const [marque, setMarque] = useState('');
  const [materiau, setMateriau] = useState('');
  const [etat, setEtat] = useState('');
  const [statut, setStatut] = useState('dispo'); // par défaut : ce qui est au coffre ou réservé
  const [ouvert, setOuvert] = useState(null);
  const [creer, setCreer] = useState(false);

  const marques = useMemo(() => [...new Set(pieces.map(p => p.marque))].sort(), [pieces]);
  const materiaux = useMemo(() => [...new Set(pieces.map(p => p.materiau))].sort(), [pieces]);

  const liste = pieces.filter(p =>
    (!marque || p.marque === marque) && (!materiau || p.materiau === materiau) && (!etat || p.etat === etat) &&
    (statut === 'tous' || (statut === 'dispo' ? ['coffre', 'reserve'].includes(p.statut) : p.statut === statut)) &&
    (!q.trim() || sansAccent(`${p.marque} ${p.modele} ${p.reference} ${p.serie}`).includes(sansAccent(q.trim())))
  );
  const filtres = [marque, materiau, etat, q].some(Boolean) || statut !== 'dispo';
  const reinit = () => { setQ(''); setMarque(''); setMateriau(''); setEtat(''); setStatut('dispo'); };

  return (
    <>
      <Titre surtitre="Inventaire et traçabilité" action={<Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Enregistrer une montre</Bouton>}>Coffre-fort</Titre>

      <div className="grid gap-3 mb-8">
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Disponibilité">
          {[['dispo', 'Disponibles'], ['coffre', STATUTS_PIECE.coffre], ['reserve', 'Réservées'], ['sourcing', STATUTS_PIECE.sourcing], ['vendu', 'Vendues'], ['tous', 'Toutes']].map(([k, l]) => (
            <button key={k} type="button" aria-pressed={statut === k} onClick={() => setStatut(k)}
              className={`min-h-11 px-4 text-[12.5px] whitespace-nowrap rounded-[2px] border transition-all duration-300 ease-out ${statut === k ? 'border-rouge text-rouge' : 'border-encre/10 text-gris hover:text-encre'}`}>{l}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-3">
          <label className="relative col-span-2 md:col-span-1">
            <span className="sr-only">Rechercher une pièce</span>
            <Search {...ICONE} size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gris" />
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Modèle, référence, numéro de série"
              className="w-full min-h-11 bg-papier filet rounded-[2px] pl-10 pr-3 text-[15px] placeholder:text-gris-c focus:outline-none focus:border-rouge/60" />
          </label>
          <Liste aria-label="Marque" value={marque} onChange={e => setMarque(e.target.value)} className="bg-papier"><option value="">Toutes les marques</option>{marques.map(m => <option key={m}>{m}</option>)}</Liste>
          <Liste aria-label="Matériau" value={materiau} onChange={e => setMateriau(e.target.value)} className="bg-papier"><option value="">Tous matériaux</option>{materiaux.map(m => <option key={m}>{m}</option>)}</Liste>
          <Liste aria-label="État" value={etat} onChange={e => setEtat(e.target.value)} className="bg-papier col-span-2 md:col-span-1"><option value="">Neuves et pre-owned</option>{Object.entries(ETATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Liste>
        </div>
        <p className="text-[12.5px] text-gris">{liste.length} pièce{liste.length > 1 ? 's' : ''}{filtres && <> · <button type="button" onClick={reinit} className="underline underline-offset-4 decoration-rouge/50 hover:text-encre">réinitialiser les filtres</button></>}</p>
      </div>

      {liste.length ? (
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {liste.map(p => {
            const A = ICONE_AUTH[p.authentification];
            return (
              <li key={p.id}>
                <button type="button" onClick={() => setOuvert(p.id)} className="group w-full h-full text-left bg-papier filet rounded-[3px] p-6 md:p-7 flex flex-col hover:border-rouge/45 hover:bg-blanc transition-all duration-300 ease-out">
                  <div className="flex items-start justify-between gap-3 mb-8">
                    <p className="etiquette">{p.marque}</p>
                    <Badge ton={TON_STATUT[p.statut]}>{STATUTS_PIECE[p.statut]}</Badge>
                  </div>
                  <Cadran />
                  <p className="font-titre text-[27px] leading-[1.08] mt-8 mb-2 group-hover:text-rouge transition-colors duration-300">{p.modele}</p>
                  <p className="chiffres text-[12.5px] text-gris mb-6">Réf. {p.reference}{p.annee ? ` · ${p.annee}` : ''} · {p.materiau}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-4" style={{ borderTop: '1px solid rgba(17,17,17,.1)' }}>
                    <span className="text-[12px] text-gris flex items-center gap-1.5"><A {...ICONE} size={14} className={p.authentification === 'verifiee' ? 'text-ok' : 'text-gris'} />{AUTHENTIFICATION[p.authentification]}</span>
                    <Montant dzd={p.prix_vente} className="text-[17px] font-light" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Carte>
          {pieces.length
            ? <Vide icone={Search} titre="Aucune pièce ne correspond" texte="Élargissez les filtres pour revoir l’ensemble du coffre." action={<Bouton onClick={reinit}>Réinitialiser les filtres</Bouton>} />
            : <Vide icone={Vault} titre="Le coffre est vide" texte="Enregistrez la première pièce : référence, numéro de série, Full Set, authentification." action={<Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Enregistrer une montre</Bouton>} />}
        </Carte>
      )}

      <FichePiece id={ouvert} fermer={() => setOuvert(null)} />
      <FormPiece ouvert={creer} fermer={() => setCreer(false)} />
    </>
  );
}

// Repère graphique sobre en attendant les photos de la boutique : un cadran au trait.
function Cadran() {
  return (
    <svg viewBox="0 0 120 120" className="w-20 h-20 text-rouge/70" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="0.75" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="0.4" opacity="0.6" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6, r1 = i % 3 === 0 ? 36 : 40;
        return <line key={i} x1={60 + Math.sin(a) * r1} y1={60 - Math.cos(a) * r1} x2={60 + Math.sin(a) * 44} y2={60 - Math.cos(a) * 44} stroke="currentColor" strokeWidth={i % 3 === 0 ? 1.1 : 0.6} />;
      })}
      <line x1="60" y1="60" x2="60" y2="30" stroke="currentColor" strokeWidth="1.1" />
      <line x1="60" y1="60" x2="80" y2="68" stroke="currentColor" strokeWidth="0.8" />
      <circle cx="60" cy="60" r="1.6" fill="currentColor" />
    </svg>
  );
}

function FichePiece({ id, fermer }) {
  const { pieces, clients, act, estDirection, reglages } = useStore();
  const [modifier, setModifier] = useState(false);
  const [reserverPour, setReserverPour] = useState('');
  const p = pieces.find(x => x.id === id);
  if (!p) return null;
  const client = clients.find(c => c.id === p.client_id);
  const m = marge(p);
  const A = ICONE_AUTH[p.authentification];

  return (
    <>
      <Tiroir ouvert={!modifier} fermer={fermer} surtitre={p.marque} titre={p.modele}
        entete={
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Badge ton={TON_STATUT[p.statut]}>{STATUTS_PIECE[p.statut]}</Badge>
            <Badge ton={p.authentification === 'verifiee' ? 'jade' : 'neutre'}><A {...ICONE} size={12} />{AUTHENTIFICATION[p.authentification]}</Badge>
            <Badge>{ETATS[p.etat]}</Badge>
            {p.boite && p.papiers && <Badge ton="or">Full Set</Badge>}
          </div>
        }>
        <div className="flex items-baseline justify-between gap-4 mb-8">
          <span className="etiquette">Prix de vente</span>
          <Montant dzd={p.prix_vente} className="text-[30px] font-light" />
        </div>

        <h3 className="etiquette text-rouge mb-2">Fiche technique</h3>
        <dl className="mb-8">
          <Donnee label="Référence">{p.reference}</Donnee>
          <Donnee label="Numéro de série">{p.serie || '—'}</Donnee>
          <Donnee label="Année">{p.annee || '—'}</Donnee>
          <Donnee label="Matériau">{p.materiau}</Donnee>
          <Donnee label="Diamètre">{p.diametre_mm ? `${String(p.diametre_mm).replace('.', ',')} mm` : '—'}</Donnee>
          <Donnee label="Boîte">{p.boite ? 'Oui' : 'Non'}</Donnee>
          <Donnee label="Papiers">{p.papiers ? 'Oui' : 'Non'}</Donnee>
          <Donnee label="Entrée au coffre">{dateCourte(p.entree_le)}</Donnee>
          {p.vendu_le && <Donnee label="Vendue le">{dateCourte(p.vendu_le)}</Donnee>}
          {client && <Donnee label={p.statut === 'sourcing' ? 'Recherchée pour' : p.statut === 'vendu' ? 'Acheteur' : 'Réservée pour'}>{client.nom}</Donnee>}
        </dl>

        <h3 className="etiquette text-rouge mb-2">Économie de la pièce</h3>
        {estDirection ? (
          <dl className="mb-8">
            <Donnee label="Prix d’achat"><Montant dzd={p.prix_achat} /></Donnee>
            <Donnee label="Prix de vente"><Montant dzd={p.prix_vente} /></Donnee>
            <Donnee label="Marge nette">{m === null ? '—' : <span className={m >= 0 ? 'text-rouge' : 'text-alerte'}>{montant(m, reglages.devise, reglages.taux)} · {Math.round((m / p.prix_vente) * 100)} %</span>}</Donnee>
          </dl>
        ) : (
          <p className="flex items-center gap-2 text-gris mb-8"><EyeOff {...ICONE} size={16} />Prix d’achat et marge réservés à la direction.</p>
        )}

        <h3 className="etiquette text-rouge mb-3">Actions</h3>
        <div className="grid gap-3">
          {p.statut === 'coffre' && (
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Liste aria-label="Réserver pour" value={reserverPour} onChange={e => setReserverPour(e.target.value)}><option value="">Réserver pour…</option>{clients.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</Liste>
              <Bouton disabled={!reserverPour} onClick={() => { act('piece/statut', { id: p.id, statut: 'reserve', client_id: reserverPour }); setReserverPour(''); }}><Lock {...ICONE} size={16} />Réserver</Bouton>
            </div>
          )}
          {p.statut === 'reserve' && (
            <div className="grid grid-cols-2 gap-2">
              <Bouton variante="principal" onClick={() => act('piece/statut', { id: p.id, statut: 'vendu' })}>Marquer vendue</Bouton>
              <Bouton onClick={() => act('piece/statut', { id: p.id, statut: 'coffre', client_id: null })}>Lever la réservation</Bouton>
            </div>
          )}
          <Bouton onClick={() => setModifier(true)}><Pencil {...ICONE} size={16} />Modifier la fiche</Bouton>
        </div>
      </Tiroir>
      <FormPiece ouvert={modifier} fermer={() => setModifier(false)} piece={p} />
    </>
  );
}
