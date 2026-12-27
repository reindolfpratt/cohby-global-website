interface Picture3DProps {
  src: string;
  width: number;
  height: number;
  /** Seconds to offset the drift, so neighbouring pictures do not move together. */
  delay?: number;
  /** For pictures visible as soon as the page opens. */
  eager?: boolean;
  className?: string;
}

/** Decorative 3D picture that drifts gently. Stays still for people who turn motion off. */
const Picture3D = ({ src, width, height, delay = 0, eager = false, className = "" }: Picture3DProps) => (
  <img
    src={src}
    width={width}
    height={height}
    alt=""
    loading={eager ? "eager" : "lazy"}
    decoding="async"
    draggable={false}
    style={{ animationDelay: `${-delay}s` }}
    className={`select-none pointer-events-none motion-safe:animate-drift ${className}`}
  />
);

export default Picture3D;
