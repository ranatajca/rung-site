/* Rung site config: the only file the backend needs to change.
   While APP_URL contains "TBD", /start, /billing and /welcome run in demo mode with fake data
   and nothing is sent anywhere. Only the Stripe PUBLISHABLE key belongs here (this repo is public). */
window.RUNG = {
  APP_URL: "https://app.rung.wearlab.io", // Rung backend, e.g. https://app.example.com (no trailing slash)
  STRIPE_PUBLISHABLE_KEY: "pk_test_51Tjg1uEeFw4N3EZUWhQM33RQ5dmY7bkCXp7JtrNMZ5jbGoa5BSuhZicVwuSutmiHIstR3GVMplGer5z9QEovmM4T00szgAe1Tx", // Stripe publishable key only, never a secret key
  FREE_ALLOWANCE: "$100"                 // free fees for new stores, e.g. "$100". Leave empty to hide that line on /start
};
