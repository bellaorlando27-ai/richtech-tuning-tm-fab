import {readFile, access} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const products=JSON.parse(await readFile('scripts/data/syvecs-products.json','utf8'));
const categories=JSON.parse(await readFile('scripts/data/syvecs-categories.json','utf8'));
assert.equal(products.length,18);assert.equal(new Set(products.map(p=>p.id)).size,18);assert.equal(new Set(products.map(p=>p.manufacturer_sku)).size,18);
assert.equal(categories.length,6);assert.equal(categories.flatMap(c=>c.product_ids).length,18);
for(const p of products){
 assert.equal(p.price,null);assert.equal(p.availability,null);assert.equal(p.currency,null);
 assert.equal(p.publication_status,'published');assert.match(p.slug,/^[a-z0-9-]+$/);
 assert.ok(categories.some(c=>c.name===p.category&&c.product_ids.includes(p.id)));
 const html=await readFile(`dist/brands/syvecs/${p.slug}/index.html`,'utf8');
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
 assert.equal(schema.sku,p.manufacturer_sku);assert.equal(schema.name,p.title);assert.ok(!schema.offers&&!schema.aggregateRating);
 assert.ok(html.includes('index,follow'));assert.ok(!html.includes('Pending client approval'));assert.ok(html.includes(p.usage_notice));assert.ok(html.includes('Request a quote'));
 assert.ok(html.includes('name="year"')&&html.includes('name="model"')&&html.includes('name="engine"')&&html.includes('name="region"'));
 for(const image of p.images){await access('dist/assets/parts/syvecs/'+image.path.split('/').pop());assert.ok(image.width>0&&image.height>0);if(image.role==='vehicle_reference')assert.ok(html.includes('Vehicle fitment illustration'));}
 for(const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)/g)){const path=match[1];if(path.endsWith('/'))await access('dist'+path+'index.html');else await access('dist'+path);}
 assert.ok(!html.includes('images/originals')&&!html.includes('REVIEW_BEFORE_PUBLISHING'));
}
const scope={window:{richTechParts:[]}};const source=await readFile('dist/syvecs-parts.js','utf8');runInNewContext(source,scope);runInNewContext(source,scope);assert.equal(scope.window.richTechParts.length,18);
const audi=await readFile('dist/brands/syvecs/audi-rs3-8y2-s7d/index.html','utf8');assert.ok(audi.includes('SYV-8Y2MAP'));
console.log('Syvecs: 18 unique IDs/SKUs, six categories, valid production routes/assets/schema, null commerce fields, vehicle quote fields and idempotent import verified.');
