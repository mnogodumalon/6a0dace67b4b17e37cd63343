// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface DeodorantHommage {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produkt_name?: string;
    marke?: string;
    duftrichtung?: LookupValue;
    bewertung?: LookupValue;
    haltbarkeit_stunden?: number;
    besonderheiten?: LookupValue[];
    lieblingsmoment?: string;
    empfehlung?: boolean;
    foto?: string;
  };
}

export const APP_IDS = {
  DEODORANT_HOMMAGE: '6a0dacd29aefda8b2a73107c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'deodorant_hommage': {
    duftrichtung: [{ key: "frisch_zitrus", label: "Frisch & Zitrus" }, { key: "blumig", label: "Blumig" }, { key: "ozeanisch", label: "Ozeanisch" }, { key: "unparfuemiert", label: "Unparfümiert" }, { key: "sonstige", label: "Sonstige" }, { key: "holzig_wuerzig", label: "Holzig & Würzig" }],
    bewertung: [{ key: "gut", label: "⭐ Gut" }, { key: "sehr_gut", label: "⭐⭐ Sehr gut" }, { key: "ausgezeichnet", label: "⭐⭐⭐ Ausgezeichnet" }, { key: "legendaer", label: "⭐⭐⭐⭐ Legendär" }],
    besonderheiten: [{ key: "alkoholfrei", label: "Alkoholfrei" }, { key: "vegan", label: "Vegan" }, { key: "dermatologisch_getestet", label: "Dermatologisch getestet" }, { key: "langzeitschutz", label: "Langzeitschutz" }, { key: "natuerliche_inhaltsstoffe", label: "Natürliche Inhaltsstoffe" }, { key: "ohne_aluminium", label: "Ohne Aluminium" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'deodorant_hommage': {
    'produkt_name': 'string/text',
    'marke': 'string/text',
    'duftrichtung': 'lookup/select',
    'bewertung': 'lookup/radio',
    'haltbarkeit_stunden': 'number',
    'besonderheiten': 'multiplelookup/checkbox',
    'lieblingsmoment': 'string/textarea',
    'empfehlung': 'bool',
    'foto': 'file',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateDeodorantHommage = StripLookup<DeodorantHommage['fields']>;