import { catalog } from './catalog-data.js';
import { matchesProduct, route } from './store-search.js';

const main = document.querySelector('main');
const modal = document.querySelector('#store-dialog');
const parameters = new URLSearchParams(location.search);
const view = parameters.get('view') || 'catalog';
const products = new Map(catalog.products.map(product => [product.id, product]));
const won = number => Number(number).toLocaleString('ko-KR') + '원';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const href = (target, fields) => escape(route(target, fields));
const image = (file, alt = '') => file ? `<img src="assets/${escape(file)}" alt="${escape(alt)}" loading="lazy" decoding="async">` : '';
const button = (label, target, fields, outline = false) =>
  `<a class="store-button${outline ? ' outline' : ''}" href="${href(target, fields)}">${escape(label)}</a>`;
const crumb = label => `<nav class="store-bound breadcrumbs" aria-label="현재 위치"><a href="index.html">HOME</a><span aria-hidden="true">/</span><span>${escape(label)}</span></nav>`;
const dark = () => document.querySelector('.site-header').classList.add('dark-header');
const groupNames = { face: 'Face', lip: 'Lip', eye: 'Eye', skincare: '스킨케어', fragrance: '향수' };
const keys = { bag: 'ysl-bag-v1', order: 'ysl-order-v1', member: 'ysl-member-demo-v1', favorites: 'ysl-favorites-v1' };
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* Storage is optional in private browsing. */ }
}
function openDialog(title, content) {
  modal.innerHTML = `<div class="dialog-header"><h2 id="store-dialog-title">${escape(title)}</h2><form method="dialog"><button type="submit" class="plain-control">닫기</button></form></div>${content}`;
  if (!modal.open) modal.showModal();
}
function title(text) { document.title = text + ' | 입생로랑 뷰티'; }
function art(product) {
  return `<span class="product-art${product.image ? '' : ' empty'}">${image(product.image, product.name)}</span>`;
}
function favorites() {
  const saved = read(keys.favorites, []);
  return new Set(Array.isArray(saved) ? saved.filter(id => products.has(id)) : []);
}
function tile(product, basket = false) {
  const productLink = href('product', { id: product.id });
  return `<article class="product-tile"><a href="${productLink}" aria-label="${escape(product.name)} 상세 보기">${art(product)}</a>
    <div class="tile-name"><h3><a href="${productLink}">${escape(product.name)}</a></h3>
    ${basket ? `<button type="button" class="favorite" data-favorite="${product.id}" aria-label="${escape(product.name)} 관심 상품" aria-pressed="${favorites().has(product.id)}">${favorites().has(product.id) ? '♥' : '♡'}</button>` : ''}</div>
    <p>${escape(product.note)}</p>
    <div><span>${product.price === null ? '' : won(product.price)}</span>
    ${basket && Number.isInteger(product.price) ? `<button type="button" class="plain-control" data-add="${product.id}">Add to Cart+</button>` : `<a href="${productLink}">자세히 보기 +</a>`}</div></article>`;
}
function grid(items, basket = false, three = false) {
  return `<div class="product-grid${three ? ' three' : ''}">${items.map(product => tile(product, basket)).join('')}</div>`;
}
function choose(ids) { return ids.map(id => products.get(id)).filter(Boolean); }

