/**
 * Razorpay & Email Notification Configuration
 * Sri Shirdi Sai Vidyaniketan
 *
 * Security note:
 *  - `keyId` below is your PUBLIC Razorpay Key ID (safe for client-side Checkout).
 *  - NEVER put your Razorpay Key Secret in this file!
 *  - Once you share your Key Secret, put it inside `.env` (server-side) and switch
 *    `mode` to `"backend"` for HMAC-SHA256 payment signature verification.
 */
window.SSSV_RAZORPAY_CONFIG = {
  // "checkout" = opens Razorpay Checkout using your public keyId below
  // "backend"  = creates order & verifies HMAC signature via server.js (recommended for live)
  mode: "checkout",

  // Live Razorpay Public Key ID provided by you:
  keyId: "rzp_live_UGFOuOsvXymGtm",

  // Backend API base URL (used to store registrations & applications, and verify in backend mode)
  apiBase: "/api",

  // Email delivery target (FormSubmit delivers directly to this Gmail address once activated)
  notifyEmail: "srishirdisai44@gmail.com",
  formSubmitEndpoint: "https://formsubmit.co/ajax/srishirdisai44@gmail.com",

  // Fee details: ₹1/-
  amountPaise: 100,
  amountRupees: "1",
  currency: "INR",
  siteName: "Sri Shirdi Sai Vidyaniketan",
  description: "Registration with : ₹1/-",
  themeColor: "#BA1616",
  logoPath: "assets/img/logo.jpg",

  msgs: {
    invalidName: "Please enter your full name.",
    invalidMobile: "Please enter a valid 10-digit mobile number.",
    savingReg: "Saving your registration...",
    prepare: "Preparing Razorpay payment...",
    verify: "Verifying payment...",
    cancel: "Payment cancelled. Please click Pay to complete your registration.",
    fail: "Payment failed. Please try again.",
    vfail: "Payment verification failed. Please contact support.",
    startErr: "Could not start payment. Please try again.",
    submit: "Submitting application...",
    submitErr: "Submission failed. Please try again.",
    done: "Thank you! Your application has been submitted successfully."
  }
};
