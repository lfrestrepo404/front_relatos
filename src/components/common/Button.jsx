import styles from './Button.module.css'

export const Button = ({
  children,
  icon: Icon,
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}) => (
  <button
    type={type}
    className={`${styles.button} ${styles[variant]} ${className}`}
    {...rest}
  >
    {Icon && <Icon className={styles.icon} />}
    {children}
  </button>
)
