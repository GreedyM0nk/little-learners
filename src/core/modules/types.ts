import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface LearningModuleDefinition {
  /** Unique module identifier (e.g., "alphabet", "calculator", "colors"). */
  id: string;
  /** Route path relative to root (e.g., "/alphabet"). */
  route: string;
  /** Display order in the launcher and navigation. */
  order: number;
  /** i18next key for the module title. */
  titleKey: string;
  /** i18next key for the short navigation label. */
  shortTitleKey: string;
  /** i18next key for the short description on the home tile. */
  descriptionKey: string;
  /** Lucide icon component used in navigation and tiles. */
  icon: LucideIcon;
  /** Primary card accent CSS color token or hex. */
  accentColor: string;
  /** Darker shade for tactile 3D button/card shadow. */
  accentDark: string;
  /** Soft pastel tile background. */
  accentTint: string;
  /** Optional decorative sample glyph/emoji shown on the home launcher tile. */
  badgeText?: string;
  /** Module root React component (can be React.lazy). */
  component: ComponentType;
  /** Optional flag to temporarily hide a module without removing registration. */
  enabled?: boolean;
}
