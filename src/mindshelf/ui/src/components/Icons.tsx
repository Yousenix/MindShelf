import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconBase({
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandMark(props: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 44 44"
      width="44"
      height="44"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect width="44" height="44" rx="14" fill="currentColor" />
      <path
        d="M11 31.5h22"
        stroke="#FFF9EC"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="13" y="18" width="5.2" height="12" rx="1.7" fill="#FFF9EC" />
      <rect x="19.7" y="14.2" width="5.5" height="15.8" rx="1.7" fill="#F1C56C" />
      <rect
        x="27.1"
        y="19.5"
        width="5.2"
        height="10.5"
        rx="1.7"
        fill="#FFF9EC"
        transform="rotate(10 29.7 30)"
      />
      <path
        d="M34.6 8.5c.3 1.9 1.1 2.7 2.9 3-1.8.3-2.6 1.1-2.9 3-.3-1.9-1.1-2.7-2.9-3 1.8-.3 2.6-1.1 2.9-3Z"
        fill="#F1C56C"
      />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M5 12h14" />
    </IconBase>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <IconBase fill="currentColor" stroke="none" {...props}>
      <path d="M12 2.8c.55 4.25 2.55 6.25 6.8 6.8-4.25.55-6.25 2.55-6.8 6.8-.55-4.25-2.55-6.25-6.8-6.8 4.25-.55 6.25-2.55 6.8-6.8Z" />
      <path d="M18.8 14.7c.27 2.12 1.28 3.13 3.4 3.4-2.12.27-3.13 1.28-3.4 3.4-.27-2.12-1.28-3.13-3.4-3.4 2.12-.27 3.13-1.28 3.4-3.4Z" />
    </IconBase>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.1 4.1" />
    </IconBase>
  );
}

export function XIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </IconBase>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 11a8 8 0 0 0-14.6-4.3L4 8.5" />
      <path d="M4 4v4.5h4.5" />
      <path d="M4 13a8 8 0 0 0 14.6 4.3L20 15.5" />
      <path d="M20 20v-4.5h-4.5" />
    </IconBase>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M9.5 7V4.8c0-.6.5-1.1 1.1-1.1h2.8c.6 0 1.1.5 1.1 1.1V7" />
      <path d="m6.4 7 .8 11.2c.1 1 .9 1.8 1.9 1.8h5.8c1 0 1.8-.8 1.9-1.8L17.6 7" />
      <path d="M10 11v5M14 11v5" />
    </IconBase>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </IconBase>
  );
}

export function AlertCircleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.3" />
      <path d="M12 16.3h.01" strokeWidth="2.6" />
    </IconBase>
  );
}

export function CloudOffIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 9.2A5.3 5.3 0 0 1 9.8 4h1.1a5 5 0 0 1 4.7 3.3A4.3 4.3 0 0 1 20 11.4a4.2 4.2 0 0 1-.9 2.6" />
      <path d="M7.1 18.8h9.2M3.8 3.8l16.4 16.4" />
    </IconBase>
  );
}
