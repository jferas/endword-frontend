import Link from "next/link";

export default function ProfileImage({
  name,
  imageUrl,
  size = 32,
  href,
}: {
  name: string | null;
  imageUrl: string | null;
  size?: 32 | 112;
  href?: string;
}) {
  const dimensions = size === 32 ? "h-8 w-8" : "h-28 w-28";
  const image = (
    <div className={`${dimensions} shrink-0`}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          width={size}
          height={size}
          className={`${dimensions} rounded-full object-cover`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div
          className={`flex ${dimensions} items-center justify-center rounded-full bg-gray-200 font-semibold text-gray-700 ${size === 112 ? "text-4xl" : ""}`}
          aria-hidden="true"
        >
          {Array.from(name?.trim() ?? "")[0]?.toUpperCase() || "?"}
        </div>
      )}
    </div>
  );
  return href && name?.trim() ? (
    <Link
      href={href}
      aria-label={`View profile for ${name}`}
      className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      {image}
    </Link>
  ) : image;
}
