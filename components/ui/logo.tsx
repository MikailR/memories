interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "text-xl",
  md: "text-3xl",
  lg: "text-5xl",
};

export function Logo({ size = "md", className = "" }: LogoProps) {
  return (
    <h1
      className={`font-display font-bold tracking-tight text-foreground ${sizeStyles[size]} ${className}`}
    >
      Memories
    </h1>
  );
}
