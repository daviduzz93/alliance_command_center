// Solo chiave PUBBLICABILE di acc-test. Nessuna chiave di amministrazione.
window.APP_CONFIG = {
  SUPABASE_URL: "https://tehijaphavnemchizzbm.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_6dQIVEb0QnVd3lm0-RNsPw_7Th3qCsU",
  AUTH_REDIRECT_URL: "https://acc-test.pages.dev",
  // Il redirect HTTPS deve anche essere presente in Supabase Auth > URL Configuration.
  AUTH_REDIRECT_VERIFIED: true,
  // Provider OAuth mostrati nella schermata di accesso (abilitare anche in Supabase Auth > Providers).
  OAUTH_PROVIDERS: ["google", "discord"]
};
