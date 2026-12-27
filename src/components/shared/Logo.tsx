// EduHub mark: an open book with a rising spark
export default function Logo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 48 48" role="img" aria-label="EduHub">
      <rect width="48" height="48" rx="14" fill="#173f4f" />
      <path d="M9 19q8-4 15 3v17q-7-6-15-3z" fill="#fff" />
      <path d="M39 19q-8-4-15 3v17q7-6 15-3z" fill="#7fd1c7" />
      <path d="M24 5l2.6 5.9L33 13l-6.4 2.1L24 21l-2.6-5.9L15 13l6.4-2.1z" fill="#f0b03a" />
    </svg>
  );
}
