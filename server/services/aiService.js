const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
];

const LANGUAGE_MAP = Object.fromEntries(SUPPORTED_LANGUAGES.map((l) => [l.code, l]));

const UNICODE_RANGES = [
  { code: 'ta', regex: /[\u0B80-\u0BFF]/g },
  { code: 'te', regex: /[\u0C00-\u0C7F]/g },
  { code: 'kn', regex: /[\u0C80-\u0CFF]/g },
  { code: 'ml', regex: /[\u0D00-\u0D7F]/g },
  { code: 'bn', regex: /[\u0980-\u09FF]/g },
  { code: 'gu', regex: /[\u0A80-\u0AFF]/g },
  { code: 'pa', regex: /[\u0A00-\u0A7F]/g },
  { code: 'or', regex: /[\u0B00-\u0B7F]/g },
  { code: 'devanagari', regex: /[\u0900-\u097F]/g },
];

const MARATHI_MARKERS = ['आहे', 'माझ्या', 'मातीचे', 'हाताने', 'तयार', 'केलेले', 'साडी', 'भांडे', 'मराठी', 'कोल्हापुरी'];

// Bilingual craft domain glossary: canonical English concept -> translations in supported languages
const CRAFT_GLOSSARY = [
  { en: 'handmade', ta: 'கையால் செய்யப்பட்ட', hi: 'हाथ से बना', te: 'చేతితో చేసిన', kn: 'ಕೈಯಿಂದ ಮಾಡಿದ', ml: 'കൈകൊണ്ട് നിർമ്മിച്ച', bn: 'হাতে তৈরি', mr: 'हाताने बनवलेले', gu: 'હાથથી બનાવેલ' },
  { en: 'handcrafted', ta: 'கைவினை', hi: 'हस्तनिर्मित', te: 'హస్తకళ', kn: 'ಕೈಕಸಬು', ml: 'കരകൗശല', bn: 'হস্তশিল্প', mr: 'हस्तकला', gu: 'હસ્તકલા' },
  { en: 'traditional', ta: 'பாரம்பரிய', hi: 'पारंपरिक', te: 'సంప్రదాయ', kn: 'ಸಾಂಪ್ರದಾಯಿಕ', ml: 'പരമ്പരാഗത', bn: 'ঐতিহ্যবাহী', mr: 'पारंपारिक', gu: 'પરંપરાગત' },
  { en: 'natural', ta: 'இயற்கை', hi: 'प्राकृतिक', te: 'సహజ', kn: 'ನೈಸರ್ಗಿಕ', ml: 'പ്രകൃതിദത്ത', bn: 'প্রাকৃতিক', mr: 'नैसर्गिक', gu: 'કુદરતી' },
  { en: 'organic', ta: 'இயற்கையான', hi: 'जैविक', te: 'సేంద్రీయ', kn: 'ಸಾವಯವ', ml: 'ജൈവ', bn: 'জৈব', mr: 'सेंद्रिय', gu: 'ઓર્ગેનિક' },
  { en: 'clay', ta: 'களிமண்', hi: 'मिट्टी', te: 'మట్టి', kn: 'ಮಣ್ಣಿನ', ml: 'കളിമണ്ണ്', bn: 'মাটি', mr: 'माती', gu: 'માટી' },
  { en: 'earthen', ta: 'மண்', hi: 'मिट्टी का', te: 'మట్టి', kn: 'ಮಣ್ಣಿನ', ml: 'മൺ', bn: 'মাটির', mr: 'मातीचे', gu: 'માટીનું' },
  { en: 'terracotta', ta: 'சுடுமண்', hi: 'टेराकोटा', te: 'టెర్రాకోట', kn: 'ಟೆರಾಕೋಟಾ', ml: 'ടെറാക്കോട്ട', bn: 'পোড়ামাটি', mr: 'टेराकोटा', gu: 'ટેરાકોટા' },
  { en: 'pot', ta: 'பானை', hi: 'घड़ा', te: 'కుండ', kn: 'ಮಡಕೆ', ml: 'കലം', bn: 'কলসি', mr: 'माठ', gu: 'માટલું' },
  { en: 'water pot', ta: 'தண்ணீர் பானை', hi: 'पानी का घड़ा', te: 'నీటి కుండ', kn: 'ನೀರಿನ ಮಡಕೆ', ml: 'കുടിവെള്ള കലം', bn: 'জলের কলসি', mr: 'पाण्याचा माठ', gu: 'પાણીનું માટલું' },
  { en: 'lamp', ta: 'விளக்கு', hi: 'दीया', te: 'దీపం', kn: 'ದೀಪ', ml: 'വിളക്ക്', bn: 'প্রদীপ', mr: 'दिवा', gu: 'દીવો' },
  { en: 'vase', ta: 'பூச்சாடி', hi: 'फूलदान', te: 'పూల కుండీ', kn: 'ಹೂದಾನಿ', ml: 'പൂപ്പാത്രം', bn: 'ফুলদানি', mr: 'फुलदाणी', gu: 'ફૂલદાની' },
  { en: 'pottery', ta: 'மண்பாண்டம்', hi: 'मिट्टी के बर्तन', te: 'కుమ్మరి కళ', kn: 'ಕುಂಬಾರಿಕೆ', ml: 'മൺപാത്ര നിർമ്മാணம்', bn: 'মৃৎশিল্প', mr: 'कुंभारकाम', gu: 'માટીકામ' },
  { en: 'silk', ta: 'பட்டு', hi: 'रेशम', te: 'పట్టు', kn: 'ರೇಷ್ಮೆ', ml: 'പട്ട്', bn: 'সিল্ক', mr: 'रेशीम', gu: 'રેશમ' },
  { en: 'cotton', ta: 'பருத்தி', hi: 'सूती', te: 'నూలు', kn: 'ಹತ್ತಿ', ml: 'കോട്ടൺ', bn: 'সুতি', mr: 'सुती', gu: 'સુતરાઉ' },
  { en: 'handloom', ta: 'கைத்தறி', hi: 'हथकरघा', te: 'చేనేత', kn: 'ಕೈಮಗ್ಗ', ml: 'കൈത്തറി', bn: 'তাঁত', mr: 'हातमाग', gu: 'હાથશાળ' },
  { en: 'handwoven', ta: 'கையால் நெய்யப்பட்ட', hi: 'हाथ से बुना', te: 'చేతితో నేసిన', kn: 'ಕೈಯಿಂದ ನೇಯ್ದ', ml: 'കൈകൊണ്ട് നെയ്ത', bn: 'হাতে বোনা', mr: 'हाताने विणलेले', gu: 'હાથથી વણેલું' },
  { en: 'saree', ta: 'புடவை', hi: 'साड़ी', te: 'చీర', kn: 'ಸೀರೆ', ml: 'സാരി', bn: 'শাড়ি', mr: 'साडी', gu: 'સાડી' },
  { en: 'shawl', ta: 'சால்வை', hi: 'शॉल', te: 'శాలువా', kn: 'ಶಾಲು', ml: 'ഷാൾ', bn: 'শাল', mr: 'शाल', gu: 'શાલ' },
  { en: 'dupatta', ta: 'துப்பட்டா', hi: 'दुपट्टा', te: 'చున్నీ', kn: 'ದುಪಟ್ಟಾ', ml: 'ദുപ്പട്ട', bn: 'ওড়না', mr: 'ओढणी', gu: 'દુપટ્ટો' },
  { en: 'block print', ta: 'மர அச்சு', hi: 'ब्लॉक प्रिंट', te: 'బ్లాక్ ప్రింట్', kn: 'ಬ್ಲಾಕ್ ಪ್ರಿಂಟ್', ml: 'ബ്ലോക്ക് പ്രിന്റ്', bn: 'ব্লক প্রিন্ট', mr: 'ब्लॉक प्रिंट', gu: 'બ્લોક પ્રિન્ટ' },
  { en: 'embroidery', ta: 'எம்பிராய்டரி', hi: 'कढ़ाई', te: 'ఎంబ్రాయిడరీ', kn: 'ಕಸೂತಿ', ml: 'എംബ്രോയ്ഡറി', bn: 'নকশিকাঁথা', mr: 'भरतकाम', gu: 'ભરતકામ' },
  { en: 'wood', ta: 'மரம்', hi: 'लकड़ी', te: 'చెక్క', kn: 'ಮರದ', ml: 'തടി', bn: 'কাঠ', mr: 'लाकूड', gu: 'લાકડું' },
  { en: 'wooden', ta: 'மரத்தால் ஆன', hi: 'लकड़ी का', te: 'చెక్కతో చేసిన', kn: 'ಮರದಿಂದ ಮಾಡಿದ', ml: 'മരത്തിന്റെ', bn: 'কাঠের', mr: 'लाकडी', gu: 'લાકડાનું' },
  { en: 'sandalwood', ta: 'சந்தன மரம்', hi: 'चंदन की लकड़ी', te: 'గంధపు చెక్క', kn: 'ಶ್ರೀಗಂಧ', ml: 'ചന്ദനത്തടി', bn: 'চন্দন কাঠ', mr: 'चंदन लाकूड', gu: 'ચંદન લાકડું' },
  { en: 'carved', ta: 'செதுக்கப்பட்ட', hi: 'तराशी गई', te: 'చెక్కిన', kn: 'ಕೆತ್ತಿದ', ml: 'കൊത്തിയെടുത്ത', bn: 'খোদাই করা', mr: 'कोरलेले', gu: 'કોતરેલું' },
  { en: 'toy', ta: 'பொம்மை', hi: 'खिलौना', te: 'బొమ్మ', kn: 'ಗೊಂಬೆ', ml: 'കളിപ്പാട്ടം', bn: 'পুতুল', mr: 'खेळणे', gu: 'રમકડું' },
  { en: 'toys', ta: 'பொம்மைகள்', hi: 'खिलौने', te: 'బొమ్మలు', kn: 'ಗೊಂಬೆಗಳು', ml: 'കളിപ്പാട്ടങ്ങൾ', bn: 'পুতুল', mr: 'खेळणी', gu: 'રમકડાં' },
  { en: 'statue', ta: 'சிலை', hi: 'मूर्ति', te: 'విగ్రహం', kn: 'ವಿಗ್ರಹ', ml: 'പ്രതിമ', bn: 'মূর্তি', mr: 'मूर्ती', gu: 'મૂર્તિ' },
  { en: 'jewellery', ta: 'நகைகள்', hi: 'आभूषण', te: 'ఆభరణాలు', kn: 'ಆಭರಣ', ml: 'ആഭരണങ്ങൾ', bn: 'গহনা', mr: 'दागिने', gu: 'ઘરેણાં' },
  { en: 'necklace', ta: 'கழுத்தணி', hi: 'हार', te: 'హారం', kn: 'ಹಾರ', ml: 'മാല', bn: 'হার', mr: 'हार', gu: 'હાર' },
  { en: 'earrings', ta: 'கம்மல்', hi: 'झुमके', te: 'చెవిపోగులు', kn: 'ಕಿವಿಯೋಲೆ', ml: 'കമ്മൽ', bn: 'কানের দুল', mr: 'झुमके', gu: 'બુટ્ટી' },
  { en: 'bangles', ta: 'வளையல்கள்', hi: 'चूड़ियाँ', te: 'గాజులు', kn: 'ಬಳೆಗಳು', ml: 'വളകൾ', bn: 'চুড়ি', mr: 'बांगड्या', gu: 'બંગડી' },
  { en: 'silver', ta: 'வெள்ளி', hi: 'चांदी', te: 'వెండి', kn: 'ಬೆಳ್ಳಿ', ml: 'വെള്ളി', bn: 'রুপা', mr: 'चांदी', gu: 'ચાંદી' },
  { en: 'brass', ta: 'பித்தளை', hi: 'पीतल', te: 'ఇత్తడి', kn: 'ಹಿತ್ತಾಳೆ', ml: 'പിത്തള', bn: 'পিতল', mr: 'पितळ', gu: 'પિત્તળ' },
  { en: 'bell metal', ta: 'வெண்கலம்', hi: 'कांसा', te: 'కంచు', kn: 'ಕಂಚು', ml: 'ഓട്', bn: 'কাঁসা', mr: 'कांस्य', gu: 'કાંસું' },
  { en: 'mirror', ta: 'கண்ணாடி', hi: 'दर्पण', te: 'అద్దం', kn: 'ಕನ್ನಡಿ', ml: 'കണ്ണാടി', bn: 'আয়না', mr: 'आरसा', gu: 'અરીસો' },
  { en: 'bamboo', ta: 'மூங்கில்', hi: 'बांस', te: 'వెదురు', kn: 'ಬಿದಿರು', ml: 'മുള', bn: 'বাঁশ', mr: 'बांबू', gu: 'વાંસ' },
  { en: 'basket', ta: 'கூடை', hi: 'टोकरी', te: 'బుట్ట', kn: 'ಬುಟ್ಟಿ', ml: 'കുട്ട', bn: 'ঝুড়ি', mr: 'टोपली', gu: 'ટોપલી' },
  { en: 'painting', ta: 'ஓவியம்', hi: 'चित्रकला', te: 'చిత్రలేఖనం', kn: 'ಚಿತ್ರಕಲೆ', ml: 'ചിത്രകല', bn: 'চিত্রকর্ম', mr: 'चित्रकला', gu: 'ચિત્રકલા' },
  { en: 'natural dye', ta: 'இயற்கை சாயம்', hi: 'प्राकृतिक रंग', te: 'సహజ రంగులు', kn: 'ನೈಸರ್ಗಿಕ ಬಣ್ಣ', ml: 'പ്രകൃതിദത്ത ചായം', bn: 'প্রাকৃতিক রং', mr: 'नैसर्गिक रंग', gu: 'કુદરતી રંગ' },
  { en: 'eco-friendly', ta: 'சுற்றுச்சூழலுக்கு உகந்த', hi: 'पर्यावरण के अनुकूल', te: 'పర్యావరణ అనుకూల', kn: 'ಪರಿಸರ ಸ್ನೇಹಿ', ml: 'പരിസ്ഥിതി സൗഹൃദ', bn: 'পরিবেশবান্ধব', mr: 'पर्यावरणपूरक', gu: 'પર્યાવરણને અનુકૂળ' },
  { en: 'heritage', ta: 'பாரம்பரியம்', hi: 'विरासत', te: 'వారసత్వం', kn: 'ಪರಂಪರೆ', ml: 'പൈതൃകം', bn: 'ঐতিহ্য', mr: 'वारसा', gu: 'વારસો' },
  { en: 'artisan', ta: 'கைவினைஞர்', hi: 'कारीगर', te: 'కళాకారుడు', kn: 'ಕುಶಲಕರ್ಮಿ', ml: 'കരകൗശല വിദഗ്ധൻ', bn: 'কারিগর', mr: 'कारागीर', gu: 'કારીગર' },
  { en: 'village', ta: 'கிராமம்', hi: 'गाँव', te: 'గ్రామం', kn: 'ಗ್ರಾಮ', ml: 'ഗ്രാമം', bn: 'গ্রাম', mr: 'गाव', gu: 'ગામ' },
  { en: 'cool', ta: 'குளிர்ச்சியான', hi: 'ठंडा', te: 'చల్లని', kn: 'ತಂಪಾದ', ml: 'തണുത്ത', bn: 'ঠান্ডা', mr: 'थंड', gu: 'ઠંડું' },
  { en: 'durable', ta: 'நீடித்த', hi: 'टिकाऊ', te: 'మన్నికైన', kn: 'ಬಾಳಿಕೆ ಬರುವ', ml: 'ഈടുനിൽക്കുന്ന', bn: 'টেকসই', mr: 'टिकाऊ', gu: 'ટકાઉ' },
  { en: 'gift', ta: 'பரிசு', hi: 'उपहार', te: 'బహుమతి', kn: 'ಉಡುಗೊರೆ', ml: 'സമ്മാനം', bn: 'উপহার', mr: 'भेट', gu: 'ભેટ' },
  { en: 'home decor', ta: 'வீட்டு அலங்காரம்', hi: 'घर की सजावट', te: 'గృహాలంకరణ', kn: 'ಮನೆ ಅಲಂಕಾರ', ml: 'വീട് അലങ്കാരം', bn: 'ঘর সাজানো', mr: 'गृहसजावट', gu: 'ઘરની સજાવટ' },
  { en: 'price', ta: 'விலை', hi: 'कीमत', te: 'ధర', kn: 'ಬೆಲೆ', ml: 'വില', bn: 'দাম', mr: 'किंमत', gu: 'કિંમત' },
  { en: 'beautiful', ta: 'அழகான', hi: 'सुंदर', te: 'అందమైన', kn: 'ಸುಂದರವಾದ', ml: 'മനോഹരമായ', bn: 'সুন্দর', mr: 'सुंदर', gu: 'સુંદર' },
  { en: 'pure', ta: 'தூய', hi: 'शुद्ध', te: 'స్వచ్ఛమైన', kn: 'ಶುದ್ಧ', ml: 'ശുദ്ധമായ', bn: 'খাঁটি', mr: 'शुद्ध', gu: 'શુદ્ધ' },
  { en: 'summer', ta: 'கோடைக்காலம்', hi: 'गर्मियों', te: 'వేసవి', kn: 'ಬೇಸಿಗೆ', ml: 'വേനൽക്കാലം', bn: 'গ্রীষ্মকাল', mr: 'उन्हाळा', gu: 'ઉનાળો' },
  { en: 'festival', ta: 'திருவிழா', hi: 'त्योहार', te: 'పండుగ', kn: 'ಹಬ್ಬ', ml: 'ഉത്സവം', bn: 'উৎসব', mr: 'सण', gu: 'તહેવાર' },
  { en: 'made in', ta: 'உருவாக்கப்பட்டது', hi: 'में निर्मित', te: 'లో తయారు చేయబడింది', kn: 'ನಲ್ಲಿ ತಯಾರಿಸಲಾಗಿದೆ', ml: 'ൽ നിർമ്മിച്ചത്', bn: 'এ তৈরি', mr: 'मध्ये बनवलेले', gu: 'માં બનાવેલ' },
  { en: 'enquiry', ta: 'விசாரணை', hi: 'पूछताछ', te: 'విచారణ', kn: 'ವಿಚಾರಣೆ', ml: 'അന്വേഷണം', bn: 'অনুসন্ধান', mr: 'चौकशी', gu: 'પૂછપરછ' },
  { en: 'available', ta: 'கிடைக்கும்', hi: 'उपलब्ध', te: 'అందుబాటులో ఉంది', kn: 'ಲಭ್ಯವಿದೆ', ml: 'ലഭ്യമാണ്', bn: 'উপলব্ধ', mr: 'उपलब्ध', gu: 'ઉપલબ્ધ' },
  { en: 'order', ta: 'ஆர்டர்', hi: 'ऑर्डर', te: 'ఆర్డర్', kn: 'ಆರ್ಡರ್', ml: 'ഓർഡർ', bn: 'অর্ডার', mr: 'ऑर्डर', gu: 'ઓર્ડર' },
  { en: 'thank you', ta: 'நன்றி', hi: 'धन्यवाद', te: 'ధన్యవాదాలు', kn: 'ಧನ್ಯವಾದಗಳು', ml: 'നന്ദി', bn: 'ধন্যবাদ', mr: 'धन्यवाद', gu: 'આભાર' },
  { en: 'hello', ta: 'வணக்கம்', hi: 'नमस्ते', te: 'నమస్కారం', kn: 'ನಮಸ್ಕಾರ', ml: 'നമസ്കാരം', bn: 'নমস্কার', mr: 'नमस्कार', gu: 'નમસ્તે' },
  { en: 'interested in buying', ta: 'வாங்க ஆர்வமாக உள்ளேன்', hi: 'खरीदने में रुचि है', te: 'కొనుగోలు చేయడానికి ఆసక్తిగా ఉన్నాను', kn: 'ಖರೀದಿಸಲು ಆಸಕ್ತಿ ಇದೆ', ml: 'വാങ്ങാൻ താല്പര്യമുണ്ട്', bn: 'কিনতে আগ্রহী', mr: 'खरेदी करण्यात स्वारस्य आहे', gu: 'ખરીદવામાં રસ છે' },
  { en: 'please share details', ta: 'தயவுசெய்து விவரங்களைப் பகிரவும்', hi: 'कृपया विवरण साझा करें', te: 'దయచేసి వివరాలను పంపండి', kn: 'ದಯವಿಟ್ಟು ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ', ml: 'ദയവായി വിശദാംശങ്ങൾ പങ്കുവെക്കുക', bn: 'অনুগ্রহ করে বিস্তারিত জানান', mr: 'कृपया तपशील शेअर करा', gu: 'કૃપા કરીને વિગતો શેર કરો' },
];

