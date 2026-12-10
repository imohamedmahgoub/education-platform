type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
  eyebrowClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  className = "",
  eyebrowClassName = "",
  titleClassName = "",
  descriptionClassName = "",
}: SectionHeaderProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {eyebrow && (
        <p className={`text-sm font-bold text-secondary ${eyebrowClassName}`}>
          {eyebrow}
        </p>
      )}

      <h2
        className={`text-2xl font-black text-primary sm:text-3xl ${titleClassName}`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`max-w-2xl text-sm leading-8 text-text-secondary sm:text-base ${descriptionClassName}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
