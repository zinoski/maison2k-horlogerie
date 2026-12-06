// Fenêtres de création partagées : client VIP, pièce au coffre, demande d'acquisition, message WhatsApp VIP.
import { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { Bouton, Champ, Fenetre, LienBouton, Liste, Puces, Saisie, Zone, ICONE } from '../components/ui.jsx';
import {
  AUTHENTIFICATION, BOUTIQUE, COMPLICATIONS, ETAPES, ETATS, MATERIAUX, NIVEAUX, STATUTS_PIECE,
  affTel, lienWhatsApp, nomPiece, normTel, prenom, telValide, uid
} from '../lib/format.js';

const Erreur = ({ children }) => children ? <p role="alert" className="text-alerte text-[13px] mt-5">{children}</p> : null;

// ---------------------------------------------------------------------------
export function FormClient({ ouvert, fermer, client, onEnregistre }) {
  const { clients, act } = useStore();
  const vierge = { nom: '', telephone: '', niveau: 'prospect', budget_moyen: '', poignet_mm: '', metaux: [], complications: [], boitier: '', conseiller: '', notes: '', wishlist: [], accepte_relances: false };
  const [f, setF] = useState(vierge);
  const [souhait, setSouhait] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (ouvert) { setF(client ? { ...client, telephone: affTel(client.telephone) } : vierge); setErr(''); setSouhait(''); } }, [ouvert]); // eslint-disable-line react-hooks/exhaustive-deps
  const maj = (k, v) => setF(x => ({ ...x, [k]: v }));

  const enregistrer = () => {
    const tel = normTel(f.telephone);
    if (!f.nom.trim()) return setErr('Le nom est obligatoire.');
    if (!telValide(tel)) return setErr('Numéro WhatsApp incomplet. Exemple : 0555 12 34 56.');
    const doublon = clients.find(c => c.telephone === tel && c.id !== client?.id);
    if (doublon) return setErr(`Ce numéro appartient déjà à ${doublon.nom}.`);
    const wishlist = souhait.trim() ? [...f.wishlist, souhait.trim()] : f.wishlist;
    const c = { ...f, id: client?.id || uid(), nom: f.nom.trim(), telephone: tel, wishlist,
      budget_moyen: f.budget_moyen === '' ? null : Number(f.budget_moyen), poignet_mm: f.poignet_mm === '' ? null : Number(f.poignet_mm) };
    act('client/enregistrer', { client: c });
    onEnregistre?.(c);
    fermer();
  };

  return (
    <Fenetre ouvert={ouvert} fermer={fermer} large surtitre="Clienteling" titre={client ? 'Modifier le profil' : 'Nouveau client VIP'}
      pied={<><Bouton onClick={fermer}>Annuler</Bouton><Bouton variante="principal" onClick={enregistrer}>Enregistrer</Bouton></>}>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-5">
        <Champ label="Nom et prénom">{id => <Saisie id={id} value={f.nom} onChange={e => maj('nom', e.target.value)} autoComplete="off" />}</Champ>
        <Champ label="WhatsApp">{id => <Saisie id={id} type="tel" inputMode="tel" value={f.telephone} onChange={e => maj('telephone', e.target.value)} placeholder="0555 12 34 56" autoComplete="off" />}</Champ>
        <Champ label="Niveau">{id => <Liste id={id} value={f.niveau} onChange={e => maj('niveau', e.target.value)}>{Object.entries(NIVEAUX).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Liste>}</Champ>
        <Champ label="Conseiller attitré">{id => <Saisie id={id} value={f.conseiller} onChange={e => maj('conseiller', e.target.value)} autoComplete="off" />}</Champ>
        <Champ label="Budget moyen (DA)">{id => <Saisie id={id} type="number" inputMode="numeric" min="0" step="10000" value={f.budget_moyen ?? ''} onChange={e => maj('budget_moyen', e.target.value)} />}</Champ>
        <Champ label="Tour de poignet (mm)">{id => <Saisie id={id} type="number" inputMode="numeric" min="100" max="260" value={f.poignet_mm ?? ''} onChange={e => maj('poignet_mm', e.target.value)} />}</Champ>
        <div className="md:col-span-2"><Puces label="Métaux préférés" options={MATERIAUX} valeurs={f.metaux} onChange={v => maj('metaux', v)} /></div>
        <div className="md:col-span-2"><Puces label="Complications" options={COMPLICATIONS} valeurs={f.complications} onChange={v => maj('complications', v)} /></div>
        <Champ label="Taille de boîtier">{id => <Saisie id={id} value={f.boitier} onChange={e => maj('boitier', e.target.value)} placeholder="Ex. 38 à 40 mm" />}</Champ>
        <Champ label="Ajouter à la wishlist">{id => <Saisie id={id} value={souhait} onChange={e => setSouhait(e.target.value)} placeholder="Marque, modèle, référence" />}</Champ>
        {f.wishlist.length > 0 && (
          <ul className="md:col-span-2 flex flex-wrap gap-2">
            {f.wishlist.map(w => (
              <li key={w} className="flex items-center gap-2 trait rounded-[2px] pl-3 text-[13px]">{w}
                <button type="button" aria-label={`Retirer ${w}`} onClick={() => maj('wishlist', f.wishlist.filter(x => x !== w))} className="size-9 text-gris hover:text-encre">×</button>
              </li>
            ))}
          </ul>
        )}
        <Champ label="Notes" className="md:col-span-2">{id => <Zone id={id} value={f.notes} onChange={e => maj('notes', e.target.value)} />}</Champ>
        <label className="md:col-span-2 flex items-start gap-3 text-[13.5px] text-encre/90 cursor-pointer">
          <input type="checkbox" className="mt-1 size-4 accent-[#6C0F0F]" checked={f.accepte_relances} onChange={e => maj('accepte_relances', e.target.checked)} />
          Le client accepte d’être contacté sur WhatsApp pour les arrivages et le suivi (à cocher après lui avoir posé la question).
        </label>
      </div>
      <Erreur>{err}</Erreur>
    </Fenetre>
  );
}