// Category taxonomy with multilingual keywords
const CATEGORY_RULES = [
  {
    category: 'Pottery',
    keywords: [
      'pottery', 'pot', 'pots', 'clay', 'terracotta', 'earthen', 'ceramic', 'vase', 'diya', 'lamp', 'matka', 'kulhad', 'vessel', 'kiln',
      'மண்', 'பானை', 'களிமண்', 'சுடுமண்', 'விளக்கு', 'मिट्टी', 'घड़ा', 'दीया', 'कुम्हार', 'टेराकोटा', 'মাটি', 'কলসি', 'মৃৎশিল্প', 'পোড়ামাটি',
      'కుండ', 'మట్టి', 'ಮಡಕೆ', 'ಕലം', 'കലം', 'കളിമണ്ണ്', 'माठ', 'માટલું', 'માટી',
    ],
  },
  {
    category: 'Textiles',
    keywords: [
      'textile', 'textiles', 'saree', 'sari', 'silk', 'cotton', 'handloom', 'handwoven', 'weave', 'woven', 'shawl', 'dupatta', 'fabric',
      'ajrakh', 'kantha', 'ikat', 'banarasi', 'kanchipuram', 'block print', 'embroidery', 'scarf', 'kurta', 'stole', 'khadi',
      'பட்டு', 'புடவை', 'கைத்தறி', 'நெசவு', 'பருத்தி', 'साड़ी', 'रेशम', 'हथकरघा', 'बुनाई', 'सूती', 'शॉल', 'दुपट्टा', 'কাপড়', 'শাড়ি', 'তাঁত', 'নকশিকাঁথা',
      'చీర', 'చేనేత', 'పట్టు', 'ಸೀರೆ', 'ಕೈಮಗ್ಗ', 'ರೇಷ್ಮೆ', 'സാരി', 'കൈത്തറി', 'साडी', 'हातमाग', 'રેશમ', 'સાડી',
    ],
  },
  {
    category: 'Woodcraft',
    keywords: [
      'wood', 'wooden', 'woodcraft', 'carved', 'carving', 'sandalwood', 'teak', 'rosewood', 'channapatna', 'kondapalli', 'etikoppaka',
      'toy', 'toys', 'figurine', 'lacquer', 'furniture', 'box', 'statue',
      'மரம்', 'பொம்மை', 'சந்தன', 'செதுக்கப்பட்ட', 'लकड़ी', 'चंदन', 'खिलौना', 'मूर्ति', 'तराशी', 'কাঠ', 'পুতুল', 'খোদাই',
      'చెక్క', 'బొమ్మ', 'ಮರದ', 'ಗೊಂಬೆ', 'ತടി', 'കളിപ്പാട്ടം', 'लाकूड', 'खेळणे', 'લાકડું', 'રમકડું',
    ],
  },
  {
    category: 'Jewellery',
    keywords: [
      'jewellery', 'jewelry', 'necklace', 'earring', 'earrings', 'bangle', 'bangles', 'anklet', 'ring', 'bracelet', 'beads', 'filigree',
      'silver', 'dokra', 'tarkashi', 'meenakari', 'kundan', 'tribal',
      'நகை', 'கழுத்தணி', 'கம்மல்', 'வளையல்', 'आभूषण', 'हार', 'झुमके', 'चूड़ियाँ', 'चांदी', 'গহনা', 'কানের দুল', 'চুড়ি',
      'ఆభరణాలు', 'గాజులు', 'ಆಭರಣ', 'ಬಳೆಗಳು', 'ആഭരണങ്ങൾ', 'വള', 'दागिने', 'बांगड्या', 'ઘરેણાં', 'બંગડી',
    ],
  },
  {
    category: 'Metalcraft',
    keywords: [
      'metal', 'metalcraft', 'brass', 'bronze', 'copper', 'bell metal', 'dhokra', 'iron', 'aranmula', 'mirror', 'uruli', 'diya', 'idol',
      'பித்தளை', 'வெண்கலம்', 'சிலை', 'पीतल', 'कांसा', 'तांबा', 'ढोकरा', 'পিতল', 'কাঁসা', 'ইত্তডি', 'ಇತ್ತಡಿ', 'ಹಿತ್ತಾಳೆ', 'ഓട്', 'പിത്തള', 'पितळ', 'પિત્તળ',
    ],
  },
  {
    category: 'Bamboo & Cane',
    keywords: [
      'bamboo', 'cane', 'rattan', 'basket', 'wicker', 'mat', 'straw', 'jute', 'reed', 'woven basket',
      'மூங்கில்', 'கூடை', 'பாய்', 'बांस', 'टोकरी', 'चटाई', 'जूट', 'বাঁশ', 'ঝুড়ি', 'বেত', 'వెదురు', 'బుట్ట', 'ಬಿದಿರು', 'ಬುಟ್ಟಿ', 'മുള', 'കുട്ട', 'बांबू', 'टोपली', 'વાંસ',
    ],
  },
  {
    category: 'Folk Art',
    keywords: [
      'folk art', 'painting', 'madhubani', 'warli', 'pattachitra', 'kalamkari', 'gond', 'tanjore', 'scroll', 'wall art', 'canvas', 'mural',
      'ஓவியம்', 'चित्रकला', 'पेंटिंग', 'मधुबनी', 'ওয়ার্লি', 'চিত্রকর্ম', 'পটচিত্র', 'చిత్రలేఖనం', 'ಚಿತ್ರಕಲೆ', 'ചിത്രകല', 'चित्रकला', 'ચિત્રકલા',
    ],
  },
];

