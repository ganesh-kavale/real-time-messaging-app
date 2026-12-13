import { ArrowUpRight, Menu, MessageCircle } from "lucide-react";
import { Link } from "react-router";
import "../css/home-page.css";

const HomePage = () => {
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
          {/* <Link className="home-menu-button" to="/channels" aria-label="Open channels">
            <Menu size={23} strokeWidth={2} aria-hidden="true" />
          </Link> */}
          <nav className="home-nav" aria-label="Main navigation">
            <Link to="/home" aria-current="page">Home</Link>
            <Link to="/channels">Channels</Link>
            <a href="#home-features">About</a>
            
          </nav>
        </div>
        <Link className="home-brand" to="/home" aria-label="Meetin home">
          <MessageCircle size={25} strokeWidth={2.2} aria-hidden="true" />
          <span>Meetin</span>
        </Link>
        <Link className="home-header__action" to="/channels">
          Join a channel <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <section className="home-hero">
        <section className="home-hero__copy">
          <p className="home-hero__eyebrow">Real-time conversations</p>
          <h1>Build better conversations.</h1>
          <p className="home-hero__story">
            Meet your team in one place. Share updates, questions, and ideas.
            Jump into a channel and keep the conversation moving, wherever work
            takes you next.
          </p>
          <div className="home-hero__actions">
            <Link className="home-hero__cta" to="/channels">
              Explore channels <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <a className="home-hero__secondary" href="#home-features">How Meetin works</a>
          </div>
        </section>

        <section className="home-feature-list" id="home-features" aria-label="Ways to connect">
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