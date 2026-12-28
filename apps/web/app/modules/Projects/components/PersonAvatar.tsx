import { getInitials } from "~/modules/Social/social.api";

type PersonAvatarProps = {
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  sizeClass?: string;
};

export function PersonAvatar({
  firstName,
  lastName,
  avatarUrl,
  sizeClass = "size-11",
}: PersonAvatarProps) {
  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#2E1C2E] text-xs font-extrabold text-[#FFA6CC]`}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="size-full object-cover" />
      ) : (
        <span>{getInitials(firstName, lastName)}</span>
      )}
    </div>
  );
}
