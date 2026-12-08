(() => {
 const search=document.querySelector('#sy-search');
 let category='all';
 const filters=[...document.querySelectorAll('[data-sy-filter]')];
 function filter(){let count=0; document.querySelectorAll('[data-sy-category]').forEach(card=>{card.hidden=!(category==='all'||card.dataset.syCategory===category)||!card.dataset.search.includes(search.value.trim().toLowerCase());if(!card.hidden)count++;});document.querySelector('#sy-count').textContent=`${count} ${count===1?'system':'systems'}`;document.querySelector('#sy-empty').hidden=count>0;}
 filters.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.syFilter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filter();}));
 search?.addEventListener('input',filter);
 document.querySelector('#sy-quote-form')?.addEventListener('submit',event=>{
  event.preventDefault();const form=event.currentTarget; const data=new FormData(form);const section=document.querySelector('#quote');
  const body=`Hi, I would like a quote for ${section.dataset.title}.\nProduct ID: ${section.dataset.productId}\nSKU: ${section.dataset.sku}\nYear: ${data.get('year')}\nMake/model: ${data.get('model')}\nEngine: ${data.get('engine')}\nCountry/region: ${data.get('region')}\nNotes: ${data.get('notes')}\nPlease confirm pricing, availability, fitment and kit contents.`;
  document.querySelectorAll('[data-sy-contact]').forEach(link=>{const target=link.dataset.syContact;link.href=target+'?'+(target.startsWith('mailto:')?`subject=${encodeURIComponent('Syvecs quote: '+section.dataset.sku)}&`:'')+'body='+encodeURIComponent(body);});
  const links=document.querySelector('#sy-quote-links');links.hidden=false;links.querySelector('a').focus();
 });
 document.querySelector('#sy-quote-form')?.addEventListener('input',()=>{document.querySelector('#sy-quote-links').hidden=true;});
})();
