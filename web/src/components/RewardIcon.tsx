import {
  MessageCircle,
  Wrench,
  Sparkles,
  Key,
  Snowflake,
  Scale,
  Coins,
  Telescope,
  PenTool,
  Wheat,
  Music,
  Unlock,
  Compass,
  FlaskConical,
  Repeat,
  Flame,
  Zap,
  Target,
  Trophy,
  Terminal,
  Star,
  Handshake,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  echo: MessageCircle,
  patch: Wrench,
  sigil: Sparkles,
  key: Key,
  coolant: Snowflake,
  scale: Scale,
  coins: Coins,
  galaxy: Telescope,
  forge: PenTool,
  grain: Wheat,
  music: Music,
  unlock: Unlock,
  compass: Compass,
  flask: FlaskConical,
  repeat: Repeat,
  flame: Flame,
  zap: Zap,
  target: Target,
  trophy: Trophy,
  python: Terminal,
  star: Star,
  handshake: Handshake,
  chat: MessageSquare,
};

export function RewardIcon({
  icon,
  size = 20,
  style,
}: {
  icon?: string | null;
  size?: number;
  style?: React.CSSProperties;
}) {
  const Cmp = (icon && ICONS[icon]) || Sparkles;
  return <Cmp size={size} style={style} aria-hidden="true" />;
}
