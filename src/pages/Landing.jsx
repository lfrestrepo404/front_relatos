import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import AOS from 'aos'
import 'aos/dist/aos.css'
import { useBooks } from '../hooks/useBooks'
import { useFormatters } from '../hooks/useFormatters'
import { Logo } from '../components/common/Logo'
import { LandingHeader } from '../components/layout/LandingHeader'
import { BookCover } from '../components/books/BookCover'
import { LandingCatalog } from '../components/books/LandingCatalog'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CartIcon,
  LibraryIcon,
  PackageIcon,
  SearchIcon,
  LockIcon,
  CheckIcon,
} from '../components/common/Icons'
import styles from './Landing.module.css'

const steps = [
  { icon: SearchIcon, key: 'explore' },
  { icon: CartIcon, key: 'buy' },
  { icon: LibraryIcon, key: 'read' },
]

const benefits = [
  { icon: BookOpenIcon, key: 'formats' },
  { icon: LockIcon, key: 'secure' },
  { icon: PackageIcon, key: 'tracking' },
  { icon: CheckIcon, key: 'free' },
]

// Vista de acceso: lo primero que ve un visitante sin sesión
export const Landing = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { books } = useBooks()

  // Animaciones al hacer scroll (AOS); se desactivan si el usuario pidió menos movimiento
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    AOS.init({ duration: 600, easing: 'ease-out', once: true, offset: 60, disable: reduce })
  }, [])

  // Portadas del hero: las mejor valoradas
  const heroBooks = [...books].sort((a, b) => b.rating - a.rating).slice(0, 3)

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#catalogo">
        {t('common.skipToContent')}
      </a>

      <LandingHeader />

      <main>
        <section className={styles.hero} aria-labelledby="landing-title">
          <div className={styles.heroText}>
            <span className={styles.badge} data-aos="fade-up">
              <BookOpenIcon />
              {t('landing.badge')}
            </span>
            <h1 id="landing-title" className={styles.title} data-aos="fade-up" data-aos-delay="100">
              {t('landing.titleStart')}
              <span className={styles.accent}> {t('landing.titleAccent')}</span>
            </h1>
            <p className={styles.lead} data-aos="fade-up" data-aos-delay="100">{t('landing.lead')}</p>
            <div className={styles.cta} data-aos="fade-up" data-aos-delay="100">
              <Link to="/registro" className={styles.pill}>
                {t('landing.ctaPrimary')}
                <ArrowRightIcon />
              </Link>
              <Link to="/login" className={styles.pillGhost}>
                {t('landing.ctaSecondary')}
              </Link>
            </div>
            <ul className={styles.stats} data-aos="fade-up" data-aos-delay="100">
              <li>
                <strong>{fmt.number(books.length || 10)}+</strong>
                {t('landing.stats.titles')}
              </li>
              <li>
                <strong>2</strong>
                {t('landing.stats.formats')}
              </li>
              <li>
                <strong>24/7</strong>
                {t('landing.stats.access')}
              </li>
            </ul>
          </div>

          <div className={styles.stage} aria-hidden="true" data-aos="fade-up" data-aos-delay="100">
            <div className={styles.blob} />
            {heroBooks.map((book, index) => (
              <BookCover
                key={book.id}
                book={book}
                size="xl"
                className={`${styles.heroBook} ${styles[`heroBook${index + 1}`]}`}
              />
            ))}
          </div>
        </section>

        <section
          id="catalogo"
          className={styles.section}
          aria-labelledby="featured-title"
        >
          <div className={styles.sectionHead} data-aos="fade-up">
            <h2 id="featured-title">{t('landing.featured.title')}</h2>
            <p>{t('landing.featured.subtitle')}</p>
          </div>
          <LandingCatalog books={books} />
          <p className={styles.shelfNote} data-aos="fade-up">{t('landing.featured.note')}</p>
        </section>

        <section
          id="como-funciona"
          className={`${styles.section} ${styles.soft}`}
          aria-labelledby="how-title"
        >
          <div className={styles.sectionHead} data-aos="fade-up">
            <h2 id="how-title">{t('landing.how.title')}</h2>
            <p>{t('landing.how.subtitle')}</p>
          </div>
          <ol className={styles.steps}>
            {steps.map(({ icon: Icon, key }, index) => (
              <li
                key={key}
                className={styles.step}
                data-aos="fade-up"
                data-aos-delay={index * 80}
              >
                <span className={styles.stepNum}>{index + 1}</span>
                <span className={styles.stepIcon}>
                  <Icon />
                </span>
                <h3>{t(`landing.how.steps.${key}.title`)}</h3>
                <p>{t(`landing.how.steps.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="beneficios"
          className={styles.section}
          aria-labelledby="benefits-title"
        >
          <div className={styles.sectionHead} data-aos="fade-up">
            <h2 id="benefits-title">{t('landing.benefits.title')}</h2>
          </div>
          <ul className={styles.benefits}>
            {benefits.map(({ icon: Icon, key }, index) => (
              <li
                key={key}
                className={styles.benefit}
                data-aos="fade-up"
                data-aos-delay={(index % 2) * 80}
              >
                <span className={styles.benefitIcon}>
                  <Icon />
                </span>
                <div>
                  <h3>{t(`landing.benefits.items.${key}.title`)}</h3>
                  <p>{t(`landing.benefits.items.${key}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          className={styles.band}
          aria-labelledby="band-title"
          data-aos="fade-up"
        >
          <h2 id="band-title">{t('landing.band.title')}</h2>
          <p>{t('landing.band.text')}</p>
          <div className={styles.cta}>
            <Link to="/registro" className={styles.pill}>
              {t('landing.band.primary')}
              <ArrowRightIcon />
            </Link>
            <Link to="/login" className={styles.pillLight}>
              {t('landing.band.secondary')}
            </Link>
          </div>
        </section>
      </main>

      <footer className={styles.footer} data-aos="fade-up">
        <Logo />
        <p>{t('landing.footer')}</p>
      </footer>
    </div>
  )
}
