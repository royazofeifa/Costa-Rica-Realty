import Link from "next/link";
import { Home, LockKeyhole, Phone } from "lucide-react";
import { dictionaries, localeLabels, locales, type Locale } from "@/lib/locales";

export function Header({ locale }: { locale: Locale }) {
  const dict = dictionaries[locale];
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href={`/${locale}`} className="brand-lockup">
          <span className="brand-mark">CR</span>
          <span className="brand-name">
            <strong>Costa Rica Realty</strong>
            <span>Casas, lotes y fincas</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link href={`/${locale}#properties`}>
            <Home size={16} /> {dict.nav.properties}
          </Link>
          <Link href={`/${locale}#provinces`}>{dict.nav.provinces}</Link>
          <a href="https://wa.me/50683335665">
            <Phone size={16} /> {dict.nav.contact}
          </a>
        </nav>
        <div className="header-tools">
          <div className="language-switcher" aria-label="Language selector">
            {locales.map((item) => (
              <Link key={item} className={item === locale ? "active" : ""} href={`/${item}`}>
                {localeLabels[item]}
              </Link>
            ))}
          </div>
          <Link className="login-link" href={`/${locale}/admin/login`}>
            <LockKeyhole size={15} /> Login
          </Link>
        </div>
      </div>
    </header>
  );
}
