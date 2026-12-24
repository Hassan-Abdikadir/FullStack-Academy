// ================================================================
// LEXI AI — Knowledge Base & Page-Aware Suggestion Chips
// ================================================================

export const PAGE_CHIPS = {
  '/': [
    { label: '🚀 Start Learning', query: 'How do I start learning?' },
    { label: '📚 Best Courses', query: 'What are the best courses?' },
    { label: '💰 Pricing', query: 'What are the pricing plans?' },
    { label: '🎓 Certificates', query: 'Do I get a certificate?' },
    { label: '📞 Contact', query: 'How can I contact you?' },
  ],
  '/courses': [
    { label: '🔍 Browse Courses', query: 'What courses do you offer?' },
    { label: '🆓 Free Courses', query: 'Are there free courses?' },
    { label: '🎓 Certificate', query: 'Do I get a certificate?' },
    { label: '⏱️ Course Duration', query: 'How long are the courses?' },
    { label: '📝 Enroll Now', query: 'How do I enroll in a course?' },
  ],
  '/pricing': [
    { label: '📋 What\'s Included', query: 'What is included in each plan?' },
    { label: '🆓 Free Plan', query: 'Is there a free plan?' },
    { label: '💳 Payment Methods', query: 'What payment methods do you accept?' },
    { label: '↩️ Refund Policy', query: 'What is the refund policy?' },
    { label: '🔄 Upgrade Plan', query: 'Can I upgrade my plan?' },
  ],
  '/blog': [
    { label: '📰 Latest Posts', query: 'What are the latest articles?' },
    { label: '💻 Tech Topics', query: 'What tech topics do you cover?' },
    { label: '🤝 Contribute', query: 'Can I write for the blog?' },
    { label: '📬 Newsletter', query: 'How do I subscribe to the newsletter?' },
  ],
  '/instructors': [
    { label: '👨‍🏫 Become Instructor', query: 'How do I become an instructor?' },
    { label: '✅ Requirements', query: 'What are the instructor requirements?' },
    { label: '💰 Earn Money', query: 'How do instructors earn?' },
    { label: '📋 Apply Now', query: 'How do I apply to teach?' },
  ],
  '/contact': [
    { label: '📧 Email Us', query: 'What is your email address?' },
    { label: '📍 Location', query: 'Where are you located?' },
    { label: '⏰ Response Time', query: 'How fast do you respond?' },
    { label: '🆘 Support', query: 'How do I get support?' },
    { label: '💬 Live Chat', query: 'Is there live chat support?' },
  ],
};

// Default chips for pages not in the map
export const DEFAULT_CHIPS = [
  { label: '🚀 Get Started', query: 'How do I start learning?' },
  { label: '💰 Pricing', query: 'What are the pricing plans?' },
  { label: '📚 Courses', query: 'What courses do you offer?' },
  { label: '📞 Contact', query: 'How can I contact you?' },
];

