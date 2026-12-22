import { useEffect, useState } from 'react';
import AOS from 'aos';
import useSEO from './hooks/useSEO';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import CallFloat from './components/CallFloat';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import Career from './components/Career';
import OurTeam from './components/OurTeam';
import Pricing from './components/Pricing';
import Dashboard from './components/Dashboard';
import IndependenceDayPopup from './components/IndependenceDayPopup';
import { Snowfall, ChristmasPopup, useChristmasSeason } from './components/ChristmasTheme';

import PublicRegistration from './pages/PublicRegistration';
import ClientPortalLogin from './pages/ClientPortalLogin';
import ClientPortalDashboard from './pages/ClientPortalDashboard';

const getCurrentRoute = () => {
  return window.location.pathname.replace(/^\//, '').replace(/\/$/, '');
};

function App() {
  const [currentRoute, setCurrentRoute] = useState(getCurrentRoute());
  const christmasActive = useChristmasSeason();




  useEffect(() => {
    const handleRouteChange = () => setCurrentRoute(getCurrentRoute());

    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentRoute]);

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
    });
  }, []);

  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const storedTheme = window.localStorage.getItem('theme');
    const initialTheme = storedTheme === 'dark' || storedTheme === 'light'
      ? storedTheme
      : 'light';

    setTheme(initialTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    AOS.refresh();
  }, [currentRoute]);

  const isPrivacyPage = currentRoute === 'privacy-policy';
  const isTermsPage = currentRoute === 'terms-of-service';
  const isCareerPage = currentRoute === 'career';
  const isOurTeamPage = currentRoute === 'our-team';
  const isPricingPage = currentRoute === 'pricing';
  const isDashboard = currentRoute.startsWith('dashboard');
  const isRegisterPage = currentRoute === 'register';
  const isClientPortalLogin = currentRoute === 'client-portal';
  const isClientPortalDashboard = currentRoute.startsWith('client-portal/dashboard');
  const isStandalonePage = isPrivacyPage || isTermsPage || isCareerPage || isOurTeamPage || isDashboard || isRegisterPage || isClientPortalLogin || isClientPortalDashboard;

  // ── Per-route SEO ──────────────────────────────────────────────────────
  const seoMap = {
    'privacy-policy': {
      title: 'Privacy Policy',
      description: 'Read the DigitalTechSolution privacy policy to understand how we collect, use and protect your personal data.',
      path: '/privacy-policy',
    },
    'terms-of-service': {
      title: 'Terms of Service',
      description: 'Review the terms and conditions governing the use of DigitalTechSolution services and our website.',
      path: '/terms-of-service',
    },
    career: {
      title: 'Careers',
      description: 'Join the DigitalTechSolution team. Explore open roles in web development, app development, and digital marketing.',
      path: '/career',
    },
    'our-team': {
      title: 'Our Team',
      description: 'Meet the passionate designers, developers, and strategists behind DigitalTechSolution.',
      path: '/our-team',
    },
    pricing: {
      title: 'Pricing',
      description: 'Affordable web development and digital solutions — pricing and packages for businesses.',
      path: '/pricing',
    },
    dashboard: {
      title: 'Admin Dashboard',
      description: 'DigitalTechSolution Admin Dashboard.',
      path: '/dashboard',
    },
    default: {
      title: 'Professional Web, App & Software Development',
      description: 'DigitalTechSolution builds fast, SEO-ready websites, mobile apps, and custom software that grow your business. Get a free consultation today.',
      path: '/',
    },
  };

  const currentSEO = isDashboard ? seoMap.dashboard : (seoMap[currentRoute] ?? seoMap.default);
  useSEO(currentSEO);

  const isHomePage = currentRoute === 'home';
  // Main landing page = '' or 'home' (any route not matched by other pages)
  const isMainLanding = !isStandalonePage && !isPricingPage;
  const showChristmas = isMainLanding && christmasActive;

  const renderPageContent = () => {
    if (isPrivacyPage) {
      return <PrivacyPolicy />;
    }

    if (isTermsPage) {
      return <TermsOfService />;
    }

    if (isCareerPage) {
      return <Career />;
    }

    if (isPricingPage) {
      return <Pricing />;
    }

    if (isOurTeamPage) {
      return <OurTeam />;
    }

    if (isDashboard) {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        window.history.pushState({}, '', '/');
        window.dispatchEvent(new PopStateEvent('popstate'));
        return null;
      }
      return <Dashboard />;
    }

    if (isRegisterPage) {
      return <PublicRegistration />;
    }

    if (isClientPortalLogin) {
      return <ClientPortalLogin />;
    }

    if (isClientPortalDashboard) {
      return <ClientPortalDashboard />;
    }

    // Both '' and 'home' render the main home page
    return (
      <>
        <Hero />
        <About />
        <Services />
        <Portfolio />
        <Contact />
      </>
    );
  };

  return (
    <div className="App">
      {!isDashboard && !isRegisterPage && !isClientPortalLogin && !isClientPortalDashboard && <IndependenceDayPopup />}
      {!isDashboard && !isRegisterPage && !isClientPortalLogin && !isClientPortalDashboard && <Navbar theme={theme} toggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))} />}
      {showChristmas && <Snowfall />}
      {showChristmas && <ChristmasPopup />}
      <main>{renderPageContent()}</main>
      {!isDashboard && !isRegisterPage && !isClientPortalLogin && !isClientPortalDashboard && <Footer />}
      {!isStandalonePage && <WhatsAppFloat />}
      {!isStandalonePage && <CallFloat />}
    </div>
  );
}

export default App;
