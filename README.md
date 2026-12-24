# Wix Velo catalog filter

Search, category, maximum price, sorting and "load more" for a Wix repeater connected to a CMS collection.

- The query runs in a backend web module, and visitors only receive the listed fields
- Filters are kept in the URL, so a filtered page can be shared
- A slow old response never replaces a newer one

## Files

| File | Where it goes |
| --- | --- |
| [`backend/catalog.web.js`](backend/catalog.web.js) | Backend & Public → Backend, as `catalog.web.js` |
| [`page/catalog-page.js`](page/catalog-page.js) | Page code of the catalog page |

## CMS collection

Collection ID `Catalog` with the fields `title` (text), `slug` (text), `summary` (text), `image` (image), `category` (text), `price` (number).

## Elements on the page

| ID | Element |
| --- | --- |
| `#catalogRepeater` | Repeater |
| `#itemTitle`, `#itemSummary`, `#itemPrice` | Text inside the repeater |
| `#itemImage` | Image inside the repeater |
| `#itemButton` | Button inside the repeater |
| `#searchInput`, `#priceInput` | Text input |
| `#categoryDropdown` | Dropdown |
| `#sortDropdown` | Dropdown with the values `newest`, `priceLow`, `priceHigh` |
| `#countText` | Text |
| `#emptyBox` | Box shown when nothing is found |
| `#moreButton` | Button |

The item link is `/catalog/<slug>` and the currency is USD. Change both in the page code.

## License

MIT
