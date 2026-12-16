import { memo, type CSSProperties } from 'react';
import { getHue, getInitials } from '../utils/avatar';

type Props = {
  name: string;
  size?: 'md' | 'lg';
};

export const CompanyAvatar = memo(function CompanyAvatar({ name, size = 'md' }: Props) {
  const style = { '--avatar-hue': getHue(name) } as CSSProperties;

  return (
    <span className={`company-avatar company-avatar--${size}`} style={style} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
});
