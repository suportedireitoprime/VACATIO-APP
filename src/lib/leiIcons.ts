import { Scale, Landmark, Shield, Briefcase, Heart, Leaf, Car, BookOpen, Gavel, FileText, type LucideIcon } from 'lucide-react';

/** Icone representativo por lei, usado nas listas de resumos. */
export const LEI_ICON_MAP: Record<string, LucideIcon> = {
  cf88: Landmark,
  cp: Gavel,
  cpp: Gavel,
  cc: Scale,
  cpc: Scale,
  clt: Briefcase,
  cdc: Shield,
  ctb: Car,
  cflor: Leaf,
  eca: Heart,
  eoab: BookOpen,
  default: FileText,
};