function detectLanguage(text = '') {
  const input = String(text || '').trim();
  if (!input) {
    return { code: 'en', name: 'English', nativeName: 'English', confidence: 0.5 };
  }

  let bestCode = 'en';
  let bestCount = 0;
  let totalScriptChars = 0;

  for (const { code, regex } of UNICODE_RANGES) {
    const matches = input.match(regex);
    const count = matches ? matches.length : 0;
    totalScriptChars += count;
    if (count > bestCount) {
      bestCount = count;
      bestCode = code;
    }
  }

  if (bestCode === 'devanagari') {
    const isMarathi = MARATHI_MARKERS.some((marker) => input.includes(marker));
    bestCode = isMarathi ? 'mr' : 'hi';
  }

  const latinCount = (input.match(/[a-zA-Z]/g) || []).length;
  if (bestCount === 0 || (latinCount > bestCount * 2 && bestCount < 3)) {
    bestCode = 'en';
  }

  const info = LANGUAGE_MAP[bestCode] || LANGUAGE_MAP.en;
  const confidence =
    bestCode === 'en'
      ? 0.92
      : Math.min(0.99, Math.max(0.75, bestCount / Math.max(1, totalScriptChars + latinCount * 0.2)));

  return {
    code: info.code,
    name: info.name,
    nativeName: info.nativeName,
    confidence: Number(confidence.toFixed(2)),
  };
}

