/* ACC boot loader: loads Supabase client with CDN fallback and attaches logo error fallback without inline JS. */
(() => {
  // Set the language before the first paint, even while the auth library loads.
  const languages = ['it', 'en', 'fr', 'es', 'de'];
  let saved;
  try { saved = localStorage.getItem('acc_demo_language'); } catch {}
  const browser = window.navigator?.language?.split('-')[0].toLowerCase();
  if (document.documentElement) {
    document.documentElement.lang = [saved, browser].find(code => languages.includes(code)) || 'it';
  }

  window.ACCLoadAuthLibrary = async () => {
    const load = (src) => new Promise((resolve) => {
      const script = document.createElement('script');
      let timer;
      const finish = () => {
        clearTimeout(timer);
        script.onload = script.onerror = null;
        resolve(typeof window.supabase?.createClient === 'function');
      };
      script.async = true;
      script.src = src;
      script.onload = script.onerror = finish;
      timer = setTimeout(() => {
        script.remove();
        finish();
      }, 8000);
      document.head.append(script);
    });
    return await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0')
      || await load('https://unpkg.com/@supabase/supabase-js@2.118.0');
  };
  window.ACCAuthLibrary = window.ACCLoadAuthLibrary();

  function bindAuthLogoFallback() {
    const logo = document.querySelector('img.auth-game-logo');
    if (!logo || logo.dataset.fallbackBound) return;
    logo.dataset.fallbackBound = '1';
    const handleError = () => {
      const source = logo.previousElementSibling;
      if (source?.tagName === 'SOURCE') {
        source.remove();
        return;
      }
      logo.removeEventListener('error', handleError);
      logo.src = 'acc-icon-512.png';
      logo.alt = 'Alliance Command Center';
    };
    logo.addEventListener('error', handleError);
    if (logo.complete && logo.naturalWidth === 0) handleError();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAuthLogoFallback, { once: true });
  } else {
    bindAuthLogoFallback();
  }
})();
