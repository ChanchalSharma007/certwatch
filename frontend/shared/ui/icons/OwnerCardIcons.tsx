type IconProps = {
  className?: string;
};

export function PencilIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M11.7 4.3 15.7 8.3 7.4 16.6H3.4v-4L11.7 4.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="m10.3 5.7 4 4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function EyeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2.8 10S5.6 5.5 10 5.5 17.2 10 17.2 10 14.4 14.5 10 14.5 2.8 10 2.8 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function EyeOffIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.2 3.2 16.8 16.8M8.1 8.3A2.1 2.1 0 0 0 11.7 12M5.1 5.8C3.6 7 2.8 10 2.8 10S5.6 14.5 10 14.5c1.3 0 2.5-.3 3.5-.8M8.2 5.7C8.8 5.6 9.4 5.5 10 5.5c4.4 0 7.2 4.5 7.2 4.5a10 10 0 0 1-1.7 2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CopyIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect
        x="7"
        y="7"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