function suggestCategoryAndTags(text = '') {
  const lower = String(text || '').toLowerCase();
  const scores = {};
  const matchedKeywords = new Set();

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (lower.includes(kw.toLowerCase())) {
        score += kw.length > 4 ? 2 : 1.5;
        matchedKeywords.add(kw);
      }
    }
    scores[rule.category] = score;
  }

  let suggestedCategory = 'Other';
  let topScore = 0;
  for (const [cat, score] of Object.entries(scores)) {
    if (score > topScore) {
      topScore = score;
      suggestedCategory = cat;
    }
  }

  const categoryConfidence =
    topScore === 0 ? 0.55 : Math.min(0.98, Number((0.68 + topScore * 0.06).toFixed(2)));

  const culturalTags = [];
  if (lower.includes('natural') || lower.includes('organic') || lower.includes('eco') || lower.includes('இயற்கை') || lower.includes('प्राकृतिक')) {
    culturalTags.push('Natural & Eco-Friendly');
  }
  if (lower.includes('traditional') || lower.includes('heritage') || lower.includes('பாரம்பரிய') || lower.includes('पारंपरिक') || lower.includes('ঐতিহ্যবাহী')) {
    culturalTags.push('Traditional Heritage');
  }
  if (lower.includes('handmade') || lower.includes('handcrafted') || lower.includes('handwoven') || lower.includes('கையால்') || lower.includes('हाथ से') || lower.includes('হাতে')) {
    culturalTags.push('100% Handmade');
  }
  if (culturalTags.length === 0) {
    culturalTags.push('Rural Artisan Craft');
  }

  return {
    suggestedCategory,
    categoryConfidence,
    keywords: Array.from(matchedKeywords).slice(0, 8),
    culturalTags,
  };
}

