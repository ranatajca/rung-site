/* Rung site config: the only file the backend needs to change.
   While APP_URL contains "TBD", /start, /billing and /welcome run in demo mode with fake data
   and nothing is sent anywhere. Only the Stripe PUBLISHABLE key belongs here (this repo is public). */
window.RUNG = {
  APP_URL: "https://APP-URL-TBD",        // Rung backend, e.g. https://app.example.com (no trailing slash)
  STRIPE_PUBLISHABLE_KEY: "pk_test_TBD", // Stripe publishable key only, never a secret key
  FREE_START_TEXT: "Your first orders through Rung are free. Exact amount to be confirmed." // placeholder until pricing is final
};
