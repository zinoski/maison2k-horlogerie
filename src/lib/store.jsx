// Stockage des données. Aujourd'hui : navigateur (localStorage), pour la démonstration.
// Les écrans n'appellent que les actions ci-dessous : brancher Supabase revient à
// réécrire ces actions (voir supabase/schema.sql), sans toucher aux écrans.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { clientsDemo, piecesDemo, acquisitionsDemo, activitesDemo } from '../data/demo.js';
import { uid, nomPiece } from './format.js';

const CLE = 'm2k-horlogerie-v1';

const etatDemo = () => ({
  clients: clientsDemo, pieces: piecesDemo, acquisitions: acquisitionsDemo, activites: activitesDemo,
  reglages: { role: 'direction', devise: 'DZD', taux: { EUR: null, USD: null }, demo: true }
});
const etatVide = reglages => ({ clients: [], pieces: [], acquisitions: [], activites: [], reglages: { ...reglages, demo: false } });

function charger() {
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.clients) return s; } catch { /* stockage indisponible */ }
  return etatDemo();
}

const maintenant = () => new Date().toISOString();
const journal = (etat, type, texte) => ({ ...etat, activites: [{ id: uid(), type, texte, quand: maintenant() }, ...etat.activites].slice(0, 200) });

function reducer(etat, a) {
  switch (a.type) {
    case 'client/enregistrer': {
      const existe = etat.clients.some(c => c.id === a.client.id);
      const clients = existe ? etat.clients.map(c => c.id === a.client.id ? a.client : c) : [{ ...a.client, cree_le: maintenant() }, ...etat.clients];
      const e = { ...etat, clients };
      return existe ? e : journal(e, 'client', `Nouveau client : ${a.client.nom}`);
    }
    case 'piece/enregistrer': {
      const existe = etat.pieces.some(p => p.id === a.piece.id);
      const pieces = existe ? etat.pieces.map(p => p.id === a.piece.id ? a.piece : p) : [a.piece, ...etat.pieces];
      const e = { ...etat, pieces };
      return existe ? e : journal(e, 'arrivage', `Entrée au coffre : ${nomPiece(a.piece)} (${a.piece.reference})`);
    }
    case 'piece/statut': {
      const p = etat.pieces.find(x => x.id === a.id);
      const maj = { ...p, statut: a.statut, client_id: 'client_id' in a ? a.client_id : p.client_id, vendu_le: a.statut === 'vendu' ? maintenant().slice(0, 10) : p.vendu_le };
      const e = { ...etat, pieces: etat.pieces.map(x => x.id === a.id ? maj : x) };
      const client = etat.clients.find(c => c.id === maj.client_id);
      if (a.statut === 'vendu') return journal(e, 'vente', `Vente : ${nomPiece(p)}${client ? ' à ' + client.nom : ''}`);
      if (a.statut === 'reserve') return journal(e, 'reservation', `Réservation : ${nomPiece(p)}${client ? ' pour ' + client.nom : ''}`);
      return e;
    }
    case 'acquisition/enregistrer': {
      const existe = etat.acquisitions.some(x => x.id === a.acquisition.id);
      const acq = { ...a.acquisition, maj_le: maintenant(), cree_le: a.acquisition.cree_le || maintenant() };
      const e = { ...etat, acquisitions: existe ? etat.acquisitions.map(x => x.id === acq.id ? acq : x) : [acq, ...etat.acquisitions] };
      const client = etat.clients.find(c => c.id === acq.client_id);
      return existe ? e : journal(e, 'demande', `Demande d’acquisition : ${acq.demande}${client ? ' (' + client.nom + ')' : ''}`);
    }
    case 'acquisition/etape': {
      const acq = etat.acquisitions.find(x => x.id === a.id);
      let e = { ...etat, acquisitions: etat.acquisitions.map(x => x.id === a.id ? { ...x, etape: a.etape, maj_le: maintenant() } : x) };
      // Une acquisition passée à « Vendu » marque aussi la pièce liée comme vendue
      if (a.etape === 'vendu' && acq.piece_id) {
        const p = e.pieces.find(x => x.id === acq.piece_id);
        if (p && p.statut !== 'vendu') e = reducer(e, { type: 'piece/statut', id: p.id, statut: 'vendu', client_id: acq.client_id });
        return e;
      }
      const client = etat.clients.find(c => c.id === acq.client_id);
      const libelles = { sourcing: 'Sourcing lancé', authentification: 'Authentification', salon: 'Présentation salon privé', demande: 'Demande reçue', vendu: 'Vendu / Livré' };
      return journal(e, 'pipeline', `${libelles[a.etape]} : ${acq.demande}${client ? ' (' + client.nom + ')' : ''}`);
    }
    case 'rdv': {
      const client = etat.clients.find(c => c.id === a.client_id);
      return journal(etat, 'rdv', `Rendez-vous salon privé proposé : ${client?.nom || ''}, ${a.texte}`);
    }
    case 'reglages': return { ...etat, reglages: { ...etat.reglages, ...a.reglages } };
    case 'demo/vider': return etatVide(etat.reglages);
    case 'demo/recharger': return { ...etatDemo(), reglages: { ...etat.reglages, demo: true } };
    default: return etat;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [etat, dispatch] = useReducer(reducer, undefined, charger);
  useEffect(() => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée */ } }, [etat]);
  const estDirection = etat.reglages.role === 'direction';
  const act = useCallback((type, payload = {}) => dispatch({ type, ...payload }), []);
  const valeur = useMemo(() => ({ ...etat, estDirection, act }), [etat, estDirection, act]);
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
