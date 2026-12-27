// Let’s Play streams only production traffic. Keep LINE usable if analytics is blocked.
const measurementId = 'G-M38VJF22J2';
window.dataLayer = window.dataLayer || [];
function gtag(){ window.dataLayer.push(arguments); }
if (location.origin === 'https://playtt.tw' && navigator.globalPrivacyControl !== true) {
  gtag('js', new Date());
  gtag('config', measurementId, {
    page_location: location.origin + location.pathname,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
}

// Keep branch links functional without JS. A click signals interest, not a booking.
const stores = new Map([['https://lin.ee/330apKT','luzhou'],['https://lin.ee/oS2hbAb','linkou']]);
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  const branch = stores.get(link?.href);
  if (!branch) return;
  const placement = link.closest('.lp-trial-nav') ? 'mobile_bar' :
    link.closest('footer') ? 'footer' : link.closest('header') ? 'header' : 'content';
  gtag('event','line_contact_click',{send_to:measurementId,branch,placement,page_path:location.pathname});
});
const links = [...stores.keys()].map(url => document.querySelector('a[href="'+url+'"]'));
if (links.every(Boolean)) {
  const bar = document.createElement('nav');
  bar.className = 'lp-trial-nav';
  bar.setAttribute('aria-label','分店 LINE 免費體驗');
  links.forEach((link,i) => {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = (i ? '林口' : '蘆洲') + '免費體驗 ↗';
    bar.append(a);
  });
  const style = document.createElement('style');
  style.textContent = `.lp-trial-nav{display:none}
    @media(max-width:767px){
      body{padding-bottom:calc(64px + env(safe-area-inset-bottom))!important}
      html{scroll-padding-bottom:76px}
      .lp-trial-nav{display:flex;position:fixed;inset:auto 0 0;z-index:90;background:#fff;box-shadow:0 -3px 15px #00386a18;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}
      .lp-trial-nav a{flex:1;text-align:center;font-size:15px;line-height:46px;background:#0056a6;color:white!important;font-weight:800;border-radius:24px;text-decoration:none}
      .lp-trial-nav a+a{background:#086744}
      html.has-modal-open .lp-trial-nav{display:none}
    }`;
  document.head.append(style);
  document.body.append(bar);
}
