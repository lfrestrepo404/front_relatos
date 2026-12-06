const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

export const BookOpenIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 6.5C10.2 5 7.6 4.5 3.5 4.8v13c4.1-.3 6.7.2 8.5 1.7 1.8-1.5 4.4-2 8.5-1.7v-13C16.4 4.5 13.8 5 12 6.5Z" />
    <path d="M12 6.5v13" />
  </svg>
)

export const HeartIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z" />
  </svg>
)

export const UsersIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3 19c.4-3 2.7-4.8 6-4.8s5.6 1.8 6 4.8" />
    <circle cx="17" cy="9.5" r="2.4" />
    <path d="M16.5 14.4c2.5 0 4.2 1.4 4.5 3.8" />
  </svg>
)

export const MailIcon = (props) => (
  <svg {...base} {...props}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </svg>
)

export const LockIcon = (props) => (
  <svg {...base} {...props}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
)

export const EyeIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

export const EyeOffIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.7c.5-.1 1-.2 1.4-.2 6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.8M6.5 7.6A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-.9" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
)

export const LoginIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M14 4.5h4.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H14" />
    <path d="M4 12h10M10.5 8l3.500 4-3.500 4" />
  </svg>
)