function campaign(page) {
  dark();
  title(page.label);
  const primary = { makeup: href('catalog') };
  const storyLink = ['fragrance', 'skincare', 'beauty-club'].includes(page.id) ? href('makeup') : 'index.html#services';
  const club = page.id === 'beauty-club';
  const care = page.id === 'skincare';
  const tabLinks = {
    promotion: ['#selection', '#selection', '#editorial', 'index.html#services'],
    fragrance: ['#selection', '#selection', '#selection', '#editorial'],
    makeup: [href('catalog'), href('catalog', { category: 'face' }), href('catalog', { category: 'lip' }), href('eye')],
    skincare: ['#selection', href('product', { id: '108-1418' }), '#editorial', 'index.html#lookbook'],
    'beauty-club': ['#selection', 'index.html#services', '#editorial', href('account')],
  };
  const selection = club
    ? `<div class="editorial-pair">
        <a href="index.html#services"><span class="story-image">${image('service-engraving.png', '각인 립스틱')}</span><h3>CUSTOMIZE YOUR GIFT</h3><p>나만의 이니셜로 완성하는 립스틱 각인 서비스</p></a>
        <a href="index.html#service-wrapping"><span class="story-image">${image('category-fragrance-wide.jpg', '리브르 향수')}</span><h3>THE ART OF GIFTING</h3><p>특별한 순간을 더욱 아름답게 완성하는 스페셜 포장</p></a>
      </div>`
    : care ? `<div class="skincare-selection">${tile(products.get('108-1418'))}<a href="${href('product',{id:'pure-shots'})}"><span class="story-image">${image('category-skincare-wide.jpg','퓨어 샷')}</span><h3>PURE SHOTS</h3><p>당신의 일상에 더하는 스킨케어의 순간</p></a></div>`
    : grid(choose(page.items));
  const support = club
    ? [[href('account'),'MY ACCOUNT','나의 계정과 주문 내역 확인'],['index.html#services','BEAUTY SERVICES','각인·선물 포장·가상 메이크업'],[href('delivery'),'CUSTOMER CARE','서비스에 대해 궁금한 점을 확인하세요']]
    : care ? [[href('skincare'),'CARE','나의 피부를 위한 스킨케어'],[href('product',{id:'108-1418'}),'PREP','메이크업 전, 피부를 준비하는 시간'],[href('makeup'),'EXPRESS','나만의 컬러로 완성하는 메이크업']]
    : [['index.html#services','EXCLUSIVE SERVICES','립스틱 각인과 스페셜 포장'],['index.html#lookbook','BEAUTY INSPIRATION','나의 취향을 발견하는 뷰티 스토리'],[href('delivery'),'CUSTOMER CARE','배송·반품·교환 및 고객 문의']];
  main.classList.add('campaign-page', 'campaign-page-' + page.id);
  main.innerHTML = `${crumb(page.label)}<section class="campaign-hero">
    <div class="copy"><p lang="en">${page.eyebrow}</p><h1 lang="en">${page.heading.split('|').map(escape).join('<br>')}</h1>
    <p>${escape(page.description)}</p><a class="store-button" href="${primary[page.id] || '#selection'}">${escape(page.cta)}</a></div>
    <div class="campaign-image${['makeup','beauty-club'].includes(page.id) ? ' portrait' : ''}">${image(page.hero, page.label)}</div></section>
    <nav class="store-bound store-tabs" aria-label="${page.label} 카테고리">${page.tabs.map((label, index) => `<a href="${tabLinks[page.id][index]}"${index === 0 ? ' aria-current="true"' : ''}>${escape(label)}</a>`).join('')}</nav>
    <section class="store-bound store-pad" id="selection"><header class="catalog-heading"><h2 lang="en">${page.title}</h2>${page.lead ? `<p>${escape(page.lead)}</p>` : ''}</header>${selection}</section>
    <section class="store-story store-pad" id="editorial"><div class="store-bound story-grid"><div class="story-image">${image(page.storyImage, page.label)}</div><div><small>YSL BEAUTY STORIES</small>
    <h2 lang="en">${page.story}</h2><p>${escape(page.storyCopy)}</p><a class="store-button" href="${storyLink}">${escape(page.storyCta)}</a></div></div></section>
    <section class="store-bound store-support store-pad" aria-label="카테고리 관련 안내">${support.map(([link,label,description]) => `<a href="${link}"><strong>${label}</strong><span>${description}</span></a>`).join('')}</section>`;
}

