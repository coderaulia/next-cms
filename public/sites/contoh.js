/* Shared by the concept sites: says that the company is made up, and shows what a real site would send.
   Usage: <script src="/sites/contoh.js" data-layanan="/website-development"></script>, then contoh('text'). */
(function () {
  var me = document.currentScript;
  var layanan = me.getAttribute('data-layanan') || '/service';
  var kata = {
    id: ['Situs contoh buatan Vanaila. Perusahaan dan isinya fiktif.', 'Mau yang seperti ini?', 'Ini situs contoh, jadi tidak ada yang terkirim.', 'Di situs Anda, isi ini masuk ke WhatsApp atau email Anda:', 'Tutup'],
    en: ['A sample site by Vanaila. The company and its content are made up.', 'Want one like this?', 'This is a sample site, so nothing was sent.', 'On your site, this would reach your WhatsApp or email:', 'Close']
  };
  var bahasa = function () { return document.documentElement.lang === 'en' ? 'en' : 'id'; };
  var gaya = document.createElement('style');
  gaya.textContent =
    '.vn-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 16px;padding:9px 16px;background:#1d1333;color:#fff;font:500 15px/1.4 system-ui,sans-serif;text-align:center;letter-spacing:0}' +
    '.vn-bar a{color:#ffc83d;font-weight:600;text-underline-offset:3px}' +
    '.vn-box{width:min(480px,calc(100vw - 32px));max-height:85vh;overflow:auto;border:0;border-radius:18px;padding:28px;background:#fff;color:#1d1333;font:400 17px/1.5 system-ui,sans-serif;letter-spacing:0;text-align:left}' +
    '.vn-box::backdrop{background:rgba(29,19,51,.6)}.vn-box p{margin:0 0 12px}.vn-box p:first-child{font-weight:650;font-size:20px;line-height:1.3}' +
    '.vn-box pre{margin:0 0 20px;padding:16px;border-radius:12px;background:#dcf5cf;font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.vn-box button{font:600 17px/1 system-ui,sans-serif;padding:15px 24px;border:0;border-radius:99px;background:#1d1333;color:#fff;cursor:pointer}';
  document.head.appendChild(gaya);

  var bar = document.createElement('aside');
  bar.className = 'vn-bar';
  var teks = document.createElement('span');
  var tautan = document.createElement('a');
  bar.append(teks, tautan);
  function isi() {
    var b = bahasa();
    teks.textContent = kata[b][0];
    tautan.textContent = kata[b][1];
    tautan.href = (b === 'id' ? '/id' : '') + layanan;
  }
  isi();
  new MutationObserver(isi).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.body.prepend(bar);

  window.contoh = function (pesan) {
    var k = kata[bahasa()];
    var kotak = document.createElement('dialog');
    kotak.className = 'vn-box';
    [['p', k[2]], ['p', k[3]], ['pre', pesan]].forEach(function (x) {
      var el = document.createElement(x[0]);
      el.textContent = x[1];
      kotak.appendChild(el);
    });
    var tutup = document.createElement('button');
    tutup.type = 'button';
    tutup.textContent = k[4];
    tutup.onclick = function () { kotak.close(); };
    kotak.appendChild(tutup);
    kotak.addEventListener('close', function () { kotak.remove(); });
    document.body.appendChild(kotak);
    kotak.showModal();
  };
})();
