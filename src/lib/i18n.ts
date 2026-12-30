export type AppLang = 'en' | 'hi';

export const LANG_STORAGE_KEY = 'echoglass_lang';

export function getSavedLang(): AppLang {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY);
    if (val === 'hi' || val === 'en') return val;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function saveLang(lang: AppLang): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
}

export const SITE_URL = 'https://echo-glass-website.vercel.app';
export const WHATSAPP_SHARE_MESSAGE =
  'EchoGlass Music app try karo, Phonk, Haryanvi, Hindi, Punjabi gaane free me. Download: https://echo-glass-website.vercel.app';

export interface HomeStrings {
  eyebrow: string;
  tagline: string;
  description: string;
  officialApp: string;
  latestPrefix: string;
  downloadApk: string;
  checkingRelease: string;
  comingSoon: string;
  allVersions: string;
  fetchingRelease: string;
  firstReleaseSoon: string;
  shareWhatsApp: string;
  copyLink: string;
  linkCopied: string;
  badgeNoVirus: string;
  badgeOnlyPrefix: string;
  badgeAndroid: string;
  badgeFree: string;
  countdownTitle: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  qrCaption: string;
  installTitle: string;
  installSubtitle: string;
  installStep1Title: string;
  installStep1Desc: string;
  installStep2Title: string;
  installStep2Desc: string;
  installStep3Title: string;
  installStep3Desc: string;
  installNote: string;
  compareTitle: string;
  compareSubtitle: string;
  compareFeatureCol: string;
  compareEchoCol: string;
  compareOthersCol: string;
  compareRows: Array<{
    feature: string;
    echo: string;
    others: string;
  }>;
  changelogTitle: string;
  changelogSubtitle: string;
  latestBadge: string;
  downloadThisVersion: string;
  noNotes: string;
  screenshotsTitle: string;
  screenshotsSubtitle: string;
  featuresTitle: string;
  featuresSubtitle: string;
  requestTitle: string;
  requestSubtitle: string;
  requestNameLabel: string;
  requestNamePlaceholder: string;
  requestMsgLabel: string;
  requestMsgPlaceholder: string;
  requestButton: string;
  requestEmptyError: string;
  reviewsTitle: string;
  reviewsSubtitle: string;
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  oldPlainLook: string;
  newGlassLook: string;
  bottomBannerReady: string;
  bottomBannerFallback: string;
  readBlog: string;
  developerEyebrow: string;
  developerRole: string;
  developerLine1: string;
  developerLine2: string;
  emailMe: string;
  themeLabel: string;
  navHome: string;
  navDownload: string;
  navBlog: string;
  navContact: string;
}