function listing() {
  const requested = view === 'eye' ? 'eye' : parameters.get('category');
  const group = ['face','lip','eye'].includes(requested) ? requested : '';
  const label = group ? groupNames[group] + ' Makeup' : 'Makeup';
  const source = catalog.products.filter(item => group ? item.group === group : ['face','lip','eye'].includes(item.group) || item.id === '108-1418');
  title(label);
  main.innerHTML = `<div class="catalog-banner">${image(catalog.eye, '')}<h1>${label}</h1>
    <nav aria-label="메이크업 분류"><a href="${href('catalog')}">All</a>${['face','lip','eye'].map(key => `<a href="${key === 'eye' ? href('eye') : href('catalog',{ category: key })}"${key === group ? ' aria-current="page"' : ''}>${groupNames[key]}</a>`).join('')}</nav></div>
    <section class="store-bound store-pad"><div class="catalog-toolbar"><p id="catalog-count" role="status"></p><div>
    <button type="button" class="plain-control" data-list-panel="filter">필터 ⌄</button>
    <button type="button" class="plain-control" data-list-panel="sort">정렬 ⌄</button></div></div>
    <div id="catalog-grid"></div></section>`;
  let selected = group;
  let sort = 'featured';
  function update() {
    const entries = source.filter(item => !selected || item.group === selected);
    if (sort !== 'featured') entries.sort((first, second) => {
      if (first.price == null) return second.price == null ? 0 : 1;
      if (second.price == null) return -1;
      return (sort === 'high' ? -1 : 1) * (first.price - second.price);
    });
    document.getElementById('catalog-count').textContent = `${label} · ${entries.length} 제품`;
    document.getElementById('catalog-grid').innerHTML = grid(entries, true);
  }
  update();
  main.addEventListener('click', event => {
    const kind = event.target.closest('[data-list-panel]')?.dataset.listPanel;
    if (!kind) return;
    const sorting = kind === 'sort';
    const values = sorting ? [['featured','기본순'],['low','낮은 가격순'],['high','높은 가격순']]
      : [...(group ? [[group, groupNames[group]]] : [['','전체'],['face','페이스'],['lip','립'],['eye','아이']])];
    openDialog(sorting ? '상품 정렬' : '메이크업 카테고리 필터', `<form class="store-form" id="listing-options">
      ${values.map(([value,text]) => `<label><input type="radio" name="choice" value="${value}"${value === (sorting ? sort : selected) ? ' checked' : ''}> ${text}</label>`).join('')}
      <button class="store-button">적용하기</button></form>`);
    modal.querySelector('form#listing-options').addEventListener('submit', apply => {
      apply.preventDefault();
      const value = new FormData(apply.currentTarget).get('choice');
      if (sorting) sort = value;
      else selected = value;
      update();
      modal.close();
    });
  });
}

function detail(product) {
  dark();
  title(product.name);
  const type = groupNames[product.group];
  const back = ['fragrance','skincare'].includes(product.group) ? href(product.group) : href('catalog', { category: product.group });
  const related = product.recommended ? choose(product.recommended) :
    catalog.products.filter(item => item.id !== product.id && item.group === product.group).slice(0,3);
  const available = Number.isInteger(product.price);
  main.innerHTML = `${crumb('상품 상세')}<div class="store-bound"><section class="detail-grid">${art(product)}
    <div class="detail-copy"><p>${type}</p><h1>${escape(product.name)}</h1><p>${escape(product.note)}</p>
    ${available ? `<strong>${won(product.price)}</strong><hr><div class="quantity">수량
      <button type="button" data-step="-1" aria-label="수량 줄이기">−</button><output id="quantity">1</output>
      <button type="button" data-step="1" aria-label="수량 늘리기">+</button></div>
      <p>상품 합계 <strong id="product-total">${won(product.price)}</strong></p>` : ''}
    <div class="store-actions">${available ? `<button type="button" class="store-button" data-add="${product.id}">장바구니 담기</button>` : ''}
    <a class="store-button outline" href="${back}">상품 목록</a></div></div></section>
    <nav class="store-tabs" aria-label="상품 세부 정보"><a href="#description">상품 상세</a><a href="#information">상품 정보</a><a href="#shipping">배송 · 교환</a></nav>
    <div class="detail-info"><section id="description"><h2>상품 상세</h2><div class="illustration">${art(product)}</div>
    <h3>${escape(product.name)}</h3>${product.description ? `<p>${escape(product.description)}</p>` : ''}${product.guide ? `<h3>사용 가이드</h3><p>${escape(product.guide)}</p>` : ''}</section>
    <section id="information"><h2>상품 정보 및 구매 전 확인</h2><p>상품 유형 · ${type}</p><p>구성 및 옵션 · 상품 이미지와 패키지 표기를 확인해 주세요.</p><p>용량, 전성분, 제조 및 사용기한 정보는 공식 상품 안내 또는 패키지 표기를 확인해 주세요.</p></section>
    <aside><h3>구매 전 체크리스트</h3><p>색상, 향의 유형, 리필 호환 여부와 구성품을 확인하세요.</p></aside>
    <section id="shipping"><h2>배송과 교환</h2><p>배송비 및 교환·반품 조건은 판매처의 최신 안내를 확인해 주세요.</p><a href="${href('delivery')}">배송·반품·교환 안내</a></section></div>
    ${related.length ? `<section class="store-pad"><h2>추천 제품</h2>${grid(related,false,true)}</section>` : ''}</div>`;
  main.addEventListener('click', event => {
    const delta = event.target.closest('[data-step]')?.dataset.step;
    if (!delta) return;
    const output = document.getElementById('quantity');
    const amount = Math.max(1, Math.min(99, Number(output.value) + Number(delta)));
    output.value = amount;
    document.getElementById('product-total').textContent = won(amount * product.price);
  });
}

