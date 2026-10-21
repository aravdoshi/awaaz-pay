import React, { useState, useEffect, useRef, createContext, useContext, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search, QrCode, Smartphone, Landmark, IndianRupee, History,
  Settings, BookOpen, Mic, ArrowLeft, Volume2, Home, HelpCircle,
  CheckCircle, XCircle, ChevronRight, User, ShieldAlert,
  Gift, HandCoins, ArrowLeftRight, Receipt, Camera, Copy, AtSign,
  Zap, Tv, Droplets, Flame, Wifi, Car, Flashlight, ScanLine, Image as ImageIcon, Play, RotateCcw
} from 'lucide-react';
import jsQR from 'jsqr';
import qrcode from 'qrcode-generator';
import { isNative, nativeSpeak, nativeStopSpeech, nativeListen, nativeStopListening, onBackButton, leaveApp, hasVoiceFor, openVoiceInstall } from './native';

// --- DICTIONARIES ---
const translations = {
  en: {
    practiceMode: "Practice mode - no real money",
    whereAmI: "Where am I?",
    startOver: "Start over",
    search: "Search contacts or bills",
    scanQR: "Scan QR",
    payContact: "Pay Contact",
    payPhone: "Pay Phone",
    bankTransfer: "Bank Transfer",
    payUPI: "Pay UPI ID",
    selfTransfer: "Self Transfer",
    billsRecharges: "Bills & Recharges",
    speakCommand: "Speak a Command",
    people: "People",
    businesses: "Businesses",
    doMore: "Do More",
    history: "Transaction History",
    checkBalance: "Check Balance",
    requestMoney: "Request Money",
    rewards: "Rewards",
    myProfile: "My QR & Profile",
    settings: "Settings",
    lessons: "Guided Lessons",
    enterAmount: "Enter Amount",
    addNote: "Add a note",
    pay: "Pay",
    request: "Request",
    reviewPayment: "Review Payment",
    scamWarning: "Warning: You are sending money. A PIN is NEVER needed to receive money.",
    enterPin: "Enter 4-digit UPI PIN",
    pinPrivate: "PIN pad is private. Digits will not be spoken.",
    processing: "Processing...",
    success: "Payment Successful!",
    failed: "Payment Failed",
    wrongPin: "Wrong PIN entered.",
    insufficientFunds: "Insufficient funds in your account.",
    voiceCommandPrompt: "Listening... Try saying 'Pay Ramesh 500' or 'Check Balance'",
    qrScanning: "Point camera at QR. Move slowly.",
    qrFound: "QR code found!",
    balanceIs: "Your balance is",
    rupees: "Rupees",
    continue: "Continue",
    done: "Done",
    goBack: "Go back",
    repeat: "Repeat",
    confirmPay: "Confirm & Pay",
    fromAccount: "From Bank Account:",
    changeAccount: "Change account",
    tryAgain: "Try again",
    copyReceipt: "Copy receipt",
    mobileRecharge: "Mobile Recharge"
  },
  hi: {
    practiceMode: "अभ्यास मोड - कोई असली पैसा नहीं",
    whereAmI: "मैं कहाँ हूँ?",
    startOver: "शुरू से शुरू करें",
    search: "संपर्क या बिल खोजें",
    scanQR: "QR स्कैन करें",
    payContact: "संपर्क को भुगतान करें",
    payPhone: "फोन पर भुगतान करें",
    bankTransfer: "बैंक ट्रांसफर",
    payUPI: "UPI ID पर भुगतान करें",
    selfTransfer: "स्वयं को ट्रांसफर",
    billsRecharges: "बिल और रिचार्ज",
    speakCommand: "बोलकर आदेश दें",
    people: "लोग",
    businesses: "व्यवसाय",
    doMore: "और करें",
    history: "लेनदेन इतिहास",
    checkBalance: "बैलेंस चेक करें",
    requestMoney: "पैसे माँगें",
    rewards: "इनाम",
    myProfile: "मेरा QR और प्रोफ़ाइल",
    settings: "सेटिंग्स",
    lessons: "मार्गदर्शित पाठ",
    enterAmount: "राशि दर्ज करें",
    addNote: "नोट जोड़ें",
    pay: "भुगतान करें",
    request: "माँगें",
    reviewPayment: "भुगतान की समीक्षा करें",
    scamWarning: "चेतावनी: आप पैसे भेज रहे हैं। पैसे प्राप्त करने के लिए कभी भी पिन की आवश्यकता नहीं होती है।",
    enterPin: "4-अंकीय UPI पिन दर्ज करें",
    pinPrivate: "पिन पैड निजी है। अंक नहीं बोले जाएंगे।",
    processing: "प्रसंस्करण...",
    success: "भुगतान सफल!",
    failed: "भुगतान विफल",
    wrongPin: "गलत पिन दर्ज किया गया।",
    insufficientFunds: "आपके खाते में अपर्याप्त धनराशि।",
    voiceCommandPrompt: "सुन रहे हैं... कहें 'रमेश को 500 दें' या 'बैलेंस चेक करें'",
    qrScanning: "QR पर कैमरा लगाएं। धीरे-धीरे हिलाएं।",
    qrFound: "QR कोड मिल गया!",
    balanceIs: "आपका बैलेंस है",
    rupees: "रुपये",
    continue: "आगे बढ़ें",
    done: "हो गया",
    goBack: "वापस जाएँ",
    repeat: "दोबारा सुनें",
    confirmPay: "पुष्टि करें और भुगतान करें",
    fromAccount: "किस बैंक खाते से:",
    changeAccount: "खाता बदलें",
    tryAgain: "फिर कोशिश करें",
    copyReceipt: "रसीद कॉपी करें",
    mobileRecharge: "मोबाइल रिचार्ज"
  },
  mr: {
    practiceMode: "सराव मोड - खरे पैसे नाहीत",
    whereAmI: "मी कुठे आहे?",
    startOver: "सुरुवातीपासून सुरू करा",
    search: "संपर्क किंवा बिले शोधा",
    scanQR: "QR स्कॅन करा",
    payContact: "संपर्काला पैसे द्या",
    payPhone: "फोनवर पैसे द्या",
    bankTransfer: "बँक ट्रान्सफर",
    payUPI: "UPI ID वर पैसे द्या",
    selfTransfer: "स्वत:ला ट्रान्सफर",
    billsRecharges: "बिले आणि रिचार्ज",
    speakCommand: "बोलून आदेश द्या",
    people: "लोक",
    businesses: "व्यवसाय",
    doMore: "आणखी करा",
    history: "व्यवहार इतिहास",
    checkBalance: "बॅलन्स तपासा",
    requestMoney: "पैसे मागा",
    rewards: "बक्षिसे",
    myProfile: "माझा QR आणि प्रोफाइल",
    settings: "सेटिंग्ज",
    lessons: "मार्गदर्शित धडे",
    enterAmount: "रक्कम प्रविष्ट करा",
    addNote: "नोंद जोडा",
    pay: "पैसे द्या",
    request: "मागा",
    reviewPayment: "पेमेंटचे पुनरावलोकन करा",
    scamWarning: "चेतावणी: तुम्ही पैसे पाठवत आहात. पैसे मिळवण्यासाठी पिनची कधीही आवश्यकता नसते.",
    enterPin: "4-अंकी UPI पिन प्रविष्ट करा",
    pinPrivate: "पिन पॅड खाजगी आहे. अंक बोलले जाणार नाहीत.",
    processing: "प्रक्रिया करत आहे...",
    success: "पेमेंट यशस्वी!",
    failed: "पेमेंट अयशस्वी",
    wrongPin: "चुकीचा पिन प्रविष्ट केला.",
    insufficientFunds: "तुमच्या खात्यात अपुरी रक्कम.",
    voiceCommandPrompt: "ऐकत आहे... म्हणा 'रमेशला ५०० द्या' किंवा 'बॅलन्स तपासा'",
    qrScanning: "QR वर कॅमेरा ठेवा. हळू हळू हलवा.",
    qrFound: "QR कोड सापडला!",
    balanceIs: "तुमचा बॅलन्स आहे",
    rupees: "रुपये",
    continue: "पुढे जा",
    done: "झाले",
    goBack: "मागे जा",
    repeat: "पुन्हा ऐका",
    confirmPay: "खात्री करा आणि पैसे द्या",
    fromAccount: "कोणत्या बँक खात्यातून:",
    changeAccount: "खाते बदला",
    tryAgain: "पुन्हा प्रयत्न करा",
    copyReceipt: "पावती कॉपी करा",
    mobileRecharge: "मोबाइल रिचार्ज"
  }
};

// --- PRACTICE DATA (all fictional) ---
const C = (id, name, dev, phone, upi, initials, color) => ({ id, name, hi: dev, mr: dev, phone, upi, initials, color, kind: 'person' });
const MOCK_CONTACTS = [
  C('1', 'Ramesh Kumar', 'रमेश कुमार', '9876543210', 'ramesh@awaaz', 'RK', 'bg-blue-500'),
  C('2', 'Sita Sharma', 'सीता शर्मा', '9876543211', 'sita@awaaz', 'SS', 'bg-green-500'),
  C('3', 'Anita Desai', 'अनीता देसाई', '9876543212', 'anita@awaaz', 'AD', 'bg-purple-500'),
  C('4', 'Vijay Singh', 'विजय सिंह', '9876543213', 'vijay@awaaz', 'VS', 'bg-yellow-500'),
  C('5', 'Kavita Iyer', 'कविता अय्यर', '9876543214', 'kavita@awaaz', 'KI', 'bg-pink-500'),
  C('6', 'Rahul Verma', 'राहुल वर्मा', '9876543215', 'rahul@awaaz', 'RV', 'bg-indigo-500'),
  C('7', 'Pooja Patel', 'पूजा पटेल', '9876543216', 'pooja@awaaz', 'PP', 'bg-teal-500'),
  C('8', 'Amit Joshi', 'अमित जोशी', '9876543217', 'amit@awaaz', 'AJ', 'bg-orange-500'),
];
const B = (id, name, hi, mr, upi, initials) => ({ id, name, hi, mr, upi, initials, color: 'bg-gray-600', kind: 'business' });
const MOCK_BUSINESSES = [
  B('b1', 'Gupta Kirana Store', 'गुप्ता किराना स्टोर', 'गुप्ता किराणा स्टोअर', 'guptakirana@awaaz', 'GK'),
  B('b2', 'Sanjeevani Pharmacy', 'संजीवनी फार्मेसी', 'संजीवनी फार्मसी', 'sanjeevani@awaaz', 'SP'),
  B('b3', 'Annapurna Tiffin', 'अन्नपूर्णा टिफ़िन', 'अन्नपूर्णा टिफिन', 'annapurna@awaaz', 'AT'),
  B('b4', 'Ganesh Fruit Mart', 'गणेश फ्रूट मार्ट', 'गणेश फ्रूट मार्ट', 'ganeshfruits@awaaz', 'GF'),
];
const MOCK_ACCOUNTS = [
  { id: 'acc1', bank: 'Sahyadri Bank', hi: 'सह्याद्री बैंक', mr: 'सह्याद्री बँक', ending: '4567', balance: 15450.00 },
  { id: 'acc2', bank: 'Konkan Co-op Bank', hi: 'कोंकण को-ऑप बैंक', mr: 'कोकण को-ऑप बँक', ending: '9012', balance: 2500.50 },
  { id: 'acc3', bank: 'Deccan Gramin Bank', hi: 'दक्कन ग्रामीण बैंक', mr: 'दख्खन ग्रामीण बँक', ending: '3456', balance: 80000.00 },
];
const ME = { name: 'Asha Patil', hi: 'आशा पाटिल', mr: 'आशा पाटील', upi: 'asha@awaaz', phone: '9820012345', initials: 'AP' };
const REWARDS_PAYEE = { name: 'Awaaz Rewards', hi: 'आवाज़ इनाम', mr: 'आवाज बक्षिसे', initials: 'AR', color: 'bg-green-500' };

const BILL_TYPES = [
  { id: 'mobile', icon: Smartphone, en: 'Mobile Recharge', hi: 'मोबाइल रिचार्ज', mr: 'मोबाइल रिचार्ज' },
  { id: 'electricity', icon: Zap, en: 'Electricity', hi: 'बिजली', mr: 'वीज',
    providers: [{ name: 'Sahyadri Power', hi: 'सह्याद्री पावर', mr: 'सह्याद्री पॉवर' }, { name: 'Konkan Vidyut', hi: 'कोंकण विद्युत', mr: 'कोकण विद्युत' }] },
  { id: 'dth', icon: Tv, en: 'DTH / TV', hi: 'डीटीएच / टीवी', mr: 'डीटीएच / टीव्ही',
    providers: [{ name: 'Tarang DTH', hi: 'तरंग डीटीएच', mr: 'तरंग डीटीएच' }] },
  { id: 'water', icon: Droplets, en: 'Water', hi: 'पानी', mr: 'पाणी',
    providers: [{ name: 'Nagar Jal Board', hi: 'नगर जल बोर्ड', mr: 'नगर जल मंडळ' }] },
  { id: 'gas', icon: Flame, en: 'Piped Gas', hi: 'पाइप गैस', mr: 'पाइप गॅस',
    providers: [{ name: 'Konkan Gas', hi: 'कोंकण गैस', mr: 'कोकण गॅस' }] },
  { id: 'broadband', icon: Wifi, en: 'Broadband', hi: 'ब्रॉडबैंड', mr: 'ब्रॉडबँड',
    providers: [{ name: 'Nabh Fibre', hi: 'नभ फ़ाइबर', mr: 'नभ फायबर' }] },
  { id: 'fastag', icon: Car, en: 'FASTag', hi: 'फ़ास्टैग', mr: 'फास्टॅग',
    providers: [{ name: 'Marg FASTag', hi: 'मार्ग फ़ास्टैग', mr: 'मार्ग फास्टॅग' }] },
];
const OPERATORS = [
  { name: 'Tarang Mobile', hi: 'तरंग मोबाइल', mr: 'तरंग मोबाइल', initials: 'TM' },
  { name: 'Nabh Telecom', hi: 'नभ टेलीकॉम', mr: 'नभ टेलिकॉम', initials: 'NT' },
  { name: 'Sahyadri Cellular', hi: 'सह्याद्री सेल्युलर', mr: 'सह्याद्री सेल्युलर', initials: 'SC' },
];
const PLANS = [
  { amount: 199, en: '1.5 GB per day, 28 days', hi: 'रोज़ 1.5 GB, 28 दिन', mr: 'रोज 1.5 GB, 28 दिवस' },
  { amount: 299, en: '2 GB per day, 28 days', hi: 'रोज़ 2 GB, 28 दिन', mr: 'रोज 2 GB, 28 दिवस' },
  { amount: 719, en: '1.5 GB per day, 84 days', hi: 'रोज़ 1.5 GB, 84 दिन', mr: 'रोज 1.5 GB, 84 दिवस' },
];

const daysAgo = (d, h) => { const x = new Date(); x.setDate(x.getDate() - d); x.setHours(h, 15, 0, 0); return x; };
const INITIAL_HISTORY = [
  { id: 'AWZ40718823', dir: 'out', who: MOCK_CONTACTS[0], amount: 500, when: daysAgo(1, 10), ok: true, accountId: 'acc1', note: '' },
  { id: 'AWZ40717410', dir: 'in', who: MOCK_CONTACTS[1], amount: 1200, when: daysAgo(2, 18), ok: true, accountId: 'acc1', note: '' },
  { id: 'AWZ40715032', dir: 'out', who: MOCK_BUSINESSES[0], amount: 150, when: daysAgo(3, 9), ok: true, accountId: 'acc1', note: '' },
  { id: 'AWZ40711267', dir: 'out', who: MOCK_CONTACTS[3], amount: 50000, when: daysAgo(4, 20), ok: false, reason: 'funds', accountId: 'acc1', note: '' },
];
const INITIAL_REQUESTS = [{ id: 'q1', from: MOCK_CONTACTS[1], amount: 350, note: 'Tea stall share' }];
const INITIAL_REWARDS = [{ id: 'r1', amount: 15, open: false }, { id: 'r2', amount: 0, open: false }, { id: 'r3', amount: 25, open: true }];

