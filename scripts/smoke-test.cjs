const { JSDOM } = require('jsdom');
const fs = require('fs');
const html = '<!doctype html><html><head></head><body>' + fs.readFileSync('dist/awaaz-pay.html', 'utf8') + '</body></html>';
const errors = [];
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://x.test/',
  beforeParse(w) {
    w.speechSynthesis = { speak() {}, cancel() {}, getVoices: () => [] };
    w.SpeechSynthesisUtterance = function (t) { this.text = t; };
    w.navigator.vibrate = () => true;
    w.scrollTo = () => {};
    w.HTMLCanvasElement.prototype.getContext = () => null;
    w.addEventListener('error', e => errors.push(e.message));
  } });
const w = dom.window, d = w.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cap = () => (d.querySelector('[aria-live="polite"]') || {}).textContent;
const h1 = () => [...d.querySelectorAll('h1')].map(x => x.textContent).join(' | ');
async function click(label) {
  const els = [...d.querySelectorAll('button')];
  const el = els.find(b => b.getAttribute('aria-label') === label) || els.find(b => (b.getAttribute('aria-label') || '').startsWith(label)) || els.find(b => b.textContent.trim() === label) || els.find(b => b.textContent.trim().startsWith(label));
  if (!el) throw new Error('No button: ' + label + ' on ' + h1());
  el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(60);
}
function type(id, v) { const el = d.getElementById(id); const setter = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value').set; setter.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); }
async function submit() { d.querySelector('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(60); }
(async () => {
  await sleep(300);
  await click('English'); await sleep(700); console.log('HOME:', cap().slice(0, 90));
  // pay contact
  await click('Pay Ramesh Kumar'); console.log('1', h1());
  for (const k of ['5', '0', '0']) await click(k);
  await click('Next step'); console.log('2', h1(), '|', cap().slice(0, 60));
  await sleep(400); console.log('  review say:', cap().slice(0, 120));
  await click('Confirm and enter PIN'); console.log('3', h1());
  for (const k of ['1', '2', '3', '4']) await click(k);
  await sleep(1900); console.log('4', h1(), '|', cap().slice(0, 80));
  await click('Done. Return to Home');
  // wrong PIN via balance
  await click('Check Balance'); await click('Sahyadri Bank'); for (const k of ['0','0','0','0']) await click(k); await sleep(1900); console.log('5', h1());
  await click('Done. Return to Home');
  await click('Check Balance'); await click('Sahyadri Bank'); for (const k of ['1','1','1','1']) await click(k); await sleep(1900); console.log('6', h1(), d.querySelector('.text-4xl').textContent);
  await click('Done. Return to Home');
  // UPI
  await click('Pay UPI ID'); type('pay-upi', 'sanjeevani@awaaz'); await submit(); await sleep(50); console.log('7', cap().slice(0, 70));
  await click('Yes, pay'); console.log('  ', h1());
  await click('Home'.length ? 'Start over' : '');
  // phone
  await click('Pay Phone'); type('pay-phone', '98765 43212'); await submit(); console.log('8', h1(), d.querySelector('h2').textContent);
  await click('Start over');
  // bank
  await click('Bank Transfer'); type('bank-name','Kiran More'); type('bank-acc','123456789012'); type('bank-acc2','123456789012'); type('bank-ifsc','SAHY0001234'); await submit(); console.log('9', h1(), d.querySelector('h2').textContent);
  await click('Start over');
  // self + insufficient
  await click('Self Transfer'); await click('Continue'); console.log('10', h1());
  for (const k of ['9','9','9','9','9']) await click(k); await click('Next step'); await click('Confirm and enter PIN'); for (const k of ['1','2','3','4']) await click(k); await sleep(1900); console.log('   ', h1(), '|', cap().slice(0,80));
  await click('Done. Return to Home');
  // bills
  await click('Bills & Recharges'); await click('Electricity'); type('bill-consumer','12345678'); await submit(); await click('Pay bill'); console.log('11', h1());
  await click('Start over');
  await click('Bills & Recharges'); await click('Mobile Recharge'); await submit(); await click('199 Rupees'); console.log('12', h1());
  await click('Start over');
  // request money
  await click('Request Money'); await click('Sita Sharma'); for (const k of ['2','0','0']) await click(k); await click('Send request'); console.log('13', h1());
  await click('Done. Return to Home');
  // incoming request pay
  await click('Pay Sita Sharma 350'); console.log('14', h1());
  await click('Start over');
  // voice typed
  await click('Speak a Command'); await click('Press and speak'); await sleep(50); console.log('15', cap().slice(0,60));
  await click('Pay Ramesh 500'); console.log('   ', h1());
  await click('Start over');
  await click('Speak a Command'); type('voice-typed','check balance'); await submit(); console.log('16', h1());
  await click('Start over');
  // history, rewards, profile, lessons, qr, settings
  await click('Transaction History'); console.log('17', h1(), d.querySelectorAll('button[aria-label*="Rupees"]').length);
  await click('Paid, Ramesh'); console.log('   ', h1()); await click('Start over');
  await click('Rewards'); await click('Scratch card 1'); console.log('18', cap()); await click('Start over');
  await click('My QR & Profile'); console.log('19', h1(), !!d.querySelector('img[src^="data:image/gif"]')); await click('Start over');
  await click('Guided Lessons'); await click('5. Stay safe'); await click('Next step'); await click('Next step'); await click('Next step'); await click('Refuse and do not enter my PIN'); console.log('20', cap()); await click('Start over');
  await click('Scan QR'); await click('Show practice QR codes'); console.log('21', h1(), d.querySelectorAll('figure img').length); await click('Start over');
  await click('Settings'); await click('High Contrast Mode'); console.log('22', d.querySelector('.min-h-screen').className.slice(0,60));
  const sel = d.getElementById('set-lang'); sel.value='hi'; sel.dispatchEvent(new w.Event('change',{bubbles:true})); await sleep(400); console.log('23', h1(), cap().slice(0,60));
  await click('शुरू से शुरू करें'); await sleep(600); console.log('24 hi home:', cap().slice(0,80));
  console.log('ERRORS', errors);
  process.exit(0);
})().catch(e => { console.log('FAIL', e.message, errors); process.exit(1); });
