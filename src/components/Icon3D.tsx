const files = import.meta.glob<string>("@/assets/icons/*.webp", {
  eager: true,
  import: "default",
});

export type Icon3DName =
  | "bold" | "briefcase" | "built" | "business" | "cap" | "care" | "chat" | "clock" | "email"
  | "engineering" | "globe" | "healthcare" | "idea" | "law" | "medal" | "operations" | "phone"
  | "pin" | "shield" | "target" | "team" | "technology";

const urls = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".webp", ""), url])
);

/** Small decorative 3D icon. Always sits next to the words it illustrates. */
const Icon3D = ({ name, className = "w-14 h-14" }: { name: Icon3DName; className?: string }) => (
  <img
    src={urls[name]}
    alt=""
    width={256}
    height={256}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={`flex-shrink-0 select-none ${className}`}
  />
);

export default Icon3D;