const LESSONS = [
  { id: 'around', icon: HelpCircle,
    title: ['Find your way around', 'ऐप में रास्ता पहचानें', 'अ‍ॅपमध्ये मार्ग ओळखा'],
    steps: [
      ['Every screen is read aloud when it opens. The words also appear in the bar at the bottom of the screen.', 'हर स्क्रीन खुलते ही बोली जाती है। वही शब्द नीचे की पट्टी में भी दिखते हैं।', 'प्रत्येक स्क्रीन उघडताच वाचली जाते. तेच शब्द खालच्या पट्टीतही दिसतात.'],
      ['The Repeat button at the bottom right says the last message again.', 'नीचे दाईं ओर का "दोबारा सुनें" बटन आखिरी बात फिर से बोलता है।', 'खाली उजवीकडचे "पुन्हा ऐका" बटण शेवटचा संदेश पुन्हा सांगते.'],
      ['At the top of each screen, the question mark button tells you where you are. The house button takes you back to Home.', 'हर स्क्रीन के ऊपर, प्रश्न चिह्न वाला बटन बताता है कि आप कहाँ हैं। घर वाला बटन होम पर ले जाता है।', 'प्रत्येक स्क्रीनच्या वर, प्रश्नचिन्हाचे बटण तुम्ही कुठे आहात ते सांगते. घराचे बटण होमवर नेते.'],
      ['If you worry about pressing the wrong button, turn on "Tap once to hear" in Settings. Then the first tap reads the button and the second tap presses it.', 'अगर गलत बटन दबने की चिंता हो, तो सेटिंग्स में "एक बार छूकर सुनें" चालू करें। पहली बार छूने पर बटन का नाम बोला जाएगा, दूसरी बार छूने पर बटन दबेगा।', 'चुकीचे बटण दाबले जाण्याची भीती वाटत असेल, तर सेटिंग्जमध्ये "एकदा स्पर्श करून ऐका" चालू करा. पहिल्या स्पर्शाला बटणाचे नाव वाचले जाईल, दुसऱ्या स्पर्शाला बटण दाबले जाईल.'],
    ], try: { view: 'settings' } },
  { id: 'qr', icon: QrCode,
    title: ['Pay a shop by QR code', 'QR कोड से दुकान को भुगतान', 'QR कोडने दुकानाला पैसे द्या'],
    steps: [
      ['Scan QR is the first button on the Home screen, at the top left.', 'होम स्क्रीन पर पहला बटन, ऊपर बाईं ओर, QR स्कैन है।', 'होम स्क्रीनवरचे पहिले बटण, वर डावीकडे, QR स्कॅन आहे.'],
      ['Ask the shopkeeper where the QR code is. Hold the phone about one forearm away from it, keep it steady, and take a photo.', 'दुकानदार से पूछें कि QR कोड कहाँ है। फ़ोन को उससे लगभग एक हाथ (कोहनी से उँगलियों तक) दूर रखें, स्थिर रखें और फ़ोटो लें।', 'दुकानदाराला QR कोड कुठे आहे ते विचारा. फोन त्यापासून साधारण एक हात (कोपरापासून बोटांपर्यंत) दूर धरा, स्थिर ठेवा आणि फोटो काढा.'],
      ['The app reads out the shop name from the code. If it is not the shop you are standing in, stop and press Home.', 'ऐप कोड से दुकान का नाम पढ़कर बताएगा। अगर यह वही दुकान नहीं है जहाँ आप खड़े हैं, तो रुकें और होम दबाएँ।', 'अ‍ॅप कोडमधून दुकानाचे नाव वाचून सांगेल. तुम्ही उभे आहात ते हेच दुकान नसेल, तर थांबा आणि होम दाबा.'],
      ['Enter the amount, listen to the review, then enter your PIN. Practice QR codes for this app are in Guided Lessons.', 'राशि डालें, समीक्षा सुनें, फिर पिन डालें। इस ऐप के अभ्यास QR कोड मार्गदर्शित पाठ में हैं।', 'रक्कम टाका, पुनरावलोकन ऐका, मग पिन टाका. या अ‍ॅपचे सराव QR कोड मार्गदर्शित धड्यांमध्ये आहेत.'],
    ], try: { view: 'scanner' } },
  { id: 'person', icon: User,
    title: ['Pay a person', 'किसी व्यक्ति को भुगतान', 'एखाद्या व्यक्तीला पैसे द्या'],
    steps: [
      ['On Home, the People row shows your most used contacts. Pay Contact opens the full list with a search box.', 'होम पर "लोग" वाली पंक्ति में आपके अक्सर इस्तेमाल होने वाले संपर्क हैं। "संपर्क को भुगतान करें" पूरी सूची और खोज बॉक्स खोलता है।', 'होमवर "लोक" या ओळीत तुमचे नेहमीचे संपर्क आहेत. "संपर्काला पैसे द्या" पूर्ण यादी आणि शोध बॉक्स उघडते.'],
      ['On the amount screen, every key you press is read out, and the total is spoken.', 'राशि वाली स्क्रीन पर हर बटन दबाने पर कुल राशि बोली जाती है।', 'रकमेच्या स्क्रीनवर प्रत्येक बटण दाबल्यावर एकूण रक्कम बोलली जाते.'],
      ['The review screen reads back the name, the amount and your bank account. Listen carefully before you go on.', 'समीक्षा स्क्रीन नाम, राशि और आपका बैंक खाता पढ़कर सुनाती है। आगे बढ़ने से पहले ध्यान से सुनें।', 'पुनरावलोकन स्क्रीन नाव, रक्कम आणि तुमचे बँक खाते वाचून दाखवते. पुढे जाण्यापूर्वी नीट ऐका.'],
      ['On the PIN pad the digits are never spoken, only how many you have entered.', 'पिन पैड पर अंक कभी नहीं बोले जाते, सिर्फ़ यह कि आपने कितने अंक डाले।', 'पिन पॅडवर अंक कधीच बोलले जात नाहीत, फक्त किती अंक टाकले तेच.'],
    ], try: { view: 'contacts', params: { mode: 'pay' } } },
  { id: 'balance', icon: Landmark,
    title: ['Check your balance', 'अपना बैलेंस देखें', 'तुमचा बॅलन्स तपासा'],
    steps: [
      ['Check Balance is under Do More on the Home screen.', '"बैलेंस चेक करें" होम स्क्रीन पर "और करें" में है।', '"बॅलन्स तपासा" होम स्क्रीनवर "आणखी करा" मध्ये आहे.'],
      ['Choose the bank account, then enter your PIN. Use earphones in public so others cannot hear your balance.', 'बैंक खाता चुनें, फिर पिन डालें। बाहर हों तो इयरफ़ोन लगाएँ ताकि दूसरे आपका बैलेंस न सुन सकें।', 'बँक खाते निवडा, मग पिन टाका. बाहेर असाल तर इअरफोन वापरा म्हणजे इतरांना तुमचा बॅलन्स ऐकू येणार नाही.'],
    ], try: { view: 'balance' } },
  { id: 'safe', icon: ShieldAlert,
    title: ['Stay safe from scams', 'धोखाधड़ी से बचें', 'फसवणुकीपासून सावध राहा'],
    steps: [
      ['You never need to enter your PIN to receive money. If anyone asks you to, it is a scam.', 'पैसे पाने के लिए कभी पिन नहीं डालना पड़ता। अगर कोई ऐसा कहे, तो यह धोखा है।', 'पैसे मिळवण्यासाठी कधीच पिन टाकावा लागत नाही. कोणी तसे सांगितले तर ती फसवणूक आहे.'],
      ['Never tell your PIN or OTP to anyone, even someone who says they are from the bank.', 'अपना पिन या OTP किसी को न बताएँ, चाहे वह खुद को बैंक का बताए।', 'तुमचा पिन किंवा OTP कोणालाही सांगू नका, स्वतःला बँकेतून असल्याचे सांगणाऱ्यालाही.'],
      ['Before every PIN, listen to the name that is read out. If the name is wrong, press Home.', 'हर बार पिन डालने से पहले, बोला गया नाम सुनें। नाम गलत हो तो होम दबाएँ।', 'प्रत्येक वेळी पिन टाकण्यापूर्वी, वाचलेले नाव ऐका. नाव चुकीचे असेल तर होम दाबा.'],
    ],
    quiz: {
      q: ['A caller says: "I sent you 2,000 rupees by mistake. Enter your PIN to accept it." What do you do?',
        'फ़ोन करने वाला कहता है: "मैंने गलती से आपको 2,000 रुपये भेज दिए। लेने के लिए पिन डालें।" आप क्या करेंगे?',
        'फोन करणारा म्हणतो: "मी चुकून तुम्हाला 2,000 रुपये पाठवले. घेण्यासाठी पिन टाका." तुम्ही काय कराल?'],
      options: [
        { ok: false, text: ['Enter my PIN to accept the money', 'पैसे लेने के लिए पिन डालूँगा', 'पैसे घेण्यासाठी पिन टाकेन'],
          why: ['No. Entering your PIN always SENDS money. This is a common scam.', 'नहीं। पिन डालने से हमेशा पैसे जाते हैं। यह आम धोखा है।', 'नाही. पिन टाकल्याने नेहमी पैसे जातात. ही सामान्य फसवणूक आहे.'] },
        { ok: true, text: ['Refuse and do not enter my PIN', 'मना करूँगा और पिन नहीं डालूँगा', 'नकार देईन आणि पिन टाकणार नाही'],
          why: ['Correct. Money you receive arrives on its own. You never need a PIN for it.', 'सही। आने वाले पैसे अपने आप आते हैं। उसके लिए कभी पिन नहीं चाहिए।', 'बरोबर. येणारे पैसे आपोआप येतात. त्यासाठी कधीच पिन लागत नाही.'] },
      ],
    } },
  { id: 'voice', icon: Mic,
    title: ['Use voice commands', 'बोलकर आदेश दें', 'बोलून आदेश द्या'],
    steps: [
      ['Speak a Command is the last button in the top grid on Home.', '"बोलकर आदेश दें" होम पर ऊपर की ग्रिड का आखिरी बटन है।', '"बोलून आदेश द्या" होमवरील वरच्या ग्रिडमधले शेवटचे बटण आहे.'],
      ['Say a name and an amount, for example "Pay Ramesh 500". The app still reads back everything and asks for your PIN.', 'नाम और राशि बोलें, जैसे "रमेश को 500 दें"। ऐप फिर भी सब कुछ पढ़कर सुनाएगा और पिन माँगेगा।', 'नाव आणि रक्कम बोला, उदा. "रमेशला 500 द्या". अ‍ॅप तरीही सर्व वाचून दाखवेल आणि पिन विचारेल.'],
      ['You can also say "Check balance", "History", "Scan QR" or "Mobile recharge".', 'आप "बैलेंस", "इतिहास", "QR स्कैन" या "रिचार्ज" भी बोल सकते हैं।', 'तुम्ही "बॅलन्स", "इतिहास", "QR स्कॅन" किंवा "रिचार्ज" असेही बोलू शकता.'],
    ], try: { view: 'voice' } },
];

const SIZE_PCT = { 'text-sm': 87.5, 'text-base': 100, 'text-lg': 115, 'text-xl': 132 };

// --- HELPERS ---
const inr = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const sayNum = n => (n % 1 ? Number(n).toFixed(2) : String(n));
const round2 = n => Math.round(n * 100) / 100;
const newRef = () => 'AWZ' + String(Date.now()).slice(-8);
const makeInitials = s => (s || '?').split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const makePayee = (name, sub, extra) => ({ name, hi: name, mr: name, sub, initials: makeInitials(name), color: 'bg-blue-500', ...(extra || {}) });
const fmtPhone = d => d.slice(0, 5) + ' ' + d.slice(5);
const qrDataUrl = (text, cell = 6) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createDataURL(cell, 4); };
const payCode = (p, am) => 'awaazpay://pay?pa=' + p.upi + '&pn=' + encodeURIComponent(p.name) + (am ? '&am=' + am : '');

let audioCtx = null;
function tone(f, dur, delay = 0) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t0 = audioCtx.currentTime + delay;
    o.frequency.value = f; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch (e) { /* audio not available */ }
}
function pickVoice(voices, lang) {
  const want = lang === 'en' ? ['en-in', 'en'] : lang === 'hi' ? ['hi'] : ['mr', 'hi'];
  for (const w of want) { const v = voices.find(x => x.lang.replace('_', '-').toLowerCase().startsWith(w)); if (v) return v; }
  return null;
}
function loadSettings() { try { return JSON.parse(localStorage.getItem('awaaz-pay-settings-v2') || '{}'); } catch (e) { return {}; } }

const AppContext = createContext();
const useApp = () => useContext(AppContext);

const newFlow = accountId => ({ type: 'pay', payee: null, amount: '', note: '', accountId, fixed: false });

