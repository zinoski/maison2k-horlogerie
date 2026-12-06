// Primitives d'interface : boutons, champs, panneaux, fenêtres, tiroir, badges, montants.
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useStore } from '../lib/store.jsx';
import { montant } from '../lib/format.js';

export const ICONE = { strokeWidth: 1.25, size: 18 };

const cx = (...c) => c.filter(Boolean).join(' ');

export function Bouton({ variante = 'secondaire', className, children, ...p }) {
  const v = {
    principal: 'bg-rouge text-fond hover:bg-rouge-f border border-rouge',
    secondaire: 'filet text-encre hover:bg-blanc hover:border-rouge/40',
    discret: 'text-gris hover:text-encre border border-transparent',
  }[variante];
  return (
    <button type="button" className={cx('inline-flex items-center justify-center gap-2 min-h-11 px-5 text-[13px] tracking-wide rounded-[2px] transition-all duration-300 ease-out disabled:opacity-40 disabled:pointer-events-none', v, className)} {...p}>
      {children}
    </button>
  );
}

export function LienBouton({ variante = 'principal', className, children, ...p }) {
  const v = variante === 'principal' ? 'bg-rouge text-fond hover:bg-rouge-f border border-rouge' : 'filet text-encre hover:bg-blanc';
  return <a className={cx('inline-flex items-center justify-center gap-2 min-h-11 px-5 text-[13px] tracking-wide rounded-[2px] transition-all duration-300 ease-out', v, className)} {...p}>{children}</a>;
}

export function Carte({ className, children, ...p }) {
  return <section className={cx('bg-papier filet rounded-[3px]', className)} {...p}>{children}</section>;
}

export function Titre({ surtitre, children, action }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        {surtitre && <p className="etiquette mb-2">{surtitre}</p>}
        <h1 className="font-titre text-[34px] md:text-[42px] leading-none font-medium text-encre">{children}</h1>
      </div>
      {action}
    </header>
  );
}

const TONS = {
  or: 'text-rouge border-rouge/40',
  neutre: 'text-gris border-encre/15',
  jade: 'text-ok border-ok/40',
  rubis: 'text-alerte border-alerte/40',
};
export function Badge({ ton = 'neutre', children, className }) {
  return <span className={cx('inline-flex items-center gap-1 px-2 py-[2px] text-[10.5px] uppercase tracking-[0.14em] border rounded-[2px] whitespace-nowrap', TONS[ton], className)}>{children}</span>;
}

export function Montant({ dzd, className }) {
  const { reglages } = useStore();
  return <span className={cx('chiffres', className)}>{montant(dzd, reglages.devise, reglages.taux)}</span>;
}

export function Champ({ label, aide, children, className }) {
  const id = useId();
  return (
    <label htmlFor={id} className={cx('grid gap-2', className)}>
      <span className="etiquette">{label}</span>
      {typeof children === 'function' ? children(id) : children}
      {aide && <span className="text-[12px] text-gris">{aide}</span>}
    </label>
  );
}

const styleChamp = 'w-full min-h-11 bg-blanc trait rounded-[2px] px-3 py-2.5 text-[15px] text-encre placeholder:text-gris-c focus:outline-none focus:border-rouge/60 transition-colors duration-300';
export const Saisie = ({ className, ...p }) => <input className={cx(styleChamp, 'chiffres', className)} {...p} />;
export const Zone = ({ className, ...p }) => <textarea className={cx(styleChamp, 'min-h-24 resize-y', className)} {...p} />;
export const Liste = ({ className, children, ...p }) => <select className={cx(styleChamp, 'appearance-none bg-[length:12px] pr-9', className)} style={{ backgroundImage: 'linear-gradient(45deg,transparent 50%,#5E625C 50%),linear-gradient(135deg,#5E625C 50%,transparent 50%)', backgroundPosition: 'calc(100% - 18px) 55%, calc(100% - 13px) 55%', backgroundSize: '5px 5px', backgroundRepeat: 'no-repeat' }} {...p}>{children}</select>;