// ---------------------------------------------------------------------------
export function FormPiece({ ouvert, fermer, piece }) {
  const { clients, act, estDirection } = useStore();
  const vierge = { marque: '', modele: '', reference: '', serie: '', annee: '', materiau: 'Acier', diametre_mm: '', etat: 'neuf', boite: true, papiers: true, prix_achat: '', prix_vente: '', statut: 'coffre', authentification: 'a_faire', client_id: '' };
  const [f, setF] = useState(vierge);
  const [err, setErr] = useState('');
  useEffect(() => { if (ouvert) { setF(piece ? { ...piece, client_id: piece.client_id || '' } : vierge); setErr(''); } }, [ouvert]); // eslint-disable-line react-hooks/exhaustive-deps
  const maj = (k, v) => setF(x => ({ ...x, [k]: v }));
  const num = v => v === '' || v === null ? null : Number(v);

  const enregistrer = () => {
    if (!f.marque.trim() || !f.modele.trim() || !f.reference.trim()) return setErr('Marque, modèle et référence sont obligatoires.');
    if ((f.statut === 'reserve' || f.statut === 'vendu') && !f.client_id) return setErr('Indiquez le client pour une pièce réservée ou vendue.');
    const p = { ...f, id: piece?.id || uid(), marque: f.marque.trim(), modele: f.modele.trim(), reference: f.reference.trim(), serie: f.serie.trim(),
      annee: num(f.annee), diametre_mm: num(f.diametre_mm), prix_achat: num(f.prix_achat), prix_vente: num(f.prix_vente),
      client_id: f.client_id || null, entree_le: piece?.entree_le || new Date().toISOString().slice(0, 10),
      vendu_le: f.statut === 'vendu' ? (piece?.vendu_le || new Date().toISOString().slice(0, 10)) : null };
    act('piece/enregistrer', { piece: p });
    fermer();
  };

  return (
    <Fenetre ouvert={ouvert} fermer={fermer} large surtitre="Coffre-fort" titre={piece ? 'Modifier la pièce' : 'Enregistrer une montre au coffre'}
      pied={<><Bouton onClick={fermer}>Annuler</Bouton><Bouton variante="principal" onClick={enregistrer}>Enregistrer</Bouton></>}>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-5">
        <Champ label="Marque">{id => <Saisie id={id} value={f.marque} onChange={e => maj('marque', e.target.value)} placeholder="Ex. Patek Philippe" />}</Champ>
        <Champ label="Modèle">{id => <Saisie id={id} value={f.modele} onChange={e => maj('modele', e.target.value)} placeholder="Ex. Calatrava" />}</Champ>
        <Champ label="Référence">{id => <Saisie id={id} value={f.reference} onChange={e => maj('reference', e.target.value)} autoComplete="off" />}</Champ>
        <Champ label="Numéro de série">{id => <Saisie id={id} value={f.serie} onChange={e => maj('serie', e.target.value)} autoComplete="off" />}</Champ>
        <Champ label="Année">{id => <Saisie id={id} type="number" inputMode="numeric" min="1900" max="2100" value={f.annee ?? ''} onChange={e => maj('annee', e.target.value)} />}</Champ>
        <Champ label="Diamètre (mm)">{id => <Saisie id={id} type="number" inputMode="decimal" step="0.1" value={f.diametre_mm ?? ''} onChange={e => maj('diametre_mm', e.target.value)} />}</Champ>
        <Champ label="Matériau">{id => <Liste id={id} value={f.materiau} onChange={e => maj('materiau', e.target.value)}>{MATERIAUX.map(m => <option key={m}>{m}</option>)}</Liste>}</Champ>
        <Champ label="État">{id => <Liste id={id} value={f.etat} onChange={e => maj('etat', e.target.value)}>{Object.entries(ETATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Liste>}</Champ>
        <fieldset className="md:col-span-2 grid gap-2">
          <legend className="etiquette mb-2">Boîte et papiers</legend>
          <div className="flex flex-wrap gap-6 text-[13.5px]">
            <label className="flex items-center gap-2 min-h-11 cursor-pointer"><input type="checkbox" className="size-4 accent-[#6C0F0F]" checked={f.boite} onChange={e => maj('boite', e.target.checked)} />Boîte d’origine</label>
            <label className="flex items-center gap-2 min-h-11 cursor-pointer"><input type="checkbox" className="size-4 accent-[#6C0F0F]" checked={f.papiers} onChange={e => maj('papiers', e.target.checked)} />Papiers / garantie</label>
          </div>
        </fieldset>
        {estDirection && <Champ label="Prix d’achat (DA)" aide="Visible par la direction uniquement.">{id => <Saisie id={id} type="number" inputMode="numeric" min="0" step="1000" value={f.prix_achat ?? ''} onChange={e => maj('prix_achat', e.target.value)} />}</Champ>}
        <Champ label="Prix de vente (DA)">{id => <Saisie id={id} type="number" inputMode="numeric" min="0" step="1000" value={f.prix_vente ?? ''} onChange={e => maj('prix_vente', e.target.value)} />}</Champ>
        <Champ label="Disponibilité">{id => <Liste id={id} value={f.statut} onChange={e => maj('statut', e.target.value)}>{Object.entries(STATUTS_PIECE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Liste>}</Champ>
        <Champ label="Authentification">{id => <Liste id={id} value={f.authentification} onChange={e => maj('authentification', e.target.value)}>{Object.entries(AUTHENTIFICATION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Liste>}</Champ>
        {(f.statut === 'reserve' || f.statut === 'vendu' || f.statut === 'sourcing') && (
          <Champ label={f.statut === 'sourcing' ? 'Recherchée pour (facultatif)' : 'Client'} className="md:col-span-2">
            {id => <Liste id={id} value={f.client_id} onChange={e => maj('client_id', e.target.value)}><option value="">—</option>{clients.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</Liste>}
          </Champ>
        )}
      </div>
      <Erreur>{err}</Erreur>
    </Fenetre>
  );
}

// ---------------------------------------------------------------------------
export function FormAcquisition({ ouvert, fermer, clientId }) {
  const { clients, pieces, act } = useStore();
  const [f, setF] = useState({});
  const [err, setErr] = useState('');
  useEffect(() => { if (ouvert) { setF({ client_id: clientId || '', demande: '', budget: '', etape: 'demande', piece_id: '' }); setErr(''); } }, [ouvert, clientId]);
  const maj = (k, v) => setF(x => ({ ...x, [k]: v }));
  const enregistrer = () => {
    if (!f.client_id) return setErr('Choisissez le client.');
    if (!f.demande.trim()) return setErr('Décrivez la pièce recherchée.');
    act('acquisition/enregistrer', { acquisition: { id: uid(), client_id: f.client_id, demande: f.demande.trim(), budget: f.budget === '' ? null : Number(f.budget), etape: f.etape, piece_id: f.piece_id || null, rdv_le: null } });
    fermer();
  };
  return (
    <Fenetre ouvert={ouvert} fermer={fermer} surtitre="Pipeline" titre="Nouvelle demande d’acquisition"
      pied={<><Bouton onClick={fermer}>Annuler</Bouton><Bouton variante="principal" onClick={enregistrer}>Enregistrer</Bouton></>}>
      <div className="grid gap-5">
        <Champ label="Client">{id => <Liste id={id} value={f.client_id || ''} onChange={e => maj('client_id', e.target.value)}><option value="">Choisir…</option>{clients.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}</Liste>}</Champ>
        <Champ label="Pièce recherchée">{id => <Zone id={id} value={f.demande || ''} onChange={e => maj('demande', e.target.value)} placeholder="Marque, modèle, référence, cadran, exigences (Full Set…)" />}</Champ>
        <div className="grid md:grid-cols-2 gap-5">
          <Champ label="Budget annoncé (DA)">{id => <Saisie id={id} type="number" inputMode="numeric" min="0" step="10000" value={f.budget ?? ''} onChange={e => maj('budget', e.target.value)} />}</Champ>
          <Champ label="Étape">{id => <Liste id={id} value={f.etape || 'demande'} onChange={e => maj('etape', e.target.value)}>{ETAPES.filter(e => e.id !== 'vendu').map(e => <option key={e.id} value={e.id}>{e.label}</option>)}</Liste>}</Champ>
        </div>
        <Champ label="Pièce du coffre liée (facultatif)">{id => <Liste id={id} value={f.piece_id || ''} onChange={e => maj('piece_id', e.target.value)}><option value="">Aucune pour l’instant</option>{pieces.filter(p => p.statut !== 'vendu').map(p => <option key={p.id} value={p.id}>{nomPiece(p)} · {p.reference}</option>)}</Liste>}</Champ>
      </div>
      <Erreur>{err}</Erreur>
    </Fenetre>
  );
}

// ---------------------------------------------------------------------------
// WhatsApp VIP : le message s'ouvre dans WhatsApp, le conseiller relit et envoie. Rien ne part seul.
export function WhatsAppVip({ ouvert, fermer, client }) {
  const { pieces, acquisitions, act } = useStore();
  const achats = useMemo(() => pieces.filter(p => p.client_id === client?.id && p.statut === 'vendu'), [pieces, client]);
  const demandes = useMemo(() => acquisitions.filter(a => a.client_id === client?.id && a.etape !== 'vendu'), [acquisitions, client]);
  const [modele, setModele] = useState('rdv');
  const [rdv, setRdv] = useState('');
  const [sujet, setSujet] = useState('');
  const [lien, setLien] = useState('');
  const [texte, setTexte] = useState('');

  useEffect(() => { if (ouvert && client) { setModele('rdv'); setRdv(''); setLien(demandes[0]?.id || ''); setSujet(demandes[0]?.demande || client.wishlist?.[0] || ''); } }, [ouvert]); // eslint-disable-line react-hooks/exhaustive-deps

  const p = prenom(client?.nom);
  const signature = client?.conseiller ? `${client.conseiller}, ${BOUTIQUE.nom}` : BOUTIQUE.nom;
  const quand = rdv ? new Date(rdv).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '[date et heure]';
  const MODELES = {
    rdv: { label: 'Rendez-vous en salon privé', txt: `Bonjour ${p}, je vous propose un rendez-vous privé en boutique le ${quand}${sujet ? `, pour vous présenter ${sujet}` : ''}. Adresse : ${BOUTIQUE.adresse}. Ce créneau vous convient-il ?\n${signature}` },
    arrivage: { label: 'Pièce de sa wishlist disponible', relance: true, txt: `Bonjour ${p}, une pièce de votre liste de recherche est disponible : ${sujet || '[pièce]'}. Souhaitez-vous la découvrir en salon privé ?\n${signature}` },
    suivi: { label: 'Suivi après achat', relance: true, txt: `Bonjour ${p}, j’espère que votre ${achats[0] ? nomPiece(achats[0]) : '[pièce]'} vous donne entière satisfaction. Nous restons à votre disposition pour son entretien.\n${signature}` },
    libre: { label: 'Message libre', txt: `Bonjour ${p}, ` },
  };
  useEffect(() => { if (ouvert) setTexte(MODELES[modele].txt); }, [ouvert, modele, rdv, sujet]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!client) return null;
  const trou = /\[[^\]]*\]/.test(texte);
  const sansAccord = MODELES[modele].relance && !client.accepte_relances;

  const ouvrir = e => {
    if (trou || !texte.trim()) { e.preventDefault(); return; }
    if (modele === 'rdv' && rdv) {
      act('rdv', { client_id: client.id, texte: quand });
      const acq = acquisitions.find(a => a.id === lien);
      if (acq) act('acquisition/enregistrer', { acquisition: { ...acq, rdv_le: new Date(rdv).toISOString() } });
    }
    fermer();
  };

  return (
    <Fenetre ouvert={ouvert} fermer={fermer} surtitre={`${client.nom} · ${affTel(client.telephone)}`} titre="Contacter via WhatsApp VIP"
      pied={<><Bouton onClick={fermer}>Annuler</Bouton>
        <LienBouton href={lienWhatsApp(client.telephone, texte)} target="_blank" rel="noopener noreferrer" onClick={ouvrir} aria-disabled={trou || !texte.trim()} className={trou || !texte.trim() ? 'opacity-40 pointer-events-none' : ''}>
          <MessageCircle {...ICONE} size={16} />Ouvrir WhatsApp
        </LienBouton></>}>
      <div className="grid gap-5">
        <Champ label="Modèle">{id => <Liste id={id} value={modele} onChange={e => setModele(e.target.value)}>{Object.entries(MODELES).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}</Liste>}</Champ>
        {modele === 'rdv' && (
          <div className="grid md:grid-cols-2 gap-5">
            <Champ label="Date et heure">{id => <Saisie id={id} type="datetime-local" value={rdv} onChange={e => setRdv(e.target.value)} />}</Champ>
            <Champ label="Lier à une demande">{id => <Liste id={id} value={lien} onChange={e => { setLien(e.target.value); const a = demandes.find(x => x.id === e.target.value); if (a) setSujet(a.demande); }}><option value="">Aucune</option>{demandes.map(a => <option key={a.id} value={a.id}>{a.demande}</option>)}</Liste>}</Champ>
          </div>
        )}
        {(modele === 'rdv' || modele === 'arrivage') && (
          <Champ label="Pièce concernée">{id => <Saisie id={id} value={sujet} onChange={e => setSujet(e.target.value)} list="souhaits" />}</Champ>
        )}
        <datalist id="souhaits">{(client.wishlist || []).map(w => <option key={w} value={w} />)}</datalist>
        <Champ label="Message" aide="Le message s’ouvre dans WhatsApp : relisez, puis appuyez sur Envoyer.">{id => <Zone id={id} rows={7} value={texte} onChange={e => setTexte(e.target.value)} />}</Champ>
        {(trou || sansAccord) && (
          <div className="border-l border-rouge pl-4 text-[13px] text-gris grid gap-1">
            {trou && <p>Remplacez le texte entre crochets avant d’ouvrir WhatsApp.</p>}
            {sansAccord && <p>Ce client n’a pas donné son accord pour être contacté au sujet des arrivages et du suivi.</p>}
          </div>
        )}
      </div>
    </Fenetre>
  );
}