// ================================================================
// KNOWLEDGE BASE — keyword matching rules
// Each rule: { keywords[], answer (string or JSX string) }
// ================================================================
export const KNOWLEDGE_BASE = [
  // ── GREETINGS ──
  {
    keywords: ['hello', 'hi', 'hey', 'salam', 'greet', 'good morning', 'good evening', 'howdy'],
    answer: `👋 Hello! I'm **Lexi**, your Fullstack Academy AI assistant!\n\nI can help you with:\n• 📚 Courses & learning paths\n• 💰 Pricing & plans\n• 🎓 Certificates\n• 👨‍🏫 Becoming an instructor\n• 📞 Contact & support\n\nWhat would you like to know? 😊`,
  },

  // ── START LEARNING ──
  {
    keywords: ['start', 'begin', 'how to learn', 'get started', 'new here', 'first step', 'join'],
    answer: `🚀 **Getting Started is Easy!**\n\n1. **Sign Up** — Create your free account\n2. **Explore** — Browse 120+ premium courses\n3. **Enroll** — Pick your learning path\n4. **Learn** — Watch lessons & complete tasks\n5. **Certify** — Earn your verified certificate!\n\n👉 Click **"Start Learning Free"** on the homepage to begin!`,
  },

  // ── COURSES ──
  {
    keywords: ['course', 'courses', 'subject', 'topic', 'what do you teach', 'offer', 'available', 'curriculum', 'department'],
    answer: `📚 **We offer 120+ Premium Courses across 8 departments:**\n\n💻 **Programming** — JavaScript, Python, Java\n🌐 **Web Development** — React, Node.js, APIs\n🔐 **Cybersecurity** — Ethical Hacking, Networks\n🤖 **Data & AI** — Machine Learning, Deep Learning\n🌩️ **Cloud Computing** — AWS, Docker, DevOps\n📱 **Mobile Dev** — React Native, Flutter\n🗄️ **Database Systems** — SQL, MongoDB\n🔗 **Networking** — Protocols, Architecture\n\nVisit the [Courses page](/courses) to explore all!`,
  },

  // ── FREE COURSES ──
  {
    keywords: ['free', 'free course', 'no cost', 'without paying', 'trial'],
    answer: `🆓 **Yes! We have free content!**\n\nOur **Starter Plan** is completely free and includes:\n• Access to selected free lessons\n• Course previews\n• Community forum access\n• Basic progress tracking\n\nUpgrade to **Pro** for full access to all 120+ courses, certificates, and live sessions! 🎓`,
  },

  // ── PRICING ──
  {
    keywords: ['price', 'pricing', 'cost', 'plan', 'subscription', 'fee', 'how much', 'pay', 'afford', 'cheap', 'expensive'],
    answer: `💰 **Our Pricing Plans:**\n\n🆓 **Starter — Free**\n• Limited course access\n• Community forums\n• Basic dashboard\n\n⭐ **Pro — $29/month**\n• Unlimited courses\n• Certificates\n• Live Q&A sessions\n• Priority support\n\n🏆 **Team — $79/month**\n• Everything in Pro\n• Up to 10 users\n• Analytics dashboard\n• Custom branding\n\n🎉 Annual plans save 40%! Visit [Pricing](/pricing) for details.`,
  },

  // ── WHAT'S INCLUDED IN PLAN ──
  {
    keywords: ['included', "what's in", 'plan include', 'plan contain', 'features', 'benefit'],
    answer: `✅ **Pro Plan Includes:**\n\n• 📚 Unlimited access to 120+ courses\n• 🎓 Verified digital certificates\n• 📹 HD video lessons\n• 💻 Hands-on coding projects\n• 🎙️ Live instructor sessions\n• 📊 Progress tracking & analytics\n• 🏆 Gamified achievements\n• 💬 Priority support\n• 📱 Mobile access\n• 🔄 Lifetime content updates\n\nAll for just **$29/month**! 🚀`,
  },

  // ── CERTIFICATE ──
  {
    keywords: ['certificate', 'cert', 'diploma', 'credential', 'certified', 'verify', 'proof'],
    answer: `🎓 **Yes! You earn a Verified Certificate!**\n\nEvery completed course gives you:\n• 🏅 Digital certificate with unique ID\n• ✅ Employer-verifiable via our platform\n• 📤 Shareable on LinkedIn & resume\n• 📄 PDF download available\n• 🔐 Blockchain-style verification\n\nCertificates are automatically issued once you complete all lessons and pass the final assessment! 💪`,
  },

  // ── INSTRUCTORS / TEACHING ──
  {
    keywords: ['instructor', 'teacher', 'teach', 'become instructor', 'apply', 'expert', 'create course', 'how to teach'],
    answer: `👨‍🏫 **Become an Instructor at Fullstack Academy!**\n\n**Requirements:**\n• 2+ years of professional experience\n• Strong knowledge of your subject\n• Good communication skills\n• Sample course or portfolio\n\n**Benefits:**\n• 💰 Earn 70% revenue share\n• 📊 Access to student analytics\n• 🌍 Reach thousands of students\n• 🎙️ Full course creation tools\n\n👉 Apply via the [Instructors page](/instructors)!`,
  },

  // ── HOW DO INSTRUCTORS EARN ──
  {
    keywords: ['instructor earn', 'how earn', 'revenue', 'money', 'salary', 'commission', 'income'],
    answer: `💰 **Instructor Earnings at Fullstack Academy:**\n\n• 📈 **70% revenue share** on every enrollment\n• 💳 Monthly payouts directly to your account\n• 📊 Real-time earnings dashboard\n• 🎁 Bonus for top-rated courses\n• 🌍 Global student base means unlimited reach\n\nTop instructors earn **$2,000–$10,000+/month**! Apply today on the [Instructors page](/instructors). 🚀`,
  },

  // ── CONTACT ──
  {
    keywords: ['contact', 'reach', 'email', 'phone', 'address', 'location', 'office', 'where are you'],
    answer: `📞 **Contact Fullstack Academy:**\n\n📧 **Email:** support@fullstackacademy.com\n📍 **Location:** Mogadishu, Somalia\n⏰ **Hours:** Mon–Sat, 8AM–6PM (EAT)\n💬 **Live Chat:** Available on this platform\n📱 **Social Media:** @FullstackAcademy\n\nWe typically respond within **2–4 hours**! You can also visit our [Contact page](/contact) for the full form. 😊`,
  },

  // ── RESPONSE TIME ──
  {
    keywords: ['response time', 'how fast', 'reply', 'quick', 'how soon', 'wait time'],
    answer: `⏰ **Our Response Times:**\n\n💬 **Live Chat (Lexi AI):** Instant! ⚡\n📧 **Email Support:** 2–4 hours\n🎫 **Support Tickets:** 24 hours max\n📱 **Social Media:** Same day\n\nFor urgent issues, use our live chat or email us directly at support@fullstackacademy.com 🚀`,
  },

  // ── REFUND ──
  {
    keywords: ['refund', 'money back', 'cancel', 'cancellation', 'return', 'guarantee'],
    answer: `↩️ **Refund & Cancellation Policy:**\n\n✅ **30-day money-back guarantee** — no questions asked!\n✅ Cancel your subscription anytime\n✅ Refund processed within 5–7 business days\n✅ Pro-rated refunds for annual plans\n\nTo request a refund, contact us at support@fullstackacademy.com or visit the [Contact page](/contact). We're here to help! 💙`,
  },

  // ── COURSE DURATION ──
  {
    keywords: ['how long', 'duration', 'time', 'hours', 'weeks', 'months', 'finish', 'complete'],
    answer: `⏱️ **Course Duration Varies:**\n\n• 🟢 **Short courses:** 5–10 hours (1–2 weeks)\n• 🟡 **Standard courses:** 20–40 hours (1–2 months)\n• 🔴 **Bootcamps:** 60–100+ hours (3–6 months)\n\n🎯 **Self-paced learning** — go as fast or slow as you want!\n📱 Learn on any device, anytime\n⏸️ Pause and resume anytime — lifetime access included!`,
  },

  // ── ENROLLMENT ──
  {
    keywords: ['enroll', 'register', 'sign up', 'how to join', 'create account', 'signup', 'account'],
    answer: `📝 **Enrolling is Super Simple!**\n\n1. 👤 **Create Account** — Click "Sign Up" (free!)\n2. ✉️ **Verify Email** — Check your inbox\n3. 🔍 **Find Course** — Browse or search\n4. ✅ **Enroll** — Click "Enroll Now"\n5. 🎓 **Start Learning** — Instantly access all content!\n\nAlready have an account? Click [Login](/login) and jump right in! 🚀`,
  },

  // ── PAYMENT METHODS ──
  {
    keywords: ['payment', 'pay with', 'credit card', 'debit', 'paypal', 'bank', 'visa', 'mastercard', 'evc', 'zaad'],
    answer: `💳 **Accepted Payment Methods:**\n\n💵 Visa & Mastercard\n💙 PayPal\n📱 EVC Plus (Hormuud)\n📱 Zaad (Telesom)\n🏦 Bank Transfer\n💰 Dahabshiil\n\nAll transactions are **encrypted & secure** 🔐. Need help with payment? Contact us at support@fullstackacademy.com!`,
  },

  // ── SUPPORT / HELP ──
  {
    keywords: ['help', 'support', 'problem', 'issue', 'not working', 'bug', 'error', 'stuck', 'trouble'],
    answer: `🆘 **Need Help? We've Got You!**\n\n**Try these first:**\n1. 🔄 Refresh the page\n2. 🧹 Clear browser cache\n3. 🌐 Try a different browser\n\n**Still stuck? Contact us:**\n• 💬 Chat with Lexi (that's me! 😊)\n• 📧 Email: support@fullstackacademy.com\n• 🎫 Submit a ticket on the [Contact page](/contact)\n\nWe'll fix it ASAP! ⚡`,
  },

  // ── BLOG ──
  {
    keywords: ['blog', 'article', 'post', 'read', 'news', 'latest', 'write'],
    answer: `📰 **Fullstack Academy Blog:**\n\nOur blog covers:\n• 💻 Latest tech tutorials\n• 🚀 Industry news & trends\n• 🎯 Career advice for developers\n• 🔐 Cybersecurity insights\n• 🤖 AI/ML discoveries\n• 👨‍💻 Student success stories\n\nNew articles every week! Visit the [Blog page](/blog) to read the latest. 📖`,
  },

  // ── NEWSLETTER ──
  {
    keywords: ['newsletter', 'subscribe', 'email updates', 'notifications'],
    answer: `📬 **Subscribe to Our Newsletter!**\n\nGet weekly updates on:\n• 🆕 New course releases\n• 📰 Tech industry news\n• 🎁 Exclusive deals & discounts\n• 💡 Learning tips & resources\n\nScroll to the bottom of any page and enter your email in the **Newsletter** section! It's completely free 😊`,
  },

  // ── MOBILE APP ──
  {
    keywords: ['mobile', 'app', 'android', 'ios', 'phone', 'tablet', 'download'],
    answer: `📱 **Fullstack Academy on Mobile:**\n\nOur platform is **fully responsive** — works perfectly on:\n• 📱 Any smartphone\n• 💻 Tablets & iPads\n• 🖥️ Desktop & laptop\n\nSimply open your browser and visit our website — no app download needed! All features work seamlessly on mobile. 🚀`,
  },

  // ── LANGUAGE ──
  {
    keywords: ['language', 'somali', 'arabic', 'english', 'translate'],
    answer: `🌍 **Language Support:**\n\nFullstack Academy supports multiple languages:\n• 🇬🇧 **English** (Primary)\n• 🇸🇴 **Somali** (Partial)\n• 🇸🇦 **Arabic** (Coming soon)\n\nYou can change your language in **Dashboard → Settings → Language**. More languages coming soon! 🌐`,
  },

  // ── THANK YOU ──
  {
    keywords: ['thank', 'thanks', 'appreciate', 'great', 'awesome', 'perfect', 'helpful'],
    answer: `😊 **You're welcome!** Happy to help!\n\nIs there anything else I can assist you with?\n\n• 📚 Course information\n• 💰 Pricing details\n• 🎓 Certificates\n• 📞 Contact info\n\nKeep learning and stay awesome! 🚀✨`,
  },

  // ── UPGRADE ──
  {
    keywords: ['upgrade', 'premium', 'pro plan', 'switch plan', 'change plan'],
    answer: `⬆️ **Upgrading Your Plan:**\n\n1. Go to **Dashboard → Billing**\n2. Click **"Upgrade Plan"**\n3. Choose **Pro** or **Team**\n4. Complete payment\n5. Instantly unlock all features! ⚡\n\n**Pro Plan** — $29/month (or $17/month billed annually)\n💡 Save 40% with annual billing!\n\nNeed help? Contact support@fullstackacademy.com 💙`,
  },
];

// Default fallback response
export const FALLBACK_RESPONSE = `🤔 **Hmm, I'm not sure about that one!**\n\nHere are some things I can definitely help with:\n• 📚 Courses & learning paths\n• 💰 Pricing & plans\n• 🎓 Certificates & enrollment\n• 👨‍🏫 Becoming an instructor\n• 📞 Contact & support\n\nOr contact us directly at **support@fullstackacademy.com** and a human expert will help you! 💙`;