export function Puces({ options, valeurs, onChange, label }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="etiquette mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(o => {
          const actif = valeurs.includes(o);
          return (
            <button key={o} type="button" aria-pressed={actif} onClick={() => onChange(actif ? valeurs.filter(v => v !== o) : [...valeurs, o])}
              className={cx('min-h-9 px-3 text-[12.5px] rounded-[2px] border transition-all duration-300 ease-out', actif ? 'border-rouge text-rouge bg-rouge/5' : 'border-encre/10 text-gris hover:text-encre')}>
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// Fenêtre et tiroir partagent : Échap pour fermer, focus au premier champ, défilement de la page bloqué.
function useCouche(ouvert, fermer, ref) {
  useEffect(() => {
    if (!ouvert) return;
    const avant = document.activeElement;
    const touche = e => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', touche);
    document.documentElement.style.overflow = 'hidden';
    const t = setTimeout(() => ref.current?.querySelector('input,select,textarea,button:not([data-fermer])')?.focus(), 30);
    return () => { clearTimeout(t); document.removeEventListener('keydown', touche); document.documentElement.style.overflow = ''; avant?.focus?.(); };
  }, [ouvert, fermer, ref]);
}

export function Fenetre({ ouvert, fermer, titre, surtitre, children, pied, large }) {
  const ref = useRef(null);
  const idTitre = useId();
  useCouche(ouvert, fermer, ref);
  if (!ouvert) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-[#111111]/45" onClick={fermer} />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={idTitre}
        className={cx('relative bg-papier filet w-full md:rounded-[3px] max-h-[100dvh] md:max-h-[90dvh] h-[100dvh] md:h-auto flex flex-col', large ? 'md:w-[760px]' : 'md:w-[580px]')}>
        <header className="flex items-start justify-between gap-4 px-6 md:px-8 pt-6 pb-5 filet-b">
          <div>
            {surtitre && <p className="etiquette mb-1.5">{surtitre}</p>}
            <h2 id={idTitre} className="font-titre text-[28px] leading-tight">{titre}</h2>
          </div>
          <button type="button" data-fermer onClick={fermer} aria-label="Fermer" className="size-11 -mr-3 grid place-items-center text-gris hover:text-encre transition-colors duration-300"><X {...ICONE} /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">{children}</div>
        {pied && <footer className="flex gap-3 justify-end px-6 md:px-8 py-4 filet-t pb-[max(1rem,env(safe-area-inset-bottom))] [&>*]:flex-1 md:[&>*]:flex-none">{pied}</footer>}
      </div>
    </div>,
    document.body
  );
}

export function Tiroir({ ouvert, fermer, titre, surtitre, entete, children }) {
  const ref = useRef(null);
  const idTitre = useId();
  useCouche(ouvert, fermer, ref);
  if (!ouvert) return null;
  return createPortal(
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/60" onClick={fermer} />
      <aside ref={ref} role="dialog" aria-modal="true" aria-labelledby={idTitre}
        className="absolute right-0 top-0 h-full w-full md:w-[560px] bg-fond md:border-l md:border-rouge/20 flex flex-col tiroir-entree">
        <header className="px-6 md:px-8 pt-6 pb-6 filet-b">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {surtitre && <p className="etiquette mb-2">{surtitre}</p>}
              <h2 id={idTitre} className="font-titre text-[32px] leading-[1.05] font-medium">{titre}</h2>
            </div>
            <button type="button" data-fermer onClick={fermer} aria-label="Fermer" className="size-11 -mr-3 shrink-0 grid place-items-center text-gris hover:text-encre transition-colors duration-300"><X {...ICONE} /></button>
          </div>
          {entete}
        </header>
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </aside>
    </div>,
    document.body
  );
}

export function Vide({ icone: Icone, titre, texte, action }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6">
      {Icone && <div className="size-14 grid place-items-center rounded-full filet text-rouge mb-5"><Icone strokeWidth={1.25} size={22} /></div>}
      <p className="font-titre text-[24px] mb-2">{titre}</p>
      {texte && <p className="text-gris max-w-sm mb-6">{texte}</p>}
      {action}
    </div>
  );
}

export function Donnee({ label, children, className }) {
  return (
    <div className={cx('py-3 trait-b grid grid-cols-[150px_1fr] gap-4 items-baseline', className)}>
      <dt className="etiquette">{label}</dt>
      <dd className="text-encre chiffres">{children}</dd>
    </div>
  );
}
