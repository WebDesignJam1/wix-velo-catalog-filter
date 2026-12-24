/**
 * Page code: search, category, price, sorting and "load more" for a repeater.
 * Filters are kept in the URL, so a filtered page can be shared.
 */
import wixLocationFrontend from 'wix-location-frontend';
import { listCategories, searchCatalog } from 'backend/catalog.web';

const state = { search: '', category: '', maxPrice: '', sort: 'newest', page: 0 };
let items = [];
let requestId = 0;
let timer;

$w.onReady(async () => {
  Object.keys(state).forEach((key) => {
    if (key !== 'page' && wixLocationFrontend.query[key]) state[key] = wixLocationFrontend.query[key];
  });

  $w('#catalogRepeater').onItemReady(($item, item) => {
    $item('#itemTitle').text = item.title || '';
    $item('#itemSummary').text = item.summary || '';
    $item('#itemPrice').text = formatPrice(item.price);
    $item('#itemButton').link = `/catalog/${item.slug}`;
    if (item.image) {
      $item('#itemImage').src = item.image;
      $item('#itemImage').alt = item.title || '';
    }
  });

  bindControls();
  await Promise.all([fillCategories(), load()]);
});

function bindControls() {
  $w('#searchInput').value = state.search;
  $w('#priceInput').value = state.maxPrice;
  $w('#sortDropdown').value = state.sort;

  // Waits until the visitor stops typing.
  $w('#searchInput').onInput((event) => {
    clearTimeout(timer);
    timer = setTimeout(() => change('search', event.target.value), 300);
  });
  $w('#priceInput').onChange((event) => change('maxPrice', event.target.value));
  $w('#categoryDropdown').onChange((event) => change('category', event.target.value));
  $w('#sortDropdown').onChange((event) => change('sort', event.target.value));
  $w('#moreButton').onClick(() => {
    state.page += 1;
    return load();
  });
}

async function fillCategories() {
  const categories = await listCategories();
  $w('#categoryDropdown').options = [
    { label: 'All categories', value: '' },
    ...categories.map((name) => ({ label: name, value: name })),
  ];
  $w('#categoryDropdown').value = state.category;
}

function change(key, value) {
  state[key] = value;
  state.page = 0;

  if (value) wixLocationFrontend.queryParams.add({ [key]: String(value) });
  else wixLocationFrontend.queryParams.remove([key]);

  return load();
}

async function load() {
  requestId += 1;
  const current = requestId;
  $w('#moreButton').disable();

  try {
    const result = await searchCatalog({ ...state });
    // A slow old response must not replace a newer one.
    if (current !== requestId) return;

    items = state.page === 0 ? result.items : items.concat(result.items);
    $w('#catalogRepeater').data = items;
    $w('#countText').text = result.total === 1 ? '1 result' : `${result.total} results`;

    if (items.length) $w('#emptyBox').collapse();
    else $w('#emptyBox').expand();

    if (result.hasMore) $w('#moreButton').expand();
    else $w('#moreButton').collapse();
  } catch (error) {
    if (current !== requestId) return;
    console.error('Catalog request failed', error);
    // Go back a page so the next click repeats the failed request.
    state.page = Math.max(0, state.page - 1);
    $w('#countText').text = 'The catalog did not load. Please try again.';
  } finally {
    if (current === requestId) $w('#moreButton').enable();
  }
}

function formatPrice(price) {
  return Number.isFinite(price) ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price) : '';
}
