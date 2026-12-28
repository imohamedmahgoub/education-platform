// EduHub mark: an open book and a sun, read as a student with raised arms.
// The same drawing is in public/eduhub-logo.svg and the phone icons.
export default function Logo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 64 64" role="img" aria-label="EduHub">
      <rect width="64" height="64" rx="16" fill="#0b6b66" />
      <circle cx="32" cy="18" r="8" fill="#ffc247" />
      <path d="M10 25C19 25 27 29 30.5 36V54C25 48 18 45.5 10 45.5Z" fill="#fff" />
      <path d="M54 25C45 25 37 29 33.5 36V54C39 48 46 45.5 54 45.5Z" fill="#8fe3d6" />
    </svg>
  );
}
