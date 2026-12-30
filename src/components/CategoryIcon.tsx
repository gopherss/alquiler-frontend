import { IoAppsOutline, IoBedOutline, IoBriefcaseOutline, IoBusinessOutline, IoHomeOutline, IoMapOutline, IoPeopleOutline, IoStorefrontOutline } from 'react-icons/io5';

export function CategoryIcon({ name, size = 16, color }: { name: string; size?: number; color?: string }) {
  const props = { size, color };
  switch (name) {
    case 'apps': return <IoAppsOutline {...props} />;
    case 'bed': return <IoBedOutline {...props} />;
    case 'business': return <IoBusinessOutline {...props} />;
    case 'home': return <IoHomeOutline {...props} />;
    case 'briefcase': return <IoBriefcaseOutline {...props} />;
    case 'storefront': return <IoStorefrontOutline {...props} />;
    case 'map': return <IoMapOutline {...props} />;
    case 'people': return <IoPeopleOutline {...props} />;
    default: return <IoAppsOutline {...props} />;
  }
}
