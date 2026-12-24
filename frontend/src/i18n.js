import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
const resources = {
  en: {
    translation: {
      "nav": {
        "home": "Home",
        "courses": "Courses",
        "learnings": "Learnings",
        "instructors": "Instructors",
        "pricing": "Pricing",
        "blog": "Blog",
        "contact": "Contact",
        "dashboard": "Dashboard",
        "login": "Login",
        "signup": "Sign Up"
      },
      "navbar": {
        "my_profile": "My Profile",
        "edit_profile": "Edit Profile",
        "account_settings": "Account Settings",
        "security_settings": "Security Settings",
        "change_password": "Change Password",
        "my_dashboard": "My Dashboard",
        "my_courses": "My Courses",
        "my_certificates": "My Certificates",
        "learning_progress": "Learning Progress",
        "saved_courses": "Saved Courses",
        "instructor_dashboard": "Instructor Dashboard",
        "create_new_course": "Create New Course",
        "my_created_courses": "My Created Courses",
        "student_analytics": "Student Analytics",
        "notifications": "Notifications",
        "messages": "Messages",
        "help_center": "Help Center",
        "contact_support": "Contact Support",
        "view_profile": "View Profile",
        "account_section": "Account",
        "learning_section": "Learning",
        "instructor_section": "Instructor",
        "notifications_support_section": "Notifications & Support",
        "system_section": "System",
        "dark_mode": "Dark Mode",
        "language_settings": "Language Settings"
      },
      "home": {
        "hero_title_prefix": "Master",
        "hero_title_suffix": "with Structured Learning",
        "hero_subtitle": "A complete FullStack Academy platform designed for software developers, programmers, and technology learners. Master software development, web development, cybersecurity, AI, and more."
      }
    }
  },
  so: {
    translation: {
      "nav": {
        "home": "Hoyga",
        "courses": "Koorsooyinka",
        "learnings": "Barashadayda",
        "instructors": "Macalimiinta",
        "pricing": "Qiimaha",
        "blog": "Baloogga",
        "contact": "Xiriirka",
        "dashboard": "Dashboard",
        "login": "Soo gal",
        "signup": "Isku diiwaangeli"
      },
      "navbar": {
        "my_profile": "Profile-kayga",
        "edit_profile": "Wax ka badal Profile-ka",
        "account_settings": "Habaynta Guddiga",
        "security_settings": "Habaynta Ammaanka",
        "change_password": "Badal Password-ka",
        "my_dashboard": "Dashboard-kayga",
        "my_courses": "Koorsooyinkayga",
        "my_certificates": "Shahaadooyinkayga",
        "learning_progress": "Horumarka Barashada",
        "saved_courses": "Koorsooyinka la kaydiyay",
        "instructor_dashboard": "Dashboard-ka Macalinka",
        "create_new_course": "Abuur Koorso Cusub",
        "my_created_courses": "Koorsooyinkayga aan abuuray",
        "student_analytics": "Falanqaynta Ardayda",
        "notifications": "Ogaysiisyada",
        "messages": "Farriimaha",
        "help_center": "Xarunta Caawinta",
        "contact_support": "La xiriir Taageerada",
        "view_profile": "Fiiri Profile-ka",
        "account_section": "Akoonka",
        "learning_section": "Barashada",
        "instructor_section": "Macalinka",
        "notifications_support_section": "Ogaysiisyada & Taageerada",
        "system_section": "Nidaamka",
        "dark_mode": "Habka Mugdiga",
        "language_settings": "Habaynta Luqadda"
      },
      "home": {
        "hero_title_prefix": "Baro",
        "hero_title_suffix": "adoo isticmaalaya Barasho Habaysan",
        "hero_subtitle": "Platform-ka FullStack Academy oo dhamaystiran oo loogu talagalay horumariyayaasha software-ka, barnaamijyada, iyo baranayaasha tignoolajiyada. Baro horumarinta software, horumarinta webka, amniga internetka, AI, iyo wax ka badan."
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
