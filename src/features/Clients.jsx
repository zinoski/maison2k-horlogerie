import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Users, MessageCircle, Pencil, Phone, Crown, ChevronRight } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { Badge, Bouton, Carte, Donnee, Montant, Tiroir, Titre, Vide, ICONE } from '../components/ui.jsx';
import { ETAPE_LABEL, NIVEAUX, STATUTS_PIECE, affTel, chiffresSeuls, dateCourte, nomPiece } from '../lib/format.js';
import { FormAcquisition, FormClient, WhatsAppVip } from './formulaires.jsx';

const tonNiveau = n => n === 'prospect' ? 'neutre' : 'or';
const sansAccent = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Clients({ cible, effacerCible, aller }) {
  const { clients, pieces, acquisitions } = useStore();
  const [q, setQ] = useState('');
  const [niveau, setNiveau] = useState('tous');
  const [ouvertId, setOuvertId] = useState(null);
  const [creer, setCreer] = useState(false);

  useEffect(() => { if (cible) { setOuvertId(cible); effacerCible(); } }, [cible, effacerCible]);

  const liste = useMemo(() => {
    const t = sansAccent(q.trim()), tel = chiffresSeuls(q);
    return clients
      .filter(c => niveau === 'tous' || c.niveau === niveau)
      .filter(c => !t || sansAccent(`${c.nom} ${c.notes} ${(c.wishlist || []).join(' ')} ${(c.metaux || []).join(' ')}`).includes(t) || (tel.length >= 3 && (c.telephone.includes(tel) || ('0' + c.telephone.slice(3)).includes(tel))))
      .sort((a, b) => NIVEAUX[a.niveau].ordre - NIVEAUX[b.niveau].ordre || a.nom.localeCompare(b.nom));
  }, [clients, q, niveau]);

  const derniereVente = id => pieces.filter(p => p.client_id === id && p.statut === 'vendu').sort((a, b) => (b.vendu_le || '').localeCompare(a.vendu_le || ''))[0];
  const ouvertes = id => acquisitions.filter(a => a.client_id === id && a.etape !== 'vendu').length;

  return (
    <>
      <Titre surtitre="Clienteling" action={<Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Nouveau client</Bouton>}>Clients VIP</Titre>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <label className="relative flex-1">
          <span className="sr-only">Rechercher un client</span>
          <Search {...ICONE} size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gris" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Nom, téléphone, pièce recherchée, métal…"
            className="w-full min-h-11 bg-papier filet rounded-[2px] pl-10 pr-3 text-[15px] placeholder:text-gris-c focus:outline-none focus:border-rouge/60" />
        </label>
        <div role="group" aria-label="Niveau" className="flex gap-2 overflow-x-auto">
          {[['tous', 'Tous'], ...Object.entries(NIVEAUX).map(([k, v]) => [k, v.label])].map(([k, l]) => (
            <button key={k} type="button" aria-pressed={niveau === k} onClick={() => setNiveau(k)}
              className={`min-h-11 px-4 text-[12.5px] whitespace-nowrap rounded-[2px] border transition-all duration-300 ease-out ${niveau === k ? 'border-rouge text-rouge' : 'border-encre/10 text-gris hover:text-encre'}`}>{l}</button>
          ))}
        </div>
      </div>

      <Carte>
        {liste.length ? (
          <ul>
            {liste.map(c => {
              const v = derniereVente(c.id), n = ouvertes(c.id);
              return (
                <li key={c.id} className="trait-b last:border-0">
                  <button type="button" onClick={() => setOuvertId(c.id)}
                    className="w-full text-left grid grid-cols-[1fr_auto] md:grid-cols-[minmax(220px,1.3fr)_1fr_1fr_140px_24px] gap-x-6 gap-y-1.5 items-center px-5 md:px-8 py-5 hover:bg-blanc transition-colors duration-300 ease-out">
                    <span className="min-w-0">
                      <span className="flex items-center gap-3"><span className="font-titre text-[21px] leading-tight truncate">{c.nom}</span>{c.niveau === 'collectionneur' && <Crown {...ICONE} size={14} className="text-rouge shrink-0" aria-label="Collectionneur" />}</span>
                      <span className="text-[12.5px] text-gris chiffres">{affTel(c.telephone)}{c.conseiller ? ` · ${c.conseiller}` : ''}</span>
                    </span>
                    <span className="md:hidden"><Badge ton={tonNiveau(c.niveau)}>{NIVEAUX[c.niveau].label}</Badge></span>
                    <span className="hidden md:block text-[13px] text-gris truncate">{(c.wishlist || [])[0] ? <>Recherche <span className="text-encre/85">{c.wishlist[0]}</span></> : '—'}</span>
                    <span className="hidden md:block text-[13px] text-gris truncate">{v ? <>Dernier achat <span className="text-encre/85">{nomPiece(v)}</span></> : 'Aucun achat'}</span>
                    <span className="hidden md:flex flex-col items-start gap-1"><Badge ton={tonNiveau(c.niveau)}>{NIVEAUX[c.niveau].label}</Badge>{n > 0 && <span className="text-[11.5px] text-gris">{n} demande{n > 1 ? 's' : ''} en cours</span>}</span>
                    <ChevronRight {...ICONE} size={16} className="hidden md:block text-gris" />
                    {c.budget_moyen ? <span className="md:hidden col-span-2 text-[12.5px] text-gris">Budget moyen <Montant dzd={c.budget_moyen} className="text-encre/85" /></span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : clients.length ? (
          <Vide icone={Search} titre="Aucun client trouvé" texte="Essayez un autre nom, un numéro ou une référence." action={<Bouton onClick={() => { setQ(''); setNiveau('tous'); }}>Effacer la recherche</Bouton>} />
        ) : (
          <Vide icone={Users} titre="Le carnet est encore vide" texte="Créez la première fiche : préférences, tour de poignet, wishlist. Tout le salon y aura accès." action={<Bouton variante="principal" onClick={() => setCreer(true)}><Plus {...ICONE} size={16} />Nouveau client</Bouton>} />
        )}
      </Carte>

      <FicheClient id={ouvertId} fermer={() => setOuvertId(null)} aller={aller} />
      <FormClient ouvert={creer} fermer={() => setCreer(false)} onEnregistre={c => setOuvertId(c.id)} />
    </>
  );
}

// Tiroir latéral : profil complet, historique, wishlist, demandes en cours, actions rapides.
function FicheClient({ id, fermer, aller }) {
  const { clients, pieces, acquisitions } = useStore();
  const c = clients.find(x => x.id === id);
  const [modifier, setModifier] = useState(false);
  const [wa, setWa] = useState(false);
  const [demande, setDemande] = useState(false);
  if (!c) return null;

  const achats = pieces.filter(p => p.client_id === c.id && p.statut === 'vendu').sort((a, b) => (b.vendu_le || '').localeCompare(a.vendu_le || ''));
  const reservees = pieces.filter(p => p.client_id === c.id && p.statut === 'reserve');
  const demandes = acquisitions.filter(a => a.client_id === c.id && a.etape !== 'vendu');
  const total = achats.reduce((s, p) => s + (p.prix_vente || 0), 0);

  return (
    <>
      <Tiroir ouvert={!!c && !modifier && !wa && !demande} fermer={fermer} surtitre={NIVEAUX[c.niveau].label} titre={c.nom}
        entete={
          <div className="mt-5 grid gap-4">
            <p className="text-gris chiffres">{affTel(c.telephone)}{c.conseiller ? ` · suivi par ${c.conseiller}` : ''}</p>
            <div className="grid grid-cols-2 md:grid-cols-[1fr_auto_auto] gap-2">
              <Bouton variante="principal" className="col-span-2 md:col-span-1" onClick={() => setWa(true)}><MessageCircle {...ICONE} size={16} />Contacter via WhatsApp VIP</Bouton>
              <a href={`tel:+${chiffresSeuls(c.telephone)}`} className="inline-flex items-center justify-center gap-2 min-h-11 px-4 filet rounded-[2px] text-[13px] hover:bg-blanc transition-colors duration-300"><Phone {...ICONE} size={16} />Appeler</a>
              <Bouton onClick={() => setModifier(true)}><Pencil {...ICONE} size={16} />Modifier</Bouton>
            </div>
          </div>
        }>
        <dl className="grid grid-cols-3 gap-px bg-rouge/15 filet rounded-[3px] overflow-hidden mb-8">
          {[['Achats', String(achats.length)], ['Total', null], ['Budget moyen', null]].map(([l, v], i) => (
            <div key={l} className="bg-papier p-4">
              <dt className="etiquette">{l}</dt>
              <dd className="chiffres text-[17px] mt-1.5 font-light">{v ?? <Montant dzd={i === 1 ? (total || null) : c.budget_moyen} />}</dd>
            </div>
          ))}
        </dl>

        <h3 className="etiquette text-rouge mb-2">Profil</h3>
        <dl className="mb-8">
          <Donnee label="Tour de poignet">{c.poignet_mm ? `${c.poignet_mm} mm` : '—'}</Donnee>
          <Donnee label="Métaux">{c.metaux?.length ? c.metaux.join(', ') : '—'}</Donnee>
          <Donnee label="Complications">{c.complications?.length ? c.complications.join(', ') : '—'}</Donnee>
          <Donnee label="Boîtier">{c.boitier || '—'}</Donnee>
          <Donnee label="Contact WhatsApp">{c.accepte_relances ? 'Accord donné pour arrivages et suivi' : 'Pas d’accord pour les relances'}</Donnee>
          {c.notes && <Donnee label="Notes"><span className="whitespace-pre-wrap">{c.notes}</span></Donnee>}
        </dl>

        <h3 className="etiquette text-rouge mb-3">Wishlist</h3>
        {c.wishlist?.length ? (
          <ul className="grid gap-2 mb-8">{c.wishlist.map(w => <li key={w} className="font-titre text-[19px] py-2 trait-b">{w}</li>)}</ul>
        ) : <p className="text-gris mb-8">Aucune pièce recherchée.</p>}

        <div className="flex items-center justify-between mb-3">
          <h3 className="etiquette text-rouge">Demandes en cours</h3>
          <button type="button" onClick={() => setDemande(true)} className="text-[12.5px] text-gris hover:text-rouge min-h-11 transition-colors duration-300">+ Nouvelle demande</button>
        </div>
        {demandes.length ? (
          <ul className="grid gap-2 mb-8">
            {demandes.map(a => (
              <li key={a.id}><button type="button" onClick={() => { fermer(); aller('pipeline'); }} className="w-full text-left trait rounded-[2px] p-4 hover:bg-blanc transition-colors duration-300">
                <p className="text-encre/90">{a.demande}</p>
                <p className="text-[12px] text-gris mt-1">{ETAPE_LABEL[a.etape]}{a.budget ? <> · budget <Montant dzd={a.budget} /></> : null}</p>
              </button></li>
            ))}
          </ul>
        ) : <p className="text-gris mb-8">Aucune demande en cours.</p>}

        {reservees.length > 0 && (
          <>
            <h3 className="etiquette text-rouge mb-3">Réservées</h3>
            <ul className="mb-8">{reservees.map(p => <LignePiece key={p.id} p={p} date={p.entree_le} />)}</ul>
          </>
        )}

        <h3 className="etiquette text-rouge mb-3">Historique d’achats</h3>
        {achats.length ? <ul>{achats.map(p => <LignePiece key={p.id} p={p} date={p.vendu_le} />)}</ul> : <p className="text-gris">Aucun achat enregistré.</p>}
      </Tiroir>

      <FormClient ouvert={modifier} fermer={() => setModifier(false)} client={c} />
      <WhatsAppVip ouvert={wa} fermer={() => setWa(false)} client={c} />
      <FormAcquisition ouvert={demande} fermer={() => setDemande(false)} clientId={c.id} />
    </>
  );
}

function LignePiece({ p, date }) {
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-4 py-3 trait-b last:border-0">
      <span className="font-titre text-[19px] leading-tight">{nomPiece(p)}</span>
      <Montant dzd={p.prix_vente} className="text-[13.5px] self-center" />
      <span className="text-[12px] text-gris chiffres">Réf. {p.reference} · {STATUTS_PIECE[p.statut]} {dateCourte(date)}</span>
    </li>
  );
}
