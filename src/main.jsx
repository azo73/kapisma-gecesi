import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import Landing from './components/Landing.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { decideLanding, markLandingSeen, requestOpenAuth, saveLandingLang } from './lib/landing.js';
import { isTwa } from './lib/twa.js';
import './index.css';

// İlk kez gelen tarayıcı ziyaretçisi önce tanıtım sayfasını görür; "Başla" ya da "Giriş yap" ile uygulamaya geçer (src/lib/landing.js).
// Geri dönen kullanıcı, kurulu uygulama (standalone), Play sürümü ve davet bağlantıları doğrudan uygulamaya gider.
function Gate() {
  const [landing, setLanding] = useState(() => decideLanding({ envVal: import.meta.env.VITE_LANDING, twa: isTwa() }));
  if (landing) {
    return (
      <Landing
        onEnter={(wantLogin, lang) => {
          saveLandingLang(lang);
          markLandingSeen();
          if (wantLogin) requestOpenAuth();
          setLanding(false);
        }}
      />
    );
  }
  return <App />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Gate />
    </ErrorBoundary>
  </React.StrictMode>
);
