import { catalog } from './catalog-data.js';

const query = document.querySelector('#search-query');
const results = document.querySelector('#search-results');
const status = document.querySelector('#search-status');
const dialog = document.querySelector('#site-search');

export const route = (view, fields = {}) => 'store.html?' + new URLSearchParams({ view, ...fields });

export function matchesProduct(product, keyword) {
  const normalize = value => value.toLocaleLowerCase('ko').replace(/[^\p{L}\p{N}]/gu, '');
  const categories = { face: '메이크업 페이스', lip: '메이크업 립', eye: '메이크업 아이', fragrance: '향수', skincare: '스킨케어' };
  const term = normalize(keyword);
  return !!term && normalize([product.name, product.note, categories[product.group]].join(' ')).includes(term);
}

if (dialog && query && results && status) {
  const form = document.createElement('form');
  form.action = 'store.html';
  form.className = 'catalog-search';
  form.innerHTML = '<input type="hidden" name="view" value="search"><button type="submit" class="store-button">검색</button>';
  query.before(form);
  form.prepend(query);
  query.name = 'q';
  query.required = true;
  query.maxLength = 80;

  function showSuggestions() {
    const term = query.value.trim();
    if (!term) return;
    const matches = catalog.products.filter(product => matchesProduct(product, term));
    status.textContent = matches.length ? `상품 검색 결과 ${matches.length}건` : '검색 결과가 없습니다.';
    results.replaceChildren(...matches.slice(0, 6).map(product => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = route('product', { id: product.id });
      link.textContent = product.name;
      li.append(link);
      return li;
    }));
  }
  query.addEventListener('input', showSuggestions);
  document.querySelector('[data-search-open]')?.addEventListener('click', showSuggestions);
}