const AppProvider = ({ children }) => {
  const saved = useMemo(loadSettings, []);
  const [started, setStarted] = useState(isNative && !!saved.lang);
  const [lang, setLang] = useState(saved.lang || 'en');
  const [highContrast, setHighContrast] = useState(!!saved.highContrast);
  const [textSize, setTextSize] = useState(saved.textSize || 'text-base');
  const [tapToHear, setTapToHear] = useState(!!saved.tapToHear);
  const [ttsEnabled, setTtsEnabled] = useState(saved.ttsEnabled !== false);
  const [rate, setRate] = useState(saved.rate || 1);
  const [vibration, setVibration] = useState(saved.vibration !== false);
  const [sounds, setSounds] = useState(saved.sounds !== false);

  useEffect(() => {
    try { localStorage.setItem('awaaz-pay-settings-v2', JSON.stringify({ lang: started ? lang : saved.lang, highContrast, textSize, tapToHear, ttsEnabled, rate, vibration, sounds })); } catch (e) { /* storage blocked */ }
  }, [started, lang, highContrast, textSize, tapToHear, ttsEnabled, rate, vibration, sounds]);
  useEffect(() => {
    document.documentElement.style.fontSize = (SIZE_PCT[textSize] || 100) + '%';
    document.documentElement.lang = lang;
  }, [textSize, lang]);

  const [accounts, setAccounts] = useState(MOCK_ACCOUNTS);
  const [primaryId, setPrimaryId] = useState('acc1');
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [rewards, setRewards] = useState(INITIAL_REWARDS);
  const [stack, setStack] = useState([{ view: 'home' }]);
  const [lastSpoken, setLastSpoken] = useState('');
  const [screenSay, setScreenSay] = useState('');
  const [paymentFlow, setPaymentFlow] = useState(newFlow('acc1'));

  const t = translations[lang];
  const L = useCallback((en, hi, mr) => (lang === 'hi' ? hi : lang === 'mr' ? mr : en), [lang]);
  const pick = useCallback(arr => (lang === 'hi' ? arr[1] : lang === 'mr' ? arr[2] : arr[0]), [lang]);
  const nm = useCallback(o => (!o ? '' : lang === 'en' ? (o.name || o.bank || o.en) : (o[lang] || o.hi || o.name || o.bank)), [lang]);
  const sayAmt = useCallback(n => `${sayNum(n)} ${translations[lang].rupees}`, [lang]);
  const accById = id => accounts.find(a => a.id === id) || accounts[0];
  const accLabel = useCallback(a => `${nm(a)} XXXX ${a.ending}`, [nm]);
  const accSay = useCallback(a => `${nm(a)}, ${L('account ending', 'खाता, आखिरी अंक', 'खाते, शेवटचे अंक')} ${a.ending.split('').join(' ')}`, [nm, L]);

  const voicesRef = useRef([]);
  useEffect(() => {
    const s = window.speechSynthesis; if (!s) return;
    const load = () => { try { voicesRef.current = s.getVoices(); } catch (e) { /* ignore */ } };
    load(); try { s.onvoiceschanged = load; } catch (e) { /* ignore */ }
  }, []);

  const speak = useCallback((text, force = false) => {
    if (!text) return;
    setLastSpoken(text);
    if (!ttsEnabled && !force) return;
    if (isNative) { nativeSpeak(text, lang, rate); return; }
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (!synth) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(voicesRef.current, lang);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'mr-IN';
      u.rate = rate;
      synth.speak(u);
    } catch (e) { /* speech not available */ }
  }, [lang, ttsEnabled, rate]);

  const vibrate = useCallback(p => { if (vibration && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* ignore */ } } }, [vibration]);
  const fx = useMemo(() => ({
    ok: () => { if (sounds) { tone(660, 0.15); tone(880, 0.25, 0.16); } vibrate([100, 50, 100]); },
    bad: () => { if (sounds) tone(220, 0.45); vibrate([200, 100, 200]); },
    tap: () => { if (sounds) tone(520, 0.05); vibrate(30); },
    beep: (f = 760) => { if (sounds) tone(f, 0.07); },
  }), [sounds, vibrate]);

  const navigate = useCallback((view, params = {}) => setStack(s => [...s, { view, ...params }]), []);
  const replaceStack = useCallback(arr => setStack(arr), []);
  const goHome = useCallback(() => { setStack([{ view: 'home' }]); }, []);
  const back = useCallback(() => setStack(s => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const current = stack[stack.length - 1];
  const stackRef = useRef(stack); stackRef.current = stack;
  useEffect(() => onBackButton(() => {
    if (stackRef.current.length > 1) setStack(s => s.slice(0, -1)); else leaveApp();
  }), []);
  useEffect(() => { if (!ttsEnabled && isNative) nativeStopSpeech(); }, [ttsEnabled]);

  const startPay = useCallback((payee, extra = {}) => {
    const flow = { ...newFlow(primaryId), payee, ...extra };
    if (extra.amount) flow.amount = String(extra.amount);
    setPaymentFlow(flow);
    navigate(extra.amount && extra.type !== 'request' && !extra.editAmount ? 'review' : 'amount');
  }, [primaryId, navigate]);

  const completePayment = pin => {
    const f = paymentFlow, acc = accById(f.accountId), amt = parseFloat(f.amount);
    let ok = true, reason = null;
    if (pin === '0000') { ok = false; reason = 'pin'; }
    else if (amt > acc.balance) { ok = false; reason = 'funds'; }
    const txn = { id: newRef(), dir: 'out', who: f.payee, amount: amt, when: new Date(), ok, reason, note: f.note, accountId: f.accountId, label: f.label, type: f.type };
    if (ok) {
      setAccounts(as => as.map(a => (a.id === f.accountId ? { ...a, balance: round2(a.balance - amt) }
        : f.type === 'self' && a.id === f.toAccountId ? { ...a, balance: round2(a.balance + amt) } : a)));
      if (f.requestId) setRequests(rs => rs.filter(r => r.id !== f.requestId));
    }
    setHistory(h => [txn, ...h]);
    return txn;
  };

  const createRequest = () => {
    const f = paymentFlow;
    const txn = { id: newRef(), dir: 'req', who: f.payee, amount: parseFloat(f.amount), when: new Date(), ok: true, note: f.note, accountId: primaryId };
    setHistory(h => [txn, ...h]);
    return txn;
  };

  const resetPractice = () => {
    setAccounts(MOCK_ACCOUNTS); setHistory(INITIAL_HISTORY); setRequests(INITIAL_REQUESTS);
    setRewards(INITIAL_REWARDS); setPrimaryId('acc1'); setPaymentFlow(newFlow('acc1'));
  };

  const value = {
    started, setStarted, lang, setLang, t, L, pick, nm, sayAmt, accLabel, accSay, accById,
    highContrast, setHighContrast, textSize, setTextSize, tapToHear, setTapToHear,
    ttsEnabled, setTtsEnabled, rate, setRate, vibration, setVibration, sounds, setSounds,
    accounts, setAccounts, primaryId, setPrimaryId, history, setHistory, requests, setRequests, rewards, setRewards,
    stack, current, navigate, goHome, back, replaceStack,
    lastSpoken, speak, vibrate, fx, screenSay, setScreenSay,
    paymentFlow, setPaymentFlow, startPay, completePayment, createRequest, resetPractice,
    contacts: MOCK_CONTACTS, businesses: MOCK_BUSINESSES
  };

  return (
    <AppContext.Provider value={value}>
      <div className={`min-h-screen pb-24 font-sans ${highContrast ? 'bg-black text-yellow-400' : 'bg-gray-50 text-gray-900'} ${textSize}`}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

// Speaks a screen's summary when it opens (and again if the language changes).
function useAnnounce(text, delay = 250) {
  const { speak, setScreenSay, lang } = useApp();
  useEffect(() => {
    setScreenSay(text);
    const id = setTimeout(() => speak(text), delay);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
}

const A11yButton = ({ onClick, label, className = '', children, ariaLabel, type = 'button', disabled, pressed }) => {
  const { tapToHear, speak, highContrast, L } = useContext(AppContext);
  const [isFocused, setIsFocused] = useState(false);
  const clickTimeout = useRef(null);
  useEffect(() => () => clearTimeout(clickTimeout.current), []);

  const handleClick = (e) => {
    if (disabled) return;
    if (tapToHear) {
      if (!isFocused) {
        setIsFocused(true);
        speak(`${ariaLabel || label}. ${L('Tap again to choose.', 'चुनने के लिए दोबारा छुएँ।', 'निवडण्यासाठी पुन्हा स्पर्श करा.')}`);
        if (clickTimeout.current) clearTimeout(clickTimeout.current);
        clickTimeout.current = setTimeout(() => setIsFocused(false), 4000);
        if (type === 'submit') e.preventDefault();
      } else {
        setIsFocused(false);
        if (clickTimeout.current) clearTimeout(clickTimeout.current);
        if (onClick) onClick(e);
      }
    } else if (onClick) onClick(e);
  };

  const baseStyle = highContrast
    ? `border-2 border-yellow-400 ${isFocused ? 'ring-4 ring-white' : ''}`
    : `${isFocused ? 'ring-4 ring-blue-500 bg-blue-50' : ''}`;

  return (
    <button
      type={type}
      onClick={handleClick}
      className={`${className} ${baseStyle} ${disabled ? 'opacity-50' : ''} min-h-[56px] min-w-[56px] transition-all focus:outline-none focus-visible:ring-4 ${highContrast ? 'focus-visible:ring-white' : 'focus-visible:ring-blue-500'}`}
      aria-label={ariaLabel || label}
      aria-pressed={pressed}
      aria-disabled={disabled || undefined}
    >
      {children}
    </button>
  );
};

// --- SHARED PIECES ---
const usePrimaryBtn = () => {
  const { highContrast } = useApp();
  return `w-full py-4 rounded-full text-xl font-bold flex justify-center items-center gap-2 ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`;
};
const useSecondaryBtn = () => {
  const { highContrast } = useApp();
  return `w-full py-4 rounded-full text-lg font-bold flex justify-center items-center gap-2 ${highContrast ? 'bg-black text-yellow-400' : 'bg-white text-blue-700 border-2 border-blue-600'}`;
};
const useCard = () => {
  const { highContrast } = useApp();
  return highContrast ? 'border-2 border-yellow-400 bg-black' : 'bg-white shadow-sm';
};

const TopBanner = () => {
  const { t, highContrast } = useContext(AppContext);
  return (
    <div className={`w-full py-2 text-center text-sm font-bold sticky z-50 ${highContrast ? 'bg-yellow-400 text-black' : 'bg-yellow-200 text-yellow-900'}`} style={{ top: 'env(safe-area-inset-top, 0px)' }}>
      {t.practiceMode}
    </div>
  );
};

const CaptionBar = () => {
  const { lastSpoken, speak, highContrast, t } = useContext(AppContext);
  return (
    <div className={`fixed bottom-0 left-0 w-full flex items-center justify-between z-50 shadow-lg ${highContrast ? 'bg-black border-t-2 border-yellow-400' : 'bg-white border-t border-gray-200'}`}
      style={{ paddingTop: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))', paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}>
      <p className="flex-1 min-w-0 text-sm md:text-base font-medium line-clamp-2 pr-4" aria-live="polite">
        {lastSpoken || '...'}
      </p>
      <A11yButton
        onClick={() => speak(lastSpoken, true)}
        label={t.repeat}
        className={`px-4 py-2 rounded-full font-bold flex items-center gap-2 ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`}
      >
        <Volume2 size={20} />
        <span className="hidden sm:inline">{t.repeat}</span>
      </A11yButton>
    </div>
  );
};

const HelperHeader = ({ title, dark }) => {
  const { goHome, back, speak, t, L, highContrast, screenSay } = useContext(AppContext);
  const h1 = useRef(null);
  useEffect(() => { try { h1.current && h1.current.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, []);

  return (
    <div className={`flex items-center justify-between p-4 mb-4 shadow-sm ${highContrast ? 'border-b-2 border-yellow-400 bg-black' : dark ? 'bg-gray-900 text-white' : 'bg-white'}`}>
      <div className="flex items-center gap-2 min-w-0">
        <A11yButton onClick={back} label={t.goBack} className="p-2 rounded-full shrink-0">
          <ArrowLeft size={28} />
        </A11yButton>
        <h1 ref={h1} className="text-xl font-bold focus:outline-none" style={{ textWrap: 'balance' }} tabIndex="-1">{title}</h1>
      </div>
      <div className="flex gap-2 shrink-0">
        <A11yButton
          onClick={() => speak(`${L('You are on', 'आप इस स्क्रीन पर हैं:', 'तुम्ही या स्क्रीनवर आहात:')} ${title}. ${screenSay && screenSay !== title ? screenSay : ''}`)}
          label={t.whereAmI}
          className={`p-2 rounded-full ${highContrast ? '' : dark ? 'bg-gray-700' : 'bg-gray-100'}`}
        >
          <HelpCircle size={24} />
        </A11yButton>
        <A11yButton
          onClick={() => { goHome(); }}
          label={t.startOver}
          className={`p-2 rounded-full ${highContrast ? '' : dark ? 'bg-gray-700' : 'bg-gray-100'}`}
        >
          <Home size={24} />
        </A11yButton>
      </div>
    </div>
  );
};

const Avatar = ({ who, size = 'w-12 h-12', text = 'text-base' }) => {
  const { highContrast } = useApp();
  return (
    <div aria-hidden="true" className={`${size} ${text} shrink-0 rounded-full flex items-center justify-center font-bold text-white ${highContrast ? 'bg-black border-2 border-yellow-400 text-yellow-400' : (who && who.color) || 'bg-blue-500'}`}>
      {(who && who.initials) || '?'}
    </div>
  );
};

const ListRow = ({ icon: Icon, label, sub, onClick, ariaLabel, right, last }) => {
  const { highContrast } = useApp();
  return (
    <A11yButton onClick={onClick} label={label} ariaLabel={ariaLabel || (sub ? `${label}, ${sub}` : label)} className={`w-full flex items-center p-4 text-left ${last ? '' : highContrast ? 'border-b-2 border-yellow-400' : 'border-b border-gray-100'}`}>
      {Icon && <Icon size={24} className={`shrink-0 ${highContrast ? 'text-yellow-400' : 'text-blue-600'}`} />}
      <span className="ml-4 flex-1 min-w-0">
        <span className="block font-semibold text-lg leading-snug">{label}</span>
        {sub && <span className="block text-sm opacity-70 break-words">{sub}</span>}
      </span>
      {right}
      <ChevronRight size={20} className="shrink-0" />
    </A11yButton>
  );
};

const Field = ({ id, label, value, onChange, type = 'text', inputMode, maxLength, autoFocus, placeholder, autoCapitalize }) => {
  const { highContrast } = useApp();
  return (
    <label htmlFor={id} className="block">
      <span className="font-bold text-lg block mb-2">{label}</span>
      <input id={id} type={type} inputMode={inputMode} maxLength={maxLength} autoFocus={autoFocus} placeholder={placeholder}
        autoComplete="off" autoCapitalize={autoCapitalize} spellCheck={false}
        value={value} onChange={e => onChange(e.target.value)}
        className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${highContrast ? 'bg-black border-yellow-400 text-yellow-400 placeholder-yellow-700 focus:ring-white' : 'bg-white border-gray-300 focus:border-blue-600 focus:ring-blue-200'}`} />
    </label>
  );
};

const Select = ({ id, label, value, onChange, options }) => {
  const { highContrast } = useApp();
  return (
    <label htmlFor={id} className="block">
      <span className="font-bold text-lg block mb-2">{label}</span>
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
        className={`w-full p-3 text-lg rounded border ${highContrast ? 'bg-black border-yellow-400 text-yellow-400' : 'bg-gray-50 border-gray-300'}`}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
};

const ErrorText = ({ msg }) => {
  const { highContrast } = useApp();
  return <p role="alert" className={`font-bold min-h-[1.5rem] ${highContrast ? 'text-red-300' : 'text-red-600'}`}>{msg}</p>;
};

function useFormError() {
  const { speak, fx } = useApp();
  const [err, setErr] = useState('');
  const fail = msg => { setErr(msg); fx.bad(); speak(msg); return false; };
  return [err, fail, setErr];
}

// --- START SCREEN (gives the browser a tap so speech can start, and picks a language) ---
const StartView = () => {
  const { setLang, setStarted, highContrast } = useApp();
  const go = l => { setLang(l); setStarted(true); };
  const langs = [['en', 'English', 'Tap here to start in English'], ['hi', 'हिन्दी', 'हिन्दी में शुरू करने के लिए यहाँ छुएँ'], ['mr', 'मराठी', 'मराठीत सुरू करण्यासाठी येथे स्पर्श करा']];
  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] p-4 gap-4 max-w-lg mx-auto">
      <div className="text-center pt-4">
        <h1 className="text-3xl font-bold">Awaaz Pay · आवाज़ पे</h1>
        <p className="opacity-80 mt-1">Talking UPI practice app · बोलने वाला UPI अभ्यास ऐप</p>
      </div>
      {langs.map(([code, name, hint]) => (
        <button key={code} type="button" lang={code} onClick={() => go(code)}
          className={`flex-1 min-h-[7rem] rounded-3xl flex flex-col items-center justify-center gap-1 text-center p-4 focus:outline-none focus-visible:ring-4 ${highContrast ? 'border-2 border-yellow-400 bg-black text-yellow-400 focus-visible:ring-white' : 'bg-blue-600 text-white shadow-md focus-visible:ring-blue-300'}`}>
          <span className="text-3xl font-bold">{name}</span>
          <span className="text-base opacity-90">{hint}</span>
        </button>
      ))}
    </div>
  );
};

const HomeView = () => {
  const { t, L, nm, sayAmt, navigate, contacts, businesses, highContrast, startPay, requests, setRequests, speak, fx } = useContext(AppContext);
  const card = useCard();

  useAnnounce(
    `${L('Awaaz Pay home. Buttons in order:', 'आवाज़ पे होम। बटन क्रम से:', 'आवाज पे होम. बटणे क्रमाने:')} ${t.scanQR}, ${t.payContact}, ${t.payPhone}, ${t.bankTransfer}, ${t.payUPI}, ${t.selfTransfer}, ${t.billsRecharges}, ${t.speakCommand}. ${L('Then', 'फिर', 'त्यानंतर')} ${t.people}, ${t.businesses}, ${t.doMore}.` +
    (requests.length ? ' ' + L(`${nm(requests[0].from)} is asking you for ${sayAmt(requests[0].amount)}.`, `${nm(requests[0].from)} आपसे ${sayAmt(requests[0].amount)} माँग रहे हैं।`, `${nm(requests[0].from)} तुमच्याकडे ${sayAmt(requests[0].amount)} मागत आहेत.`) : ''),
    500
  );

  const ActionIcon = ({ icon: Icon, label, onClick }) => (
    <A11yButton
      onClick={onClick}
      label={label}
      className={`flex flex-col items-center justify-start p-3 gap-2 rounded-2xl ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}
    >
      <Icon size={32} className={highContrast ? 'text-yellow-400' : 'text-blue-600'} />
      <span className="text-sm font-semibold text-center leading-tight break-words" style={{ hyphens: 'auto' }}>{label}</span>
    </A11yButton>
  );

  const decline = r => {
    setRequests(rs => rs.filter(x => x.id !== r.id)); fx.tap();
    speak(L(`Declined the request from ${nm(r.from)}.`, `${nm(r.from)} की माँग मना कर दी।`, `${nm(r.from)} यांची मागणी नाकारली.`));
  };

  return (
    <div className="p-4 space-y-6 max-w-lg mx-auto">
      <h1 className="sr-only" tabIndex="-1">Awaaz Pay</h1>
      {/* Search Header */}
      <div className="flex items-center gap-4">
        <A11yButton onClick={() => navigate('contacts', { mode: 'pay', focusSearch: true })} label={t.search}
          className={`flex-1 min-w-0 flex items-center p-4 rounded-full shadow-sm text-left ${highContrast ? 'border-2 border-yellow-400' : 'bg-white'}`}>
          <Search size={24} className="mr-3 opacity-70 shrink-0" />
          <span className="opacity-70 font-medium truncate">{t.search}</span>
        </A11yButton>
        <A11yButton onClick={() => navigate('settings')} label={t.settings} className={`p-4 rounded-full ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
          <User size={24} />
        </A11yButton>
      </div>

      {/* Incoming money requests */}
      {requests.map(r => (
        <div key={r.id} className={`p-4 rounded-2xl space-y-3 ${card}`}>
          <div className="flex items-center gap-3">
            <Avatar who={r.from} />
            <p className="font-semibold text-lg flex-1 min-w-0">
              {L(`${nm(r.from)} is asking for `, `${nm(r.from)} माँग रहे हैं `, `${nm(r.from)} मागत आहेत `)}<b>{inr(r.amount)}</b>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <A11yButton onClick={() => startPay(r.from, { amount: r.amount, requestId: r.id, note: r.note })}
              label={L(`Pay ${nm(r.from)} ${sayAmt(r.amount)}`, `${nm(r.from)} को ${sayAmt(r.amount)} भेजें`, `${nm(r.from)} यांना ${sayAmt(r.amount)} द्या`)}
              className={`py-3 rounded-full font-bold ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`}>{t.pay}</A11yButton>
            <A11yButton onClick={() => decline(r)} label={L('Decline', 'मना करें', 'नकार द्या')}
              className={`py-3 rounded-full font-bold ${highContrast ? '' : 'bg-gray-100'}`}>{L('Decline', 'मना करें', 'नकार द्या')}</A11yButton>
          </div>
        </div>
      ))}

      {/* Primary Actions Grid */}
      <div className="grid grid-cols-4 gap-3">
        <ActionIcon icon={QrCode} label={t.scanQR} onClick={() => navigate('scanner')} />
        <ActionIcon icon={User} label={t.payContact} onClick={() => navigate('contacts', { mode: 'pay' })} />
        <ActionIcon icon={Smartphone} label={t.payPhone} onClick={() => navigate('phone')} />
        <ActionIcon icon={Landmark} label={t.bankTransfer} onClick={() => navigate('bank')} />
        <ActionIcon icon={AtSign} label={t.payUPI} onClick={() => navigate('upi')} />
        <ActionIcon icon={ArrowLeftRight} label={t.selfTransfer} onClick={() => navigate('self')} />
        <ActionIcon icon={Receipt} label={t.billsRecharges} onClick={() => navigate('bills')} />
        <ActionIcon icon={Mic} label={t.speakCommand} onClick={() => navigate('voice')} />
      </div>

      {/* People */}
      <div>
        <h2 className="text-xl font-bold mb-4">{t.people}</h2>
        <div className="flex overflow-x-auto pb-4 gap-4 hide-scrollbar">
          {contacts.slice(0, 4).map(c => (
            <A11yButton key={c.id} onClick={() => startPay(c)}
              label={L(`Pay ${nm(c)}`, `${nm(c)} को भुगतान करें`, `${nm(c)} यांना पैसे द्या`)}
              className="flex flex-col items-center min-w-[72px] rounded-xl">
              <Avatar who={c} size="w-16 h-16" text="text-xl" />
              <span className="text-sm font-medium text-center mt-2">{nm(c).split(' ')[0]}</span>
            </A11yButton>
          ))}
          <A11yButton onClick={() => navigate('contacts', { mode: 'pay' })} label={L('More people', 'और लोग', 'आणखी लोक')} className="flex flex-col items-center min-w-[72px] rounded-xl">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${highContrast ? 'border-2 border-yellow-400' : 'bg-gray-200'}`}>
              <ChevronRight size={32} />
            </div>
            <span className="text-sm font-medium text-center">{L('More', 'और', 'आणखी')}</span>
          </A11yButton>
        </div>
      </div>

      {/* Businesses */}
      <div>
        <h2 className="text-xl font-bold mb-4">{t.businesses}</h2>
        <div className="flex overflow-x-auto pb-4 gap-4 hide-scrollbar">
          {businesses.map(b => (
            <A11yButton key={b.id} onClick={() => startPay(b)}
              label={L(`Pay ${nm(b)}`, `${nm(b)} को भुगतान करें`, `${nm(b)} यांना पैसे द्या`)}
              className="flex flex-col items-center min-w-[72px] max-w-[80px] rounded-xl">
              <Avatar who={b} size="w-16 h-16" text="text-xl" />
              <span className="text-sm font-medium text-center line-clamp-1 mt-2">{nm(b).split(' ')[0]}</span>
            </A11yButton>
          ))}
        </div>
      </div>

      {/* Do More */}
      <div>
        <h2 className="text-xl font-bold mb-4">{t.doMore}</h2>
        <div className={`rounded-2xl overflow-hidden shadow-sm ${highContrast ? 'border-2 border-yellow-400' : 'bg-white'}`}>
          <ListRow icon={History} label={t.history} onClick={() => navigate('history')} />
          <ListRow icon={Landmark} label={t.checkBalance} onClick={() => navigate('balance')} />
          <ListRow icon={HandCoins} label={t.requestMoney} onClick={() => navigate('contacts', { mode: 'request' })} />
          <ListRow icon={Gift} label={t.rewards} onClick={() => navigate('rewards')} />
          <ListRow icon={QrCode} label={t.myProfile} onClick={() => navigate('profile')} />
          <ListRow icon={BookOpen} label={t.lessons} onClick={() => navigate('lessons')} />
          <ListRow icon={Settings} label={t.settings} onClick={() => navigate('settings')} last />
        </div>
      </div>

      <div className="h-10"></div>
    </div>
  );
};

// --- CONTACTS / SEARCH ---
const ContactsView = ({ mode = 'pay', focusSearch }) => {
  const { t, L, nm, contacts, businesses, highContrast, startPay, setPaymentFlow, primaryId, navigate, speak } = useApp();
  const [q, setQ] = useState('');
  const card = useCard();
  const isReq = mode === 'request';
  const title = isReq ? t.requestMoney : t.payContact;
  useAnnounce(isReq
    ? L('Choose who to ask for money. Twelve names. A search box is at the top.', 'चुनें किससे पैसे माँगने हैं। बारह नाम हैं। ऊपर खोज बॉक्स है।', 'कोणाकडे पैसे मागायचे ते निवडा. बारा नावे आहेत. वर शोध बॉक्स आहे.')
    : L('Choose who to pay. Eight people and four businesses. A search box is at the top.', 'चुनें किसे भुगतान करना है। आठ लोग और चार व्यवसाय। ऊपर खोज बॉक्स है।', 'कोणाला पैसे द्यायचे ते निवडा. आठ लोक आणि चार व्यवसाय. वर शोध बॉक्स आहे.'));

  const match = p => { const s = q.trim().toLowerCase(); if (!s) return true; return [p.name, p.hi, p.mr, p.phone || '', p.upi].join(' ').toLowerCase().includes(s); };
  const people = contacts.filter(match), shops = businesses.filter(match);
  const bills = isReq || !q.trim() ? [] : BILL_TYPES.filter(b => [b.en, b.hi, b.mr, 'bill', 'बिल', 'recharge', 'रिचार्ज'].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  const total = people.length + shops.length + bills.length;

  useEffect(() => {
    if (!q.trim()) return;
    const id = setTimeout(() => speak(total ? L(`${total} results.`, `${total} नतीजे।`, `${total} निकाल.`) : L('No results. Try fewer letters.', 'कोई नतीजा नहीं। कम अक्षर लिखकर देखें।', 'काही सापडले नाही. कमी अक्षरे टाकून पाहा.')), 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const choose = p => {
    if (isReq) { setPaymentFlow({ type: 'request', payee: p, amount: '', note: '', accountId: primaryId }); navigate('amount'); }
    else startPay(p);
  };
  const row = (p, i, arr) => (
    <A11yButton key={p.id} onClick={() => choose(p)} label={nm(p)} ariaLabel={`${nm(p)}, ${p.phone ? fmtPhone(p.phone) : p.upi}`}
      className={`w-full flex items-center gap-4 p-4 text-left ${i < arr.length - 1 ? (highContrast ? 'border-b-2 border-yellow-400' : 'border-b border-gray-100') : ''}`}>
      <Avatar who={p} />
      <span className="flex-1 min-w-0">
        <span className="block font-bold text-lg">{nm(p)}</span>
        <span className="block text-sm opacity-70 break-words">{p.phone ? '+91 ' + fmtPhone(p.phone) : p.upi}</span>
      </span>
      <ChevronRight size={20} />
    </A11yButton>
  );

  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={title} />
      <div className="p-4 space-y-6 max-w-lg w-full mx-auto">
        <Field id="contact-search" label={L('Search by name or number', 'नाम या नंबर से खोजें', 'नाव किंवा नंबरने शोधा')} value={q} onChange={setQ} type="search" autoFocus={!!focusSearch} />
        {people.length > 0 && <section><h2 className="text-xl font-bold mb-3">{t.people}</h2><div className={`rounded-2xl overflow-hidden ${card}`}>{people.map(row)}</div></section>}
        {shops.length > 0 && <section><h2 className="text-xl font-bold mb-3">{t.businesses}</h2><div className={`rounded-2xl overflow-hidden ${card}`}>{shops.map(row)}</div></section>}
        {bills.length > 0 && <section><h2 className="text-xl font-bold mb-3">{t.billsRecharges}</h2><div className={`rounded-2xl overflow-hidden ${card}`}>
          {bills.map((b, i) => <ListRow key={b.id} icon={b.icon} label={nm(b)} last={i === bills.length - 1} onClick={() => navigate(b.id === 'mobile' ? 'recharge' : 'billform', { billType: b.id })} />)}
        </div></section>}
        {total === 0 && <p className="text-lg">{L('No one found. Check the spelling or try the phone number.', 'कोई नहीं मिला। वर्तनी जाँचें या फ़ोन नंबर से खोजें।', 'कोणी सापडले नाही. स्पेलिंग तपासा किंवा फोन नंबरने शोधा.')}</p>}
      </div>
    </div>
  );
};

// --- PAY PHONE NUMBER ---
const PhoneView = () => {
  const { t, L, contacts, startPay } = useApp();
  const [num, setNum] = useState('');
  const [err, fail] = useFormError();
  const btn = usePrimaryBtn();
  useAnnounce(L('Type the ten digit mobile number, then press Continue.', 'दस अंकों का मोबाइल नंबर लिखें, फिर आगे बढ़ें दबाएँ।', 'दहा अंकी मोबाइल नंबर टाका, मग पुढे जा दाबा.'));
  const submit = e => {
    e.preventDefault();
    const d = num.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (d.length !== 10) return fail(L(`The number must have 10 digits. You typed ${d.length}.`, `नंबर में 10 अंक होने चाहिए। आपने ${d.length} लिखे हैं।`, `नंबरमध्ये 10 अंक हवेत. तुम्ही ${d.length} टाकले.`));
    const known = contacts.find(c => c.phone === d);
    startPay(known || makePayee(L('Mobile ', 'मोबाइल ', 'मोबाइल ') + fmtPhone(d), '+91 ' + fmtPhone(d), { initials: '+91', phone: d }));
  };
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.payPhone} />
      <form onSubmit={submit} noValidate className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <Field id="pay-phone" label={L('10-digit mobile number', '10 अंकों का मोबाइल नंबर', '10 अंकी मोबाइल नंबर')} value={num} onChange={setNum} type="tel" inputMode="numeric" maxLength={14} autoFocus />
        <p className="opacity-70">{L('Example: 98765 43212 is Anita Desai in this practice app.', 'उदाहरण: इस अभ्यास ऐप में 98765 43212 अनीता देसाई का नंबर है।', 'उदाहरण: या सराव अ‍ॅपमध्ये 98765 43212 हा अनीता देसाई यांचा नंबर आहे.')}</p>
        <ErrorText msg={err} />
        <A11yButton type="submit" label={t.continue} className={btn}>{t.continue} <ChevronRight size={24} /></A11yButton>
      </form>
    </div>
  );
};

// --- PAY UPI ID (with name verification step) ---
const UpiView = () => {
  const { t, L, nm, contacts, businesses, startPay, speak, fx } = useApp();
  const [id, setId] = useState('');
  const [found, setFound] = useState(null);
  const [err, fail, setErr] = useFormError();
  const btn = usePrimaryBtn(), btn2 = useSecondaryBtn(), card = useCard();
  useAnnounce(L('Type the UPI ID, for example name at bank. Then press Check name.', 'UPI ID लिखें, जैसे name@bank। फिर नाम जाँचें दबाएँ।', 'UPI ID टाका, उदा. name@bank. मग नाव तपासा दाबा.'));
  const check = e => {
    e.preventDefault();
    const u = id.trim().toLowerCase();
    if (!/^[a-z0-9._-]{2,}@[a-z]{2,}$/.test(u)) return fail(L('That does not look like a UPI ID. It should look like name@bank, with no spaces.', 'यह UPI ID सही नहीं लगती। यह name@bank जैसी होनी चाहिए, बिना स्पेस के।', 'हा UPI ID बरोबर वाटत नाही. तो name@bank सारखा, स्पेसशिवाय हवा.'));
    setErr('');
    const known = [...contacts, ...businesses].find(p => p.upi === u);
    const guess = u.split('@')[0].split(/[._-]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const payee = known || makePayee(guess, u, { upi: u });
    setFound(payee); fx.ok();
    speak(L(`The name on this UPI ID is ${nm(payee)}. Is this the right person? Press Yes to continue or No to change it.`,
      `इस UPI ID पर नाम है ${nm(payee)}। क्या यही सही व्यक्ति है? आगे बढ़ने के लिए हाँ, बदलने के लिए नहीं दबाएँ।`,
      `या UPI ID वर नाव आहे ${nm(payee)}. हीच योग्य व्यक्ती आहे का? पुढे जाण्यासाठी हो, बदलण्यासाठी नाही दाबा.`));
  };
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.payUPI} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        {!found ? (
          <form onSubmit={check} noValidate className="space-y-4">
            <Field id="pay-upi" label={L('UPI ID, for example name@bank', 'UPI ID, जैसे name@bank', 'UPI ID, उदा. name@bank')} value={id} onChange={setId} inputMode="email" autoCapitalize="off" autoFocus />
            <p className="opacity-70">{L('Try sanjeevani@awaaz or any made-up ID.', 'sanjeevani@awaaz या कोई भी बनावटी ID आज़माएँ।', 'sanjeevani@awaaz किंवा कोणताही काल्पनिक ID वापरून पाहा.')}</p>
            <ErrorText msg={err} />
            <A11yButton type="submit" label={L('Check name', 'नाम जाँचें', 'नाव तपासा')} className={btn}>{L('Check name', 'नाम जाँचें', 'नाव तपासा')} <ChevronRight size={24} /></A11yButton>
          </form>
        ) : (
          <div className="space-y-4">
            <div className={`p-6 rounded-3xl text-center ${card}`}>
              <p className="opacity-70">{L('Name on this UPI ID', 'इस UPI ID पर नाम', 'या UPI ID वरील नाव')}</p>
              <div className="flex justify-center my-3"><Avatar who={found} size="w-16 h-16" text="text-xl" /></div>
              <p className="text-2xl font-bold">{nm(found)}</p>
              <p className="opacity-70 break-words">{found.upi}</p>
            </div>
            <A11yButton onClick={() => startPay(found)} label={L(`Yes, pay ${nm(found)}`, `हाँ, ${nm(found)} को भुगतान करें`, `हो, ${nm(found)} यांना पैसे द्या`)} className={btn}>{L('Yes, continue', 'हाँ, आगे बढ़ें', 'हो, पुढे जा')}</A11yButton>
            <A11yButton onClick={() => { setFound(null); speak(L('Type the UPI ID again.', 'UPI ID फिर से लिखें।', 'UPI ID पुन्हा टाका.')); }} label={L('No, change the UPI ID', 'नहीं, UPI ID बदलें', 'नाही, UPI ID बदला')} className={btn2}>{L('No, change it', 'नहीं, बदलें', 'नाही, बदला')}</A11yButton>
          </div>
        )}
      </div>
    </div>
  );
};

// --- BANK TRANSFER ---
const BankView = () => {
  const { t, L, startPay } = useApp();
  const [f, setF] = useState({ name: '', acc: '', acc2: '', ifsc: '' });
  const [err, fail] = useFormError();
  const btn = usePrimaryBtn();
  const set = k => v => setF(x => ({ ...x, [k]: v }));
  useAnnounce(L('Bank transfer. Four boxes: account holder name, account number, account number again, and IFSC code.', 'बैंक ट्रांसफर। चार खाने: खाताधारक का नाम, खाता संख्या, खाता संख्या दोबारा, और IFSC कोड।', 'बँक ट्रान्सफर. चार रकाने: खातेदाराचे नाव, खाते क्रमांक, खाते क्रमांक पुन्हा, आणि IFSC कोड.'));
  const submit = e => {
    e.preventDefault();
    const name = f.name.trim(), a = f.acc.replace(/\D/g, ''), b = f.acc2.replace(/\D/g, ''), i = f.ifsc.trim().toUpperCase();
    if (!name) return fail(L('Type the account holder name.', 'खाताधारक का नाम लिखें।', 'खातेदाराचे नाव टाका.'));
    if (a.length < 9 || a.length > 18) return fail(L('The account number must have 9 to 18 digits.', 'खाता संख्या में 9 से 18 अंक होने चाहिए।', 'खाते क्रमांकात 9 ते 18 अंक हवेत.'));
    if (a !== b) return fail(L('The two account numbers do not match. Type them again.', 'दोनों खाता संख्याएँ मेल नहीं खातीं। फिर से लिखें।', 'दोन्ही खाते क्रमांक जुळत नाहीत. पुन्हा टाका.'));
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(i)) return fail(L('The IFSC code must be 11 characters: 4 letters, a zero, then 6 more letters or numbers.', 'IFSC कोड 11 अक्षरों का होना चाहिए: 4 अक्षर, एक शून्य, फिर 6 अक्षर या अंक।', 'IFSC कोड 11 अक्षरांचा हवा: 4 अक्षरे, एक शून्य, मग आणखी 6 अक्षरे किंवा अंक.'));
    startPay(makePayee(name, `A/c XXXX ${a.slice(-4)} · ${i}`), { label: t.bankTransfer, type: 'bank' });
  };
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.bankTransfer} />
      <form onSubmit={submit} noValidate className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <Field id="bank-name" label={L('Account holder name', 'खाताधारक का नाम', 'खातेदाराचे नाव')} value={f.name} onChange={set('name')} autoFocus />
        <Field id="bank-acc" label={L('Account number', 'खाता संख्या', 'खाते क्रमांक')} value={f.acc} onChange={set('acc')} type="tel" inputMode="numeric" maxLength={18} />
        <Field id="bank-acc2" label={L('Account number again', 'खाता संख्या दोबारा', 'खाते क्रमांक पुन्हा')} value={f.acc2} onChange={set('acc2')} type="tel" inputMode="numeric" maxLength={18} />
        <Field id="bank-ifsc" label={L('IFSC code, 11 characters', 'IFSC कोड, 11 अक्षर', 'IFSC कोड, 11 अक्षरे')} value={f.ifsc} onChange={set('ifsc')} maxLength={11} autoCapitalize="characters" placeholder="SAHY0001234" />
        <ErrorText msg={err} />
        <A11yButton type="submit" label={t.continue} className={btn}>{t.continue} <ChevronRight size={24} /></A11yButton>
      </form>
    </div>
  );
};

// --- SELF TRANSFER ---
const SelfView = () => {
  const { t, L, nm, accounts, primaryId, setPaymentFlow, navigate, accSay, highContrast } = useApp();
  const [from, setFrom] = useState(primaryId);
  const [to, setTo] = useState(accounts.find(a => a.id !== primaryId).id);
  const [err, fail] = useFormError();
  const btn = usePrimaryBtn(), card = useCard();
  const fromAcc = accounts.find(a => a.id === from), toAcc = accounts.find(a => a.id === to);
  useAnnounce(L(`Move money between your own accounts. From ${accSay(fromAcc)}, to ${accSay(toAcc)}. Change them below, then press Continue.`,
    `अपने ही खातों के बीच पैसे भेजें। ${accSay(fromAcc)} से ${accSay(toAcc)} में। नीचे बदलें, फिर आगे बढ़ें दबाएँ।`,
    `स्वतःच्या खात्यांमध्ये पैसे पाठवा. ${accSay(fromAcc)} मधून ${accSay(toAcc)} मध्ये. खाली बदला, मग पुढे जा दाबा.`));
  const Group = ({ label, value, onPick }) => (
    <fieldset className="space-y-2">
      <legend className="font-bold text-lg mb-2">{label}</legend>
      {accounts.map(a => (
        <A11yButton key={a.id} onClick={() => onPick(a.id)} pressed={value === a.id} label={`${nm(a)} XXXX ${a.ending}`}
          className={`w-full flex items-center gap-3 p-4 rounded-xl text-left ${value === a.id ? (highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white') : card}`}>
          <Landmark size={24} /><span className="flex-1"><b>{nm(a)}</b><span className="block text-sm opacity-80">XXXX {a.ending}</span></span>
          {value === a.id && <CheckCircle size={24} />}
        </A11yButton>
      ))}
    </fieldset>
  );
  const go = () => {
    if (from === to) return fail(L('Choose two different accounts.', 'दो अलग-अलग खाते चुनें।', 'दोन वेगवेगळी खाती निवडा.'));
    setPaymentFlow({ type: 'self', accountId: from, toAccountId: to, amount: '', note: '', label: t.selfTransfer,
      payee: { name: `${toAcc.bank} XXXX ${toAcc.ending}`, hi: `${toAcc.hi} XXXX ${toAcc.ending}`, mr: `${toAcc.mr} XXXX ${toAcc.ending}`, initials: toAcc.ending.slice(-2), color: 'bg-teal-500', sub: L('Your own account', 'आपका अपना खाता', 'तुमचे स्वतःचे खाते') } });
    navigate('amount');
  };
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.selfTransfer} />
      <div className="p-4 space-y-6 max-w-lg w-full mx-auto">
        <Group label={L('From', 'किस खाते से', 'कोणत्या खात्यातून')} value={from} onPick={setFrom} />
        <Group label={L('To', 'किस खाते में', 'कोणत्या खात्यात')} value={to} onPick={setTo} />
        <ErrorText msg={err} />
        <A11yButton onClick={go} label={t.continue} className={btn}>{t.continue} <ChevronRight size={24} /></A11yButton>
      </div>
    </div>
  );
};

// --- BILLS & RECHARGES ---
const BillsView = () => {
  const { t, L, nm, navigate, highContrast } = useApp();
  useAnnounce(L('Choose a bill. Seven kinds: mobile recharge, electricity, DTH, water, piped gas, broadband and FASTag.', 'बिल चुनें। सात प्रकार: मोबाइल रिचार्ज, बिजली, डीटीएच, पानी, पाइप गैस, ब्रॉडबैंड और फ़ास्टैग।', 'बिल निवडा. सात प्रकार: मोबाइल रिचार्ज, वीज, डीटीएच, पाणी, पाइप गॅस, ब्रॉडबँड आणि फास्टॅग.'));
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.billsRecharges} />
      <div className="p-4 max-w-lg w-full mx-auto">
        <div className="grid grid-cols-2 gap-3">
          {BILL_TYPES.map(b => (
            <A11yButton key={b.id} onClick={() => navigate(b.id === 'mobile' ? 'recharge' : 'billform', { billType: b.id })} label={nm(b)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl min-h-[7rem] ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
              <b.icon size={32} className={highContrast ? 'text-yellow-400' : 'text-blue-600'} />
              <span className="font-semibold text-center">{nm(b)}</span>
            </A11yButton>
          ))}
        </div>
      </div>
    </div>
  );
};