export const STRINGS: Record<AppLang, HomeStrings> = {
  en: {
    eyebrow: 'Android Music Player · Direct APK',
    tagline: 'Liquid glass sound, built for how you listen.',
    description:
      'EchoGlass Music brings Phonk, Haryanvi, Hindi, and Punjabi tracks together inside a deep-black frosted glass interface with live radio, 20 icon styles, and custom icons straight from your gallery.',
    officialApp: 'Official Android App',
    latestPrefix: 'Latest',
    downloadApk: 'Download APK',
    checkingRelease: 'Checking latest release...',
    comingSoon: 'Coming soon',
    allVersions: 'All versions',
    fetchingRelease: 'Fetching latest release from GitHub',
    firstReleaseSoon: 'First public APK release will appear here automatically',
    shareWhatsApp: 'Share on WhatsApp',
    copyLink: 'Copy Link',
    linkCopied: 'Link copied',
    badgeNoVirus: 'No Virus',
    badgeOnlyPrefix: 'Only',
    badgeAndroid: 'Android 8 and above',
    badgeFree: '100% Free',
    countdownTitle: 'Next Update Countdown',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Minutes',
    seconds: 'Seconds',
    qrCaption: 'Scan with another phone to download',
    installTitle: 'How to Install',
    installSubtitle: 'Follow these 3 simple steps to install EchoGlass on your Android phone.',
    installStep1Title: 'Tap Download APK',
    installStep1Desc: 'Press the Download APK button at the top of this page to save the app file on your phone.',
    installStep2Title: 'Open the downloaded file',
    installStep2Desc: 'When the download finishes, tap the notification or open EchoGlass.apk from your Downloads folder.',
    installStep3Title: 'Allow and Install',
    installStep3Desc: 'If the phone asks, tap "Allow" / "Install anyway", this is normal because the app is not from Play Store.',
    installNote: 'This warning comes for every app outside Play Store. EchoGlass is safe.',
    compareTitle: 'EchoGlass vs Big Music Apps',
    compareSubtitle: 'See why listeners prefer EchoGlass for everyday music and full style control.',
    compareFeatureCol: 'Feature',
    compareEchoCol: 'EchoGlass',
    compareOthersCol: 'Big Music Apps',
    compareRows: [
      { feature: 'Price', echo: 'Free', others: 'Paid plans' },
      { feature: 'Ads', echo: 'Less', others: 'Many' },
      { feature: 'Customize look', echo: 'Full', others: 'Very less' },
      { feature: 'Own photo app icon', echo: 'Yes', others: 'No' },
      { feature: 'App size', echo: '13 MB', others: '80 MB+' },
      { feature: 'Haryanvi and Phonk songs', echo: 'Yes', others: 'Less' },
    ],
    changelogTitle: 'Changelog Timeline',
    changelogSubtitle: 'Every EchoGlass version straight from GitHub Releases.',
    latestBadge: 'Latest',
    downloadThisVersion: 'Download',
    noNotes: 'Improvements and bug fixes in this release.',
    screenshotsTitle: 'Screenshots',
    screenshotsSubtitle: 'Swipe through the app or tap any screen to view full size.',
    featuresTitle: 'Built around the genres and customization you actually use',
    featuresSubtitle:
      'No bloated social feeds or rigid layouts. EchoGlass focuses on fast regional music discovery, deep dark glass visuals, and full home-screen control.',
    requestTitle: 'Request a Song or Feature',
    requestSubtitle: 'Want a new song, playlist, or feature inside EchoGlass? Send a quick request.',
    requestNameLabel: 'Your Name (optional)',
    requestNamePlaceholder: 'Enter your name',
    requestMsgLabel: 'Which song or feature do you want?',
    requestMsgPlaceholder: 'Write the song name, artist, or feature idea here...',
    requestButton: 'Send Request',
    requestEmptyError: 'Please write which song or feature you want first.',
    reviewsTitle: 'What Listeners Say',
    reviewsSubtitle: 'Short thoughts from listeners using EchoGlass every day.',
    beforeAfterTitle: 'Old Look vs Liquid Glass',
    beforeAfterSubtitle:
      'Drag the handle left or right to compare a plain flat look with the EchoGlass frosted liquid glass look.',
    oldPlainLook: 'Old Plain Look',
    newGlassLook: 'New Liquid Glass',
    bottomBannerReady: 'Get EchoGlass',
    bottomBannerFallback: 'Stay ready for the next release',
    readBlog: 'Read the blog',
    developerEyebrow: 'Developer',
    developerRole: 'Creator of EchoGlass',
    developerLine1: 'I built this app for myself first, now it is for everyone.',
    developerLine2: 'If you face any problem, email me.',
    emailMe: 'Email Me',
    themeLabel: 'Theme',
    navHome: 'Home',
    navDownload: 'Download',
    navBlog: 'Blog',
    navContact: 'Contact',
  },
  hi: {
    eyebrow: 'एंड्रॉइड म्यूज़िक प्लेयर · सीधा APK',
    tagline: 'लिक्विड ग्लास लुक, आपके सुनने के अंदाज़ के लिए।',
    description:
      'EchoGlass Music में Phonk, हरियाणवी, हिंदी और पंजाबी गाने एक खूबसूरत काले ग्लास लुक में मिलते हैं, साथ में लाइव रेडियो, 20 आइकन स्टाइल और गैलरी फोटो से अपना ऐप आइकन।',
    officialApp: 'ऑफिशियल एंड्रॉइड ऐप',
    latestPrefix: 'नया वर्ज़न',
    downloadApk: 'APK डाउनलोड करें',
    checkingRelease: 'नया वर्ज़न देख रहे हैं...',
    comingSoon: 'जल्द आ रहा है',
    allVersions: 'सभी वर्ज़न',
    fetchingRelease: 'GitHub से नया वर्ज़न लोड हो रहा है',
    firstReleaseSoon: 'पहला पब्लिक APK यहाँ अपने आप दिख जाएगा',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    copyLink: 'लिंक कॉपी करें',
    linkCopied: 'लिंक कॉपी हो गया',
    badgeNoVirus: 'कोई वायरस नहीं',
    badgeOnlyPrefix: 'सिर्फ',
    badgeAndroid: 'Android 8 और ऊपर',
    badgeFree: '100% फ्री',
    countdownTitle: 'अगले अपडेट का समय',
    days: 'दिन',
    hours: 'घंटे',
    minutes: 'मिनट',
    seconds: 'सेकंड',
    qrCaption: 'डाउनलोड करने के लिए दूसरे फोन से स्कैन करें',
    installTitle: 'इंस्टॉल कैसे करें',
    installSubtitle: 'अपने फोन में EchoGlass इंस्टॉल करने के लिए ये 3 आसान स्टेप्स फॉलो करें।',
    installStep1Title: 'Download APK दबाएं',
    installStep1Desc: 'ऐप फाइल सेव करने के लिए पेज के ऊपर वाला Download APK बटन दबाएं।',
    installStep2Title: 'डाउनलोड की गई फाइल खोलें',
    installStep2Desc: 'डाउनलोड पूरा होने पर नोटिफिकेशन पर टैप करें या Downloads फोल्डर से EchoGlass.apk खोलें।',
    installStep3Title: 'Allow और Install दबाएं',
    installStep3Desc: 'अगर फोन पूछे तो "Allow" / "Install anyway" दबाएं, यह नॉर्मल है क्योंकि ऐप Play Store से नहीं है।',
    installNote: 'यह चेतावनी Play Store के बाहर के हर ऐप पर आती है। EchoGlass पूरी तरह सेफ है।',
    compareTitle: 'EchoGlass बनाम बड़े म्यूज़िक ऐप्स',
    compareSubtitle: 'देखिए क्यों लोग रोज़ के गानों और फुल कस्टमाइज़ेशन के लिए EchoGlass चुनते हैं।',
    compareFeatureCol: 'फीचर',
    compareEchoCol: 'EchoGlass',
    compareOthersCol: 'बड़े म्यूज़िक ऐप्स',
    compareRows: [
      { feature: 'कीमत', echo: 'फ्री', others: 'पेड प्लान' },
      { feature: 'विज्ञापन (Ads)', echo: 'कम', others: 'बहुत ज़्यादा' },
      { feature: 'लुक कस्टमाइज़', echo: 'पूरा', others: 'बहुत कम' },
      { feature: 'अपनी फोटो का ऐप आइकन', echo: 'हाँ', others: 'नहीं' },
      { feature: 'ऐप साइज़', echo: '13 MB', others: '80 MB+' },
      { feature: 'हरियाणवी और Phonk गाने', echo: 'हाँ', others: 'कम' },
    ],
    changelogTitle: 'अपडेट टाइमलाइन',
    changelogSubtitle: 'GitHub Releases से सीधे सभी EchoGlass वर्ज़न।',
    latestBadge: 'नया',
    downloadThisVersion: 'डाउनलोड',
    noNotes: 'इस वर्ज़न में सुधार और बग फिक्स शामिल हैं।',
    screenshotsTitle: 'स्क्रीनशॉट्स',
    screenshotsSubtitle: 'ऐप की झलक देखने के लिए स्वाइप करें या बड़ा देखने के लिए टैप करें।',
    featuresTitle: 'आपके पसंदीदा गानों और लुक के हिसाब से बना',
    featuresSubtitle:
      'बिना फालतू भीड़ के तेज़ गाने, गहरा काला ग्लास लुक और होम स्क्रीन का पूरा कंट्रोल।',
    requestTitle: 'गाना या फीचर मांगें',
    requestSubtitle: 'कोई नया गाना या फीचर चाहिए? यहाँ से सीधे रिक्वेस्ट भेजें।',
    requestNameLabel: 'आपका नाम (ज़रूरी नहीं)',
    requestNamePlaceholder: 'अपना नाम लिखें',
    requestMsgLabel: 'कौन सा गाना या फीचर चाहिए?',
    requestMsgPlaceholder: 'यहाँ गाने का नाम, सिंगर या फीचर आइडिया लिखें...',
    requestButton: 'रिक्वेस्ट भेजें',
    requestEmptyError: 'कृपया पहले लिखें कि आपको कौन सा गाना या फीचर चाहिए।',
    reviewsTitle: 'लोग क्या कहते हैं',
    reviewsSubtitle: 'रोज़ EchoGlass चलाने वाले यूज़र्स की छोटी राय।',
    beforeAfterTitle: 'पुराना लुक बनाम लिक्विड ग्लास',
    beforeAfterSubtitle:
      'लाइन को बाएं-दाएं खिसकाकर सादा लुक और नए लिक्विड ग्लास लुक में फर्क देखें।',
    oldPlainLook: 'पुराना सादा लुक',
    newGlassLook: 'नया लिक्विड ग्लास',
    bottomBannerReady: 'EchoGlass डाउनलोड करें',
    bottomBannerFallback: 'अगले अपडेट के लिए तैयार रहें',
    readBlog: 'ब्लॉग पढ़ें',
    developerEyebrow: 'डेवलपर',
    developerRole: 'EchoGlass के क्रिएटर',
    developerLine1: 'यह ऐप मैंने पहले अपने लिए बनाया था, अब यह सबके लिए है।',
    developerLine2: 'अगर कोई भी दिक्कत आए, तो मुझे ईमेल करें।',
    emailMe: 'ईमेल करें',
    themeLabel: 'थीम',
    navHome: 'होम',
    navDownload: 'डाउनलोड',
    navBlog: 'ब्लॉग',
    navContact: 'संपर्क',
  },
};
