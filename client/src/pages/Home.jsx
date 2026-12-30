
import { Link } from 'react-router-dom';
import Footer from '../components/common/Footer.jsx';

function Home() {
  return (
    <div className="home-page modern-home">

      <nav className="home-navbar modern-navbar">
        <Link to="/" className="home-logo modern-logo">
          TicketSO<span>.</span>
        </Link>

        <div className="home-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <Link to="/login" className="nav-login">Login</Link>
          <Link to="/register" className="nav-register">Get Started ↗</Link>
        </div>
      </nav>

      <section className="home-hero modern-hero">
        <div className="hero-content modern-hero-content">
          <span className="modern-tag">
            ✦ &nbsp; SMARTER CUSTOMER SUPPORT
          </span>

          <h1>
            Every issue deserves
            <span> a better solution.</span>
          </h1>

          <p>
            Say goodbye to scattered complaints and endless follow-ups.
            Raise tickets, track progress and connect with your support team
            through one simple platform.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary modern-primary">
              Get Started <span>↗</span>
            </Link>

            <a href="#features" className="hero-secondary modern-secondary">
              Discover More ↓
            </a>
          </div>

          <div className="modern-trust">
            <span>✓</span> Organized support. Clear communication. Faster resolutions.
          </div>
        </div>

        <div className="hero-visual modern-visual modern-image-visual">
          <div className="modern-glow"></div>

          <img
            src="/images/customer-support.png"
            alt="Customer support agent helping customers"
            className="modern-support-image"
          />
        </div>
      </section>

      <section className="features-section modern-features" id="features">
        <div className="section-intro">
          <span className="modern-tag">BUILT FOR BETTER SUPPORT</span>
          <h2>Support without the complexity.</h2>
          <p>Everything you need to turn customer issues into solutions.</p>
        </div>

        <div className="feature-grid">
          <div className="feature-card modern-feature-card">
            <div className="feature-icon">✦</div>
            <span className="modern-feature-number">01 / SUBMIT</span>
            <h3>Raise a Ticket</h3>
            <p>Submit complaints with all the details your support team needs.</p>
          </div>

          <div className="feature-card modern-feature-card">
            <div className="feature-icon">↗</div>
            <span className="modern-feature-number">02 / TRACK</span>
            <h3>Stay Updated</h3>
            <p>Follow ticket progress and stay informed at every stage.</p>
          </div>

          <div className="feature-card modern-feature-card">
            <div className="feature-icon">✓</div>
            <span className="modern-feature-number">03 / RESOLVE</span>
            <h3>Get Solutions</h3>
            <p>Communicate with your support team and get issues resolved.</p>
          </div>
        </div>
      </section>

      <section className="how-section modern-how" id="how-it-works">
        <span className="modern-tag">A SIMPLE PROCESS</span>
        <h2>Three steps. One better experience.</h2>
        <p className="modern-how-description">
          From raising an issue to getting it resolved, everything stays organized.
        </p>

        <div className="steps-grid modern-steps">
          <div className="step modern-step">
            <span>01</span>
            <h3>Submit your issue</h3>
            <p>Tell us what's wrong by creating a support ticket.</p>
          </div>

          <div className="step modern-step">
            <span>02</span>
            <h3>Follow its progress</h3>
            <p>Stay connected with your assigned support agent.</p>
          </div>

          <div className="step modern-step">
            <span>03</span>
            <h3>Get it resolved</h3>
            <p>Receive updates and track your resolution.</p>
          </div>
        </div>
      </section>

      <section className="home-cta modern-cta">
        <span className="modern-cta-tag">YOUR SUPPORT JOURNEY STARTS HERE</span>
        <h2>Let's make support simpler.</h2>
        <p>One platform. Every request. Better communication.</p>
        <Link to="/register" className="hero-primary modern-cta-button">
          Create Your Account ↗
        </Link>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