function bagItems() {
  const stored = read(keys.bag, {});
  return Object.entries(stored || {}).flatMap(([id, quantity]) =>
    products.has(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99
      ? [{ product: products.get(id), quantity }] : []);
}
function updateBag(id, quantity) {
  const entries = new Map(bagItems().map(item => [item.product.id, item.quantity]));
  if (quantity > 0) entries.set(id, Math.min(99, quantity));
  else entries.delete(id);
  write(keys.bag, Object.fromEntries(entries));
}
const subtotal = items => items.reduce((sum, { product, quantity }) => sum + (product.price || 0) * quantity, 0);
function priceBox(sum, discount = 0) {
  return `<div class="box"><h2>구매 금액</h2><dl>
  <div><dt>상품 금액</dt><dd>${won(sum)}</dd></div><div><dt>할인 금액</dt><dd>${won(discount)}</dd></div>
  <div><dt>배송비</dt><dd>무료배송</dd></div><div class="total"><dt>총 구매 금액</dt><dd>${won(sum - discount)}</dd></div>
  <div><dt>적립 예정 리워드</dt><dd>—</dd></div></dl></div>`;
}
function bag() {
  title('장바구니');
  const items = bagItems();
  main.className = 'checkout-surface';
  main.innerHTML = `<div class="store-narrow store-pad checkout-layout"><section><h1>장바구니</h1><div class="box">
    <div class="bag-top"><label>전체 선택 <input type="checkbox" id="all-items" ${items.length ? 'checked' : 'disabled'}></label>
    <button type="button" class="plain-control" id="remove-items"${items.length ? '' : ' disabled'}>선택 삭제</button></div>
    ${items.length ? items.map(({ product, quantity }) => `<article class="bag-row">${art(product)}<div>
    <label><input type="checkbox" name="bag-item" value="${product.id}" checked> <a href="${href('product',{id:product.id})}">${escape(product.name)}</a></label>
    <p>${quantity}개 · ${won(quantity * product.price)}</p><div class="store-actions">
    <button type="button" class="plain-control" data-bag-edit="${product.id}">옵션 변경</button>
    <button type="button" class="plain-control" data-bag-remove="${product.id}">삭제</button></div></div></article>`).join('')
    : '<div class="bag-empty"><h2>장바구니에 담긴 상품이 없습니다.</h2><p>상품 상세에서 원하는 수량을 선택해 장바구니에 담아보세요.</p></div>'}
    </div></section><aside><div id="bag-summary">${priceBox(subtotal(items))}</div>
    ${items.length ? '<button class="store-button" type="button" id="start-checkout">주문하기</button>' : button('쇼핑 계속하기','catalog',{},true)}</aside></div>`;
  const itemsChecks = [...main.querySelectorAll('[name="bag-item"]')];
  const all = main.querySelector('#all-items');
  const updateSelection = () => {
    const selected = itemsChecks.filter(check => check.checked);
    all.checked = itemsChecks.length > 0 && selected.length === itemsChecks.length;
    all.indeterminate = selected.length > 0 && !all.checked;
    document.getElementById('remove-items').disabled = !selected.length;
    const ids = new Set(selected.map(check => check.value));
    document.getElementById('bag-summary').innerHTML = priceBox(subtotal(items.filter(item => ids.has(item.product.id))));
    const checkout = document.getElementById('start-checkout');
    if (checkout) checkout.disabled = selected.length === 0;
  };
  main.querySelector('#start-checkout')?.addEventListener('click', () => {
    const selected = itemsChecks.filter(check => check.checked).map(check => check.value);
    location.assign(route('checkout', { items: selected.join(',') }));
  });
  all.addEventListener('change', () => {
    itemsChecks.forEach(check => { check.checked = all.checked; });
    updateSelection();
  });
  itemsChecks.forEach(check => check.addEventListener('change', updateSelection));
  main.querySelector('#remove-items').addEventListener('click', () => {
    itemsChecks.filter(check => check.checked).forEach(check => updateBag(check.value, 0));
    bag();
  });
  main.querySelectorAll('[data-bag-remove]').forEach(control => control.addEventListener('click', () => {
    updateBag(control.dataset.bagRemove, 0);
    bag();
  }));
  main.querySelectorAll('[data-bag-edit]').forEach(control => control.addEventListener('click', () => {
    const { product, quantity } = items.find(item => item.product.id === control.dataset.bagEdit);
    openDialog('장바구니 옵션 변경', `<form class="store-form" id="bag-options"><p>${escape(product.name)}</p><label>수량<input type="number" min="1" max="99" name="quantity" value="${quantity}" required></label><button class="store-button">변경하기</button></form>`);
    modal.querySelector('#bag-options').addEventListener('submit', event => {
      event.preventDefault();
      updateBag(product.id, Number(new FormData(event.currentTarget).get('quantity')));
      modal.close();
      bag();
    });
  }));
}

function checkout() {
  title('주문서');
  const selection = parameters.get('items');
  const selectedIds = selection === null ? null : new Set(selection.split(','));
  const items = bagItems().filter(item => !selectedIds || selectedIds.has(item.product.id));
  const total = subtotal(items);
  let coupon = 0;
  let points = 0;
  let address = '서울시 중구 세종대로 110 · 기본 배송지 (예시)';
  main.className = 'checkout-surface';
  main.innerHTML = `<div class="store-narrow store-pad checkout-layout"><section><h1>주문서</h1><form class="store-form box" id="checkout">
    <div class="bag-top"><h2>배송지</h2><button type="button" class="plain-control" id="change-address">배송지 변경</button></div><p id="address-copy">${escape(address)}</p>
    <label>요청사항<select><option>직접 입력하기</option><option>문 앞에 놓아주세요</option><option>배송 전 연락해 주세요</option></select></label>
    <label>배송 메모<textarea maxlength="50" rows="3" placeholder="최대 50자까지 입력 가능합니다."></textarea></label>
    <h2>주문 상품</h2>${items.length ? items.map(({ product, quantity }) => `<p>${escape(product.name)} · ${quantity}개</p>`).join('') : '<p>주문할 상품이 없습니다.</p>'}
    <label>보유 리워드 사용<input id="reward" type="number" min="0" max="2000" step="1000" placeholder="1,000포인트 단위 · 예시 잔액 2,000"></label>
    <button type="button" class="plain-control" id="open-coupon">쿠폰 적용</button>
    <fieldset><legend>결제수단</legend>${['신용/체크카드','토스페이','카카오페이','네이버페이','기타 결제수단'].map((method,index) => `<label><input type="radio" name="payment" value="${method}"${index === 0 ? ' checked' : ''}> ${method}</label>`).join('')}</fieldset>
    <label><input type="checkbox" name="agreement"> 결제 약관에 동의합니다 (필수)</label><p>시연용 주문입니다. 실제 결제는 발생하지 않습니다.</p></form></section>
    <aside><div id="checkout-summary">${priceBox(total)}</div><button class="store-button" type="submit" form="checkout"${items.length ? '' : ' disabled'}>결제하기</button>${button('장바구니로 돌아가기','bag',{},true)}</aside></div>`;
  const discount = () => Math.min(total, coupon + points);
  const refresh = () => { document.getElementById('checkout-summary').innerHTML = priceBox(total, discount()); };
  main.querySelector('#reward').addEventListener('input', event => {
    points = event.currentTarget.validity.valid ? Number(event.currentTarget.value) || 0 : 0;
    refresh();
  });
  main.querySelector('#change-address').addEventListener('click', () => {
    openDialog('배송지 변경', `<form class="store-form" id="address-form"><label>배송 주소<input type="text" name="address" maxlength="120" value="${escape(address)}" required></label><button class="store-button">적용하기</button></form>`);
    modal.querySelector('#address-form').addEventListener('submit', event => {
      event.preventDefault();
      address = String(new FormData(event.currentTarget).get('address')).trim() || address;
      document.querySelector('#address-copy').textContent = address;
      modal.close();
    });
  });
  main.querySelector('#open-coupon').addEventListener('click', () => {
    openDialog('사용 가능한 쿠폰', `<form class="store-form" id="coupon-form"><label><input type="radio" name="coupon" value="0"${coupon ? '' : ' checked'}> 쿠폰 사용 안 함</label>
    <label><input type="radio" name="coupon" value="5000"${coupon ? ' checked' : ''}> 5,000원 할인 쿠폰 (예시)</label><button class="store-button">적용하기</button></form>`);
    modal.querySelector('#coupon-form').addEventListener('submit', event => {
      event.preventDefault();
      coupon = Number(new FormData(event.currentTarget).get('coupon'));
      refresh();
      modal.close();
    });
  });
  main.querySelector('#checkout').addEventListener('submit', event => {
    event.preventDefault();
    if (!items.length) return;
    const fields = new FormData(event.currentTarget);
    if (!fields.get('agreement')) {
      openDialog('결제 약관 미동의', '<p>결제 전 약관에 동의해 주세요.</p>');
      return;
    }
    write(keys.order, { id: 'YSL-' + Date.now().toString(36).toUpperCase(), total: total - discount(), payment: fields.get('payment'), items: items.map(({product,quantity}) => ({ id: product.id, quantity })) });
    for (const { product } of items) updateBag(product.id, 0);
    location.assign(route('complete'));
  });
}

function complete() {
  title('주문 완료');
  const order = read(keys.order, null);
  main.innerHTML = `${crumb('주문 완료')}<section class="store-bound store-pad order-complete">
    <h1>${order ? '주문이 완료되었습니다.' : '완료된 주문이 없습니다.'}</h1>
    ${order ? `<p>시연용 주문번호 ${escape(order.id)}</p><p>총 주문 금액 ${won(order.total)}</p>` : ''}
    <div class="store-actions"><a class="store-button outline" href="index.html">홈으로 돌아가기</a>${button('주문 내역 보기','account')}</div></section>`;
}

function accountForm(register) {
  dark();
  const label = register ? '회원가입' : '로그인';
  title(label);
  main.innerHTML = `<section class="account-layout"><div class="account-art">${image(catalog.account)}</div><div class="account-copy">
    <form id="account-form" class="store-form"><small>${register ? 'JOIN YSL BEAUTY CLUB' : 'YSL BEAUTY ACCOUNT'}</small>
    <h1>${label}</h1><p>${register ? 'YSL BEAUTY CLUB에 가입하고 회원 혜택을 만나보세요.' : 'YSL 뷰티 계정으로 로그인하세요.'}</p>
    ${register ? '<label>이름<input name="displayName" maxlength="40" placeholder="예: 홍길동" required></label>' : ''}
    <label>${register ? '이메일' : '아이디 또는 이메일'}<input type="${register ? 'email' : 'text'}" name="login" placeholder="예: demo@example.com" required></label>
    <label>비밀번호<input type="password" name="password" placeholder="시연용 비밀번호를 입력하세요" minlength="4" required></label>
    ${register ? '<label><input type="checkbox" required> 시연용 회원가입에 동의합니다.</label>' : '<div class="store-actions"><button type="button" class="plain-control" data-recovery="아이디 찾기">아이디 찾기</button><button type="button" class="plain-control" data-recovery="비밀번호 찾기">비밀번호 찾기</button></div>'}
    <p>시연용 화면입니다. 실제 계정 정보 대신 예시 값을 입력하세요.</p><button class="store-button">${label}</button>
    ${register ? button('로그인으로 돌아가기','login',{},true) : '<button type="button" class="store-button outline" data-recovery="카카오 로그인">카카오로 로그인</button>' + button('YSL 뷰티 회원가입','register',{},true)}
    </form></div></section>`;
  main.querySelector('#account-form').addEventListener('submit', event => {
    event.preventDefault();
    write(keys.member, true);
    location.assign(route('account'));
  });
  main.querySelectorAll('[data-recovery]').forEach(control => control.addEventListener('click', () =>
    openDialog(control.dataset.recovery, '<p>이 기능은 계정 서버에 연결된 사이트에서 사용할 수 있습니다.</p>')));
}

function account() {
  title('마이페이지');
  const order = read(keys.order, null);
  const member = read(keys.member, false);
  main.innerHTML = `${crumb('마이페이지')}<div class="store-bound store-pad account-content"><h1>마이페이지</h1>
    <section><h2>YSL BEAUTY CLUB</h2><p>${member ? 'YSL 뷰티 클럽 고객님, 환영합니다.' : 'YSL 뷰티 클럽의 혜택을 만나보세요.'}</p>
    <div class="store-actions">${member ? '<button class="plain-control" id="sign-out" type="button">로그아웃</button>' : button('로그인','login') + button('회원가입','register',{},true)}</div></section>
    <nav aria-label="나의 계정"><a href="#orders">주문 목록</a><a href="#addresses">주소록</a><a href="#reviews">리뷰</a><a href="#membership">나의 등급</a></nav>
    <section id="orders"><h2>주문 내역</h2>${order ? `<p>${escape(order.id)} · ${won(order.total)}</p>${button('주문 완료 화면','complete',{},true)}` : '<p>표시할 주문이 없습니다.</p>'}</section>
    <section id="addresses"><h2>주소록</h2><p>저장된 배송지가 없습니다.</p></section>
    <section id="reviews"><h2>리뷰</h2><p>작성한 리뷰가 없습니다.</p></section>
    <section id="membership"><h2>나의 등급</h2><p>YSL BEAUTY CLUB</p>${button('뷰티 클럽','beauty-club',{},true)}</section></div>`;
  main.querySelector('#sign-out')?.addEventListener('click', () => { write(keys.member, false); location.assign(route('login')); });
}

function stores() {
  title('매장 찾기');
  main.className = 'locator-surface';
  main.innerHTML = `${crumb('매장 찾기')}<section class="store-bound store-pad">
    <div class="catalog-toolbar"><h1>매장 찾기</h1><button type="button" class="plain-control" id="store-filter">필터</button></div>
    <div class="locator-layout"><div class="locator-map">${image(catalog.map, '서울의 입생로랑 뷰티 매장 지도')}
    ${catalog.map ? '' : '<a class="store-button outline" href="https://map.naver.com/p/search/입생로랑%20뷰티">지도에서 매장 보기</a>'}</div>
    <div><div class="locator-actions"><label>국가/지역 <select id="store-country"><option>대한민국</option><option>일본</option><option>미국</option><option>프랑스</option></select></label>
    <label>시/군/구 <select id="store-city"><option>서울</option><option>경기</option><option>대전</option><option>부산</option><option>제주</option></select></label></div>
    <div class="locator-matches" id="store-matches" aria-live="polite"></div></div></div></section>`;
  const country = main.querySelector('#store-country');
  const city = main.querySelector('#store-city');
  const choices = [...new Set(catalog.stores.flatMap(store => store.services))];
  let services = [];
  function refresh() {
    const matches = country.value === '대한민국' && city.value === '서울'
      ? catalog.stores.filter(store => services.every(service => store.services.includes(service))) : [];
    main.querySelector('#store-matches').innerHTML = matches.length ? matches.map(store =>
      `<article class="store-box"><h2>${escape(store.name)}</h2><small>${escape(store.distance)} · ${escape(store.hours)}</small><p>${escape(store.address)}</p><p>${escape(store.services.join(' · '))}</p>
      <a href="https://map.naver.com/p/search/${encodeURIComponent(store.name)}">지도 보기</a></article>`).join('') : '<p>선택한 조건의 매장 정보가 없습니다.</p>';
  }
  country.addEventListener('change', refresh);
  city.addEventListener('change', refresh);
  main.querySelector('#store-filter').addEventListener('click', () => {
    openDialog('매장 찾기 필터', `<form class="store-form" id="locator-filter">${choices.map(service => `<label><input type="checkbox" name="service" value="${escape(service)}"${services.includes(service) ? ' checked' : ''}> ${escape(service)}</label>`).join('')}<button class="store-button">필터 적용</button></form>`);
    modal.querySelector('#locator-filter').addEventListener('submit', event => {
      event.preventDefault();
      services = new FormData(event.currentTarget).getAll('service');
      refresh();
      modal.close();
    });
  });
  refresh();
}

function search() {
  dark();
  title('검색 결과');
  const keyword = (parameters.get('q') || '').trim().slice(0,80);
  const matches = catalog.products.filter(product => matchesProduct(product, keyword));
  main.innerHTML = `${crumb('검색 결과')}<section class="store-bound store-pad"><h1>검색 결과</h1>
    <p class="result-info">${keyword ? escape(keyword) + ' · ' : ''}상품 ${matches.length}개</p>
    ${matches.length ? grid(matches) : '<p>검색 결과가 없습니다. 상품 이름이나 카테고리를 검색해 보세요.</p>'}
    <form class="catalog-search result-info" action="store.html"><input type="hidden" name="view" value="search">
    <input aria-label="검색어" name="q" type="search" value="${escape(keyword)}" required maxlength="80"><button type="submit" class="store-button">다시 검색</button></form></section>`;
}
const infoPages = {
  delivery: ['배송·반품·교환', '배송과 교환·반품 안내는 고객케어센터에서 확인해 주세요.'],
  privacy: ['개인정보처리방침', '시연 페이지에서는 비밀번호와 결제 정보를 수집하거나 전송하지 않습니다.'],
  terms: ['이용약관', '이 웹사이트는 디자인 시연용이며 실제 상품 주문 및 결제를 제공하지 않습니다.'],
  cookies: ['쿠키정책', '장바구니와 시연용 주문 상태는 현재 브라우저의 로컬 저장소에 저장됩니다.'],
};
function info(content) {
  const [heading, copy] = content;
  title(heading);
  main.innerHTML = `${crumb(heading)}<section class="store-bound store-pad"><h1>${escape(heading)}</h1><p class="result-info">${escape(copy)}</p><a href="tel:0808350089">고객케어센터 080-835-0089</a></section>`;
}
function missing() {
  title('페이지를 찾을 수 없습니다');
  main.innerHTML = '<section class="store-bound store-pad"><h1>페이지를 찾을 수 없습니다.</h1><a class="store-button" href="index.html">홈으로 돌아가기</a></section>';
}

document.querySelectorAll('.main-nav a').forEach(link => {
  if (new URL(link.href).searchParams.get('view') === view) link.setAttribute('aria-current','page');
});

const campaignPage = catalog.campaigns.find(page => page.id === view);
const selectedProduct = products.get(parameters.get('id'));
const pageActions = new Map([
  ['catalog',listing], ['eye',listing], ['stores',stores], ['login',() => accountForm(false)],
  ['register',() => accountForm(true)], ['account',account], ['bag',bag], ['checkout',checkout],
  ['complete',complete], ['search',search],
]);
if (campaignPage) campaign(campaignPage);
else if (view === 'product' && selectedProduct) detail(selectedProduct);
else if (pageActions.has(view)) pageActions.get(view)();
else if (Object.hasOwn(infoPages,view)) info(infoPages[view]);
else missing();

main.addEventListener('click', event => {
  const favorite = event.target.closest('[data-favorite]');
  if (favorite) {
    const items = favorites();
    const id = favorite.dataset.favorite;
    if (items.has(id)) items.delete(id);
    else items.add(id);
    write(keys.favorites, [...items]);
    favorite.setAttribute('aria-pressed', String(items.has(id)));
    favorite.textContent = items.has(id) ? '♥' : '♡';
    return;
  }
  const id = event.target.closest('[data-add]')?.dataset.add;
  const product = products.get(id);
  if (!product || !Number.isInteger(product.price)) return;
  const previous = bagItems().find(item => item.product.id === id)?.quantity || 0;
  const quantity = Number(document.getElementById('quantity')?.value || 1);
  updateBag(id, previous + quantity);
  openDialog('장바구니에 담았습니다', `<p>${escape(product.name)} · ${quantity}개</p><div class="store-actions">
    ${button('장바구니 보기','bag')}<form method="dialog"><button class="store-button outline">쇼핑 계속하기</button></form></div>`);
});

if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}
