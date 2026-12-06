import { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { Bouton, Champ, Fenetre, Saisie } from '../components/ui.jsx';

// Taux de change : jamais inventés. Tant qu'ils sont vides, tout reste en DZD.
export default function Reglages({ ouvert, fermer }) {
  const { reglages, act, estDirection } = useStore();
  const [eur, setEur] = useState(reglages.taux.EUR ?? '');
  const [usd, setUsd] = useState(reglages.taux.USD ?? '');

  const enregistrer = () => {
    const taux = { EUR: Number(eur) > 0 ? Number(eur) : null, USD: Number(usd) > 0 ? Number(usd) : null };
    const devise = taux[reglages.devise] || reglages.devise === 'DZD' ? reglages.devise : 'DZD';
    act('reglages', { reglages: { taux, devise } });
    fermer();
  };

  return (
    <Fenetre ouvert={ouvert} fermer={fermer} surtitre="Boutique" titre="Réglages"
      pied={<><Bouton onClick={fermer}>Annuler</Bouton><Bouton variante="principal" onClick={enregistrer} disabled={!estDirection}>Enregistrer</Bouton></>}>
      <div className="grid gap-8">
        <section className="grid gap-5">
          <p className="text-gris">Les montants sont saisis en dinars. Pour les afficher aussi en euros ou en dollars, indiquez le taux appliqué par la boutique.</p>
          <div className="grid md:grid-cols-2 gap-5">
            <Champ label="1 EUR = … DA">{id => <Saisie id={id} type="number" inputMode="decimal" min="0" value={eur} onChange={e => setEur(e.target.value)} placeholder="Taux de la boutique" disabled={!estDirection} />}</Champ>
            <Champ label="1 USD = … DA">{id => <Saisie id={id} type="number" inputMode="decimal" min="0" value={usd} onChange={e => setUsd(e.target.value)} placeholder="Taux de la boutique" disabled={!estDirection} />}</Champ>
          </div>
          {!estDirection && <p className="text-[12.5px] text-gris">Réservé à la direction.</p>}
        </section>

        {estDirection && (
          <section className="grid gap-3 filet-t pt-6">
            <p className="etiquette">Données</p>
            <p className="text-gris">{reglages.demo ? 'L’outil contient des données de démonstration fictives.' : 'Base de travail.'} Les données sont gardées dans ce navigateur jusqu’au branchement de Supabase.</p>
            <div className="flex flex-wrap gap-3">
              <Bouton onClick={() => { if (confirm('Effacer toutes les données de ce navigateur et repartir d’une base vide ?')) { act('demo/vider'); fermer(); } }}>Repartir d’une base vide</Bouton>
              <Bouton variante="discret" onClick={() => { if (confirm('Remplacer les données actuelles par les données de démonstration ?')) { act('demo/recharger'); fermer(); } }}>Recharger la démonstration</Bouton>
            </div>
          </section>
        )}
      </div>
    </Fenetre>
  );
}
