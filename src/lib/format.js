// Formats, libellés et liens partagés par tous les écrans.

export const BOUTIQUE = {
  nom: 'Maison 2K',
  adresse: '47 Bd Mohamed Saïd Hamdine, Hydra',
  horaires: 'du samedi au jeudi de 10 h à 22 h, le vendredi de 17 h à 23 h'
};

export const NIVEAUX = {
  collectionneur: { label: 'Collectionneur', ordre: 0 },
  vip: { label: 'VIP', ordre: 1 },
  prospect: { label: 'Prospect qualifié', ordre: 2 }
};

export const STATUTS_PIECE = {
  coffre: 'En coffre',
  reserve: 'Réservée',
  sourcing: 'En sourcing',
  vendu: 'Vendue'
};

export const ETATS = { neuf: 'Neuve', pre_owned: 'Certifiée pre-owned' };

export const AUTHENTIFICATION = {
  verifiee: 'Authentifiée',
  en_cours: 'Expertise en cours',
  a_faire: 'À expertiser'
};

export const ETAPES = [
  { id: 'demande', label: 'Demande reçue' },
  { id: 'sourcing', label: 'Recherche / Sourcing' },
  { id: 'authentification', label: 'Authentification' },
  { id: 'salon', label: 'Présentation Salon Privé' },
  { id: 'vendu', label: 'Vendu / Livré' }
];
export const ETAPE_LABEL = Object.fromEntries(ETAPES.map(e => [e.id, e.label]));

export const MATERIAUX = ['Acier', 'Or jaune', 'Or rose', 'Or gris', 'Platine', 'Acier et or jaune', 'Acier et or gris', 'Titane', 'Céramique'];
export const COMPLICATIONS = ['Date', 'Chronographe', 'GMT', 'Phases de lune', 'Quantième perpétuel', 'Tourbillon', 'Répétition minutes', 'Trois aiguilles'];

// Montants stockés en DZD. EUR / USD seulement si la direction a saisi un taux (Réglages).
export function montant(dzd, devise = 'DZD', taux = {}) {
  if (dzd === null || dzd === undefined || dzd === '') return '—';
  const n = Number(dzd);
  if (devise !== 'DZD' && taux[devise]) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: devise, maximumFractionDigits: 0 }).format(n / taux[devise]);
  }
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' DA';
}

// Montant court pour les KPI : 48,6 M DA
export function montantCourt(dzd, devise = 'DZD', taux = {}) {
  let n = Number(dzd) || 0;
  let suffixe = ' DA';
  if (devise !== 'DZD' && taux[devise]) { n = n / taux[devise]; suffixe = devise === 'EUR' ? ' €' : ' $'; }
  if (n >= 1e6) return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(n / 1e6) + ' M' + suffixe;
  if (n >= 1e3) return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n / 1e3) + ' k' + suffixe;
  return new Intl.NumberFormat('fr-FR').format(n) + suffixe;
}

export const dateCourte = iso => iso ? new Date(iso.length === 10 ? iso + 'T12:00' : iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const dateHeure = iso => iso ? new Date(iso).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
export function depuis(iso) {
  const j = Math.round((Date.now() - new Date(iso).getTime()) / 864e5);
  if (j <= 0) return "aujourd'hui";
  if (j === 1) return 'hier';
  if (j < 30) return `il y a ${j} jours`;
  return dateCourte(iso);
}

export const chiffresSeuls = s => String(s ?? '').replace(/\D/g, '');
export function normTel(v) {
  let d = chiffresSeuls(v);
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 10 && d.startsWith('0')) d = '213' + d.slice(1);
  else if (d.length === 9 && /^[567]/.test(d)) d = '213' + d;
  return d;
}
export const telValide = d => /^213[567]\d{8}$/.test(d) || (!d.startsWith('213') && d.length >= 8 && d.length <= 15);
export function affTel(d) {
  d = chiffresSeuls(d);
  if (/^213\d{9}$/.test(d)) { const n = '0' + d.slice(3); return `${n.slice(0, 4)} ${n.slice(4, 6)} ${n.slice(6, 8)} ${n.slice(8)}`; }
  return '+' + d;
}
export const lienWhatsApp = (tel, texte) => `https://wa.me/${chiffresSeuls(tel)}?text=${encodeURIComponent(texte)}`;

export const prenom = nom => String(nom || '').trim().split(/\s+/)[0];
export const nomPiece = p => p ? `${p.marque} ${p.modele}` : '';
export const marge = p => (p?.prix_vente && p?.prix_achat) ? p.prix_vente - p.prix_achat : null;
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
