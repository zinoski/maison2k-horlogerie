import { CalendarClock, Package, Wrench, CircleCheck, Inbox, Users, SquareKanban, Lock, ArrowUpRight } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { Carte, Titre, Vide, ICONE } from '../components/ui.jsx';
import { ETAPES, montantCourt, depuis, dateHeure } from '../lib/format.js';

const ICONES_ACTIVITE = { rdv: CalendarClock, arrivage: Package, revision: Wrench, vente: CircleCheck, demande: Inbox, client: Users, pipeline: SquareKanban, reservation: Lock };

export default function Salon({ aller }) {
  const { pieces, acquisitions, clients, activites, reglages, estDirection } = useStore();
  const enCoffre = pieces.filter(p => p.statut === 'coffre' || p.statut === 'reserve');
  const valeurCoffre = enCoffre.reduce((s, p) => s + (p.prix_vente || 0), 0);
  const coutCoffre = enCoffre.reduce((s, p) => s + (p.prix_achat || 0), 0);

  const debutMois = new Date(); debutMois.setDate(1); const debut = debutMois.toISOString().slice(0, 10);
  const ventesMois = pieces.filter(p => p.statut === 'vendu' && p.vendu_le >= debut);
  const caMois = ventesMois.reduce((s, p) => s + (p.prix_vente || 0), 0);

  // Conversion VIP : demandes de clients VIP et collectionneurs ouvertes sur 90 jours, part arrivée à « Vendu / Livré »
  const il90 = Date.now() - 90 * 864e5;
  const vipIds = new Set(clients.filter(c => c.niveau !== 'prospect').map(c => c.id));
  const demandesVip = acquisitions.filter(a => vipIds.has(a.client_id) && new Date(a.cree_le).getTime() >= il90);
  const vendusVip = demandesVip.filter(a => a.etape === 'vendu');
  const taux = demandesVip.length ? Math.round((vendusVip.length / demandesVip.length) * 100) : null;

  const enCours = acquisitions.filter(a => a.etape !== 'vendu');
  const enSourcing = enCours.filter(a => a.etape === 'sourcing').length;

  const rdvs = acquisitions.filter(a => a.rdv_le && new Date(a.rdv_le) >= new Date(new Date().setHours(0, 0, 0, 0))).sort((a, b) => a.rdv_le.localeCompare(b.rdv_le));
  const nomClient = id => clients.find(c => c.id === id)?.nom || 'Client';
  const fmt = v => montantCourt(v, reglages.devise, reglages.taux);

  const kpis = [
    { label: 'Valeur du coffre-fort', valeur: fmt(valeurCoffre), detail: `${enCoffre.length} pièce${enCoffre.length > 1 ? 's' : ''} en coffre ou réservée${enCoffre.length > 1 ? 's' : ''}${estDirection && coutCoffre ? ` · coût ${fmt(coutCoffre)}` : ''}`, vers: 'coffre' },
    { label: 'Ventes du mois', valeur: fmt(caMois), detail: `${ventesMois.length} pièce${ventesMois.length > 1 ? 's' : ''} vendue${ventesMois.length > 1 ? 's' : ''} depuis le 1er`, vers: 'coffre' },
    { label: 'Conversion VIP', valeur: taux === null ? '—' : `${taux} %`, detail: demandesVip.length ? `${vendusVip.length} vente${vendusVip.length > 1 ? 's' : ''} sur ${demandesVip.length} demande${demandesVip.length > 1 ? 's' : ''} VIP · 90 jours` : 'Aucune demande VIP sur 90 jours', vers: 'pipeline' },
    { label: 'Acquisitions en cours', valeur: String(enCours.length), detail: `dont ${enSourcing} en sourcing`, vers: 'pipeline' },
  ];

  return (
    <>
      <Titre surtitre={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>Vue exécutive</Titre>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-px bg-rouge/15 filet rounded-[3px] overflow-hidden mb-10">
        {kpis.map(k => (
          <button key={k.label} type="button" onClick={() => aller(k.vers)} className="group text-left bg-papier p-5 md:p-8 hover:bg-blanc transition-colors duration-300 ease-out">
            <p className="etiquette flex items-center justify-between gap-2">{k.label}<ArrowUpRight {...ICONE} size={14} className="opacity-0 group-hover:opacity-100 text-rouge transition-opacity duration-300" /></p>
            <p className="font-sans chiffres text-[26px] md:text-[36px] font-light tracking-tight mt-4 mb-2 text-encre">{k.valeur}</p>
            <p className="text-[12px] text-gris leading-snug">{k.detail}</p>
          </button>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1fr_380px] gap-8">
        <Carte className="p-6 md:p-8">
          <h2 className="font-titre text-[26px] mb-6">Activité récente</h2>
          {activites.length ? (
            <ol className="grid">
              {activites.slice(0, 12).map(e => {
                const I = ICONES_ACTIVITE[e.type] || Inbox;
                return (
                  <li key={e.id} className="grid grid-cols-[36px_1fr] md:grid-cols-[36px_1fr_auto] gap-x-4 gap-y-1 py-4 trait-b last:border-0">
                    <span className="size-9 grid place-items-center rounded-full trait text-rouge"><I {...ICONE} size={16} /></span>
                    <p className="text-encre/90 leading-snug self-center">{e.texte}</p>
                    <time className="col-start-2 md:col-start-3 text-[12px] text-gris self-center whitespace-nowrap">{depuis(e.quand)}</time>
                  </li>
                );
              })}
            </ol>
          ) : <Vide icone={Inbox} titre="Aucune activité" texte="Les ventes, arrivages, rendez-vous et demandes s’afficheront ici." />}
        </Carte>

        <div className="grid gap-8 content-start">
          <Carte className="p-6 md:p-8">
            <h2 className="font-titre text-[26px] mb-5">Salon privé à venir</h2>
            {rdvs.length ? (
              <ul className="grid gap-4">
                {rdvs.map(a => (
                  <li key={a.id} className="grid gap-1 pb-4 trait-b last:border-0 last:pb-0">
                    <p className="text-rouge text-[12.5px] first-letter:uppercase">{dateHeure(a.rdv_le)}</p>
                    <button type="button" onClick={() => aller('clients', a.client_id)} className="text-left font-titre text-[20px] hover:text-rouge transition-colors duration-300">{nomClient(a.client_id)}</button>
                    <p className="text-gris text-[13px]">{a.demande}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gris">Aucun rendez-vous planifié.</p>}
          </Carte>

          <Carte className="p-6 md:p-8">
            <h2 className="font-titre text-[26px] mb-5">Pipeline</h2>
            <ul className="grid gap-3">
              {ETAPES.map(e => {
                const n = acquisitions.filter(a => a.etape === e.id).length;
                const max = Math.max(1, ...ETAPES.map(x => acquisitions.filter(a => a.etape === x.id).length));
                return (
                  <li key={e.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 items-center">
                    <span className="text-[13px] text-encre/85">{e.label}</span>
                    <span className="chiffres text-[13px] text-gris">{n}</span>
                    <span className="col-span-2 h-px bg-encre/10 relative"><span className="absolute inset-y-0 left-0 bg-rouge" style={{ width: `${(n / max) * 100}%` }} /></span>
                  </li>
                );
              })}
            </ul>
          </Carte>
        </div>
      </div>
    </>
  );
}