function lexiconTranslate(text, sourceLang, targetLang) {
  if (!text || !text.trim()) return '';
  if (sourceLang === targetLang) return text.trim();

  // First pivot to English if translating between non-English languages
  let workingText = text.trim();

  if (sourceLang !== 'en') {
    // Replace known phrases in sourceLang -> English
    const entries = CRAFT_GLOSSARY.filter((g) => g[sourceLang])
      .map((g) => ({ src: g[sourceLang], en: g.en }))
      .sort((a, b) => b.src.length - a.src.length);

    let replacedCount = 0;
    for (const item of entries) {
      if (workingText.includes(item.src)) {
        workingText = workingText.split(item.src).join(` ${item.en} `);
        replacedCount += 1;
      }
    }

    // Also scan all non-English glossaries in case of mixed terms
    if (replacedCount === 0) {
      for (const g of CRAFT_GLOSSARY) {
        for (const lang of Object.keys(g)) {
          if (lang === 'en') continue;
          if (g[lang] && workingText.includes(g[lang])) {
            workingText = workingText.split(g[lang]).join(` ${g.en} `);
            replacedCount += 1;
          }
        }
      }
    }

    workingText = workingText.replace(/\s+/g, ' ').trim();
    if (targetLang === 'en') {
      return capitalizeSentence(workingText);
    }
  }

  // Now translate English -> targetLang
  if (targetLang !== 'en') {
    const entries = CRAFT_GLOSSARY.filter((g) => g[targetLang])
      .map((g) => ({ en: g.en, tgt: g[targetLang] }))
      .sort((a, b) => b.en.length - a.en.length);

    let out = workingText;
    for (const item of entries) {
      const regex = new RegExp(`\\b${escapeRegExp(item.en)}\\b`, 'gi');
      out = out.replace(regex, item.tgt);
    }
    return out.replace(/\s+/g, ' ').trim();
  }

  return capitalizeSentence(workingText);
}

