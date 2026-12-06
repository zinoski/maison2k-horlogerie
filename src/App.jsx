import { useState } from 'react';
import { LayoutDashboard, Users, Vault, SquareKanban, Settings2 } from 'lucide-react';
import { useStore } from './lib/store.jsx';
import { ICONE } from './components/ui.jsx';
import Reglages from './features/Reglages.jsx';
import Salon from './features/Salon.jsx';
import Clients from './features/Clients.jsx';
import Coffre from './features/Coffre.jsx';
import Pipeline from './features/Pipeline.jsx';

const VUES = [
  { id: 'salon', label: 'Salon', long: 'Vue exécutive', icone: LayoutDashboard, Composant: Salon },
  { id: 'clients', label: 'Clients', long: 'Clients VIP', icone: Users, Composant: Clients },
  { id: 'coffre', label: 'Coffre', long: 'Coffre-fort', icone: Vault, Composant: Coffre },
  { id: 'pipeline', label: 'Pipeline', long: 'Acquisitions', icone: SquareKanban, Composant: Pipeline },
];

export default function App() {
  const { reglages, act } = useStore();
  const [vue, setVue] = useState('salon');
  const [cible, setCible] = useState(null); // ouvrir directement une fiche depuis une autre vue
  const [reglagesOuverts, setReglagesOuverts] = useState(false);
  const aller = (v, id = null) => { setVue(v); setCible(id); window.scrollTo(0, 0); };
  const { Composant } = VUES.find(v => v.id === vue);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[248px_1fr]">
      {/* Navigation ordinateur */}
      <nav aria-label="Navigation principale" className="hidden md:flex flex-col sticky top-0 h-dvh border-r border-rouge/15 px-6 py-8">
        <div className="mb-12">
          <img src={`${import.meta.env.BASE_URL}logo-maison-2k.png`} alt="Maison 2K" width="200" height="74" className="w-[200px] h-auto" />
          <p className="etiquette mt-4 text-rouge">Salon Haute Horlogerie</p>
        </div>
        <ul className="grid gap-1">
          {VUES.map(({ id, long, icone: I }) => (
            <li key={id}>
              <button type="button" onClick={() => aller(id)} aria-current={vue === id ? 'page' : undefined}
                className={`w-full flex items-center gap-3 min-h-11 px-3 text-[13.5px] rounded-[2px] transition-all duration-300 ease-out ${vue === id ? 'text-encre bg-papier filet' : 'text-gris hover:text-encre border border-transparent'}`}>
                <I {...ICONE} className={vue === id ? 'text-rouge' : ''} />{long}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto grid gap-4">
          <Commandes />
          <button type="button" onClick={() => setReglagesOuverts(true)} className="flex items-center gap-3 min-h-11 px-3 text-[13px] text-gris hover:text-encre transition-colors duration-300"><Settings2 {...ICONE} />Réglages</button>
        </div>
      </nav>

      <div className="min-w-0">
        {/* En-tête mobile */}
        <header className="md:hidden sticky top-0 z-30 bg-fond/95 backdrop-blur border-b border-rouge/15 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between">
          <img src={`${import.meta.env.BASE_URL}logo-maison-2k.png`} alt="Maison 2K" width="130" height="48" className="w-[130px] h-auto" />
          <div className="flex items-center gap-1">
            <Commandes compact />
            <button type="button" onClick={() => setReglagesOuverts(true)} aria-label="Réglages" className="size-11 grid place-items-center text-gris"><Settings2 {...ICONE} /></button>
          </div>
        </header>

        {reglages.demo && (
          <p className="px-5 md:px-12 py-2.5 text-[12px] text-gris border-b border-rouge/10 bg-papier/60">
            Données de démonstration fictives (clients, numéros de série, prix). <button type="button" className="underline underline-offset-4 decoration-rouge/50 hover:text-encre" onClick={() => setReglagesOuverts(true)}>Repartir d’une base vide</button>
          </p>
        )}

        <main className="px-5 md:px-12 py-8 md:py-12 pb-28 md:pb-16 max-w-[1440px]">
          <Composant aller={aller} cible={cible} effacerCible={() => setCible(null)} />
        </main>
      </div>

      {/* Navigation mobile, au pouce */}
      <nav aria-label="Navigation principale" className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-fond/95 backdrop-blur border-t border-rouge/15 grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
        {VUES.map(({ id, label, icone: I }) => (
          <button key={id} type="button" onClick={() => aller(id)} aria-current={vue === id ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 min-h-16 text-[11px] tracking-wide transition-colors duration-300 ${vue === id ? 'text-rouge' : 'text-gris'}`}>
            <I {...ICONE} />{label}
          </button>
        ))}
      </nav>

      <Reglages ouvert={reglagesOuverts} fermer={() => setReglagesOuverts(false)} />
    </div>
  );

}

function Commandes({ compact }) {
  const { reglages, act } = useStore();
  const devises = ['DZD', 'EUR', 'USD'].filter(d => d === 'DZD' || reglages.taux[d]);
  return (
    <div className={compact ? 'flex items-center gap-1' : 'grid gap-3'}>
      <label className={compact ? 'sr-only' : 'etiquette'} htmlFor={compact ? 'role-m' : 'role-d'}>Profil</label>
      <select id={compact ? 'role-m' : 'role-d'} value={reglages.role} onChange={e => act('reglages', { reglages: { role: e.target.value } })}
        className="min-h-11 bg-papier filet rounded-[2px] px-3 text-[12.5px] text-encre">
        <option value="direction">Direction</option>
        <option value="conseiller">Client Advisor</option>
      </select>
      {devises.length > 1 && (
        <>
          <label className={compact ? 'sr-only' : 'etiquette'} htmlFor={compact ? 'dev-m' : 'dev-d'}>Devise</label>
          <select id={compact ? 'dev-m' : 'dev-d'} value={reglages.devise} onChange={e => act('reglages', { reglages: { devise: e.target.value } })}
            className="min-h-11 bg-papier filet rounded-[2px] px-3 text-[12.5px] text-encre chiffres">
            {devises.map(d => <option key={d}>{d}</option>)}
          </select>
        </>
      )}
    </div>
  );
}
