// DONNÉES DE DÉMONSTRATION — FICTIVES.
// Clients, téléphones, numéros de série, prix et événements sont inventés pour montrer l'outil.
// Seuls les marques, modèles et références horlogères correspondent à des pièces réelles.
// À vider avant la mise en service (Réglages > « Repartir d'une base vide »).

const jour = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };
const date = n => jour(n).slice(0, 10);
const rendezVous = (n, h, m) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.toISOString(); };

export const clientsDemo = [
  {
    id: 'c1', nom: 'Yacine Belkacem', telephone: '213500000101', niveau: 'collectionneur',
    budget_moyen: 9500000, poignet_mm: 185, metaux: ['Acier', 'Or gris'], complications: ['Chronographe', 'GMT'],
    boitier: '40 à 42 mm', conseiller: 'Conseiller A', accepte_relances: true,
    notes: 'Préfère les rendez-vous en fin de journée. Collection orientée sport chic.',
    wishlist: ['Patek Philippe Nautilus 5811/1G-001', 'Rolex Daytona 126500LN cadran blanc'],
    cree_le: jour(-420)
  },
  {
    id: 'c2', nom: 'Amel Haddad', telephone: '213500000102', niveau: 'vip',
    budget_moyen: 3200000, poignet_mm: 150, metaux: ['Or rose', 'Acier'], complications: ['Trois aiguilles', 'Date'],
    boitier: '33 à 36 mm', conseiller: 'Conseiller B', accepte_relances: true,
    notes: 'Cadeau d’anniversaire de mariage prévu au printemps.',
    wishlist: ['Cartier Tank Must grand modèle'],
    cree_le: jour(-210)
  },
  {
    id: 'c3', nom: 'Riad Mansouri', telephone: '213500000103', niveau: 'vip',
    budget_moyen: 2800000, poignet_mm: 175, metaux: ['Acier'], complications: ['Date', 'GMT'],
    boitier: '40 à 41 mm', conseiller: 'Conseiller A', accepte_relances: false,
    notes: 'Voyage souvent : intéressé par les GMT.',
    wishlist: ['Rolex GMT-Master II 126710BLRO'],
    cree_le: jour(-95)
  },
  {
    id: 'c4', nom: 'Lina Cherif', telephone: '213500000104', niveau: 'prospect',
    budget_moyen: 1200000, poignet_mm: 160, metaux: ['Acier'], complications: ['Trois aiguilles'],
    boitier: '36 à 39 mm', conseiller: 'Conseiller B', accepte_relances: true,
    notes: 'Première montre mécanique. Venue via Instagram.',
    wishlist: ['Tudor Black Bay 58'],
    cree_le: jour(-12)
  },
  {
    id: 'c5', nom: 'Sofiane Ait Ali', telephone: '213500000105', niveau: 'collectionneur',
    budget_moyen: 6000000, poignet_mm: 180, metaux: ['Acier', 'Platine'], complications: ['Chronographe', 'Phases de lune'],
    boitier: '39 à 42 mm', conseiller: 'Conseiller A', accepte_relances: true,
    notes: 'Exige le Full Set et l’historique de révision.',
    wishlist: ['Omega Speedmaster Moonwatch Professional 310.30.42.50.01.001'],
    cree_le: jour(-640)
  }
];

