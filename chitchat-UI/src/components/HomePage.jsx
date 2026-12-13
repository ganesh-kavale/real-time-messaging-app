import { useEffect, useState } from "react";
import { ArrowUpRight, Search, Heart, MapPin, UserRound, Menu, X } from "lucide-react";
import { Link } from "react-router";
import "../css/home-page.css";

const HomePage = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const closeMenu = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };

    window.addEventListener("keydown", closeMenu);
    return () => window.removeEventListener("keydown", closeMenu);
  }, []);

  return (
    <main className="home-page">
      {/* <video
        className="home-page__video"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      >
        <source src="/video/hero.mp4" type="video/mp4" />
      </video> */}
  {/* BACKGROUND IMAGE */}
  <img
    src="/rialz_homepage.png"
    alt="Background"
    className="fixed inset-0 h-full w-full object-cover"
    style={{
      zIndex: 0,
      pointerEvents: 'none',
    }}
  />

      <div className="home-page__veil" aria-hidden="true" />

      <header className="home-header">
        <div className="home-header__identity">
          <Link className="home-brand" to="/home" aria-label="Rialz home">
            <img className="home-brand__logo" src="/rialz-logo.svg" alt="Rialz - Create. Connect. Belong." />
          </Link>

          <nav className="home-nav" aria-label="Main navigation">
            <Link to="/home" aria-current="page">Home</Link>
            <Link to="/channels">Channels</Link>
            <a href="#home-features">About</a>
          </nav>
        </div>

        <div className="home-header__actions">
          <button
            type="button"
            className="home-header__menu"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="home-mobile-navigation"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            {isMobileMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>

          <Link to="/channels" aria-label="Find a channel" title="Find a channel" className="home-header__icon">
            <Search size={20} aria-hidden="true" />
          </Link>
          <a href="#home-features" aria-label="Communities" title="Communities" className="home-header__icon home-header__icon--desktop">
            <Heart size={20} aria-hidden="true" />
          </a>
          <a href="#home-features" aria-label="Events" title="Events" className="home-header__icon home-header__icon--desktop">
            <MapPin size={20} aria-hidden="true" />
          </a>
          <Link to="/channels" className="home-header__account" aria-label="Rialz login">
            <span className="home-header__account-icon">
              <UserRound size={20} aria-hidden="true" />
            </span>
            <span className="home-header__account-copy">
              <strong>Private account</strong>
              <small>Login</small>
            </span>
          </Link>
        </div>

        {isMobileMenuOpen && (
          <nav id="home-mobile-navigation" className="home-mobile-menu" aria-label="Mobile navigation">
            <Link to="/home" aria-current="page" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
            <Link to="/channels" onClick={() => setIsMobileMenuOpen(false)}>Channels</Link>
            <a href="#home-features" onClick={() => setIsMobileMenuOpen(false)}>About</a>
          </nav>
        )}
      </header>

      <section className="home-hero">
        <section className="home-feature-list" id="home-features" aria-labelledby="home-feature-title">
          <h2 className="home-feature-list__title" id="home-feature-title">Rialz Products</h2>

          <Link className="home-feature-card" to="/channels">
            <img
              className="home-feature-card__image"
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80"
              alt=""
            />
            <span className="home-feature-card__copy">
              <span className="home-feature-card__index">01 / CONNECT</span>
              <strong>Find your channel</strong>
              <span>Join your team and pick up the conversation.</span>
            </span>
            <ArrowUpRight className="home-feature-card__arrow" size={19} aria-hidden="true" />
          </Link>

          <Link className="home-feature-card" to="/channels">
            <img
              className="home-feature-card__image"
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=600&q=80"
              alt=""
            />
            <span className="home-feature-card__copy">
              <span className="home-feature-card__index">02 / CREATE</span>
              <strong>Make a room for ideas</strong>
              <span>Create a group and bring everyone together.</span>
            </span>
            <ArrowUpRight className="home-feature-card__arrow" size={19} aria-hidden="true" />
          </Link>

          <Link className="home-feature-card" to="/channels">
            <img
              className="home-feature-card__image"
              src="https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=600&q=80"
              alt=""
            />
            <span className="home-feature-card__copy">
              <span className="home-feature-card__index">03 / COLLABORATE</span>
              <strong>Keep work moving</strong>
              <span>Share updates with your team in real time.</span>
            </span>
            <ArrowUpRight className="home-feature-card__arrow" size={19} aria-hidden="true" />
          </Link>
        </section>
      </section>
    </main>
  );
};

export default HomePage;