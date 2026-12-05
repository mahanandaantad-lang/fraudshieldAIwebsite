import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './components/HomePage.jsx';
import ScamDashboard from './components/ScamDashboard.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import ScamAwareness from './components/ScamAwareness.jsx';
import EmergencyHelp from './components/EmergencyHelp.jsx';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [scannerTab, setScannerTab] = useState('message');

  const navigateTo = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openScannerTab = (tabId) => {
    setScannerTab(tabId);
    navigateTo('scan');
  };

  useEffect(() => {
    const titles = {
      home: 'ScamShield AI – Think Before You Click',
      scan: 'Scan Scam – ScamShield AI',
      'how-it-works': 'How It Works – ScamShield AI',
      learn: 'Scam Awareness – ScamShield AI',
      emergency: 'Emergency Help – ScamShield AI',
    };
    document.title = titles[activePage] || titles.home;
  }, [activePage]);

  return (
    <div className="cyber-grid-bg" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar activePage={activePage} onNavigate={navigateTo} />

      <main className="page-shell" style={{ flex: 1 }}>
        {activePage === 'home' && (
          <HomePage onNavigate={navigateTo} onOpenScannerTab={openScannerTab} />
        )}
        {activePage === 'scan' && (
          <ScamDashboard
            initialTab={scannerTab}
            onGoEmergency={() => navigateTo('emergency')}
          />
        )}
        {activePage === 'how-it-works' && (
          <HowItWorks onOpenScanner={() => openScannerTab('message')} />
        )}
        {activePage === 'learn' && (
          <ScamAwareness onOpenScanner={() => openScannerTab('message')} />
        )}
        {activePage === 'emergency' && <EmergencyHelp />}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