function capitalizeSentence(str) {
  if (!str) return '';
  const cleaned = str.replace(/\s+,/g, ',').replace(/\s+\./g, '.').trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function callGeminiIfConfigured(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
    clearTimeout(timeout);
    if (!response.ok) return null;
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

/**
 * Analyzes and translates a craft product listing from the artisan's native language
 * into English and requested target languages, and suggests category + keywords.
 */
async function analyzeAndTranslateListing({
  name,
  description,
  sourceLanguage,
  targetLanguages = ['en', 'hi', 'ta', 'bn', 'te'],
}) {
  const detected = detectLanguage(`${name} ${description}`);
  const effectiveSource = sourceLanguage && sourceLanguage !== 'auto' ? sourceLanguage : detected.code;
  const effectiveLangInfo = LANGUAGE_MAP[effectiveSource] || detected;

  const uniqueTargets = Array.from(new Set(['en', effectiveSource, ...targetLanguages])).filter(
    (code) => LANGUAGE_MAP[code]
  );

  // Try live Gemini API if configured
  const geminiPrompt = `You are ArtisanConnect's multilingual rural craft assistant.
Analyze this handmade product listing written in ${effectiveLangInfo.name} (${effectiveSource}):
Name: ${name}
Description: ${description}

Return strict JSON with:
{
  "detectedLanguage": "${effectiveSource}",
  "suggestedCategory": one of ["Pottery","Textiles","Woodcraft","Jewellery","Metalcraft","Bamboo & Cane","Folk Art","Other"],
  "categoryConfidence": number between 0 and 1,
  "keywords": array of 5-8 lowercase English search keywords,
  "culturalTags": array of 2-4 short heritage/craft tags,
  "aiSummary": short 1-sentence English summary,
  "translations": {
    ${uniqueTargets.map((t) => `"${t}": { "name": "...", "description": "..." }`).join(',\n    ')}
  }
}`;

  const geminiResult = await callGeminiIfConfigured(geminiPrompt);
  if (geminiResult && geminiResult.translations && geminiResult.translations.en) {
    const translationsObj = {};
    for (const lang of uniqueTargets) {
      const tr = geminiResult.translations[lang];
      translationsObj[lang] = {
        name: tr?.name || lexiconTranslate(name, effectiveSource, lang),
        description: tr?.description || lexiconTranslate(description, effectiveSource, lang),
        provider: 'gemini-ai',
      };
    }
    translationsObj[effectiveSource] = {
      name,
      description,
      provider: 'original',
    };

    return {
      sourceLanguage: effectiveSource,
      aiMetadata: {
        detectedLanguage: effectiveSource,
        detectedLanguageName: effectiveLangInfo.name,
        confidence: detected.confidence,
        suggestedCategory: geminiResult.suggestedCategory || 'Other',
        categoryConfidence: geminiResult.categoryConfidence || 0.9,
        keywords: Array.isArray(geminiResult.keywords) ? geminiResult.keywords : [],
        culturalTags: Array.isArray(geminiResult.culturalTags) ? geminiResult.culturalTags : [],
        aiSummary: geminiResult.aiSummary || translationsObj.en.description,
      },
      translations: translationsObj,
    };
  }

  // Built-in ArtisanConnect Multilingual NLP Engine (zero-config, deterministic)
  const enName = effectiveSource === 'en' ? name.trim() : lexiconTranslate(name, effectiveSource, 'en');
  const enDescription =
    effectiveSource === 'en' ? description.trim() : lexiconTranslate(description, effectiveSource, 'en');

  const analysis = suggestCategoryAndTags(`${name} ${description} ${enName} ${enDescription}`);

  const translationsObj = {};
  for (const lang of uniqueTargets) {
    if (lang === effectiveSource) {
      translationsObj[lang] = {
        name: name.trim(),
        description: description.trim(),
        provider: 'original',
      };
    } else if (lang === 'en') {
      translationsObj[lang] = {
        name: enName || name.trim(),
        description: enDescription || description.trim(),
        provider: 'artisanconnect-nlp',
      };
    } else {
      translationsObj[lang] = {
        name: lexiconTranslate(enName || name, 'en', lang),
        description: lexiconTranslate(enDescription || description, 'en', lang),
        provider: 'artisanconnect-nlp',
      };
    }
  }

  // Derive additional English keywords from translated text
  const enTokens = `${enName} ${enDescription}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['with', 'from', 'made', 'this', 'that', 'hand'].includes(w));

  const combinedKeywords = Array.from(new Set([...analysis.keywords, ...enTokens])).slice(0, 10);

  return {
    sourceLanguage: effectiveSource,
    aiMetadata: {
      detectedLanguage: effectiveSource,
      detectedLanguageName: effectiveLangInfo.name,
      confidence: detected.confidence,
      suggestedCategory: analysis.suggestedCategory,
      categoryConfidence: analysis.categoryConfidence,
      keywords: combinedKeywords,
      culturalTags: analysis.culturalTags,
      aiSummary: enDescription || enName,
    },
    translations: translationsObj,
  };
}

async function translateText(text, targetLang, sourceLang = 'auto') {
  if (!text || !text.trim()) return { translatedText: '', sourceLanguage: 'en', provider: 'none' };
  const detected = sourceLang && sourceLang !== 'auto' ? { code: sourceLang } : detectLanguage(text);
  const src = detected.code;
  if (src === targetLang) {
    return { translatedText: text.trim(), sourceLanguage: src, provider: 'original' };
  }

  const geminiResult = await callGeminiIfConfigured(
    `Translate the following text from ${src} to ${targetLang}. Return strict JSON: {"translatedText": "..."}. Text: ${text}`
  );
  if (geminiResult?.translatedText) {
    return {
      translatedText: geminiResult.translatedText,
      sourceLanguage: src,
      provider: 'gemini-ai',
    };
  }

  return {
    translatedText: lexiconTranslate(text, src, targetLang),
    sourceLanguage: src,
    provider: 'artisanconnect-nlp',
  };
}

/**
 * Expands a search query in any supported language into multilingual + English search terms
 * so customers can discover products regardless of listing language.
 */
function expandCrossLingualQuery(query = '') {
  const trimmed = String(query || '').trim();
  if (!trimmed) return { original: '', english: '', terms: [], suggestedCategory: null };

  const detected = detectLanguage(trimmed);
  const english = detected.code === 'en' ? trimmed : lexiconTranslate(trimmed, detected.code, 'en');
  const analysis = suggestCategoryAndTags(`${trimmed} ${english}`);

  const rawWords = `${trimmed} ${english}`
    .toLowerCase()
    .split(/[\s,]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

  const expanded = new Set(rawWords);
  // Add glossary equivalents for matching concepts
  for (const entry of CRAFT_GLOSSARY) {
    const allForms = Object.values(entry).map((v) => v.toLowerCase());
    const hits = rawWords.some((w) => allForms.some((form) => form.includes(w) || w.includes(form)));
    if (hits) {
      allForms.forEach((f) => expanded.add(f));
    }
  }

  return {
    original: trimmed,
    detectedLanguage: detected.code,
    english,
    terms: Array.from(expanded).slice(0, 24),
    suggestedCategory: analysis.categoryConfidence >= 0.72 ? analysis.suggestedCategory : null,
  };
}

module.exports = {
  SUPPORTED_LANGUAGES,
  LANGUAGE_MAP,
  detectLanguage,
  suggestCategoryAndTags,
  analyzeAndTranslateListing,
  translateText,
  expandCrossLingualQuery,
};