const BillFormView = ({ billType }) => {
  const { t, L, nm, sayAmt, startPay, speak, fx } = useApp();
  const type = BILL_TYPES.find(b => b.id === billType) || BILL_TYPES[1];
  const [prov, setProv] = useState('0');
  const [cons, setCons] = useState('');
  const [bill, setBill] = useState(null);
  const [err, fail, setErr] = useFormError();
  const btn = usePrimaryBtn(), card = useCard();
  useAnnounce(L(`${nm(type)} bill. Choose the company, type your consumer number, then press Fetch bill.`, `${nm(type)} बिल। कंपनी चुनें, उपभोक्ता संख्या लिखें, फिर बिल देखें दबाएँ।`, `${nm(type)} बिल. कंपनी निवडा, ग्राहक क्रमांक टाका, मग बिल पहा दाबा.`));
  const provider = type.providers[+prov];
  const fetchBill = e => {
    e.preventDefault();
    const c = cons.replace(/\D/g, '');
    if (c.length < 6) return fail(L('The consumer number must have at least 6 digits. It is printed on your paper bill.', 'उपभोक्ता संख्या में कम से कम 6 अंक होने चाहिए। यह आपके कागज़ी बिल पर छपी होती है।', 'ग्राहक क्रमांकात किमान 6 अंक हवेत. तो तुमच्या कागदी बिलावर छापलेला असतो.'));
    setErr('');
    const amount = 300 + (parseInt(c.slice(-4), 10) % 1700);
    const due = new Date(); due.setDate(due.getDate() + 7);
    const b = { c, amount, due };
    setBill(b); fx.ok();
    speak(L(`Bill found for ${ME.name}. Amount due ${sayAmt(amount)}, by ${due.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}. Press Pay bill to continue.`,
      `${ME.hi} के नाम बिल मिला। देय राशि ${sayAmt(amount)}, ${due.toLocaleDateString('hi-IN', { day: 'numeric', month: 'long' })} तक। आगे बढ़ने के लिए बिल भरें दबाएँ।`,
      `${ME.mr} यांच्या नावे बिल सापडले. देय रक्कम ${sayAmt(amount)}, ${due.toLocaleDateString('mr-IN', { day: 'numeric', month: 'long' })} पर्यंत. पुढे जाण्यासाठी बिल भरा दाबा.`));
  };
  const pay = () => startPay({ ...provider, initials: makeInitials(provider.name), color: 'bg-gray-600', sub: L('Consumer ', 'उपभोक्ता ', 'ग्राहक ') + bill.c },
    { amount: bill.amount, fixed: true, type: 'bill', label: `${nm(type)} ${L('bill', 'बिल', 'बिल')}`, note: L('Consumer ', 'उपभोक्ता ', 'ग्राहक ') + bill.c });
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={`${nm(type)} ${L('bill', 'बिल', 'बिल')}`} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        {!bill ? (
          <form onSubmit={fetchBill} noValidate className="space-y-4">
            <Select id="bill-provider" label={L('Company', 'कंपनी', 'कंपनी')} value={prov} onChange={setProv} options={type.providers.map((p, i) => ({ value: String(i), label: nm(p) }))} />
            <Field id="bill-consumer" label={L('Consumer number', 'उपभोक्ता संख्या', 'ग्राहक क्रमांक')} value={cons} onChange={setCons} type="tel" inputMode="numeric" maxLength={16} autoFocus />
            <ErrorText msg={err} />
            <A11yButton type="submit" label={L('Fetch bill', 'बिल देखें', 'बिल पहा')} className={btn}>{L('Fetch bill', 'बिल देखें', 'बिल पहा')} <ChevronRight size={24} /></A11yButton>
          </form>
        ) : (
          <div className="space-y-4">
            <div className={`p-6 rounded-3xl space-y-2 ${card}`}>
              <p className="opacity-70">{nm(provider)}</p>
              <p className="text-4xl font-bold">{inr(bill.amount)}</p>
              <p><b>{L('Name', 'नाम', 'नाव')}:</b> {nm(ME)}</p>
              <p><b>{L('Consumer number', 'उपभोक्ता संख्या', 'ग्राहक क्रमांक')}:</b> {bill.c}</p>
              <p><b>{L('Due by', 'अंतिम तिथि', 'शेवटची तारीख')}:</b> {bill.due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
            <A11yButton onClick={pay} label={L(`Pay bill of ${sayNum(bill.amount)} rupees`, `${sayNum(bill.amount)} रुपये का बिल भरें`, `${sayNum(bill.amount)} रुपयांचे बिल भरा`)} className={btn}>{L('Pay bill', 'बिल भरें', 'बिल भरा')} <ChevronRight size={24} /></A11yButton>
          </div>
        )}
      </div>
    </div>
  );
};

