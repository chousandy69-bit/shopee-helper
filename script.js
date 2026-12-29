'use strict';

const HOST = 'tw.carousell.com';
const USERNAME = /^(?!\.+$)[A-Za-z0-9._-]{1,50}$/;

/** 回傳標準化的賣場網址；格式不符回傳 null。 */
function toShopUrl(raw) {
  let value = raw.trim();
  if (!value) return null;

  if (value.toLowerCase().startsWith(HOST + '/')) value = 'https://' + value;

  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    let url;
    try { url = new URL(value); } catch { return null; }
    if (url.protocol !== 'https:' || url.hostname !== HOST ||
        url.port || url.username || url.password) return null;
    const match = url.pathname.match(/^\/u\/([^/]+)\/?$/);
    if (!match) return null;
    value = match[1];
  } else {
    value = value.replace(/^@/, '');
  }

  return USERNAME.test(value) ? `https://${HOST}/u/${value}/` : null;
}

if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);

  $('generate-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const url = toShopUrl($('shop-input').value);

    $('error').hidden = Boolean(url);
    $('result').hidden = !url;
    $('status').textContent = '';
    if (!url) {
      $('error').textContent = '請輸入旋轉拍賣帳號，或 https://tw.carousell.com/u/帳號/ 格式的網址。';
      return;
    }

    $('shop-link').href = url;
    $('shop-link').textContent = url;
    $('qrcode').replaceChildren();
    if (window.QRCode) {
      new QRCode($('qrcode'), { text: url, width: 200, height: 200 });
    } else {
      $('status').textContent = 'QR Code 元件載入失敗，仍可複製連結。';
    }
  });

  $('copy-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('shop-link').href);
      $('status').textContent = '已複製連結';
    } catch {
      $('status').textContent = '無法自動複製，請長按或選取上方連結。';
    }
  });
}

if (typeof module !== 'undefined') module.exports = { toShopUrl };
