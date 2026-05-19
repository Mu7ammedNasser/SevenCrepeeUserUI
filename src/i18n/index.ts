import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      brand: "7Crepee",
      tagline: "Crispy crepes, golden moments",
      nav: {
        home: "Home",
        menu: "Menu",
        about: "About",
        cart: "Cart",
        login: "Login",
        signup: "Sign up",
        logout: "Logout",
        profile: "Profile",
        orders: "Orders",
      },
      hero: {
        title: "Taste the golden crunch",
        subtitle: "Hand-crafted crepes made fresh, served fast.",
        cta: "Order now",
        browse: "Browse menu",
      },
      sections: { featured: "Featured", categories: "Categories", menu: "Our menu" },
      product: {
        add: "Add to cart",
        from: "From",
        variant: "Choose variant",
        extras: "Add extras",
        notes: "Special notes",
        quantity: "Quantity",
        total: "Total",
      },
      cart: {
        title: "Your cart",
        empty: "Your cart is empty",
        emptyHint: "Add something delicious from our menu.",
        subtotal: "Subtotal",
        checkout: "Checkout",
        clear: "Clear cart",
        remove: "Remove",
      },
      checkout: {
        title: "Checkout",
        name: "Full name",
        phone: "Phone number",
        area: "Delivery area",
        address: "Address",
        payment: "Payment method",
        cash: "Cash on delivery",
        online: "Pay online",
        place: "Place order",
        shipping: "Shipping",
        total: "Total",
        orderPlaced: "Order placed. We will contact you soon.",
      },
      auth: {
        login: "Login",
        signup: "Create account",
        email: "Email",
        password: "Password",
        confirm: "Confirm password",
        firstName: "First name",
        lastName: "Last name",
        forgot: "Forgot password?",
        noAccount: "Don't have an account?",
        hasAccount: "Already have an account?",
        reset: "Reset password",
        code: "Reset code",
        newPassword: "New password",
        passwordsMismatch: "Passwords do not match",
        passwordRules: "Password must be at least 6 characters.",
        passwordExample: "Example: 7Crepee@123",
        sendLink: "Send reset link",
        emailSent: "If the email exists, you'll receive a reset code.",
      },
      common: {
        loading: "Loading...",
        error: "Something went wrong",
        retry: "Retry",
        search: "Search",
        currency: "EGP",
        required: "Required",
        success: "Success",
        showPassword: "Show password",
        hidePassword: "Hide password",
      },
      empty: { products: "No products yet", orders: "You have no orders yet" },
      footer: {
        quickAccess: "Quick Access",
        connect: "Connect",
        followUs: "Follow us for updates, offers & behind-the-scenes.",
        rights: "All rights reserved.",
        developedBy: "Developed by {{name}}",
      },
      about: {
        title: "About 7Crepee",
        body1: "We make crispy, golden crepes with fresh ingredients and a focus on flavor.",
        body2:
          "From classic favorites to creative combinations, every order is crafted to be fast, warm, and memorable.",
        values: {
          fresh: "Fresh ingredients",
          freshDesc: "Prepared daily to keep every bite light and tasty.",
          craft: "Hand-crafted",
          craftDesc: "Every crepe is made to order with care.",
          care: "Customer care",
          careDesc: "Quick service and reliable delivery you can count on.",
        },
      },
    },
  },
  ar: {
    translation: {
      brand: "كريب سفن",
      tagline: "كريب مقرمش ولحظات ذهبية",
      nav: {
        home: "الرئيسية",
        menu: "المنيو",
        about: "من نحن",
        cart: "السلة",
        login: "تسجيل دخول",
        signup: "إنشاء حساب",
        logout: "خروج",
        profile: "حسابي",
        orders: "طلباتي",
      },
      hero: {
        title: "تذوّق القرمشة الذهبية",
        subtitle: "كريب طازج بأيدٍ مدرّبة، يصلك سريعًا.",
        cta: "اطلب الآن",
        browse: "تصفح المنيو",
      },
      sections: { featured: "المميز", categories: "الأقسام", menu: "منيو المطعم" },
      product: {
        add: "أضف للسلة",
        from: "يبدأ من",
        variant: "اختر الحجم",
        extras: "إضافات",
        notes: "ملاحظات",
        quantity: "الكمية",
        total: "الإجمالي",
      },
      cart: {
        title: "سلتك",
        empty: "السلة فارغة",
        emptyHint: "أضف شيئًا لذيذًا من المنيو.",
        subtotal: "المجموع",
        checkout: "إتمام الطلب",
        clear: "تفريغ السلة",
        remove: "حذف",
      },
      checkout: {
        title: "إتمام الطلب",
        name: "الاسم بالكامل",
        phone: "رقم الموبايل",
        area: "منطقة التوصيل",
        address: "العنوان",
        payment: "طريقة الدفع",
        cash: "كاش عند الاستلام",
        online: "دفع أونلاين",
        place: "تأكيد الطلب",
        shipping: "التوصيل",
        total: "الإجمالي",
        orderPlaced: "تم تأكيد طلبك. سنقوم بالتواصل معك قريبًا.",
      },
      auth: {
        login: "تسجيل دخول",
        signup: "إنشاء حساب",
        email: "البريد الإلكتروني",
        password: "كلمة المرور",
        confirm: "تأكيد كلمة المرور",
        firstName: "الاسم الأول",
        lastName: "اسم العائلة",
        forgot: "نسيت كلمة المرور؟",
        noAccount: "ليس لديك حساب؟",
        hasAccount: "لديك حساب بالفعل؟",
        reset: "إعادة تعيين كلمة المرور",
        code: "الكود",
        newPassword: "كلمة المرور الجديدة",
        passwordsMismatch: "كلمتا المرور غير متطابقتين",
        passwordRules: "يجب أن تكون كلمة المرور 6 أحرف على الأقل.",
        passwordExample: "مثال: 7Crepee@123",
        sendLink: "أرسل رابط الاستعادة",
        emailSent: "إذا كان البريد موجودًا ستصلك رسالة.",
      },
      common: {
        loading: "جارٍ التحميل...",
        error: "حدث خطأ ما",
        retry: "إعادة",
        search: "بحث",
        currency: "ج.م",
        required: "مطلوب",
        success: "تم",
        showPassword: "إظهار كلمة المرور",
        hidePassword: "إخفاء كلمة المرور",
      },
      empty: { products: "لا توجد منتجات بعد", orders: "لا توجد طلبات بعد" },
      footer: {
        quickAccess: "وصول سريع",
        connect: "تواصل معنا",
        followUs: "تابعنا للتحديثات والعروض وما يحدث خلف الكواليس.",
        rights: "جميع الحقوق محفوظة.",
        developedBy: "تم التطوير بواسطة {{name}}",
      },
      about: {
        title: "عن كريب سفن",
        body1: "نقدم كريب مقرمشًا بمكونات طازجة وتركيز على الطعم.",
        body2:
          "من الأصناف الكلاسيكية إلى التركيبات المبتكرة، كل طلب يُحضَّر بعناية ليصل ساخنًا وسريعًا.",
        values: {
          fresh: "مكونات طازجة",
          freshDesc: "تحضير يومي لضمان مذاق خفيف ولذيذ.",
          craft: "تحضير يدوي",
          craftDesc: "كل كريب يُجهَّز خصيصًا لكل طلب.",
          care: "عناية بالعميل",
          careDesc: "خدمة سريعة وتوصيل موثوق.",
        },
      },
    },
  },
};

if (!i18n.isInitialized) {
  const isBrowser = typeof window !== "undefined";
  const base = isBrowser ? i18n.use(LanguageDetector) : i18n;
  base.use(initReactI18next).init({
    resources,
    fallbackLng: "en",
    lng: isBrowser ? undefined : "en",
    supportedLngs: ["en", "ar"],
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "i18nextLng",
    },
  });
}

export const applyDir = (lng: string) => {
  if (typeof document === "undefined") return;
  const dir = lng?.startsWith("ar") ? "rtl" : "ltr";
  document.documentElement.setAttribute("dir", dir);
  document.documentElement.setAttribute("lang", lng);
};

i18n.on("languageChanged", applyDir);

export default i18n;
