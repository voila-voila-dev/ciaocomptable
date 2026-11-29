import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes } from "react";

/** Bouton. `primary` (jaune surligneur) une seule fois par vue. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  /** Raccourci clavier affiché à droite, ex. "⌘K". */
  kbd?: string;
  /** Coins en équerre au survol. Par défaut true (sauf ghost). */
  corners?: boolean;
  children?: ReactNode;
}
export declare function Button(props: ButtonProps): JSX.Element;

/** Étiquette mono en capitales. */
export interface TagProps {
  tone?: "highlight" | "neutral" | "positive" | "negative" | "warning";
  /** Pastille d'état devant le texte. */
  dot?: boolean;
  children?: ReactNode;
}
export declare function Tag(props: TagProps): JSX.Element;

/** Carte bordée, sans ombre. `featured` ajoute les coins en équerre. */
export interface CardProps {
  eyebrow?: string;
  title?: ReactNode;
  footer?: ReactNode;
  featured?: boolean;
  children?: ReactNode;
}
export declare function Card(props: CardProps): JSX.Element;

/** Champ de saisie avec libellé, aide ou erreur. `figure` aligne un montant à droite en mono. */
export interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  figure?: boolean;
}
export declare function Field(props: FieldProps): JSX.Element;

/** Indicateur chiffré. Un nombre est formaté en euros (fr-FR). */
export interface StatProps {
  label: string;
  value: number | string;
  delta?: number | string;
  deltaLabel?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  /** false pour masquer le symbole €. */
  currency?: boolean;
}
export declare function Stat(props: StatProps): JSX.Element;

/** Une ligne d'écriture comptable (PCG). */
export interface LedgerRow {
  date: string;
  account: string;
  label: string;
  debit?: number;
  credit?: number;
}
/** Tableau d'écritures avec totaux et contrôle d'équilibre débit = crédit. */
export interface LedgerTableProps {
  rows: LedgerRow[];
  caption?: string;
}
export declare function LedgerTable(props: LedgerTableProps): JSX.Element;

/** Titre display. Entourer un mot de {accolades} pour le surligner au jaune. */
export interface HeadlineProps {
  children: string;
  size?: "l" | "xl";
  sub?: string;
  as?: "h1" | "h2";
}
export declare function Headline(props: HeadlineProps): JSX.Element;

/** Formate un montant : formatAmount(-1250.5) → "−1 250,50 €". */
export declare function formatAmount(value: number, opts?: { signed?: boolean; currency?: boolean }): string;