const RechargeView = () => {
  const { t, L, nm, sayAmt, pick, startPay, speak } = useApp();
  const [num, setNum] = useState(ME.phone);
  const [op, setOp] = useState('0');
  const [showPlans, setShowPlans] = useState(false);
  const [err, fail, setErr] = useFormError();
  const btn = usePrimaryBtn(), card = useCard();
  useAnnounce(L('Mobile recharge. Your own number is filled in. Choose the operator, then press See plans.', 'मोबाइल रिचार्ज। आपका नंबर पहले से भरा है। ऑपरेटर चुनें, फिर प्लान देखें दबाएँ।', 'मोबाइल रिचार्ज. तुमचा नंबर आधीच भरलेला आहे. ऑपरेटर निवडा, मग प्लॅन पहा दाबा.'));
  const see = e => {
    e.preventDefault();
    const d = num.replace(/\D/g, '');
    if (d.length !== 10) return fail(L(`The number must have 10 digits. You typed ${d.length}.`, `नंबर में 10 अंक होने चाहिए। आपने ${d.length} लिखे हैं।`, `नंबरमध्ये 10 अंक हवेत. तुम्ही ${d.length} टाकले.`));
    setErr(''); setShowPlans(true);
    speak(L('Three plans. ', 'तीन प्लान। ', 'तीन प्लॅन. ') + PLANS.map(p => `${sayAmt(p.amount)}, ${pick([p.en, p.hi, p.mr])}`).join('. ') + '.');
  };
  const operator = OPERATORS[+op];
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.mobileRecharge} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <form onSubmit={see} noValidate className="space-y-4">
          <Field id="recharge-number" label={L('Mobile number', 'मोबाइल नंबर', 'मोबाइल नंबर')} value={num} onChange={v => { setNum(v); setShowPlans(false); }} type="tel" inputMode="numeric" maxLength={10} />
          <Select id="recharge-operator" label={L('Operator', 'ऑपरेटर', 'ऑपरेटर')} value={op} onChange={v => { setOp(v); setShowPlans(false); }} options={OPERATORS.map((o, i) => ({ value: String(i), label: nm(o) }))} />
          <ErrorText msg={err} />
          {!showPlans && <A11yButton type="submit" label={L('See plans', 'प्लान देखें', 'प्लॅन पहा')} className={btn}>{L('See plans', 'प्लान देखें', 'प्लॅन पहा')} <ChevronRight size={24} /></A11yButton>}
        </form>
        {showPlans && (
          <div className={`rounded-2xl overflow-hidden ${card}`}>
            {PLANS.map((p, i) => (
              <ListRow key={p.amount} label={inr(p.amount)} sub={pick([p.en, p.hi, p.mr])} last={i === PLANS.length - 1}
                ariaLabel={`${sayAmt(p.amount)}, ${pick([p.en, p.hi, p.mr])}`}
                onClick={() => startPay({ ...operator, color: 'bg-gray-600', sub: '+91 ' + fmtPhone(num.replace(/\D/g, '')) },
                  { amount: p.amount, fixed: true, type: 'recharge', label: t.mobileRecharge, note: pick([p.en, p.hi, p.mr]) })} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- AMOUNT ---
const AmountView = () => {
  const { t, L, nm, sayAmt, navigate, highContrast, paymentFlow, setPaymentFlow, speak, fx, replaceStack, setHistory } = useContext(AppContext);
  const [amount, setAmount] = useState(paymentFlow.amount || '');
  const [note, setNote] = useState(paymentFlow.note || '');
  const [err, setErr] = useState('');
  const isReq = paymentFlow.type === 'request';
  const payee = paymentFlow.payee || MOCK_CONTACTS[0];

  useAnnounce((isReq ? L(`Asking ${nm(payee)} for money.`, `${nm(payee)} से पैसे माँग रहे हैं।`, `${nm(payee)} यांच्याकडे पैसे मागत आहात.`) : L(`Paying ${nm(payee)}.`, `${nm(payee)} को भुगतान।`, `${nm(payee)} यांना पैसे देत आहात.`)) + ' ' +
    (amount ? L(`Amount is ${sayAmt(amount)}.`, `राशि ${sayAmt(amount)} है।`, `रक्कम ${sayAmt(amount)} आहे.`) + ' ' : '') +
    L('Enter the amount on the number pad. The total is read out after each key.', 'नंबर पैड पर राशि लिखें। हर बटन के बाद कुल राशि बोली जाएगी।', 'नंबर पॅडवर रक्कम टाका. प्रत्येक बटणानंतर एकूण रक्कम बोलली जाईल.'));

  const handleNumpad = (num) => {
    if (amount.length > 5 || (!amount && (num === '0' || num === '00'))) { fx.bad(); return; }
    const newAmt = amount + num;
    setAmount(newAmt); setErr(''); fx.tap();
    speak(`₹${newAmt}`);
  };
  const handleBackspace = () => {
    const newAmt = amount.slice(0, -1);
    setAmount(newAmt); fx.tap();
    speak(newAmt ? `₹${newAmt}` : L('Zero', 'शून्य', 'शून्य'));
  };
  const handleNext = () => {
    const n = parseInt(amount || '0', 10);
    if (!n) { const m = L('Please enter an amount greater than zero.', 'कृपया शून्य से ज़्यादा राशि डालें।', 'कृपया शून्यापेक्षा जास्त रक्कम टाका.'); setErr(m); fx.bad(); speak(m); return; }
    if (n > 100000) { const m = L('The limit for one UPI payment is 1 lakh rupees.', 'एक UPI भुगतान की सीमा 1 लाख रुपये है।', 'एका UPI पेमेंटची मर्यादा 1 लाख रुपये आहे.'); setErr(m); fx.bad(); speak(m); return; }
    const flow = { ...paymentFlow, amount: String(n), note: note.trim() };
    setPaymentFlow(flow);
    if (isReq) {
      const txn = { id: newRef(), dir: 'req', who: flow.payee, amount: n, when: new Date(), ok: true, note: flow.note };
      createRequestWith(txn);
      return;
    }
    navigate('review');
  };
  const createRequestWith = txn => { setHistory(h => [txn, ...h]); fx.ok(); replaceStack([{ view: 'home' }, { view: 'result', kind: 'request', txn }]); };

  const keyHandler = useRef(); keyHandler.current = e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); handleNumpad(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); handleBackspace(); }
    else if (e.key === 'Enter' && e.target === document.body) { e.preventDefault(); handleNext(); }
  };
  useEffect(() => { const h = e => keyHandler.current(e); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);

  const padBtn = `h-16 text-2xl font-bold rounded-2xl ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`;
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={isReq ? t.requestMoney : t.enterAmount} />
      <div className="flex-1 flex flex-col items-center p-6 max-w-lg w-full mx-auto">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold mb-4 border-4 shadow-md ${highContrast ? 'bg-black text-yellow-400 border-yellow-400' : 'bg-blue-100 text-blue-600 border-white'}`}>
          {payee.initials || makeInitials(payee.name)}
        </div>
        <h2 className="text-2xl font-bold mb-1 text-center">{nm(payee)}</h2>
        <p className="opacity-70 mb-8 text-center break-words">{payee.sub || (payee.phone ? '+91 ' + fmtPhone(payee.phone) : payee.upi)}</p>

        <div className="flex items-center text-5xl font-bold mb-2" aria-live="off">
          <span>₹</span>
          <span className="ml-2">{amount ? Number(amount).toLocaleString('en-IN') : '0'}</span>
        </div>
        <div className="mb-6 w-full"><ErrorText msg={err} /></div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-xs mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <A11yButton key={num} onClick={() => handleNumpad(num.toString())} label={num.toString()} className={padBtn}>{num}</A11yButton>
          ))}
          <A11yButton onClick={() => handleNumpad('00')} label={L('Zero Zero', 'शून्य शून्य', 'शून्य शून्य')} className={padBtn}>00</A11yButton>
          <A11yButton onClick={() => handleNumpad('0')} label={L('Zero', 'शून्य', 'शून्य')} className={padBtn}>0</A11yButton>
          <A11yButton onClick={handleBackspace} label={L('Delete', 'मिटाएँ', 'खोडा')} className={`h-16 text-xl font-bold rounded-2xl flex items-center justify-center ${highContrast ? 'border-2 border-yellow-400 text-red-400' : 'bg-white shadow-sm text-red-500'}`}>
            DEL
          </A11yButton>
        </div>

        <div className="w-full max-w-xs mb-auto">
          <Field id="pay-note" label={t.addNote} value={note} onChange={setNote} maxLength={50} />
        </div>

        <A11yButton
          onClick={handleNext}
          label={isReq ? L('Send request', 'माँग भेजें', 'मागणी पाठवा') : L('Next step: Review Payment', 'अगला कदम: भुगतान की समीक्षा', 'पुढची पायरी: पेमेंटचे पुनरावलोकन')}
          className={`w-full py-4 mt-8 rounded-full text-xl font-bold flex justify-center items-center gap-2 ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`}
        >
          {isReq ? t.request : t.pay} <ChevronRight size={24} />
        </A11yButton>
      </div>
    </div>
  );
};

// --- REVIEW ---
const ReviewView = () => {
  const { t, L, nm, sayAmt, accSay, navigate, paymentFlow, setPaymentFlow, highContrast, accounts, accById, speak, fx } = useContext(AppContext);
  const acc = accById(paymentFlow.accountId);
  const payee = paymentFlow.payee || MOCK_CONTACTS[0];
  const isSelf = paymentFlow.type === 'self';
  const toAcc = isSelf ? accById(paymentFlow.toAccountId) : null;

  useAnnounce(`${t.reviewPayment}. ` +
    L(`You are paying ${sayAmt(paymentFlow.amount)} to ${nm(payee)}, from ${accSay(acc)}.`, `आप ${nm(payee)} को ${sayAmt(paymentFlow.amount)} भेज रहे हैं, ${accSay(acc)} से।`, `तुम्ही ${nm(payee)} यांना ${sayAmt(paymentFlow.amount)} पाठवत आहात, ${accSay(acc)} मधून.`) +
    (paymentFlow.label ? ` ${paymentFlow.label}.` : '') + ` ${t.scamWarning} ` +
    L('Press Confirm and Pay to enter your PIN, or the house button at the top to cancel.', 'पिन डालने के लिए पुष्टि करें और भुगतान करें दबाएँ, या रद्द करने के लिए ऊपर घर वाला बटन दबाएँ।', 'पिन टाकण्यासाठी खात्री करा आणि पैसे द्या दाबा, किंवा रद्द करण्यासाठी वरचे घराचे बटण दाबा.'));

  const switchAcc = () => {
    const options = accounts.filter(a => !isSelf || a.id !== paymentFlow.toAccountId);
    const i = options.findIndex(a => a.id === paymentFlow.accountId);
    const next = options[(i + 1) % options.length];
    setPaymentFlow({ ...paymentFlow, accountId: next.id }); fx.tap();
    speak(L(`Now paying from ${accSay(next)}.`, `अब ${accSay(next)} से भुगतान होगा।`, `आता ${accSay(next)} मधून पैसे जातील.`));
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.reviewPayment} />
      <div className="flex-1 p-4 flex flex-col max-w-lg w-full mx-auto">
        <div className={`p-6 rounded-3xl mb-6 text-center ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-md'}`}>
          {paymentFlow.label && <p className="text-sm font-bold uppercase tracking-wide opacity-70 mb-1">{paymentFlow.label}</p>}
          <h2 className="text-xl mb-1">{L('Paying', 'भुगतान', 'पैसे')} <b>{nm(payee)}</b></h2>
          {payee.sub && <p className="text-sm opacity-70 mb-2 break-words">{payee.sub}</p>}
          <div className="text-4xl font-bold mb-2">{inr(paymentFlow.amount)}</div>
          {paymentFlow.note && <p className="mb-4 opacity-80">“{paymentFlow.note}”</p>}
          {!isSelf && (
            <div className={`flex items-start gap-3 p-4 rounded-xl text-left mt-2 ${highContrast ? 'border border-red-400 text-red-400' : 'bg-red-50 text-red-800'}`}>
              <ShieldAlert size={28} className="shrink-0" />
              <p className="font-medium">{t.scamWarning}</p>
            </div>
          )}
        </div>

        <div className={`mt-auto p-4 rounded-t-3xl ${highContrast ? 'border-t-2 border-yellow-400' : 'bg-white shadow-[0_-4px_10px_rgba(0,0,0,0.05)]'}`}>
          <p className="text-sm font-bold mb-2">{t.fromAccount}</p>
          <div className="flex items-center gap-3 mb-4">
            <Landmark size={24} />
            <div className="flex-1">
              <p className="font-bold">{nm(acc)}</p>
              <p className="text-sm opacity-70">XXXX {acc.ending}</p>
            </div>
            <A11yButton onClick={switchAcc} label={t.changeAccount} className={`px-3 py-2 rounded-full text-sm font-bold ${highContrast ? '' : 'bg-gray-100 text-blue-700'}`}>{t.changeAccount}</A11yButton>
          </div>
          {isSelf && <p className="text-sm mb-4"><b>{L('To', 'में', 'मध्ये')}:</b> {nm(toAcc)} XXXX {toAcc.ending}</p>}
          <A11yButton
            onClick={() => navigate('pin', { mode: 'pay' })}
            label={L(`Confirm and enter PIN to pay ${sayAmt(paymentFlow.amount)}`, `पुष्टि करें और ${sayAmt(paymentFlow.amount)} भेजने के लिए पिन डालें`, `खात्री करा आणि ${sayAmt(paymentFlow.amount)} पाठवण्यासाठी पिन टाका`)}
            className={`w-full py-4 rounded-full text-xl font-bold ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white'}`}
          >
            {t.confirmPay}
          </A11yButton>
        </div>
      </div>
    </div>
  );
};

// --- PIN ---
const PinView = ({ mode = 'pay', accountId }) => {
  const { t, L, nm, speak, fx, paymentFlow, highContrast, completePayment, replaceStack, accById } = useContext(AppContext);
  const [pin, setPin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const isBalanceCheck = mode === 'balance';
  const acc = accById(isBalanceCheck ? accountId : paymentFlow.accountId);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useAnnounce(`${t.enterPin}. ${nm(acc)}. ${t.pinPrivate} ${L('Practice PIN: any four digits. 0000 shows a wrong PIN.', 'अभ्यास पिन: कोई भी चार अंक। 0000 डालने पर गलत पिन का अनुभव होगा।', 'सराव पिन: कोणतेही चार अंक. 0000 टाकल्यास चुकीच्या पिनचा अनुभव येईल.')}`);

  const processTransaction = (finalPin) => {
    if (isBalanceCheck) {
      const ok = finalPin !== '0000';
      if (ok) fx.ok(); else fx.bad();
      replaceStack([{ view: 'home' }, { view: 'result', kind: 'balance', ok, reason: ok ? null : 'pin', accountId: acc.id }]);
      return;
    }
    const txn = completePayment(finalPin);
    if (txn.ok) fx.ok(); else fx.bad();
    replaceStack([{ view: 'home' }, { view: 'result', kind: 'pay', txn }]);
  };

  const handlePinNumpad = (num) => {
    if (pin.length >= 4 || isProcessing) return;
    const newPin = pin + num;
    setPin(newPin);
    fx.tap();
    // Crucial A11y: NEVER speak the digit
    speak(L(`${newPin.length} of 4 digits entered.`, `4 में से ${newPin.length} अंक डाले गए।`, `4 पैकी ${newPin.length} अंक टाकले.`));
    if (newPin.length === 4) {
      setIsProcessing(true);
      speak(t.processing);
      timer.current = setTimeout(() => processTransaction(newPin), 1600);
    }
  };
  const handleBackspace = () => {
    if (isProcessing || !pin) return;
    setPin(pin.slice(0, -1));
    fx.tap();
    speak(L('Digit deleted', 'एक अंक मिटाया', 'एक अंक खोडला'));
  };
  const keyHandler = useRef(); keyHandler.current = e => {
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); handlePinNumpad(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); handleBackspace(); }
  };
  useEffect(() => { const h = e => keyHandler.current(e); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);

  const key = `h-16 text-2xl font-bold rounded-xl transition-colors focus:outline-none focus-visible:ring-4 ${highContrast ? 'border-2 border-yellow-400 focus-visible:ring-white' : 'bg-gray-800 active:bg-gray-700 focus-visible:ring-blue-400'}`;
  return (
    <div className={`flex flex-col min-h-[calc(100dvh-8rem)] ${highContrast ? 'bg-black' : 'bg-gray-900 text-white'}`}>
      <HelperHeader title={t.enterPin} dark />
      <div className={`px-4 pb-4 border-b ${highContrast ? 'border-yellow-400' : 'border-gray-700'} flex items-center justify-between max-w-lg w-full mx-auto`}>
        <div className="flex flex-col min-w-0">
          <span className="text-sm opacity-70 truncate">{isBalanceCheck ? L('Balance check', 'बैलेंस चेक', 'बॅलन्स तपासणी') : L('To', 'किसे', 'कोणाला') + ': ' + nm(paymentFlow.payee)}</span>
          <span className="text-xl font-bold">{isBalanceCheck ? '₹ ---' : inr(paymentFlow.amount)}</span>
          <span className="text-sm opacity-70">{nm(acc)} XXXX {acc.ending}</span>
        </div>
        <div className="text-sm font-bold bg-white text-gray-900 px-2 py-1 rounded">UPI</div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {isProcessing ? (
          <div className="text-center animate-pulse" role="status">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-bold">{t.processing}</h2>
          </div>
        ) : (
          <>
            <p className="text-center opacity-80 mb-6">{t.pinPrivate}</p>
            <div className="flex gap-6 mb-4" aria-hidden="true">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-6 h-6 rounded-full border-2 ${highContrast ? 'border-yellow-400' : 'border-white'} ${pin.length > i ? (highContrast ? 'bg-yellow-400' : 'bg-white') : 'bg-transparent'}`}></div>
              ))}
            </div>
            <p className="sr-only" aria-live="polite">{L(`${pin.length} of 4 digits entered`, `4 में से ${pin.length} अंक`, `4 पैकी ${pin.length} अंक`)}</p>
            <p className="text-sm opacity-70 mb-8 text-center">{L('Practice PIN: any 4 digits. 0000 = wrong PIN.', 'अभ्यास पिन: कोई भी 4 अंक। 0000 = गलत पिन।', 'सराव पिन: कोणतेही 4 अंक. 0000 = चुकीचा पिन.')}</p>

            <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button key={num} type="button" onClick={() => handlePinNumpad(num.toString())} className={key} aria-label={String(num)}>{num}</button>
              ))}
              <div className="h-16"></div>
              <button type="button" onClick={() => handlePinNumpad('0')} className={key} aria-label="0">0</button>
              <button type="button" onClick={handleBackspace} aria-label={L('Delete', 'मिटाएँ', 'खोडा')} className={`h-16 text-xl font-bold rounded-xl flex items-center justify-center focus:outline-none focus-visible:ring-4 ${highContrast ? 'text-red-300 focus-visible:ring-white' : 'text-red-400 active:bg-gray-700 focus-visible:ring-blue-400'}`}>
                DEL
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// --- RESULT ---
const whenText = (d, L) => {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  const time = new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const day = days <= 0 ? L('Today', 'आज', 'आज') : days === 1 ? L('Yesterday', 'कल', 'काल') : L(`${days} days ago`, `${days} दिन पहले`, `${days} दिवसांपूर्वी`);
  return `${day}, ${time}`;
};

function useCopy() {
  const { speak, L } = useApp();
  const [shown, setShown] = useState('');
  const copy = text => {
    const ok = () => { setShown(''); speak(L('Copied.', 'कॉपी हो गया।', 'कॉपी झाले.')); };
    const no = () => { setShown(text); speak(L('Could not copy here. The text is shown on screen.', 'यहाँ कॉपी नहीं हो सका। पाठ स्क्रीन पर दिखाया गया है।', 'इथे कॉपी करता आले नाही. मजकूर स्क्रीनवर दाखवला आहे.')); };
    try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); }
  };
  return [copy, shown];
}
const receiptText = (txn) => `Awaaz Pay (practice) | ${txn.ok ? 'Paid' : 'FAILED'} ${inr(txn.amount)} to ${txn.who.name} | Ref ${txn.id} | ${new Date(txn.when).toLocaleString('en-IN')}`;

const ResultView = ({ kind, txn, ok: okParam, reason, accountId }) => {
  const { t, L, nm, sayAmt, accSay, goHome, replaceStack, highContrast, accById, setPaymentFlow, paymentFlow } = useContext(AppContext);
  const [copy, shown] = useCopy();
  const btn = usePrimaryBtn(), btn2 = useSecondaryBtn(), card = useCard();
  const isBalance = kind === 'balance', isReq = kind === 'request';
  const ok = isBalance ? okParam : txn.ok;
  const why = (r) => (r === 'pin' ? t.wrongPin : r === 'funds' ? t.insufficientFunds : '');
  const acc = isBalance ? accById(accountId) : null;

  let say;
  if (isBalance) say = ok ? `${accSay(acc)}. ${t.balanceIs} ${sayAmt(acc.balance)}.` : `${L('Could not check balance.', 'बैलेंस नहीं देख सके।', 'बॅलन्स तपासता आला नाही.')} ${why(reason)}`;
  else if (isReq) say = L(`Request sent. You asked ${nm(txn.who)} for ${sayAmt(txn.amount)}.`, `माँग भेज दी गई। आपने ${nm(txn.who)} से ${sayAmt(txn.amount)} माँगे।`, `मागणी पाठवली. तुम्ही ${nm(txn.who)} यांच्याकडे ${sayAmt(txn.amount)} मागितले.`);
  else say = ok ? `${t.success} ${L(`${sayAmt(txn.amount)} sent to ${nm(txn.who)}.`, `${nm(txn.who)} को ${sayAmt(txn.amount)} भेजे गए।`, `${nm(txn.who)} यांना ${sayAmt(txn.amount)} पाठवले.`)}`
    : `${t.failed}. ${why(txn.reason)} ${L('No money was taken.', 'कोई पैसा नहीं कटा।', 'कोणतेही पैसे गेले नाहीत.')}`;
  useAnnounce(say + ' ' + L('Press Done to go home.', 'होम पर जाने के लिए हो गया दबाएँ।', 'होमवर जाण्यासाठी झाले दाबा.'), 400);

  const h1 = useRef(null);
  useEffect(() => { try { h1.current && h1.current.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, []);

  const retry = () => {
    if (isBalance) { replaceStack([{ view: 'home' }, { view: 'balance' }, { view: 'pin', mode: 'balance', accountId }]); return; }
    setPaymentFlow({ ...paymentFlow });
    replaceStack([{ view: 'home' }, { view: 'review' }]);
  };

  return (
    <div className={`flex flex-col min-h-[calc(100dvh-8rem)] ${highContrast ? 'bg-black' : (ok ? 'bg-green-50' : 'bg-red-50')}`}>
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg w-full mx-auto">
        {ok ? (
          <CheckCircle size={100} className={`mb-6 ${highContrast ? 'text-yellow-400' : 'text-green-500'}`} />
        ) : (
          <XCircle size={100} className={`mb-6 ${highContrast ? 'text-red-400' : 'text-red-500'}`} />
        )}

        {isBalance ? (
          ok ? <>
            <h1 ref={h1} tabIndex="-1" className="text-xl font-bold mb-2 focus:outline-none">{t.balanceIs}</h1>
            <p className="text-4xl font-black mb-2">{inr(acc.balance)}</p>
            <p className="text-lg opacity-80 mb-8">{nm(acc)} XXXX {acc.ending}</p>
          </> : <>
            <h1 ref={h1} tabIndex="-1" className="text-3xl font-bold mb-2 focus:outline-none">{L('Balance not shown', 'बैलेंस नहीं दिखा', 'बॅलन्स दिसला नाही')}</h1>
            <p className={`font-bold mb-8 ${highContrast ? 'text-red-300' : 'text-red-600'}`}>{why(reason)}</p>
          </>
        ) : (
          <>
            <h1 ref={h1} tabIndex="-1" className="text-3xl font-bold mb-2 focus:outline-none">{isReq ? L('Request sent', 'माँग भेजी गई', 'मागणी पाठवली') : ok ? t.success : t.failed}</h1>
            <h2 className="text-4xl font-black mb-2">{inr(txn.amount)}</h2>
            <p className="text-lg font-medium opacity-80 mb-2">{isReq ? L('From', 'से', 'कडून') : L('To', 'को', 'ला')} {nm(txn.who)}</p>
            {!ok && <p className={`font-bold mb-2 ${highContrast ? 'text-red-300' : 'text-red-600'}`}>{why(txn.reason)} {L('No money was taken.', 'कोई पैसा नहीं कटा।', 'कोणतेही पैसे गेले नाहीत.')}</p>}
            <div className={`w-full p-4 rounded-2xl text-left space-y-1 mt-4 ${card}`}>
              <p className="flex justify-between gap-4"><span className="opacity-70">{L('Reference', 'संदर्भ संख्या', 'संदर्भ क्रमांक')}</span><b className="tabular-nums">{txn.id}</b></p>
              <p className="flex justify-between gap-4"><span className="opacity-70">{L('Time', 'समय', 'वेळ')}</span><b>{whenText(txn.when, L)}</b></p>
            </div>
          </>
        )}

        <div className="w-full space-y-3 mt-8">
          {!isBalance && !isReq && ok && <A11yButton onClick={() => copy(receiptText(txn))} label={t.copyReceipt} className={btn2}><Copy size={20} /> {t.copyReceipt}</A11yButton>}
          {shown && <p className="text-left text-sm select-all break-words p-3 rounded-xl border">{shown}</p>}
          {!ok && <A11yButton onClick={retry} label={t.tryAgain} className={btn2}><RotateCcw size={20} /> {t.tryAgain}</A11yButton>}
          <A11yButton onClick={goHome} label={L('Done. Return to Home', 'हो गया। होम पर जाएँ', 'झाले. होमवर जा')} className={btn}>{t.done}</A11yButton>
        </div>
      </div>
    </div>
  );
};

// --- HISTORY ---
const HistoryView = () => {
  const { t, L, nm, sayAmt, history, highContrast, navigate } = useContext(AppContext);
  const [filter, setFilter] = useState('all');
  const list = history.filter(x => filter === 'all' || x.dir === filter);
  const status = x => (x.dir === 'req' ? L('Requested', 'माँगे', 'मागितले') : !x.ok ? L('Failed', 'विफल', 'अयशस्वी') : x.dir === 'in' ? L('Received', 'मिले', 'मिळाले') : L('Paid', 'भेजे', 'पाठवले'));
  const txSay = x => `${status(x)}, ${nm(x.who)}, ${sayAmt(x.amount)}, ${whenText(x.when, L)}`;
  useAnnounce(`${t.history}. ${history.length} ${L('entries. The latest:', 'लेनदेन। सबसे नया:', 'व्यवहार. सर्वात नवीन:')} ${txSay(history[0])}.`);
  const chips = [['all', L('All', 'सभी', 'सर्व')], ['out', L('Paid', 'भेजे', 'पाठवले')], ['in', L('Received', 'मिले', 'मिळाले')], ['req', L('Requested', 'माँगे', 'मागितले')]];
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)] pb-20">
      <HelperHeader title={t.history} />
      <div className="px-4 flex gap-2 flex-wrap max-w-lg w-full mx-auto" role="group" aria-label={L('Filter', 'फ़िल्टर', 'फिल्टर')}>
        {chips.map(([k, label]) => (
          <A11yButton key={k} onClick={() => setFilter(k)} pressed={filter === k} label={label}
            className={`px-4 rounded-full font-bold ${filter === k ? (highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white') : (highContrast ? '' : 'bg-white shadow-sm')}`}>{label}</A11yButton>
        ))}
      </div>
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        {list.length === 0 && <p className="text-lg">{L('Nothing here yet.', 'यहाँ अभी कुछ नहीं।', 'इथे अजून काही नाही.')}</p>}
        {list.map((txn) => (
          <A11yButton key={txn.id} onClick={() => navigate('txn', { id: txn.id })} label={txSay(txn)}
            className={`w-full p-4 rounded-xl flex items-center justify-between gap-3 text-left ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
            <div className="flex items-center gap-4 min-w-0">
              <div className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center font-bold text-white ${!txn.ok ? 'bg-red-500' : txn.dir === 'in' ? 'bg-green-500' : txn.dir === 'req' ? 'bg-gray-500' : 'bg-blue-500'}`}>
                {(txn.who.initials || makeInitials(txn.who.name)).slice(0, 2)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold break-words">{nm(txn.who)}</h3>
                <p className="text-sm opacity-70">{whenText(txn.when, L)} • {status(txn)}</p>
              </div>
            </div>
            <div className={`text-lg font-bold whitespace-nowrap tabular-nums ${!txn.ok ? 'opacity-50 line-through' : ''}`}>
              {txn.dir === 'out' ? '-' : txn.dir === 'in' ? '+' : ''}{inr(txn.amount)}
            </div>
          </A11yButton>
        ))}
      </div>
    </div>
  );
};

const TxnView = ({ id }) => {
  const { t, L, nm, sayAmt, history, accById } = useApp();
  const txn = history.find(x => x.id === id) || history[0];
  const [copy, shown] = useCopy();
  const btn2 = useSecondaryBtn(), card = useCard();
  const acc = accById(txn.accountId);
  const status = txn.dir === 'req' ? L('Requested', 'माँगे', 'मागितले') : !txn.ok ? L('Failed', 'विफल', 'अयशस्वी') : txn.dir === 'in' ? L('Received', 'मिले', 'मिळाले') : L('Paid', 'भेजे', 'पाठवले');
  const why = txn.reason === 'pin' ? t.wrongPin : txn.reason === 'funds' ? t.insufficientFunds : '';
  useAnnounce(`${status}. ${nm(txn.who)}. ${sayAmt(txn.amount)}. ${whenText(txn.when, L)}. ${why}`);
  const Row = ({ k, v }) => <p className="flex justify-between gap-4 py-1"><span className="opacity-70">{k}</span><b className="text-right break-words min-w-0">{v}</b></p>;
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={L('Payment details', 'भुगतान का विवरण', 'पेमेंटचा तपशील')} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <div className={`p-6 rounded-3xl ${card}`}>
          <p className="font-bold">{status}</p>
          <p className="text-4xl font-black my-2">{inr(txn.amount)}</p>
          <Row k={txn.dir === 'in' || txn.dir === 'req' ? L('From', 'से', 'कडून') : L('To', 'को', 'ला')} v={nm(txn.who)} />
          {txn.label && <Row k={L('Type', 'प्रकार', 'प्रकार')} v={txn.label} />}
          {txn.dir !== 'req' && <Row k={L('Account', 'खाता', 'खाते')} v={`${nm(acc)} XXXX ${acc.ending}`} />}
          <Row k={L('Time', 'समय', 'वेळ')} v={whenText(txn.when, L)} />
          <Row k={L('Reference', 'संदर्भ संख्या', 'संदर्भ क्रमांक')} v={txn.id} />
          {txn.note && <Row k={t.addNote} v={txn.note} />}
          {why && <Row k={L('Reason', 'कारण', 'कारण')} v={why} />}
        </div>
        {txn.dir !== 'req' && <A11yButton onClick={() => copy(receiptText(txn))} label={t.copyReceipt} className={btn2}><Copy size={20} /> {t.copyReceipt}</A11yButton>}
        {shown && <p className="text-sm select-all break-words p-3 rounded-xl border">{shown}</p>}
      </div>
    </div>
  );
};

// --- BALANCE ---
const BalanceView = () => {
  const { t, L, nm, accounts, primaryId, navigate } = useApp();
  const card = useCard();
  useAnnounce(L(`Choose a bank account. You have ${accounts.length}. You will be asked for your PIN.`, `बैंक खाता चुनें। आपके ${accounts.length} खाते हैं। आपसे पिन माँगा जाएगा।`, `बँक खाते निवडा. तुमची ${accounts.length} खाती आहेत. तुम्हाला पिन विचारला जाईल.`));
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.checkBalance} />
      <div className="p-4 max-w-lg w-full mx-auto">
        <div className={`rounded-2xl overflow-hidden ${card}`}>
          {accounts.map((a, i) => (
            <ListRow key={a.id} icon={Landmark} label={nm(a)} sub={`XXXX ${a.ending}${a.id === primaryId ? ' · ' + L('Main account', 'मुख्य खाता', 'मुख्य खाते') : ''}`} last={i === accounts.length - 1}
              onClick={() => navigate('pin', { mode: 'balance', accountId: a.id })} />
          ))}
        </div>
      </div>
    </div>
  );
};

// --- REWARDS ---
const RewardsView = () => {
  const { t, L, sayAmt, rewards, setRewards, setAccounts, setHistory, primaryId, speak, fx, highContrast } = useApp();
  const unopened = rewards.filter(r => !r.open).length;
  const won = rewards.filter(r => r.open).reduce((s, r) => s + r.amount, 0);
  useAnnounce(L(`${unopened} scratch cards to open.`, `${unopened} स्क्रैच कार्ड खोलने बाकी हैं।`, `${unopened} स्क्रॅच कार्ड उघडायची आहेत.`));
  const open = r => {
    setRewards(rs => rs.map(x => (x.id === r.id ? { ...x, open: true } : x)));
    if (r.amount) {
      setAccounts(as => as.map(a => (a.id === primaryId ? { ...a, balance: round2(a.balance + r.amount) } : a)));
      setHistory(h => [{ id: newRef(), dir: 'in', who: REWARDS_PAYEE, amount: r.amount, when: new Date(), ok: true, accountId: primaryId, note: '' }, ...h]);
      fx.ok();
      speak(L(`You won ${sayAmt(r.amount)}. It is added to your main account.`, `आपने ${sayAmt(r.amount)} जीते। यह आपके मुख्य खाते में जुड़ गए।`, `तुम्ही ${sayAmt(r.amount)} जिंकले. ते तुमच्या मुख्य खात्यात जमा झाले.`));
    } else { fx.tap(); speak(L('Nothing this time. Better luck next time.', 'इस बार कुछ नहीं। अगली बार ज़रूर।', 'या वेळी काही नाही. पुढच्या वेळी नक्की.')); }
  };
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.rewards} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <p className="text-lg">{L('Total won', 'कुल जीते', 'एकूण जिंकले')}: <b>{inr(won)}</b></p>
        <div className="grid grid-cols-2 gap-3">
          {rewards.map((r, i) => (r.open ? (
            <div key={r.id} className={`p-4 rounded-2xl min-h-[8rem] flex flex-col items-center justify-center text-center gap-1 ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
              <Gift size={32} className={highContrast ? 'text-yellow-400' : 'text-green-600'} />
              <b className="text-xl">{r.amount ? inr(r.amount) : L('No win', 'कुछ नहीं', 'काही नाही')}</b>
              <span className="text-sm opacity-70">{L('Opened', 'खोला गया', 'उघडले')}</span>
            </div>
          ) : (
            <A11yButton key={r.id} onClick={() => open(r)} label={L(`Scratch card ${i + 1}. Press to open.`, `स्क्रैच कार्ड ${i + 1}। खोलने के लिए दबाएँ।`, `स्क्रॅच कार्ड ${i + 1}. उघडण्यासाठी दाबा.`)}
              className={`p-4 rounded-2xl min-h-[8rem] flex flex-col items-center justify-center gap-2 font-bold ${highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white shadow-md'}`}>
              <Gift size={32} /> {L('Tap to open', 'खोलने के लिए छुएँ', 'उघडण्यासाठी स्पर्श करा')}
            </A11yButton>
          )))}
        </div>
      </div>
    </div>
  );
};

// --- PROFILE ---
const ProfileView = () => {
  const { t, L, nm, accSay, accounts, primaryId, setPrimaryId, speak, highContrast } = useApp();
  const [copy, shown] = useCopy();
  const btn2 = useSecondaryBtn(), card = useCard();
  const qr = useMemo(() => qrDataUrl(payCode(ME), 6), []);
  const primary = accounts.find(a => a.id === primaryId);
  useAnnounce(L(`Your name is ${nm(ME)}. Your UPI ID is asha at awaaz. Your main account is ${accSay(primary)}. Others can scan your QR code to pay you.`,
    `आपका नाम ${nm(ME)} है। आपकी UPI ID asha at awaaz है। मुख्य खाता ${accSay(primary)} है। दूसरे आपका QR कोड स्कैन करके आपको पैसे भेज सकते हैं।`,
    `तुमचे नाव ${nm(ME)} आहे. तुमचा UPI ID asha at awaaz आहे. मुख्य खाते ${accSay(primary)} आहे. इतर तुमचा QR कोड स्कॅन करून तुम्हाला पैसे पाठवू शकतात.`));
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.myProfile} />
      <div className="p-4 space-y-6 max-w-lg w-full mx-auto">
        <div className={`p-6 rounded-3xl flex flex-col items-center text-center gap-2 ${card}`}>
          <Avatar who={{ ...ME, color: 'bg-blue-500' }} size="w-16 h-16" text="text-xl" />
          <p className="text-2xl font-bold">{nm(ME)}</p>
          <p className="opacity-80">{ME.upi} · +91 {fmtPhone(ME.phone)}</p>
          <img src={qr} alt={L('QR code to pay Asha Patil in this practice app', 'इस अभ्यास ऐप में आशा पाटिल को भुगतान करने का QR कोड', 'या सराव अ‍ॅपमध्ये आशा पाटील यांना पैसे देण्याचा QR कोड')} className="w-56 h-56 bg-white p-2 rounded-xl" style={{ imageRendering: 'pixelated' }} />
          <p className="text-sm opacity-70">{L('Works only inside Awaaz Pay practice.', 'सिर्फ़ आवाज़ पे अभ्यास में काम करता है।', 'फक्त आवाज पे सरावात चालतो.')}</p>
        </div>
        <A11yButton onClick={() => copy(ME.upi)} label={L('Copy my UPI ID', 'मेरी UPI ID कॉपी करें', 'माझा UPI ID कॉपी करा')} className={btn2}><Copy size={20} /> {L('Copy my UPI ID', 'मेरी UPI ID कॉपी करें', 'माझा UPI ID कॉपी करा')}</A11yButton>
        {shown && <p className="text-sm select-all p-3 rounded-xl border">{shown}</p>}
        <section>
          <h2 className="text-xl font-bold mb-3">{L('Bank accounts', 'बैंक खाते', 'बँक खाती')}</h2>
          <div className="space-y-2">
            {accounts.map(a => (
              <A11yButton key={a.id} pressed={a.id === primaryId} onClick={() => { setPrimaryId(a.id); speak(L(`Main account is now ${accSay(a)}.`, `अब मुख्य खाता ${accSay(a)} है।`, `आता मुख्य खाते ${accSay(a)} आहे.`)); }}
                label={`${nm(a)} XXXX ${a.ending}. ${a.id === primaryId ? L('Main account', 'मुख्य खाता', 'मुख्य खाते') : L('Press to make this the main account', 'इसे मुख्य खाता बनाने के लिए दबाएँ', 'हे मुख्य खाते करण्यासाठी दाबा')}`}
                className={`w-full flex items-center gap-3 p-4 rounded-xl text-left ${a.id === primaryId ? (highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white') : card}`}>
                <Landmark size={24} />
                <span className="flex-1"><b>{nm(a)}</b><span className="block text-sm opacity-80">XXXX {a.ending} · {a.id === primaryId ? L('Main account', 'मुख्य खाता', 'मुख्य खाते') : L('Tap to make main', 'मुख्य बनाने के लिए छुएँ', 'मुख्य करण्यासाठी स्पर्श करा')}</span></span>
                {a.id === primaryId && <CheckCircle size={24} />}
              </A11yButton>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

// --- LESSONS ---
const LessonsView = () => {
  const { t, L, pick, navigate } = useApp();
  const card = useCard();
  useAnnounce(L(`${t.lessons}. Six short lessons, and practice QR codes at the end.`, `${t.lessons}। छह छोटे पाठ, और आखिर में अभ्यास QR कोड।`, `${t.lessons}. सहा छोटे धडे, आणि शेवटी सराव QR कोड.`));
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.lessons} />
      <div className="p-4 space-y-6 max-w-lg w-full mx-auto">
        <div className={`rounded-2xl overflow-hidden ${card}`}>
          {LESSONS.map((ls, i) => (
            <ListRow key={ls.id} icon={ls.icon} label={`${i + 1}. ${pick(ls.title)}`} sub={L(`${ls.steps.length} steps`, `${ls.steps.length} चरण`, `${ls.steps.length} पायऱ्या`) + (ls.quiz ? L(' + quiz', ' + प्रश्न', ' + प्रश्न') : '')}
              onClick={() => navigate('lesson', { id: ls.id })} />
          ))}
          <ListRow icon={QrCode} label={L('Practice QR codes', 'अभ्यास QR कोड', 'सराव QR कोड')} sub={L('Show these on another screen and scan them', 'इन्हें दूसरी स्क्रीन पर खोलकर स्कैन करें', 'हे दुसऱ्या स्क्रीनवर उघडून स्कॅन करा')} onClick={() => navigate('qrcards')} last />
        </div>
      </div>
    </div>
  );
};

const LessonView = ({ id }) => {
  const { L, pick, speak, navigate, replaceStack, fx, setScreenSay, highContrast } = useApp();
  const ls = LESSONS.find(x => x.id === id) || LESSONS[0];
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState(null);
  const btn = usePrimaryBtn(), btn2 = useSecondaryBtn(), card = useCard();
  const total = ls.steps.length + (ls.quiz ? 1 : 0);
  const onQuiz = ls.quiz && step === ls.steps.length;
  const sayStep = s => {
    const text = s < ls.steps.length
      ? `${L('Step', 'चरण', 'पायरी')} ${s + 1} ${L('of', 'में से', 'पैकी')} ${total}. ${pick(ls.steps[s])}`
      : `${L('Question.', 'प्रश्न।', 'प्रश्न.')} ${pick(ls.quiz.q)} ${ls.quiz.options.map((o, i) => `${L('Option', 'विकल्प', 'पर्याय')} ${i + 1}: ${pick(o.text)}.`).join(' ')}`;
    setScreenSay(text); speak(text);
  };
  useEffect(() => { const tm = setTimeout(() => sayStep(0), 300); return () => clearTimeout(tm); /* eslint-disable-next-line */ }, []);
  const go = s => { setStep(s); setAnswer(null); fx.tap(); sayStep(s); };
  const choose = o => { setAnswer(o); if (o.ok) fx.ok(); else fx.bad(); speak(pick(o.why)); };
  const last = step === total - 1;
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={pick(ls.title)} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <p className="font-bold opacity-70">{L('Step', 'चरण', 'पायरी')} {step + 1} / {total}</p>
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length: total }).map((_, i) => <div key={i} className={`h-2 flex-1 rounded-full ${i <= step ? (highContrast ? 'bg-yellow-400' : 'bg-blue-600') : (highContrast ? 'border border-yellow-400' : 'bg-gray-200')}`}></div>)}
        </div>
        {!onQuiz ? (
          <div className={`p-6 rounded-3xl text-xl leading-relaxed ${card}`}>{pick(ls.steps[step])}</div>
        ) : (
          <div className="space-y-3">
            <div className={`p-6 rounded-3xl text-xl leading-relaxed ${card}`}>{pick(ls.quiz.q)}</div>
            {ls.quiz.options.map((o, i) => (
              <A11yButton key={i} onClick={() => choose(o)} label={pick(o.text)} pressed={answer === o}
                className={`w-full p-4 rounded-2xl text-left text-lg font-semibold ${answer === o ? (o.ok ? (highContrast ? 'bg-yellow-400 text-black' : 'bg-green-600 text-white') : (highContrast ? 'bg-black text-red-300' : 'bg-red-600 text-white')) : card}`}>
                {pick(o.text)}
              </A11yButton>
            ))}
            {answer && <p role="status" className={`p-4 rounded-2xl font-bold ${answer.ok ? (highContrast ? '' : 'bg-green-50 text-green-800') : (highContrast ? 'text-red-300' : 'bg-red-50 text-red-800')}`}>{pick(answer.why)}</p>}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <A11yButton onClick={() => go(step - 1)} disabled={step === 0} label={L('Previous step', 'पिछला चरण', 'मागची पायरी')} className={btn2}>{L('Previous', 'पिछला', 'मागे')}</A11yButton>
          {!last
            ? <A11yButton onClick={() => go(step + 1)} label={L('Next step', 'अगला चरण', 'पुढची पायरी')} className={btn}>{L('Next', 'अगला', 'पुढे')} <ChevronRight size={22} /></A11yButton>
            : ls.try
              ? <A11yButton onClick={() => replaceStack([{ view: 'home' }, { view: ls.try.view, ...(ls.try.params || {}) }])} label={L('Try it now', 'अभी आज़माएँ', 'आता करून पाहा')} className={btn}><Play size={20} /> {L('Try it', 'आज़माएँ', 'करून पाहा')}</A11yButton>
              : <A11yButton onClick={() => navigate('lessons')} label={L('Back to lessons', 'पाठों पर वापस', 'धड्यांकडे परत')} className={btn}>{L('Finish', 'पूरा', 'पूर्ण')}</A11yButton>}
        </div>
        <A11yButton onClick={() => sayStep(step)} label={L('Read this step again', 'यह चरण फिर से सुनें', 'ही पायरी पुन्हा ऐका')} className={btn2}><Volume2 size={20} /> {L('Read again', 'फिर से सुनें', 'पुन्हा ऐका')}</A11yButton>
      </div>
    </div>
  );
};