export const piecesDemo = [
  { id: 'p1', marque: 'Rolex', modele: 'Datejust 41', reference: '126334', serie: 'DEMO-41K7Q2', annee: 2023, materiau: 'Acier et or gris', diametre_mm: 41, etat: 'neuf', boite: true, papiers: true, prix_achat: 2350000, prix_vente: 2790000, statut: 'coffre', authentification: 'verifiee', client_id: null, entree_le: date(-18) },
  { id: 'p2', marque: 'Rolex', modele: 'Submariner Date', reference: '126610LN', serie: 'DEMO-26L0N8', annee: 2022, materiau: 'Acier', diametre_mm: 41, etat: 'pre_owned', boite: true, papiers: true, prix_achat: 2480000, prix_vente: 2950000, statut: 'reserve', authentification: 'verifiee', client_id: 'c3', entree_le: date(-40) },
  { id: 'p3', marque: 'Patek Philippe', modele: 'Nautilus', reference: '5711/1A-010', serie: 'DEMO-57A110', annee: 2019, materiau: 'Acier', diametre_mm: 40, etat: 'pre_owned', boite: true, papiers: true, prix_achat: 14800000, prix_vente: 16900000, statut: 'coffre', authentification: 'verifiee', client_id: null, entree_le: date(-65) },
  { id: 'p4', marque: 'Omega', modele: 'Speedmaster Moonwatch Professional', reference: '310.30.42.50.01.001', serie: 'DEMO-3104250', annee: 2024, materiau: 'Acier', diametre_mm: 42, etat: 'neuf', boite: true, papiers: true, prix_achat: 1150000, prix_vente: 1390000, statut: 'coffre', authentification: 'verifiee', client_id: null, entree_le: date(-6) },
  { id: 'p5', marque: 'Cartier', modele: 'Ballon Bleu de Cartier 42 mm', reference: 'W69012Z4', serie: 'DEMO-BB42Z4', annee: 2021, materiau: 'Acier', diametre_mm: 42, etat: 'pre_owned', boite: true, papiers: false, prix_achat: 690000, prix_vente: 845000, statut: 'coffre', authentification: 'en_cours', client_id: null, entree_le: date(-3) },
  { id: 'p6', marque: 'Cartier', modele: 'Santos de Cartier grand modèle', reference: 'WSSA0018', serie: 'DEMO-SA0018', annee: 2023, materiau: 'Acier', diametre_mm: 39.8, etat: 'neuf', boite: true, papiers: true, prix_achat: 1180000, prix_vente: 1420000, statut: 'vendu', authentification: 'verifiee', client_id: 'c2', entree_le: date(-80), vendu_le: date(-9) },
  { id: 'p7', marque: 'Rolex', modele: 'GMT-Master II', reference: '126710BLRO', serie: 'DEMO-71BLRO', annee: 2021, materiau: 'Acier', diametre_mm: 40, etat: 'pre_owned', boite: true, papiers: true, prix_achat: null, prix_vente: null, statut: 'sourcing', authentification: 'a_faire', client_id: 'c3', entree_le: date(-2) },
  { id: 'p8', marque: 'Omega', modele: 'Seamaster Diver 300M', reference: '210.30.42.20.03.001', serie: 'DEMO-21003001', annee: 2022, materiau: 'Acier', diametre_mm: 42, etat: 'pre_owned', boite: false, papiers: true, prix_achat: 520000, prix_vente: 640000, statut: 'vendu', authentification: 'verifiee', client_id: 'c5', entree_le: date(-60), vendu_le: date(-21) },
  { id: 'p9', marque: 'Tudor', modele: 'Black Bay 58', reference: 'M79030N-0001', serie: 'DEMO-79030N', annee: 2023, materiau: 'Acier', diametre_mm: 39, etat: 'neuf', boite: true, papiers: true, prix_achat: 640000, prix_vente: 765000, statut: 'coffre', authentification: 'verifiee', client_id: null, entree_le: date(-14) },
  { id: 'p10', marque: 'Rolex', modele: 'Cosmograph Daytona', reference: '126500LN', serie: 'DEMO-6500LN', annee: 2024, materiau: 'Acier', diametre_mm: 40, etat: 'neuf', boite: true, papiers: true, prix_achat: 5900000, prix_vente: 6650000, statut: 'vendu', authentification: 'verifiee', client_id: 'c1', entree_le: date(-30), vendu_le: date(-4) }
];

export const acquisitionsDemo = [
  { id: 'a1', client_id: 'c1', demande: 'Patek Philippe Nautilus 5811/1G-001, Full Set exigé', budget: 25000000, etape: 'sourcing', piece_id: null, rdv_le: null, cree_le: jour(-26), maj_le: jour(-5) },
  { id: 'a2', client_id: 'c3', demande: 'Rolex GMT-Master II 126710BLRO bracelet Jubilee', budget: 3600000, etape: 'authentification', piece_id: 'p7', rdv_le: null, cree_le: jour(-19), maj_le: jour(-2) },
  { id: 'a3', client_id: 'c4', demande: 'Tudor Black Bay 58, première montre mécanique', budget: 800000, etape: 'salon', piece_id: 'p9', rdv_le: rendezVous(2, 17, 30), cree_le: jour(-12), maj_le: jour(-1) },
  { id: 'a4', client_id: 'c2', demande: 'Cartier Tank Must grand modèle', budget: 900000, etape: 'demande', piece_id: null, rdv_le: null, cree_le: jour(-1), maj_le: jour(-1) },
  { id: 'a5', client_id: 'c1', demande: 'Rolex Cosmograph Daytona 126500LN', budget: 7000000, etape: 'vendu', piece_id: 'p10', rdv_le: null, cree_le: jour(-48), maj_le: jour(-4) },
  { id: 'a6', client_id: 'c5', demande: 'Omega Seamaster Diver 300M cadran bleu', budget: 700000, etape: 'vendu', piece_id: 'p8', rdv_le: null, cree_le: jour(-55), maj_le: jour(-21) }
];

export const activitesDemo = [
  { id: 'e1', type: 'rdv', texte: 'Réservation salon privé : Lina Cherif, présentation Tudor Black Bay 58', quand: jour(-1) },
  { id: 'e2', type: 'arrivage', texte: 'Arrivage pièce certifiée : Cartier Ballon Bleu 42 mm (W69012Z4), expertise en cours', quand: jour(-3) },
  { id: 'e3', type: 'vente', texte: 'Vente : Rolex Cosmograph Daytona 126500LN à Yacine Belkacem', quand: jour(-4) },
  { id: 'e4', type: 'revision', texte: 'Rappel entretien : Sofiane Ait Ali, Omega Seamaster Diver 300M, contrôle d’étanchéité proposé', quand: jour(-7) },
  { id: 'e5', type: 'arrivage', texte: 'Arrivage pièce neuve : Omega Speedmaster Moonwatch Professional', quand: jour(-6) }
];
