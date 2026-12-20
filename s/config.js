// തെയ്യം കലണ്ടർ — കോൺഫിഗ്
// Apps Script → Deploy → Manage deployments → Web app URL (…/exec) ഇവിടെ ഒട്ടിക്കുക.
// ഈ ഫയൽ ഒരിക്കൽ മാത്രം എഡിറ്റ് ചെയ്താൽ മതി; index.html എത്ര തവണ മാറ്റിയാലും ഇത് മാറില്ല.
const API_URL = 'https://script.google.com/macros/s/AKfycbyQTfSgfBaM_7rziDdYzVXlE6Y9-89MISo93WHviLzSimbx6yy_3JHIl71mhbdKJUgj/exec';

// തെയ്യം ഫോട്ടോ / തെയ്യം വിവരം സ്ക്രിപ്റ്റ് (പുതിയ ഷീറ്റ്, theyyam-photos റിപ്പോ)
const THEYYAM_API_URL = 'https://script.google.com/macros/s/AKfycbzi0Mi0JfxAjkIukeV7GEnvqsJkO00o8LNXSDDK4a5ZEo_6ocjeLalMSo33fKHfduB3/exec';

// "സൈറ്റ് അപ്‌ഡേറ്റ് ചെയ്യുക" ബട്ടൺ തുറക്കുന്ന ട്രിഗർ സ്ക്രിപ്റ്റ് (GitHub workflow ഓടിക്കുന്നത്).
const SITE_UPDATE_URL = 'https://script.google.com/macros/s/AKfycbz-yFp0VlDoWfi6Kt3AnVK_pZA0Za6d8nRuNtLdRS3jRlG8JO9VFK8SIsDwLrTvAhB6/exec';
