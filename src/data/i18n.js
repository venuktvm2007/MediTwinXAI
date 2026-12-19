/**
 * MediTwinX AI - Multi-Lingual UI & Educational Safety Translations
 *
 * Supported languages:
 * - en: English
 * - hi: हिन्दी (Hindi)
 * - kn: ಕನ್ನಡ (Kannada)
 * - ta: தமிழ் (Tamil)
 * - es: Español (Spanish)
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', speechLang: 'en-US' },
  { code: 'hi', label: 'हिन्दी (Hindi)', speechLang: 'hi-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', speechLang: 'kn-IN' },
  { code: 'ta', label: 'தமிழ் (Tamil)', speechLang: 'ta-IN' },
  { code: 'es', label: 'Español (Spanish)', speechLang: 'es-ES' },
];

export const TRANSLATIONS = {
  en: {
    safetyNotice:
      'This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional.',
    nav: {
      overview: 'Overview',
      upload: 'Upload Report',
      history: 'Report History',
      profile: 'Profile',
    },
    auth: {
      badge: 'Local Browser Sign-In',
      heroTitle: 'Organize medical reports and explore plain-language summaries',
      heroSubtitle:
        'Upload a PDF or lab image, review and correct extracted OCR text, compare values against ranges printed on your report, and track dated trends over time.',
      demoBoxTitle: 'Explore without uploading real records:',
      demoBoxDesc:
        'The demo account contains 100% fictional sample reports across multiple dates so you can explore summaries and trend charts safely.',
      openDemo: 'Open Fictional Demo Account',
      signInTitle: 'Sign in to organize your reports',
      signInDesc:
        'Profiles and uploaded reports stay locally inside your browser—nothing is sent to an external backend or placed in URLs.',
      displayName: 'Display Name',
      emailOptional: 'Email or Student ID (optional)',
      continueLocal: 'Continue with Local Profile',
    },
    overview: {
      welcome: 'Welcome',
      demoBadge: 'Demo Mode — Fictional Sample Data',
      subtitle:
        'Organize your lab reports, review OCR-extracted text before analysis, and explore cautious plain-language explanations alongside dated measurement trends.',
      uploadCta: '+ Upload New Report',
      historyCta: 'View History & Trends',
      storedReports: 'Stored Reports',
      extractedMeasurements: 'Extracted Measurements',
      latestOutside: 'Latest Outside Range',
      trendableMarkers: 'Trendable Markers',
      mostRecent: 'Most Recent Report',
      openBreakdown: 'Open Full Report Breakdown →',
      findingsLabel: 'Report Findings (Document)',
      aiLabel: 'AI-Generated Educational Summary',
      privacyTitle: 'Privacy & Educational Prototype Boundaries',
      managePrivacy: 'Manage Privacy & Data',
    },
    upload: {
      title: 'Upload & Review Medical Report',
      subtitle:
        'Upload a PDF or image. MediTwinX AI extracts the text locally so you can verify and correct any OCR errors before generating an educational summary.',
      dropTitle: 'Drag and drop a medical report PDF or image',
      dropSub: 'Supports PDF, PNG, JPG, JPEG, WEBP, and BMP up to 15 MB.',
      chooseFile: 'Choose File from Device',
      pasteManual: 'Paste or Type Text Manually',
      dictateBtn: 'Dictate Text (Voice)',
      stopDictateBtn: 'Stop Voice Input',
      analyzeSave: 'Analyze & Save Report →',
    },
    detail: {
      readAloud: 'Listen to Summary (Voice)',
      stopReading: 'Stop Voice',
      findingsBadge: 'Document Facts',
      aiBadge: 'AI-Generated Educational Summary',
      plainContext: 'Plain-Language Context',
      measurementsTitle: 'Extracted Measurements & Stated Reference Ranges',
      measurementsSub:
        'Reference intervals can vary by laboratory, equipment, age, and patient context. Select any measurement for educational notes.',
      noRangePrinted: 'No reference range printed on report',
      statusLabels: {
        below: 'Below Reference Range',
        within: 'Within Reference Range',
        above: 'Above Reference Range',
        not_stated: 'Range Not Stated',
      },
    },
    history: {
      title: 'Report History',
      subtitle:
        'Select any report to view its extracted measurements, stated reference comparisons, and plain-language summary.',
      trendsTitle: 'Dated Measurement Trends',
      trendsSub:
        'Trend charts appear only when two or more dated results exist for the same measurement and unit.',
      viewSummary: 'View Summary',
    },
    profile: {
      title: 'Profile & Privacy Controls',
      signOut: 'Sign Out / Switch Account',
      whatStored: 'What MediTwinX AI Stores',
      sessionMode: 'Session-Only Memory Mode (Do Not Persist Reports)',
      languagePref: 'Preferred Interface & Voice Language',
    },
  },
  hi: {
    safetyNotice:
      'यह शैक्षिक प्रोटोटाइप चिकित्सा सलाह या निदान प्रदान नहीं करता है। कृपया अपने परिणाम योग्य स्वास्थ्य विशेषज्ञ के साथ साझा करें।',
    nav: {
      overview: 'सारांश',
      upload: 'रिपोर्ट अपलोड',
      history: 'रिपोर्ट इतिहास',
      profile: 'प्रोफ़ाइल',
    },
    auth: {
      badge: 'लोकल ब्राउज़र साइन-इन',
      heroTitle: 'मेडिकल रिपोर्ट व्यवस्थित करें और सरल भाषा में सारांश समझें',
      heroSubtitle:
        'PDF या लैब इमेज अपलोड करें, OCR टेक्स्ट की समीक्षा व सुधार करें, रिपोर्ट की संदर्भ सीमाओं से तुलना करें और समय के साथ रुझान देखें।',
      demoBoxTitle: 'असली रिकॉर्ड अपलोड किए बिना एक्सप्लोर करें:',
      demoBoxDesc:
        'डेमो खाते में अलग-अलग तारीखों की 100% काल्पनिक नमूना रिपोर्ट शामिल हैं।',
      openDemo: 'काल्पनिक डेमो खाता खोलें',
      signInTitle: 'अपनी रिपोर्ट व्यवस्थित करने के लिए साइन इन करें',
      signInDesc:
        'प्रोफ़ाइल और रिपोर्ट केवल आपके ब्राउज़र में स्थानीय रूप से सुरक्षित रहती हैं।',
      displayName: 'प्रदर्शित नाम',
      emailOptional: 'ईमेल या छात्र आईडी (वैकल्पिक)',
      continueLocal: 'लोकल प्रोफ़ाइल के साथ जारी रखें',
    },
    overview: {
      welcome: 'स्वागत है',
      demoBadge: 'डेमो मोड — काल्पनिक नमूना डेटा',
      subtitle:
        'अपनी लैब रिपोर्ट व्यवस्थित करें, विश्लेषण से पहले OCR टेक्स्ट जांचें और सरल शैक्षिक व्याख्या देखें।',
      uploadCta: '+ नई रिपोर्ट अपलोड करें',
      historyCta: 'इतिहास और रुझान देखें',
      storedReports: 'सहेजी गई रिपोर्ट',
      extractedMeasurements: 'निकाले गए माप',
      latestOutside: 'सीमा से बाहर (नवीनतम)',
      trendableMarkers: 'ट्रेंड योग्य मार्कर',
      mostRecent: 'सबसे हालिया रिपोर्ट',
      openBreakdown: 'पूरी रिपोर्ट देखें →',
      findingsLabel: 'रिपोर्ट निष्कर्ष (दस्तावेज़ से)',
      aiLabel: 'AI-जनित शैक्षिक सारांश',
      privacyTitle: 'गोपनीयता और शैक्षिक सीमाएं',
      managePrivacy: 'गोपनीयता और डेटा प्रबंधित करें',
    },
    upload: {
      title: 'मेडिकल रिपोर्ट अपलोड और समीक्षा करें',
      subtitle:
        'PDF या इमेज अपलोड करें। विश्लेषण से पहले OCR त्रुटियों को जांचें और सुधारें।',
      dropTitle: 'मेडिकल रिपोर्ट PDF या इमेज यहाँ ड्रैग करें',
      dropSub: '15 MB तक PDF, PNG, JPG, JPEG, WEBP और BMP समर्थित हैं।',
      chooseFile: 'डिवाइस से फ़ाइल चुनें',
      pasteManual: 'टेक्स्ट मैन्युअल रूप से लिखें/पेस्ट करें',
      dictateBtn: 'आवाज़ से लिखें (Voice)',
      stopDictateBtn: 'वॉइस इनपुट रोकें',
      analyzeSave: 'विश्लेषण करें और सहेजें →',
    },
    detail: {
      readAloud: 'सारांश सुनें (Voice)',
      stopReading: 'आवाज़ रोकें',
      findingsBadge: 'दस्तावेज़ तथ्य',
      aiBadge: 'AI-जनित शैक्षिक सारांश',
      plainContext: 'सरल भाषा संदर्भ',
      measurementsTitle: 'निकाले गए माप और संदर्भ सीमाएं',
      measurementsSub:
        'संदर्भ सीमाएं प्रयोगशाला, उपकरण, उम्र और रोगी के अनुसार भिन्न हो सकती हैं।',
      noRangePrinted: 'रिपोर्ट पर कोई संदर्भ सीमा मुद्रित नहीं',
      statusLabels: {
        below: 'संदर्भ सीमा से कम',
        within: 'संदर्भ सीमा के भीतर',
        above: 'संदर्भ सीमा से अधिक',
        not_stated: 'सीमा उल्लिखित नहीं',
      },
    },
    history: {
      title: 'रिपोर्ट इतिहास',
      subtitle: 'माप, संदर्भ तुलना और सरल सारांश देखने के लिए कोई भी रिपोर्ट चुनें।',
      trendsTitle: 'तिथि-वार माप रुझान',
      trendsSub: 'रुझान चार्ट तभी दिखते हैं जब एक ही माप के लिए 2 या अधिक दिनांकित परिणाम हों।',
      viewSummary: 'सारांश देखें',
    },
    profile: {
      title: 'प्रोफ़ाइल और गोपनीयता नियंत्रण',
      signOut: 'साइन आउट / खाता बदलें',
      whatStored: 'MediTwinX AI क्या सहेजता है',
      sessionMode: 'सेशन-ओनली मेमोरी मोड (रिपोर्ट सहेजें नहीं)',
      languagePref: 'पसंदीदा भाषा और आवाज़',
    },
  },
  kn: {
    safetyNotice:
      'ಈ ಶೈಕ್ಷಣಿಕ ಮೂಲಮಾದರಿಯು ವೈದ್ಯಕೀಯ ಸಲಹೆ ಅಥವಾ ರೋಗನಿರ್ಣಯವನ್ನು ನೀಡುವುದಿಲ್ಲ. ಫಲಿತಾಂಶಗಳನ್ನು ಅರ್ಹ ಆರೋಗ್ಯ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ.',
    nav: {
      overview: 'ಅವಲೋಕನ',
      upload: 'ವರದಿ ಅಪ್‌ಲೋಡ್',
      history: 'ವರದಿ ಇತಿಹಾಸ',
      profile: 'ಪ್ರೊಫೈಲ್',
    },
    auth: {
      badge: 'ಸ್ಥಳೀಯ ಬ್ರೌಸರ್ ಸೈನ್-ಇನ್',
      heroTitle: 'ವೈದ್ಯಕೀಯ ವರದಿಗಳನ್ನು ಸಂಘಟಿಸಿ ಮತ್ತು ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
      heroSubtitle:
        'PDF ಅಥವಾ ಲ್ಯಾಬ್ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, OCR ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ವರದಿಯ ಉಲ್ಲೇಖ ಮಿತಿಗಳೊಂದಿಗೆ ಹೋಲಿಸಿ.',
      demoBoxTitle: 'ನಿಜವಾದ ದಾಖಲೆಗಳಿಲ್ಲದೆ ಪರಿಶೀಲಿಸಿ:',
      demoBoxDesc: 'ಡೆಮೋ ಖಾತೆಯು ವಿವಿಧ ದಿನಾಂಕಗಳ 100% ಕಾಲ್ಪನಿಕ ಮಾದರಿ ವರದಿಗಳನ್ನು ಹೊಂದಿದೆ.',
      openDemo: 'ಕಾಲ್ಪನಿಕ ಡೆಮೋ ಖಾತೆ ತೆರೆಯಿರಿ',
      signInTitle: 'ನಿಮ್ಮ ವರದಿಗಳನ್ನು ಸಂಘಟಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ',
      signInDesc: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ವರದಿಗಳು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿಯೇ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಯುತ್ತವೆ.',
      displayName: 'ಪ್ರದರ್ಶನ ಹೆಸರು',
      emailOptional: 'ಇಮೇಲ್ ಅಥವಾ ವಿದ್ಯಾರ್ಥಿ ಐಡಿ (ಐಚ್ಛಿಕ)',
      continueLocal: 'ಸ್ಥಳೀಯ ಪ್ರೊಫೈಲ್‌ನೊಂದಿಗೆ ಮುಂದುವರಿಯಿರಿ',
    },
    overview: {
      welcome: 'ಸ್ವಾಗತ',
      demoBadge: 'ಡೆಮೋ ಮೋಡ್ — ಕಾಲ್ಪನಿಕ ಮಾದರಿ ಡೇಟಾ',
      subtitle:
        'ನಿಮ್ಮ ಲ್ಯಾಬ್ ವರದಿಗಳನ್ನು ಸಂಘಟಿಸಿ, ವಿಶ್ಲೇಷಣೆಯ ಮೊದಲು OCR ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ವಿವರಣೆಗಳನ್ನು ನೋಡಿ.',
      uploadCta: '+ ಹೊಸ ವರದಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      historyCta: 'ಇತಿಹಾಸ ಮತ್ತು ಟ್ರೆಂಡ್ ನೋಡಿ',
      storedReports: 'ಉಳಿಸಿದ ವರದಿಗಳು',
      extractedMeasurements: 'ತೆಗೆದ ಮಾಪನಗಳು',
      latestOutside: 'ಮಿತಿಯ ಹೊರಗಿರುವವು',
      trendableMarkers: 'ಟ್ರೆಂಡ್ ಮಾರ್ಕರ್‌ಗಳು',
      mostRecent: 'ಇತ್ತೀಚಿನ ವರದಿ',
      openBreakdown: 'ಪೂರ್ಣ ವರದಿ ತೆರೆಯಿರಿ →',
      findingsLabel: 'ವರದಿ ಅಂಶಗಳು (ದಾಖಲೆಯಿಂದ)',
      aiLabel: 'AI-ರಚಿತ ಶೈಕ್ಷಣಿಕ ಸಾರಾಂಶ',
      privacyTitle: 'ಗೌಪ್ಯತೆ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ಮಿತಿಗಳು',
      managePrivacy: 'ಗೌಪ್ಯತೆ ಮತ್ತು ಡೇಟಾ ನಿರ್ವಹಿಸಿ',
    },
    upload: {
      title: 'ವೈದ್ಯಕೀಯ ವರದಿ ಅಪ್‌ಲೋಡ್ ಮತ್ತು ಪರಿಶೀಲನೆ',
      subtitle: 'PDF ಅಥವಾ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ವಿಶ್ಲೇಷಣೆಯ ಮೊದಲು OCR ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.',
      dropTitle: 'ವೈದ್ಯಕೀಯ ವರದಿ PDF ಅಥವಾ ಚಿತ್ರವನ್ನು ಇಲ್ಲಿ ಎಳೆಯಿರಿ',
      dropSub: '15 MB ವರೆಗೆ PDF, PNG, JPG, JPEG, WEBP, BMP ಬೆಂಬಲಿತವಾಗಿದೆ.',
      chooseFile: 'ಸಾಧನದಿಂದ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
      pasteManual: 'ಪಠ್ಯವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ',
      dictateBtn: 'ಧ್ವನಿ ನಮೂದು (Voice)',
      stopDictateBtn: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
      analyzeSave: 'ವಿಶ್ಲೇಷಿಸಿ ಮತ್ತು ಉಳಿಸಿ →',
    },
    detail: {
      readAloud: 'ಸಾರಾಂಶ ಕೇಳಿ (Voice)',
      stopReading: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
      findingsBadge: 'ದಾಖಲೆ ಸತ್ಯಗಳು',
      aiBadge: 'AI-ರಚಿತ ಶೈಕ್ಷಣಿಕ ಸಾರಾಂಶ',
      plainContext: 'ಸರಳ ಭಾಷಾ ವಿವರಣೆ',
      measurementsTitle: 'ಮಾಪನಗಳು ಮತ್ತು ಉಲ್ಲೇಖ ಮಿತಿಗಳು',
      measurementsSub: 'ಉಲ್ಲೇಖ ಮಿತಿಗಳು ಪ್ರಯೋಗಾಲಯ, ವಿಧಾನ ಮತ್ತು ವ್ಯಕ್ತಿಯ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿ ಬದಲಾಗಬಹುದು.',
      noRangePrinted: 'ವರದಿಯಲ್ಲಿ ಉಲ್ಲೇಖ ಮಿತಿ ಮುದ್ರಿತವಾಗಿಲ್ಲ',
      statusLabels: {
        below: 'ಉಲ್ಲೇಖ ಮಿತಿಗಿಂತ ಕಡಿಮೆ',
        within: 'ಉಲ್ಲೇಖ ಮಿತಿಯೊಳಗೆ',
        above: 'ಉಲ್ಲೇಖ ಮಿತಿಗಿಂತ ಹೆಚ್ಚು',
        not_stated: 'ಮಿತಿ ಉಲ್ಲೇಖಿಸಲಾಗಿಲ್ಲ',
      },
    },
    history: {
      title: 'ವರದಿ ಇತಿಹಾಸ',
      subtitle: 'ವಿವರಗಳು ಮತ್ತು ಸರಳ ಸಾರಾಂಶ ನೋಡಲು ವರದಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      trendsTitle: 'ದಿನಾಂಕದ ಪ್ರಕಾರ ಟ್ರೆಂಡ್‌ಗಳು',
      trendsSub: 'ಒಂದೇ ಮಾಪನಕ್ಕೆ 2 ಅಥವಾ ಹೆಚ್ಚು ದಿನಾಂಕದ ಫಲಿತಾಂಶಗಳಿದ್ದಾಗ ಮಾತ್ರ ಚಾರ್ಟ್ ಕಾಣಿಸುತ್ತದೆ.',
      viewSummary: 'ಸಾರಾಂಶ ನೋಡಿ',
    },
    profile: {
      title: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಗೌಪ್ಯತೆ ನಿಯಂತ್ರಣಗಳು',
      signOut: 'ಸೈನ್ ಔಟ್ / ಖಾತೆ ಬದಲಿಸಿ',
      whatStored: 'MediTwinX AI ಏನು ಉಳಿಸುತ್ತದೆ',
      sessionMode: 'ಸೆಷನ್-ಮಾತ್ರ ಮೆಮೊರಿ ಮೋಡ್',
      languagePref: 'ಆದ್ಯತೆಯ ಭಾಷೆ ಮತ್ತು ಧ್ವನಿ',
    },
  },
  ta: {
    safetyNotice:
      'இந்த கல்வி முன்மாதிரி மருத்துவ ஆலோசனையோ நோயறிதலோ வழங்காது. தகுதியான சுகாதார நிபுணருடன் முடிவுகளை மதிப்பாய்வு செய்யவும்.',
    nav: {
      overview: 'மேலோட்டம்',
      upload: 'அறிக்கை பதிவேற்று',
      history: 'அறிக்கை வரலாறு',
      profile: 'சுயவிவரம்',
    },
    auth: {
      badge: 'உள்ளூர் உலாவி உள்நுழைவு',
      heroTitle: 'மருத்துவ அறிக்கைகளை ஒழுங்கமைத்து எளிய மொழியில் புரிந்துகொள்ளுங்கள்',
      heroSubtitle:
        'PDF அல்லது ஆய்வகப் படத்தைப் பதிவேற்றி, OCR உரையைச் சரிபார்த்து, அறிக்கையின் குறிப்பு வரம்புகளுடன் ஒப்பிடுங்கள்.',
      demoBoxTitle: 'உண்மையான ஆவணங்கள் இன்றி ஆராயுங்கள்:',
      demoBoxDesc: 'டெமோ கணக்கில் 100% கற்பனையான மாதிரி அறிக்கைகள் உள்ளன.',
      openDemo: 'கற்பனை டெமோ கணக்கைத் திற',
      signInTitle: 'உங்கள் அறிக்கைகளை ஒழுங்கமைக்க உள்நுழையவும்',
      signInDesc: 'சுயவிவரம் மற்றும் அறிக்கைகள் உங்கள் உலாவியில் மட்டுமே சேமிக்கப்படும்.',
      displayName: 'காட்சிப் பெயர்',
      emailOptional: 'மின்னஞ்சல் அல்லது மாணவர் எண் (விருப்பம்)',
      continueLocal: 'உள்ளூர் சுயவிவரத்துடன் தொடரவும்',
    },
    overview: {
      welcome: 'வரவேற்கிறோம்',
      demoBadge: 'டெமோ முறை — கற்பனை மாதிரி தரவு',
      subtitle:
        'ஆய்வக அறிக்கைகளை ஒழுங்கமைத்து, OCR உரையைச் சரிபார்த்து, எளிய கல்வி விளக்கங்களைப் பாருங்கள்.',
      uploadCta: '+ புதிய அறிக்கை பதிவேற்று',
      historyCta: 'வரலாறு & போக்குகளைப் பார்',
      storedReports: 'சேமித்த அறிக்கைகள்',
      extractedMeasurements: 'எடுக்கப்பட்ட அளவீடுகள்',
      latestOutside: 'வரம்பிற்கு வெளியே',
      trendableMarkers: 'போக்கு குறிகாட்டிகள்',
      mostRecent: 'சமீபத்திய அறிக்கை',
      openBreakdown: 'முழு அறிக்கையைத் திற →',
      findingsLabel: 'அறிக்கை தகவல்கள் (ஆவணத்திலிருந்து)',
      aiLabel: 'AI-உருவாக்கிய கல்வி சுருக்கம்',
      privacyTitle: 'தனியுரிமை மற்றும் கல்வி வரம்புகள்',
      managePrivacy: 'தனியுரிமை & தரவை நிர்வகி',
    },
    upload: {
      title: 'மருத்துவ அறிக்கை பதிவேற்றம் & மதிப்பாய்வு',
      subtitle: 'PDF அல்லது படத்தைப் பதிவேற்றுங்கள். பகுப்பாய்விற்கு முன் OCR உரையைத் திருத்தலாம்.',
      dropTitle: 'மருத்துவ அறிக்கை PDF அல்லது படத்தை இங்கே இழுக்கவும்',
      dropSub: '15 MB வரை PDF, PNG, JPG, JPEG, WEBP, BMP ஆதரிக்கப்படும்.',
      chooseFile: 'சாதனத்திலிருந்து கோப்பைத் தேர்ந்தெடு',
      pasteManual: 'உரையை கைமுறையாக உள்ளிடவும்',
      dictateBtn: 'குரல் உள்ளீடு (Voice)',
      stopDictateBtn: 'குரலை நிறுத்து',
      analyzeSave: 'பகுப்பாய்வு செய்து சேமி →',
    },
    detail: {
      readAloud: 'சுருக்கத்தைக் கேள் (Voice)',
      stopReading: 'குரலை நிறுத்து',
      findingsBadge: 'ஆவண உண்மைகள்',
      aiBadge: 'AI-உருவாக்கிய கல்வி சுருக்கம்',
      plainContext: 'எளிய மொழி விளக்கம்',
      measurementsTitle: 'அளவீடுகள் மற்றும் குறிப்பு வரம்புகள்',
      measurementsSub: 'குறிப்பு வரம்புகள் ஆய்வகம், கருவி மற்றும் நபருக்கு ஏற்ப மாறுபடலாம்.',
      noRangePrinted: 'அறிக்கையில் குறிப்பு வரம்பு அச்சிடப்படவில்லை',
      statusLabels: {
        below: 'குறிப்பு வரம்பிற்குக் கீழ்',
        within: 'குறிப்பு வரம்பிற்குள்',
        above: 'குறிப்பு வரம்பிற்கு மேல்',
        not_stated: 'வரம்பு குறிப்பிடப்படவில்லை',
      },
    },
    history: {
      title: 'அறிக்கை வரலாறு',
      subtitle: 'அளவீடுகள் மற்றும் எளிய சுருக்கத்தைப் பார்க்க அறிக்கையைத் தேர்ந்தெடுக்கவும்.',
      trendsTitle: 'தேதி வாரியான அளவீட்டுப் போக்குகள்',
      trendsSub: 'ஒரே அளவீட்டிற்கு 2 அல்லது அதற்கு மேற்பட்ட தேதியிட்ட முடிவுகள் இருந்தால் மட்டுமே வரைபடம் தோன்றும்.',
      viewSummary: 'சுருக்கம் பார்',
    },
    profile: {
      title: 'சுயவிவரம் & தனியுரிமை கட்டுப்பாடுகள்',
      signOut: 'வெளியேறு / கணக்கு மாற்று',
      whatStored: 'MediTwinX AI சேமிப்பவை',
      sessionMode: 'அமர்வு-மட்டும் நினைவக முறை',
      languagePref: 'விருப்பமான மொழி & குரல்',
    },
  },
  es: {
    safetyNotice:
      'Este prototipo educativo no ofrece asesoramiento médico ni diagnóstico. Revise siempre sus resultados con un profesional de la salud calificado.',
    nav: {
      overview: 'Resumen',
      upload: 'Subir Informe',
      history: 'Historial',
      profile: 'Perfil',
    },
    auth: {
      badge: 'Inicio de Sesión Local',
      heroTitle: 'Organiza informes médicos y explora resúmenes en lenguaje sencillo',
      heroSubtitle:
        'Sube un PDF o imagen de laboratorio, revisa y corrige el texto OCR, compara valores con los rangos impresos y consulta tendencias por fecha.',
      demoBoxTitle: 'Explora sin subir registros reales:',
      demoBoxDesc:
        'La cuenta demo contiene informes de muestra 100% ficticios en varias fechas.',
      openDemo: 'Abrir Cuenta Demo Ficticia',
      signInTitle: 'Inicia sesión para organizar tus informes',
      signInDesc:
        'Los perfiles e informes permanecen localmente en tu navegador; nada se envía a servidores externos.',
      displayName: 'Nombre para mostrar',
      emailOptional: 'Correo o ID de estudiante (opcional)',
      continueLocal: 'Continuar con Perfil Local',
    },
    overview: {
      welcome: 'Bienvenido/a',
      demoBadge: 'Modo Demo — Datos Ficticios',
      subtitle:
        'Organiza tus análisis, verifica el texto extraído antes del análisis y consulta explicaciones educativas prudentes.',
      uploadCta: '+ Subir Nuevo Informe',
      historyCta: 'Ver Historial y Tendencias',
      storedReports: 'Informes Guardados',
      extractedMeasurements: 'Mediciones Extraídas',
      latestOutside: 'Fuera de Rango (Último)',
      trendableMarkers: 'Marcadores con Tendencia',
      mostRecent: 'Informe Más Reciente',
      openBreakdown: 'Abrir Detalle Completo →',
      findingsLabel: 'Hallazgos del Informe (Documento)',
      aiLabel: 'Resumen Educativo Generado por IA',
      privacyTitle: 'Privacidad y Alcance Educativo',
      managePrivacy: 'Gestionar Privacidad y Datos',
    },
    upload: {
      title: 'Subir y Revisar Informe Médico',
      subtitle:
        'Sube un PDF o imagen. MediTwinX AI extrae el texto localmente para que puedas corregir errores OCR antes del análisis.',
      dropTitle: 'Arrastra y suelta un PDF o imagen médica',
      dropSub: 'Admite PDF, PNG, JPG, JPEG, WEBP y BMP hasta 15 MB.',
      chooseFile: 'Elegir Archivo',
      pasteManual: 'Escribir o Pegar Texto Manualmente',
      dictateBtn: 'Dictar por Voz',
      stopDictateBtn: 'Detener Dictado',
      analyzeSave: 'Analizar y Guardar Informe →',
    },
    detail: {
      readAloud: 'Escuchar Resumen (Voz)',
      stopReading: 'Detener Voz',
      findingsBadge: 'Datos del Documento',
      aiBadge: 'Resumen Educativo Generado por IA',
      plainContext: 'Contexto en Lenguaje Sencillo',
      measurementsTitle: 'Mediciones Extraídas y Rangos Impresos',
      measurementsSub:
        'Los rangos de referencia pueden variar según el laboratorio, método, edad y contexto del paciente.',
      noRangePrinted: 'Sin rango de referencia impreso en el informe',
      statusLabels: {
        below: 'Por Debajo del Rango',
        within: 'Dentro del Rango',
        above: 'Por Encima del Rango',
        not_stated: 'Rango No Indicado',
      },
    },
    history: {
      title: 'Historial de Informes',
      subtitle: 'Selecciona cualquier informe para ver sus mediciones y resumen educativo.',
      trendsTitle: 'Tendencias de Mediciones por Fecha',
      trendsSub: 'Los gráficos aparecen solo cuando hay 2 o más resultados fechados para la misma medición.',
      viewSummary: 'Ver Resumen',
    },
    profile: {
      title: 'Perfil y Controles de Privacidad',
      signOut: 'Cerrar Sesión / Cambiar Cuenta',
      whatStored: 'Qué Almacena MediTwinX AI',
      sessionMode: 'Modo Solo Sesión (No Guardar en el Navegador)',
      languagePref: 'Idioma de Interfaz y Voz',
    },
  },
};

export function getTranslation(langCode) {
  return TRANSLATIONS[langCode] || TRANSLATIONS.en;
}

export function getSpeechLangCode(langCode) {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
  return found ? found.speechLang : 'en-US';
}
