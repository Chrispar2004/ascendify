import AvatarSVG from '../components/AvatarSVG';

export default function AvatarDisplay({ avatarConfig, size = 150 }) {
  return (
    <BigHead
      width={size}
      height={size}
      {...avatarConfig}
    />
  );
}