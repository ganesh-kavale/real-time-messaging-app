import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Search,
  Heart,
  MapPin,
  UserRound,
  Menu,
  X,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router";
import "../css/home-page.css";

const CAROUSEL_SLIDES = [
  { src: "/rialz_homepage.png", alt: "Rialz team collaborating in a modern workspace" },
  { src: "/rialz_homepage2.png", alt: "Team members discussing ideas around a conference table" },
  { src: "/google.png", alt: "Rialz team sharing plans in a bright meeting room" },
  { src: "/rialz-homepage1.webp", alt: "Rialz collaboration workspace with planning boards" },
];

const HomePage = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isCarouselPlaying, setIsCarouselPlaying] = useState(false);

  useEffect(() => {
    const closeMenu = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };

    window.addEventListener("keydown", closeMenu);
    return () => window.removeEventListener("keydown", closeMenu);
  }, []);

  useEffect(() => {
    if (!isCarouselPlaying) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % CAROUSEL_SLIDES.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [isCarouselPlaying]);

  const showPreviousSlide = () => {
    setActiveSlide((current) => (current - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length);
  };

  const showNextSlide = () => {
    setActiveSlide((current) => (current + 1) % CAROUSEL_SLIDES.length);
  };

  return (
    <main className="home-page">
      <div className="home-carousel" role="region" aria-label="Rialz product images" aria-roledescription="carousel">
        {CAROUSEL_SLIDES.map((slide, index) => (
          <img
            key={slide.src}
            className={`home-carousel__slide${activeSlide === index ? " is-active" : ""}`}
            src={slide.src}
            alt={slide.alt}
            aria-hidden={activeSlide !== index}
          />
        ))}
      </div>

      <div className="home-page__veil" aria-hidden="true" />

      <div className="home-carousel-controls" aria-label="Carousel controls">
        <div className="home-carousel-controls__bar">
          <span className="home-carousel-controls__count">
            {String(activeSlide + 1).padStart(2, "0")} / {String(CAROUSEL_SLIDES.length).padStart(2, "0")}
          </span>
          <button type="button" className="home-carousel-controls__button" onClick={showPreviousSlide} aria-label="Previous image" title="Previous image">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="home-carousel-controls__button home-carousel-controls__play"
            onClick={() => setIsCarouselPlaying((playing) => !playing)}
            aria-label={isCarouselPlaying ? "Pause image carousel" : "Play image carousel"}
            title={isCarouselPlaying ? "Pause carousel" : "Play carousel"}
          >
            {isCarouselPlaying ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>
          <button type="button" className="home-carousel-controls__button" onClick={showNextSlide} aria-label="Next image" title="Next image">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="home-carousel-controls__dots" aria-label="Choose an image">
          {CAROUSEL_SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              className={`home-carousel-controls__dot${activeSlide === index ? " is-active" : ""}`}
              onClick={() => setActiveSlide(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={activeSlide === index ? "true" : undefined}
            />
          ))}
        </div>
      </div>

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