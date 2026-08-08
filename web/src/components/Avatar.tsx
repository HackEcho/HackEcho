import {
  Bot,
  Panda,
  Sparkles,
  Turtle,
  Snail,
  Ghost,
  Rocket,
  Star,
  Crown,
  Heart,
  Rabbit,
  Bug,
  Bird,
  Dog,
  Cat,
  Fish,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  panda: Panda,
  sparkles: Sparkles,
  turtle: Turtle,
  snail: Snail,
  ghost: Ghost,
  rocket: Rocket,
  star: Star,
  crown: Crown,
  heart: Heart,
  rabbit: Rabbit,
  bug: Bug,
  bird: Bird,
  dog: Dog,
  cat: Cat,
  fish: Fish,
};

const SIZES: Record<'sm' | 'md' | 'lg' | 'xl', number> = {
  sm: 15,
  md: 20,
  lg: 38,
  xl: 56,
};

export function Avatar({
  emoji,
  bg,
  size = 'md',
}: {
  emoji: string;
  bg?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const cls = ['avatar'];
  if (size !== 'md') cls.push(`avatar-${size}`);
  cls.push(`avatar-bg-${bg || 'violet'}`);
  const Cmp = ICONS[emoji] || Bot;
  return (
    <span className={cls.join(' ')}>
      <Cmp size={SIZES[size]} strokeWidth={2.2} style={{ color: '#fff', opacity: 0.94 }} aria-hidden="true" />
    </span>
  );
}
