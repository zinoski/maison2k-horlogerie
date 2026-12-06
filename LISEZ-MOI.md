# Maison 2K — Salon Haute Horlogerie

CRM et inventaire pour les montres de luxe. Il s'ajoute au CRM existant (`Maison 2K - CRM/`) sans le remplacer.

## Lancer
```powershell
npm install
npm run dev
```
Puis ouvrir http://localhost:5181. Version à héberger : `npm run build` (dossier `dist/`).

## Contenu
- **Vue exécutive** : valeur du coffre, ventes du mois, conversion VIP (demandes VIP et collectionneurs des 90 derniers jours arrivées à « Vendu »), acquisitions en cours, activité, rendez-vous à venir.
- **Clients VIP** : recherche, niveaux, tiroir de détail (profil, wishlist, demandes, achats), message WhatsApp pré-rempli. Rien ne part automatiquement : WhatsApp s'ouvre, le conseiller relit et envoie.
- **Coffre-fort** : catalogue filtrable, fiche technique, réservation, vente. Prix d'achat et marge visibles par la direction seulement.
- **Acquisitions** : 5 étapes, glisser-déposer sur grand écran, liste par étape sur téléphone.
- **Profil** (Direction / Client Advisor) : sélecteur de démonstration. Avec Supabase, le rôle viendra du compte connecté.

## Charte
Charte Maison 2K, comme le CRM : Blood Red #6C0F0F (accent, boutons), Alabastre #E6ECE4 (fond), Noir #111111 (texte), Helvetica. Couleurs dans `src/index.css` (`@theme`).

## Données
- Démonstration **fictive** : clients, téléphones, numéros de série (préfixe `DEMO-`), prix, événements. Seuls marques, modèles et références horlogères correspondent à des pièces réelles.
- Réglages > « Repartir d'une base vide » avant tout usage réel.
- Les données sont aujourd'hui dans le navigateur (`localStorage`) : pas de partage entre appareils tant que Supabase n'est pas branché. Ne pas y saisir de vrais clients d'ici là.
- Devises : EUR et USD apparaissent seulement après saisie d'un taux par la direction (Réglages). Aucun taux par défaut.

## Supabase (étape suivante, non faite)
1. Le schéma du CRM existant doit être installé.
2. Exécuter `supabase/schema.sql` (profil horloger sur `clients`, tables `pieces`, `pieces_achat`, `acquisitions`, `activites`).
3. Réécrire les actions de `src/lib/store.jsx` pour appeler Supabase. Les écrans n'ont pas à changer.

## À compléter
- Photos des pièces : un cadran au trait sert de repère en attendant.
- Hébergement : GitHub Pages, https://zinoski.github.io/maison2k-horlogerie/ (dépôt public zinoski/maison2k-horlogerie). Chaque envoi sur `main` republie le site.
