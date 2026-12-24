/**
 * Server side of the catalog filter.
 * The browser sends plain values, and the query is built here, so visitors
 * can only read the fields listed in FIELDS.
 */
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';

const COLLECTION = 'Catalog';
const PAGE_SIZE = 12;
const FIELDS = ['title', 'slug', 'summary', 'image', 'category', 'price'];

const SORTS = {
  newest: (query) => query.descending('_createdDate'),
  priceLow: (query) => query.ascending('price'),
  priceHigh: (query) => query.descending('price'),
};

const text = (value, max = 100) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export const searchCatalog = webMethod(Permissions.Anyone, async (options = {}) => {
  const search = text(options.search);
  const category = text(options.category);
  const maxPrice = Number(options.maxPrice);
  const page = Math.max(0, Math.floor(Number(options.page)) || 0);
  const sort = Object.hasOwn(SORTS, options.sort) ? SORTS[options.sort] : SORTS.newest;

  let query = wixData.query(COLLECTION);

  if (search) {
    query = query.contains('title', search).or(wixData.query(COLLECTION).contains('summary', search));
  }
  if (category) query = query.eq('category', category);
  if (maxPrice > 0) query = query.le('price', maxPrice);

  const result = await sort(query)
    .fields(...FIELDS)
    .skip(page * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .find({ returnTotalCount: true });

  return {
    items: result.items,
    total: result.totalCount,
    hasMore: result.hasNext(),
  };
});

export const listCategories = webMethod(Permissions.Anyone, async () => {
  const result = await wixData.query(COLLECTION).limit(1000).distinct('category');
  return result.items.filter(Boolean).sort((a, b) => a.localeCompare(b));
});
