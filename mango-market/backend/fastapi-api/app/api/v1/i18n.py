from fastapi import APIRouter

router = APIRouter(prefix="/i18n", tags=["Internationalization"])

SUPPORTED_LOCALES = [
    {"code": "en", "english_name": "English", "native_name": "English", "dir": "ltr", "intl_locale": "en-IN", "review_status": "reviewed"},
    {"code": "hi", "english_name": "Hindi", "native_name": "हिन्दी", "dir": "ltr", "intl_locale": "hi-IN", "review_status": "core_draft"},
    {"code": "kn", "english_name": "Kannada", "native_name": "ಕನ್ನಡ", "dir": "ltr", "intl_locale": "kn-IN", "review_status": "core_draft"},
    {"code": "te", "english_name": "Telugu", "native_name": "తెలుగు", "dir": "ltr", "intl_locale": "te-IN", "review_status": "core_draft"},
    {"code": "ta", "english_name": "Tamil", "native_name": "தமிழ்", "dir": "ltr", "intl_locale": "ta-IN", "review_status": "core_draft"},
    {"code": "ml", "english_name": "Malayalam", "native_name": "മലയാളം", "dir": "ltr", "intl_locale": "ml-IN", "review_status": "core_draft"},
    {"code": "mr", "english_name": "Marathi", "native_name": "मराठी", "dir": "ltr", "intl_locale": "mr-IN", "review_status": "core_draft"},
    {"code": "bn", "english_name": "Bengali", "native_name": "বাংলা", "dir": "ltr", "intl_locale": "bn-IN", "review_status": "core_draft"},
    {"code": "gu", "english_name": "Gujarati", "native_name": "ગુજરાતી", "dir": "ltr", "intl_locale": "gu-IN", "review_status": "core_draft"},
    {"code": "pa", "english_name": "Punjabi", "native_name": "ਪੰਜਾਬੀ", "dir": "ltr", "intl_locale": "pa-IN", "review_status": "core_draft"},
    {"code": "or", "english_name": "Odia", "native_name": "ଓଡ଼ିଆ", "dir": "ltr", "intl_locale": "or-IN", "review_status": "core_draft"},
    {"code": "as", "english_name": "Assamese", "native_name": "অসমীয়া", "dir": "ltr", "intl_locale": "as-IN", "review_status": "partial_fallback"},
    {"code": "ur", "english_name": "Urdu", "native_name": "اردو", "dir": "rtl", "intl_locale": "ur-IN", "review_status": "core_draft"},
    {"code": "kok", "english_name": "Konkani", "native_name": "कोंकणी", "dir": "ltr", "intl_locale": "kok-IN", "review_status": "partial_fallback"},
    {"code": "mni", "english_name": "Manipuri", "native_name": "মৈতৈলোন্ / ꯃꯩꯇꯩꯂꯣꯟ", "dir": "ltr", "intl_locale": "mni-IN", "review_status": "partial_fallback"},
    {"code": "ne", "english_name": "Nepali", "native_name": "नेपाली", "dir": "ltr", "intl_locale": "ne-IN", "review_status": "partial_fallback"},
    {"code": "sa", "english_name": "Sanskrit", "native_name": "संस्कृतम्", "dir": "ltr", "intl_locale": "sa-IN", "review_status": "partial_fallback"},
    {"code": "sd", "english_name": "Sindhi", "native_name": "سنڌي", "dir": "rtl", "intl_locale": "sd-IN", "review_status": "partial_fallback"},
    {"code": "ks", "english_name": "Kashmiri", "native_name": "کٲشُر", "dir": "rtl", "intl_locale": "ks-IN", "review_status": "partial_fallback"},
    {"code": "mai", "english_name": "Maithili", "native_name": "मैथिली", "dir": "ltr", "intl_locale": "mai-IN", "review_status": "partial_fallback"},
    {"code": "doi", "english_name": "Dogri", "native_name": "डोगरी", "dir": "ltr", "intl_locale": "doi-IN", "review_status": "partial_fallback"},
    {"code": "brx", "english_name": "Bodo", "native_name": "बर'/बड़ो", "dir": "ltr", "intl_locale": "brx-IN", "review_status": "partial_fallback"},
    {"code": "sat", "english_name": "Santali", "native_name": "ᱥᱟᱱᱛᱟᱲᱤ", "dir": "ltr", "intl_locale": "sat-IN", "review_status": "partial_fallback"},
]


@router.get("/locales")
def list_supported_locales():
    return {
        "count": len(SUPPORTED_LOCALES),
        "default_locale": "en",
        "fallback_locale": "en",
        "payment_legal_policy": (
            "Critical payment, legal, invoice, and contractual text remains in reviewed "
            "English until certified legal translations are approved for each locale."
        ),
        "locales": SUPPORTED_LOCALES,
    }