const QrCardsView = () => {
  const { L, nm, businesses, highContrast } = useApp();
  const cards = useMemo(() => [
    ...businesses.map(b => ({ who: b, code: payCode(b) })),
    { who: MOCK_BUSINESSES[2], code: payCode(MOCK_BUSINESSES[2], 60), amount: 60 },
  ].map(c => ({ ...c, src: qrDataUrl(c.code, 5) })), [businesses]);
  useAnnounce(L('Practice QR codes. Show this screen on another phone, open it on a computer, or print it. Then use Scan QR to scan one.', 'अभ्यास QR कोड। यह स्क्रीन दूसरे फ़ोन पर दिखाएँ, कंप्यूटर पर खोलें या प्रिंट करें। फिर QR स्कैन से किसी एक को स्कैन करें।', 'सराव QR कोड. ही स्क्रीन दुसऱ्या फोनवर दाखवा, संगणकावर उघडा किंवा प्रिंट करा. मग QR स्कॅन वापरून एक स्कॅन करा.'));
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={L('Practice QR codes', 'अभ्यास QR कोड', 'सराव QR कोड')} />
      <div className="p-4 space-y-4 max-w-lg w-full mx-auto">
        <p>{L('These codes only work inside Awaaz Pay. A real UPI app will not accept them.', 'ये कोड सिर्फ़ आवाज़ पे में काम करते हैं। असली UPI ऐप इन्हें नहीं लेगा।', 'हे कोड फक्त आवाज पे मध्ये चालतात. खरे UPI अ‍ॅप हे स्वीकारणार नाही.')}</p>
        <div className="grid grid-cols-2 gap-3">
          {cards.map((c, i) => (
            <figure key={i} className={`p-3 rounded-2xl flex flex-col items-center text-center gap-2 ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
              <img src={c.src} alt={L(`QR code for ${c.who.name}`, `${nm(c.who)} का QR कोड`, `${nm(c.who)} यांचा QR कोड`)} className="w-full max-w-[10rem] aspect-square bg-white p-1 rounded-lg" style={{ imageRendering: 'pixelated' }} />
              <figcaption className="font-bold text-sm">{nm(c.who)}{c.amount ? ` · ${inr(c.amount)}` : ''}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- QR SCANNER ---
function parsePayCode(text) {
  const raw = (text || '').trim();
  const m = raw.match(/^(upi|awaazpay):\/\/pay\?(.*)$/i);
  if (m) {
    try {
      const p = new URLSearchParams(m[2]);
      const pa = (p.get('pa') || '').toLowerCase();
      if (!pa) return null;
      return { pa, pn: p.get('pn') || '', am: p.get('am') ? parseFloat(p.get('am')) : null, real: m[1].toLowerCase() === 'upi' };
    } catch (e) { return null; }
  }
  if (/^[a-z0-9._-]{2,}@[a-z]{2,}$/i.test(raw)) return { pa: raw.toLowerCase(), pn: '', am: null };
  return null;
}
function loadImage(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; }); }
function decodeQR(img) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
  for (const max of [1000, 600, 1600]) {
    const s = Math.min(1, max / Math.max(W, H));
    const w = Math.max(1, Math.round(W * s)), h = Math.max(1, Math.round(H * s));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h);
    const r = jsQR(d.data, w, h, { inversionAttempts: 'attemptBoth' });
    if (r && r.data) return r.data;
  }
  return null;
}

const ScannerView = () => {
  const { t, L, nm, speak, fx, startPay, navigate, contacts, businesses, highContrast, setScreenSay } = useContext(AppContext);
  const camRef = useRef(null), galRef = useRef(null), timers = useRef([]);
  const videoRef = useRef(null), streamRef = useRef(null), loopRef = useRef(null), doneRef = useRef(false);
  const [mode, setMode] = useState('idle'); // idle | reading | notfound | notpay | sim | found
  const [cam, setCam] = useState('starting'); // starting | live | denied | unavailable | off
  const [torch, setTorch] = useState(false);
  const [torchAvail, setTorchAvail] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [msg, setMsg] = useState('');
  const say = m => { setMsg(m); speak(m); };

  const stopCamera = () => {
    if (loopRef.current) { clearInterval(loopRef.current.scan); clearInterval(loopRef.current.tick); clearInterval(loopRef.current.tips); loopRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach(tr => { try { tr.stop(); } catch (e) { /* ignore */ } }); streamRef.current = null; }
  };
  useEffect(() => () => { timers.current.forEach(clearTimeout); doneRef.current = true; stopCamera(); }, []);

  const handleText = text => {
    if (doneRef.current) return;
    const p = parsePayCode(text);
    if (!p) { setMode('notpay'); fx.bad(); say(L('This QR code is not a payment code. Ask the shopkeeper for their UPI QR code.', 'यह भुगतान वाला QR कोड नहीं है। दुकानदार से उनका UPI QR कोड माँगें।', 'हा पेमेंटचा QR कोड नाही. दुकानदाराकडे त्यांचा UPI QR कोड मागा.')); return false; }
    doneRef.current = true; stopCamera(); setMode('found');
    const known = [...contacts, ...businesses].find(x => x.upi === p.pa);
    const payee = known || makePayee(p.pn || p.pa, p.pa, { upi: p.pa });
    fx.ok();
    const realNote = p.real && !known ? ' ' + L('This is a real UPI code. This is practice, so no real money will be sent.', 'यह असली UPI कोड है। यह अभ्यास है, इसलिए असली पैसे नहीं जाएँगे।', 'हा खरा UPI कोड आहे. हा सराव आहे, त्यामुळे खरे पैसे जाणार नाहीत.') : '';
    say(`${t.qrFound} ${nm(payee)}.${realNote}`);
    const extra = { label: L('QR payment', 'QR भुगतान', 'QR पेमेंट') };
    if (p.am) Object.assign(extra, { amount: p.am, fixed: true });
    timers.current.push(setTimeout(() => startPay(payee, extra), realNote ? 4500 : 1500));
    return true;
  };

  // Live camera scanning (works in the installed app; the web preview falls back to photos)
  const startCamera = async () => {
    doneRef.current = false; setMode('idle');
    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) { setCam('unavailable'); announceFallback(); return; }
    setCam('starting');
    try {
      const stream = await md.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (doneRef.current) { stream.getTracks().forEach(tr => tr.stop()); return; }
      streamRef.current = stream;
      const v = videoRef.current; v.srcObject = stream; v.setAttribute('playsinline', ''); v.muted = true;
      try { await v.play(); } catch (e) { /* autoplay is allowed for muted video */ }
      const track = stream.getVideoTracks()[0];
      let caps = {}; try { caps = track.getCapabilities ? track.getCapabilities() : {}; } catch (e) { /* ignore */ }
      setTorchAvail(!!caps.torch);
      setCam('live');
      const intro = L('Camera is on. Point the back of the phone at the QR code, about one forearm away, and move slowly. Soft clicks mean I am looking. Two rising beeps mean the code is found.',
        'कैमरा चालू है। फ़ोन का पिछला हिस्सा QR कोड की ओर रखें, लगभग एक हाथ दूर, और धीरे-धीरे हिलाएँ। हल्की टिक-टिक का मतलब है मैं ढूँढ रहा हूँ। दो ऊँची बीप का मतलब है कोड मिल गया।',
        'कॅमेरा चालू आहे. फोनची मागची बाजू QR कोडकडे धरा, साधारण एक हात दूर, आणि हळू हलवा. हलकी टिक-टिक म्हणजे मी शोधत आहे. दोन चढत्या बीप म्हणजे कोड सापडला.');
      setScreenSay(intro); say(intro);
      runLoop(track);
    } catch (e) {
      const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setCam(denied ? 'denied' : 'unavailable');
      if (denied) {
        const m = L('Camera permission is off. To scan, allow the camera for Awaaz Pay in your phone Settings, under Apps. You can still use a saved photo or the practice scan.',
          'कैमरा की अनुमति बंद है। स्कैन करने के लिए फ़ोन की सेटिंग्स में, ऐप्स में जाकर, आवाज़ पे को कैमरा की अनुमति दें। आप सेव की गई फ़ोटो या अभ्यास स्कैन भी इस्तेमाल कर सकते हैं।',
          'कॅमेऱ्याची परवानगी बंद आहे. स्कॅन करण्यासाठी फोनच्या सेटिंग्जमध्ये, ॲप्समध्ये जाऊन, आवाज पे ला कॅमेऱ्याची परवानगी द्या. तुम्ही सेव्ह केलेला फोटो किंवा सराव स्कॅनही वापरू शकता.');
        setScreenSay(m); fx.bad(); say(m);
      } else announceFallback();
    }
  };
  const announceFallback = () => {
    const m = L('Press Take photo of QR. Your camera opens. Hold the phone about one forearm away from the code, keep it steady, and take the photo. Or press Practice scan to try without a camera.',
      'QR की फ़ोटो लें दबाएँ। कैमरा खुलेगा। फ़ोन को कोड से लगभग एक हाथ दूर रखें, स्थिर रखें और फ़ोटो लें। या बिना कैमरे के अभ्यास के लिए अभ्यास स्कैन दबाएँ।',
      'QR चा फोटो काढा दाबा. कॅमेरा उघडेल. फोन कोडपासून साधारण एक हात दूर धरा, स्थिर ठेवा आणि फोटो काढा. किंवा कॅमेऱ्याशिवाय सरावासाठी सराव स्कॅन दाबा.');
    setScreenSay(`${t.scanQR}. ${m}`); say(m);
  };

  const runLoop = track => {
    const v = videoRef.current;
    const big = document.createElement('canvas'), bctx = big.getContext('2d', { willReadFrequently: true });
    const small = document.createElement('canvas'); small.width = 32; small.height = 24;
    const sctx = small.getContext('2d', { willReadFrequently: true });
    let detector = null;
    try { if ('BarcodeDetector' in window) detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { detector = null; }
    let busy = false, frame = 0, darkCount = 0, lastDarkMsg = 0, torchOn = false, lastBad = '';
    const tips = [
      L('Keep the phone upright, screen facing you, about one forearm from the code.', 'फ़ोन सीधा रखें, स्क्रीन आपकी ओर, कोड से लगभग एक हाथ दूर।', 'फोन सरळ धरा, स्क्रीन तुमच्याकडे, कोडपासून साधारण एक हात दूर.'),
      L('Move the phone slowly from side to side.', 'फ़ोन को धीरे-धीरे दाएँ-बाएँ घुमाएँ।', 'फोन हळूहळू डावीकडे-उजवीकडे हलवा.'),
      L('Bring the phone a little closer, then slowly move it back.', 'फ़ोन थोड़ा पास लाएँ, फिर धीरे-धीरे पीछे ले जाएँ।', 'फोन थोडा जवळ आणा, मग हळूहळू मागे न्या.'),
      L('Ask the shopkeeper to point to where the code is.', 'दुकानदार से पूछें कि कोड कहाँ है।', 'दुकानदाराला कोड कुठे आहे ते विचारा.'),
    ];
    let tipIdx = 0;
    const scan = async () => {
      if (busy || doneRef.current || !v || v.readyState < 2) return;
      busy = true; frame++;
      try {
        // Light check every ~2 seconds
        if (frame % 10 === 0) {
          sctx.drawImage(v, 0, 0, 32, 24);
          const px = sctx.getImageData(0, 0, 32, 24).data; let sum = 0;
          for (let i = 0; i < px.length; i += 4) sum += px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
          const lum = sum / (px.length / 4);
          darkCount = lum < 40 ? darkCount + 1 : 0;
          if (darkCount >= 2 && Date.now() - lastDarkMsg > 15000) {
            lastDarkMsg = Date.now();
            if (!torchOn && track.getCapabilities && (track.getCapabilities() || {}).torch) {
              try { await track.applyConstraints({ advanced: [{ torch: true }] }); torchOn = true; setTorch(true); } catch (e) { /* ignore */ }
              speak(L('It is dark. I turned on the flashlight.', 'अंधेरा है। मैंने टॉर्च चालू कर दी।', 'अंधार आहे. मी टॉर्च चालू केली.'));
            } else if (!torchOn) speak(L('It is too dark. Move to a brighter place.', 'बहुत अंधेरा है। रोशनी वाली जगह पर जाएँ।', 'खूप अंधार आहे. उजेड असलेल्या ठिकाणी जा.'));
          }
        }
        let text = null;
        if (detector) {
          const codes = await detector.detect(v);
          if (codes && codes[0]) text = codes[0].rawValue;
        } else {
          const W = v.videoWidth, H = v.videoHeight, s = Math.min(1, 800 / Math.max(W, H));
          big.width = Math.round(W * s); big.height = Math.round(H * s);
          bctx.drawImage(v, 0, 0, big.width, big.height);
          const d = bctx.getImageData(0, 0, big.width, big.height);
          const r = jsQR(d.data, big.width, big.height, { inversionAttempts: 'dontInvert' });
          if (r && r.data) text = r.data;
        }
        if (text && text !== lastBad) { if (handleText(text) === false) lastBad = text; }
      } catch (e) { /* skip this frame */ }
      busy = false;
    };
    loopRef.current = {
      scan: setInterval(scan, 200),
      tick: setInterval(() => { if (!doneRef.current) fx.beep(1200); }, 1500),
      tips: setInterval(() => { if (!doneRef.current) { speak(tips[tipIdx % tips.length]); tipIdx++; } }, 9000),
    };
  };

  const toggleTorch = async () => {
    const tr = streamRef.current && streamRef.current.getVideoTracks()[0];
    if (!tr) return;
    try { await tr.applyConstraints({ advanced: [{ torch: !torch }] }); setTorch(!torch); speak(!torch ? L('Flashlight on', 'टॉर्च चालू', 'टॉर्च चालू') : L('Flashlight off', 'टॉर्च बंद', 'टॉर्च बंद')); } catch (e) { /* ignore */ }
  };

  useEffect(() => { const id = setTimeout(startCamera, 300); timers.current.push(id); /* eslint-disable-next-line */ }, []);

  const onFile = async e => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setMode('reading'); say(L('Reading the photo…', 'फ़ोटो पढ़ रहे हैं…', 'फोटो वाचत आहे…'));
    try {
      const url = URL.createObjectURL(file);
      const img = await loadImage(url);
      const text = decodeQR(img);
      URL.revokeObjectURL(url);
      if (text) handleText(text);
      else {
        setMode('notfound'); fx.bad();
        say(L('No QR code found in that photo. Hold the phone a little further away, keep it steady, make sure there is light, and try again.',
          'उस फ़ोटो में QR कोड नहीं मिला। फ़ोन थोड़ा और दूर रखें, स्थिर रखें, रोशनी हो, और फिर कोशिश करें।',
          'त्या फोटोत QR कोड सापडला नाही. फोन थोडा आणखी दूर धरा, स्थिर ठेवा, उजेड असू द्या, आणि पुन्हा प्रयत्न करा.'));
      }
    } catch (err) {
      setMode('notfound'); fx.bad();
      say(L('That photo could not be opened. Try taking it again.', 'वह फ़ोटो खुल नहीं सकी। फिर से फ़ोटो लें।', 'तो फोटो उघडता आला नाही. पुन्हा फोटो काढा.'));
    }
  };

  const practice = () => {
    stopCamera(); setCam('off'); doneRef.current = false;
    timers.current.forEach(clearTimeout); timers.current = [];
    setMode('sim'); setSimStep(0);
    const steps = [
      [0, L('Practice scan. Point the phone at the code. Beeps get faster as you get closer.', 'अभ्यास स्कैन। फ़ोन को कोड की ओर रखें। पास आने पर बीप तेज़ होगी।', 'सराव स्कॅन. फोन कोडकडे धरा. जवळ आल्यावर बीप वेगाने वाजेल.')],
      [3200, L('Move a little to the right.', 'थोड़ा दाईं ओर ले जाएँ।', 'थोडे उजवीकडे न्या.')],
      [5800, L('Move a little down.', 'थोड़ा नीचे ले जाएँ।', 'थोडे खाली न्या.')],
      [8200, L('Almost there. Hold steady.', 'बस हो गया। फ़ोन स्थिर रखें।', 'जवळ आले. फोन स्थिर ठेवा.')],
    ];
    steps.forEach(([ms, text], k) => {
      timers.current.push(setTimeout(() => {
        setSimStep(k); say(text);
        for (let b = 0; b < (k + 1) * 2; b++) timers.current.push(setTimeout(() => fx.beep(700 + k * 120), 1400 + b * (900 / (k + 1))));
      }, ms));
    });
    timers.current.push(setTimeout(() => { setSimStep(4); handleText(payCode(MOCK_BUSINESSES[0])); }, 10800));
  };

  const live = cam === 'live' || cam === 'starting';
  const pos = ['translate(-55%,-40%) scale(.6)', 'translate(-30%,-30%) scale(.7)', 'translate(-8%,-25%) scale(.8)', 'translate(0,0) scale(.9)', 'translate(0,0) scale(1)'][simStep];
  const btnBase = `w-full py-4 rounded-full text-xl font-bold flex justify-center items-center gap-2`;
  const primary = highContrast ? 'bg-yellow-400 text-black' : 'bg-blue-600 text-white';
  const secondary = highContrast ? 'bg-black text-yellow-400' : 'bg-gray-800 text-white';
  const heading = mode === 'found' ? t.qrFound
    : mode === 'reading' ? L('Reading…', 'पढ़ रहे हैं…', 'वाचत आहे…')
      : mode === 'sim' ? t.qrScanning
        : cam === 'live' ? t.qrScanning
          : cam === 'starting' ? L('Starting camera…', 'कैमरा चालू हो रहा है…', 'कॅमेरा सुरू होत आहे…')
            : mode === 'idle' ? L('Take a photo of the QR code', 'QR कोड की फ़ोटो लें', 'QR कोडचा फोटो काढा') : t.tryAgain;
  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)] bg-black text-white">
      <HelperHeader title={t.scanQR} dark />
      <div className="flex-1 flex flex-col items-center p-6 text-center max-w-lg w-full mx-auto">
        <div className={`w-72 h-72 max-w-full border-4 ${mode === 'found' ? 'border-yellow-400' : 'border-green-500'} rounded-xl relative overflow-hidden mb-6 shadow-[0_0_50px_rgba(34,197,94,0.3)]`} aria-hidden="true">
          <video ref={videoRef} muted playsInline autoPlay className={`absolute inset-0 w-full h-full object-cover ${cam === 'live' ? '' : 'hidden'}`}></video>
          {cam !== 'live' && <div className="absolute inset-0 bg-green-500 opacity-20 animate-pulse"></div>}
          {mode === 'sim' && <div className="absolute inset-6 bg-white rounded-md transition-transform duration-1000 motion-reduce:transition-none flex items-center justify-center" style={{ transform: pos }}>
            <QrCode size={150} className="text-black" strokeWidth={1.5} />
          </div>}
          {mode !== 'found' && <div className="w-full h-1 bg-green-400 absolute top-0 left-0 animate-[scan_2s_ease-in-out_infinite] motion-reduce:animate-none"></div>}
          {mode === 'found' && <div className="absolute inset-0 flex items-center justify-center bg-black/60"><CheckCircle size={96} className="text-yellow-400" /></div>}
        </div>
        <h2 className="text-2xl font-bold mb-2">{heading}</h2>
        <p className="text-gray-300 mb-6 min-h-[3rem]" aria-live="polite">{msg || L('Hold the phone about one forearm away from the code.', 'फ़ोन को कोड से लगभग एक हाथ दूर रखें।', 'फोन कोडपासून साधारण एक हात दूर धरा.')}</p>

        <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile} />
        <input ref={galRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile} />
        {mode !== 'found' && <div className="w-full space-y-3">
          {cam === 'live' && torchAvail && (
            <A11yButton onClick={toggleTorch} pressed={torch} label={torch ? L('Turn flashlight off', 'टॉर्च बंद करें', 'टॉर्च बंद करा') : L('Turn flashlight on', 'टॉर्च चालू करें', 'टॉर्च चालू करा')} className={`${btnBase} ${primary}`}>
              <Flashlight size={24} /> {torch ? L('Flashlight off', 'टॉर्च बंद', 'टॉर्च बंद') : L('Flashlight on', 'टॉर्च चालू', 'टॉर्च चालू')}
            </A11yButton>
          )}
          {!live && (cam === 'denied' || cam === 'off') && (
            <A11yButton onClick={startCamera} label={L('Start camera scanner', 'कैमरा स्कैनर चालू करें', 'कॅमेरा स्कॅनर सुरू करा')} className={`${btnBase} ${primary}`}>
              <ScanLine size={24} /> {L('Start camera scanner', 'कैमरा स्कैनर चालू करें', 'कॅमेरा स्कॅनर सुरू करा')}
            </A11yButton>
          )}
          {cam === 'unavailable' && (
            <A11yButton onClick={() => camRef.current && camRef.current.click()} label={L('Take photo of QR', 'QR की फ़ोटो लें', 'QR चा फोटो काढा')} className={`${btnBase} ${primary}`}>
              <Camera size={24} /> {L('Take photo of QR', 'QR की फ़ोटो लें', 'QR चा फोटो काढा')}
            </A11yButton>
          )}
          <A11yButton onClick={() => galRef.current && galRef.current.click()} label={L('Choose a saved photo', 'सेव की गई फ़ोटो चुनें', 'सेव्ह केलेला फोटो निवडा')} className={`${btnBase} ${secondary}`}>
            <ImageIcon size={24} /> {L('Choose a saved photo', 'सेव की गई फ़ोटो चुनें', 'सेव्ह केलेला फोटो निवडा')}
          </A11yButton>
          <A11yButton onClick={practice} label={L('Practice scan without a camera', 'बिना कैमरे के अभ्यास स्कैन', 'कॅमेऱ्याशिवाय सराव स्कॅन')} className={`${btnBase} ${secondary}`}>
            <Play size={24} /> {L('Practice scan', 'अभ्यास स्कैन', 'सराव स्कॅन')}
          </A11yButton>
          <A11yButton onClick={() => navigate('qrcards')} label={L('Show practice QR codes', 'अभ्यास QR कोड दिखाएँ', 'सराव QR कोड दाखवा')} className="w-full py-3 rounded-full font-bold underline">
            {L('Show practice QR codes', 'अभ्यास QR कोड दिखाएँ', 'सराव QR कोड दाखवा')}
          </A11yButton>
        </div>}
      </div>
      <style>{`
        @keyframes scan {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
      `}</style>
    </div>
  );
};

// --- VOICE COMMANDS ---
const toDigits = s => s.replace(/[०-९]/g, d => String('०१२३४५६७८९'.indexOf(d)));
function parseCommand(raw, people) {
  const s = toDigits(raw.toLowerCase()).replace(/(\d),(\d)/g, '$1$2');
  const num = s.match(/\d+(\.\d+)?/);
  let amount = num ? parseFloat(num[0]) : null;
  if (amount != null && /(thousand|hazaar|hazar|हज़ार|हजार)/.test(s) && amount < 1000) amount *= 1000;
  const who = people.find(p => {
    const en = p.name.toLowerCase().split(' ')[0], hi = p.hi.split(' ')[0], mr = p.mr.split(' ')[0];
    return s.includes(en) || s.includes(hi) || s.includes(mr);
  }) || null;
  const has = (...w) => w.some(x => s.includes(x));
  if (has('balance', 'बैलेंस', 'बैलन्स', 'बॅलन्स', 'शिल्लक', 'शेष')) return { type: 'balance' };
  if (has('history', 'transactions', 'इतिहास', 'लेनदेन', 'व्यवहार')) return { type: 'history' };
  if (has('scan', 'qr', 'स्कैन', 'स्कॅन', 'क्यूआर')) return { type: 'scan' };
  if (has('recharge', 'रिचार्ज')) return { type: 'recharge' };
  if (has('bill', 'बिल')) return { type: 'bills' };
  if (has('request', 'ask ', 'माँग', 'मांग', 'माग')) return { type: 'request', who, amount };
  if (has('reward', 'इनाम', 'बक्षी')) return { type: 'rewards' };
  if (has('setting', 'सेटिंग')) return { type: 'settings' };
  if (has('lesson', 'learn', 'पाठ', 'सीख', 'धडे', 'शिक')) return { type: 'lessons' };
  if (has('help', 'मदद', 'मदत')) return { type: 'help' };
  if (has('home', 'होम')) return { type: 'home' };
  if (who || has('pay', 'send', 'भेज', 'दें', 'दो', 'दीजिए', 'द्या', 'पाठव', 'भुगतान')) return { type: 'pay', who, amount };
  return { type: 'unknown' };
}

const VoiceView = () => {
  const { t, L, lang, speak, fx, startPay, navigate, replaceStack, setPaymentFlow, primaryId, contacts, businesses, highContrast } = useApp();
  const [listening, setListening] = useState(false);
  const [micOk, setMicOk] = useState(true);
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const recRef = useRef(null);
  const btn = usePrimaryBtn(), card = useCard();
  useEffect(() => () => { try { recRef.current && recRef.current.abort(); } catch (e) { /* ignore */ } if (isNative) nativeStopListening(); }, []);
  const examples = lang === 'hi' ? ['रमेश को 500 दें', 'बैलेंस चेक करें', 'सीता से 200 माँगें', 'मोबाइल रिचार्ज']
    : lang === 'mr' ? ['रमेशला 500 द्या', 'बॅलन्स तपासा', 'सीताकडे 200 मागा', 'मोबाइल रिचार्ज']
      : ['Pay Ramesh 500', 'Check balance', 'Request 200 from Sita', 'Mobile recharge'];
  useAnnounce(L('Press the big microphone button and speak, for example: Pay Ramesh 500. You can also type the command or pick an example below.',
    'बड़ा माइक बटन दबाएँ और बोलें, जैसे: रमेश को 500 दें। आप आदेश लिख भी सकते हैं या नीचे से कोई उदाहरण चुन सकते हैं।',
    'मोठे माइक बटण दाबा आणि बोला, उदा.: रमेशला 500 द्या. तुम्ही आदेश टाइपही करू शकता किंवा खालील उदाहरण निवडू शकता.'));

  const run = text => {
    setHeard(text);
    const c = parseCommand(text, [...contacts, ...businesses]);
    const okAmt = c.amount && c.amount > 0 && c.amount <= 100000;
    switch (c.type) {
      case 'balance': navigate('balance'); break;
      case 'history': navigate('history'); break;
      case 'scan': navigate('scanner'); break;
      case 'recharge': navigate('recharge'); break;
      case 'bills': navigate('bills'); break;
      case 'rewards': navigate('rewards'); break;
      case 'settings': navigate('settings'); break;
      case 'lessons': navigate('lessons'); break;
      case 'home': replaceStack([{ view: 'home' }]); break;
      case 'request':
        if (!c.who) { navigate('contacts', { mode: 'request' }); break; }
        setPaymentFlow({ type: 'request', payee: c.who, amount: okAmt ? String(c.amount) : '', note: '', accountId: primaryId });
        navigate('amount'); break;
      case 'pay':
        if (!c.who) { speak(L('Who do you want to pay? Choose from the list.', 'किसे भुगतान करना है? सूची से चुनें।', 'कोणाला पैसे द्यायचे? यादीतून निवडा.')); navigate('contacts', { mode: 'pay' }); break; }
        startPay(c.who, okAmt ? { amount: c.amount, label: L('Voice payment', 'बोलकर भुगतान', 'बोलून पेमेंट') } : {}); break;
      case 'help':
        speak(L('You can say: ', 'आप बोल सकते हैं: ', 'तुम्ही म्हणू शकता: ') + examples.join(', ') + '.'); break;
      default:
        fx.bad();
        speak(L(`Sorry, I did not understand "${text}". Try: Pay Ramesh 500.`, `माफ़ कीजिए, "${text}" समझ नहीं आया। कहें: रमेश को 500 दें।`, `माफ करा, "${text}" समजले नाही. म्हणा: रमेशला 500 द्या.`));
    }
  };

  const listenNative = async () => {
    nativeStopSpeech(); fx.beep(880); setListening(true);
    try {
      const matches = await nativeListen(lang);
      setListening(false);
      if (!matches.length) { speak(L('I did not hear anything. Press the microphone and try again.', 'कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलें।', 'काही ऐकू आले नाही. माइक दाबून पुन्हा बोला.')); return; }
      const all = [...contacts, ...businesses];
      run(matches.find(m => parseCommand(m, all).type !== 'unknown') || matches[0]);
    } catch (e) {
      setListening(false);
      if (e && e.code === 'denied') {
        setMicOk(false); fx.bad();
        speak(L('Microphone permission is off. Allow the microphone for Awaaz Pay in your phone Settings, under Apps. You can still type a command.', 'माइक की अनुमति बंद है। फ़ोन की सेटिंग्स में, ऐप्स में जाकर, आवाज़ पे को माइक की अनुमति दें। आप आदेश लिख भी सकते हैं।', 'माइकची परवानगी बंद आहे. फोनच्या सेटिंग्जमध्ये, ॲप्समध्ये जाऊन, आवाज पे ला माइकची परवानगी द्या. तुम्ही आदेश टाइपही करू शकता.'));
      } else if (e && e.code === 'unavailable') {
        setMicOk(false); fx.bad();
        speak(L('Voice typing is not available on this phone. Install or turn on the Google app, or type the command below.', 'इस फ़ोन पर आवाज़ से लिखना उपलब्ध नहीं है। Google ऐप इंस्टॉल या चालू करें, या नीचे आदेश लिखें।', 'या फोनवर आवाजाने लिहिणे उपलब्ध नाही. Google ॲप इंस्टॉल किंवा चालू करा, किंवा खाली आदेश टाइप करा.'));
      } else speak(L('I did not catch that. Press the microphone and try again.', 'समझ नहीं आया। माइक दबाकर फिर बोलें।', 'समजले नाही. माइक दाबून पुन्हा बोला.'));
    }
  };

  const listen = () => {
    if (isNative) { if (listening) { nativeStopListening(); setListening(false); } else listenNative(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const unavailable = () => {
      setMicOk(false); setListening(false); fx.bad();
      speak(L('The microphone is not available here. Type the command in the box below, or pick an example.', 'यहाँ माइक उपलब्ध नहीं है। नीचे बॉक्स में आदेश लिखें, या कोई उदाहरण चुनें।', 'इथे माइक उपलब्ध नाही. खालच्या बॉक्समध्ये आदेश टाका, किंवा उदाहरण निवडा.'));
    };
    if (!SR) { unavailable(); return; }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      const r = new SR(); recRef.current = r;
      r.lang = lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'mr-IN';
      r.interimResults = false; r.maxAlternatives = 1;
      r.onresult = e => { const text = e.results[0][0].transcript; setListening(false); run(text); };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) unavailable(); else { setListening(false); speak(L('I did not hear anything. Press the microphone and try again.', 'कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलें।', 'काही ऐकू आले नाही. माइक दाबून पुन्हा बोला.')); } };
      r.onend = () => setListening(false);
      fx.beep(880);
      r.start(); setListening(true);
    } catch (e) { unavailable(); }
  };

  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)]">
      <HelperHeader title={t.speakCommand} />
      <div className="p-4 space-y-6 max-w-lg w-full mx-auto">
        <div className="flex flex-col items-center gap-4 pt-2">
          <button type="button" onClick={listen} aria-label={listening ? L('Listening', 'सुन रहे हैं', 'ऐकत आहे') : L('Press and speak a command', 'दबाएँ और आदेश बोलें', 'दाबा आणि आदेश बोला')}
            className={`w-40 h-40 rounded-full flex items-center justify-center shadow-lg focus:outline-none focus-visible:ring-4 ${listening ? 'animate-pulse' : ''} ${highContrast ? 'bg-yellow-400 text-black focus-visible:ring-white' : listening ? 'bg-red-500 text-white focus-visible:ring-red-200' : 'bg-blue-600 text-white focus-visible:ring-blue-300'}`}>
            <Mic size={72} />
          </button>
          <p className="text-lg font-bold text-center" aria-live="polite">{listening ? t.voiceCommandPrompt : micOk ? L('Press the microphone and speak', 'माइक दबाएँ और बोलें', 'माइक दाबा आणि बोला') : L('Microphone not available. Type or pick an example.', 'माइक उपलब्ध नहीं। लिखें या उदाहरण चुनें।', 'माइक उपलब्ध नाही. टाइप करा किंवा उदाहरण निवडा.')}</p>
          {heard && <p className={`p-3 rounded-xl w-full text-center ${card}`}>{L('Heard', 'सुना', 'ऐकले')}: “{heard}”</p>}
        </div>
        <form onSubmit={e => { e.preventDefault(); if (typed.trim()) run(typed.trim()); }} className="space-y-3">
          <Field id="voice-typed" label={L('Or type what you would say', 'या जो बोलना है वह लिखें', 'किंवा जे बोलायचे ते टाइप करा')} value={typed} onChange={setTyped} />
          <A11yButton type="submit" label={L('Run command', 'आदेश चलाएँ', 'आदेश चालवा')} className={btn}>{L('Go', 'चलाएँ', 'चालवा')} <ChevronRight size={24} /></A11yButton>
        </form>
        <section>
          <h2 className="text-xl font-bold mb-3">{L('Examples', 'उदाहरण', 'उदाहरणे')}</h2>
          <div className="flex flex-wrap gap-2">
            {examples.map(x => <A11yButton key={x} onClick={() => run(x)} label={x} className={`px-4 rounded-full font-semibold ${highContrast ? '' : 'bg-white shadow-sm'}`}>{x}</A11yButton>)}
          </div>
        </section>
      </div>
    </div>
  );
};

// --- SETTINGS ---
const VoiceCheck = () => {
  const { L, lang } = useApp();
  const btn2 = useSecondaryBtn();
  const [ok, setOk] = useState(true);
  useEffect(() => { let live = true; if (isNative) hasVoiceFor(lang).then(v => { if (live) setOk(v); }).catch(() => {}); return () => { live = false; }; }, [lang]);
  if (!isNative || ok) return null;
  return (
    <div className="mt-3 space-y-2">
      <p className="font-semibold">{L('This phone has no voice installed for this language.', 'इस फ़ोन में इस भाषा की आवाज़ इंस्टॉल नहीं है।', 'या फोनमध्ये या भाषेचा आवाज इंस्टॉल नाही.')}</p>
      <A11yButton onClick={openVoiceInstall} label={L('Install voice', 'आवाज़ इंस्टॉल करें', 'आवाज इंस्टॉल करा')} className={btn2}>{L('Install voice', 'आवाज़ इंस्टॉल करें', 'आवाज इंस्टॉल करा')}</A11yButton>
    </div>
  );
};

const SettingsView = () => {
  const {
    t, L, lang, setLang, speak,
    highContrast, setHighContrast,
    textSize, setTextSize,
    tapToHear, setTapToHear,
    ttsEnabled, setTtsEnabled, rate, setRate, vibration, setVibration, sounds, setSounds, resetPractice, fx
  } = useContext(AppContext);
  const btn2 = useSecondaryBtn();
  const [confirmReset, setConfirmReset] = useState(false);
  useAnnounce(L('Settings. Spoken guidance, tap once to hear, high contrast, vibration, sounds, language, text size and speaking speed.', 'सेटिंग्स। बोलकर मार्गदर्शन, एक बार छूकर सुनें, हाई कंट्रास्ट, कंपन, आवाज़ें, भाषा, अक्षर का आकार और बोलने की गति।', 'सेटिंग्ज. बोलून मार्गदर्शन, एकदा स्पर्श करून ऐका, हाय कॉन्ट्रास्ट, कंपन, आवाज, भाषा, अक्षरांचा आकार आणि बोलण्याचा वेग.'));

  const Toggle = ({ label, state, setState, description }) => (
    <div className={`p-4 mb-4 rounded-xl flex items-center justify-between gap-4 ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`}>
      <div className="min-w-0">
        <h3 className="font-bold text-lg">{label}</h3>
        <p className="text-sm opacity-70">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => { setState(!state); fx.tap(); speak(`${label}: ${!state ? L('on', 'चालू', 'चालू') : L('off', 'बंद', 'बंद')}`, true); }}
        className={`w-14 h-8 shrink-0 rounded-full relative transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500 ${state ? 'bg-blue-600' : 'bg-gray-300'} ${highContrast && state ? '!bg-yellow-400' : ''}`}
        role="switch"
        aria-checked={state}
        aria-label={label}
      >
        <div className={`w-6 h-6 rounded-full bg-white absolute top-1 transition-all ${state ? 'right-1' : 'left-1'} ${highContrast && state ? '!bg-black' : ''}`}></div>
      </button>
    </div>
  );
  const box = `p-4 mb-4 rounded-xl ${highContrast ? 'border-2 border-yellow-400' : 'bg-white shadow-sm'}`;

  return (
    <div className="flex flex-col min-h-[calc(100dvh-8rem)] pb-20">
      <HelperHeader title={t.settings} />
      <div className="p-4 max-w-lg w-full mx-auto">
        <h2 className="text-xl font-bold mb-4 mt-2">{L('Accessibility', 'सुलभता', 'सुलभता')}</h2>
        <Toggle label={L('Spoken Guidance (TTS)', 'बोलकर मार्गदर्शन', 'बोलून मार्गदर्शन')} description={L('Read screens and actions aloud. Turn off if you use TalkBack or VoiceOver.', 'स्क्रीन और बटन पढ़कर सुनाएँ। TalkBack या VoiceOver चलाते हों तो बंद करें।', 'स्क्रीन आणि बटणे वाचून दाखवा. TalkBack किंवा VoiceOver वापरत असाल तर बंद करा.')} state={ttsEnabled} setState={setTtsEnabled} />
        <Toggle label={L('Tap once to hear', 'एक बार छूकर सुनें', 'एकदा स्पर्श करून ऐका')} description={L('First tap reads button, second tap activates.', 'पहली बार छूने पर बटन पढ़ा जाता है, दूसरी बार दबता है।', 'पहिल्या स्पर्शाला बटण वाचले जाते, दुसऱ्याला दाबले जाते.')} state={tapToHear} setState={setTapToHear} />
        <Toggle label={L('High Contrast Mode', 'हाई कंट्रास्ट मोड', 'हाय कॉन्ट्रास्ट मोड')} description={L('Black and yellow theme for low vision.', 'कम दृष्टि के लिए काला और पीला रंग।', 'कमी दृष्टीसाठी काळा आणि पिवळा रंग.')} state={highContrast} setState={setHighContrast} />
        <Toggle label={L('Vibration', 'कंपन', 'कंपन')} description={L('Different buzz for success and failure.', 'सफलता और विफलता पर अलग कंपन।', 'यश आणि अपयशाला वेगळे कंपन.')} state={vibration} setState={setVibration} />
        <Toggle label={L('Sounds', 'आवाज़ें', 'आवाज')} description={L('Two rising notes for success, one low note for failure.', 'सफलता पर दो ऊँचे सुर, विफलता पर एक भारी सुर।', 'यशासाठी दोन चढते सूर, अपयशासाठी एक खालचा सूर.')} state={sounds} setState={setSounds} />

        <h2 className="text-xl font-bold mb-4 mt-6">{L('Display & Language', 'डिस्प्ले और भाषा', 'डिस्प्ले आणि भाषा')}</h2>
        <div className={box}>
          <Select id="set-lang" label={L('Language', 'भाषा', 'भाषा')} value={lang} onChange={setLang}
            options={[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिंदी (Hindi)' }, { value: 'mr', label: 'मराठी (Marathi)' }]} />
        </div>
        <div className={box}>
          <Select id="set-size" label={L('Text Size', 'अक्षर का आकार', 'अक्षरांचा आकार')} value={textSize} onChange={v => { setTextSize(v); fx.tap(); }}
            options={[{ value: 'text-sm', label: L('Small', 'छोटा', 'लहान') }, { value: 'text-base', label: L('Normal', 'सामान्य', 'सामान्य') }, { value: 'text-lg', label: L('Large', 'बड़ा', 'मोठा') }, { value: 'text-xl', label: L('Extra Large', 'बहुत बड़ा', 'खूप मोठा') }]} />
        </div>
        <div className={box}>
          <Select id="set-rate" label={L('Speaking speed', 'बोलने की गति', 'बोलण्याचा वेग')} value={String(rate)} onChange={v => setRate(parseFloat(v))}
            options={[{ value: '0.75', label: L('Slow', 'धीमी', 'हळू') }, { value: '1', label: L('Normal', 'सामान्य', 'सामान्य') }, { value: '1.3', label: L('Fast', 'तेज़', 'जलद') }]} />
          <div className="mt-3">
            <A11yButton onClick={() => speak(L('This is how Awaaz Pay sounds.', 'आवाज़ पे ऐसा सुनाई देता है।', 'आवाज पे असे ऐकू येते.'), true)} label={L('Test the voice', 'आवाज़ सुनकर देखें', 'आवाज ऐकून पाहा')} className={btn2}><Volume2 size={20} /> {L('Test the voice', 'आवाज़ सुनकर देखें', 'आवाज ऐकून पाहा')}</A11yButton>
          </div>
          <VoiceCheck />
        </div>

        <h2 className="text-xl font-bold mb-4 mt-6">{L('Practice data', 'अभ्यास डेटा', 'सराव डेटा')}</h2>
        {!confirmReset
          ? <A11yButton onClick={() => { setConfirmReset(true); speak(L('Reset all balances and history to the start? Press Yes, reset to confirm.', 'सभी बैलेंस और इतिहास शुरू जैसा कर दें? पक्का करने के लिए हाँ, रीसेट करें दबाएँ।', 'सर्व बॅलन्स आणि इतिहास सुरुवातीसारखा करायचा? खात्रीसाठी हो, रीसेट करा दाबा.')); }} label={L('Reset practice money and history', 'अभ्यास पैसे और इतिहास रीसेट करें', 'सराव पैसे आणि इतिहास रीसेट करा')} className={btn2}><RotateCcw size={20} /> {L('Reset practice data', 'अभ्यास डेटा रीसेट करें', 'सराव डेटा रीसेट करा')}</A11yButton>
          : <div className="grid grid-cols-2 gap-3">
            <A11yButton onClick={() => { resetPractice(); setConfirmReset(false); fx.ok(); speak(L('Practice data reset.', 'अभ्यास डेटा रीसेट हो गया।', 'सराव डेटा रीसेट झाला.')); }} label={L('Yes, reset', 'हाँ, रीसेट करें', 'हो, रीसेट करा')} className={`py-4 rounded-full font-bold ${highContrast ? 'bg-yellow-400 text-black' : 'bg-red-600 text-white'}`}>{L('Yes, reset', 'हाँ, रीसेट करें', 'हो, रीसेट करा')}</A11yButton>
            <A11yButton onClick={() => setConfirmReset(false)} label={L('Cancel', 'रद्द करें', 'रद्द करा')} className={btn2}>{L('Cancel', 'रद्द करें', 'रद्द करा')}</A11yButton>
          </div>}
      </div>
    </div>
  );
};

const VIEWS = {
  home: HomeView, contacts: ContactsView, phone: PhoneView, upi: UpiView, bank: BankView, self: SelfView,
  bills: BillsView, billform: BillFormView, recharge: RechargeView,
  scanner: ScannerView, amount: AmountView, review: ReviewView, pin: PinView, result: ResultView,
  history: HistoryView, txn: TxnView, balance: BalanceView, rewards: RewardsView, profile: ProfileView,
  lessons: LessonsView, lesson: LessonView, qrcards: QrCardsView, voice: VoiceView, settings: SettingsView,
};

const AppRouter = () => {
  const { current, stack, started, back } = useContext(AppContext);
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') back(); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [back]);
  useEffect(() => { window.scrollTo(0, 0); }, [stack.length, current.view]);
  if (!started) return <StartView />;
  const View = VIEWS[current.view] || HomeView;
  return <View key={stack.length + ':' + current.view} {...current} />;
};

export default function AwaazPaySimulator() {
  return (
    <AppProvider>
      <TopBanner />
      <AppRouter />
      <CaptionBar />
    </AppProvider>
  );
}

const rootEl = document.getElementById('root');
if (rootEl) createRoot(rootEl).render(<AwaazPaySimulator />);
if (typeof window !== 'undefined') window.__awaazReady = true;
