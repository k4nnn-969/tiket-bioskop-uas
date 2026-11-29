import styles from "./tix-logo.module.css";

type TixLogoProps = {
  inverted?: boolean;
  compact?: boolean;
  booking?: boolean;
  className?: string;
};

export function TixLogo({ inverted = false, compact = false, booking = false, className = "" }: TixLogoProps) {
  return (
    <span
      className={`${styles.logo} ${inverted ? styles.inverted : ""} ${compact ? styles.compact : ""} ${booking ? styles.booking : ""} ${className}`}
      aria-label="TIX ID"
    >
      <span className={styles.tix}>TIX</span>
      <span className={styles.bolt} aria-hidden="true" />
      <span className={styles.id}>ID</span>
    </span>
  );
}
