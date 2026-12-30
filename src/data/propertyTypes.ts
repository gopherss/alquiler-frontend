export const PROPERTY_TYPES = [
  { key: 'Cuarto', label: 'Cuarto', icon: 'bed', color: '#D97706' },
  { key: 'Roomies', label: 'Roomies', icon: 'people', color: '#DB2777' },
  { key: 'Departamento', label: 'Departamento', icon: 'business', color: '#0EA5A4' },
  { key: 'Casa', label: 'Casa', icon: 'home', color: '#2563EB' },
  { key: 'Hostal/Hotel', label: 'Hostal/Hotel', icon: 'bed', color: '#E11D48' },
  { key: 'Oficina', label: 'Oficina', icon: 'briefcase', color: '#7C3AED' },
  { key: 'Local', label: 'Local', icon: 'storefront', color: '#EA580C' },
  { key: 'Terreno', label: 'Terreno', icon: 'map', color: '#16A34A' },
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number]['key'];

export const SEARCH_CATEGORIES: { key: 'Todos' | PropertyType; label: string; icon: string; color: string }[] = [
  { key: 'Todos', label: 'Todos', icon: 'apps', color: '#7C3AED' },
  ...PROPERTY_TYPES.map((p) => ({ key: p.key as PropertyType, label: p.label, icon: p.icon, color: p.color })),
];
