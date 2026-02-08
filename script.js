// script.js
// Elaf — frontend JS: navigation, search, add-to-cart, cart display
// Updated: Home shows all sections, Cart shows only cart, rest unchanged

(() => {
  /* ---------- Utilities ---------- */
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));
  const formatPrice = (raw) => {
    if (!raw) return 0;
    const digits = String(raw).replace(/[^\d.]/g, '');
    return Number(digits || 0);
  };

  /* ---------- App State ---------- */
  const CART_KEY = 'elaf_cart_v1';
  const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch(e){ return []; } };
  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));
  let cart = loadCart();

  /* ---------- DOM references ---------- */
  const navLinks = $$('header nav a'); // Home, Shop, About, Cart
  const searchBtn = $('.search-btn');
  const cartBtn = $('.cart-btn');
  const heroExploreBtn = $('.hero button');
  const productDetailSection = $('#product-detail');
  const productDetailAddBtn = productDetailSection ? productDetailSection.querySelector('.product-info button') : null;
  const productDetailSelect = productDetailSection ? productDetailSection.querySelector('select') : null;
  const allProductsSections = $$('.products');
  const cartSection = $('#cart');
  const aboutSection = $('#about');
  const faqsSection = $('#faqs');
  const brandStory = $('.brand-story');
  const heroSection = $('.hero');

  /* ---------- Sections ---------- */
  const allSections = [
    heroSection,
    ...allProductsSections,
    productDetailSection,
    cartSection,
    aboutSection,
    faqsSection,
    brandStory
  ].filter(Boolean);

  const hideAllSections = () => { allSections.forEach(s => s.style.display = 'none'); };
  const showSection = (el) => { hideAllSections(); el.style.display = ''; window.scrollTo({top:0, behavior:'smooth'}); };

  /* ---------- Navigation ---------- */
  function initNav() {
    navLinks.forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const text = a.textContent.trim().toLowerCase();
        if(text === 'home'){
          // SHOW ALL SECTIONS
          allSections.forEach(s => s.style.display = '');
          window.scrollTo({top:0, behavior:'smooth'});
        } else if(text === 'cart'){
          // SHOW ONLY CART
          renderCartSection();
          hideAllSections();
          showSection(cartSection);
        } else if(text === 'shop' || text === 'products'){
          if(allProductsSections.length) showSection(allProductsSections[0]);
        } else if(text === 'about'){
          if(aboutSection) showSection(aboutSection);
        }
      });
    });
  }

  /* ---------- Search ---------- */
  let searchOverlay = null;
  function createSearchOverlay() {
    if(searchOverlay) return;
    searchOverlay = document.createElement('div');
    searchOverlay.className = 'elaf-search-overlay';
    Object.assign(searchOverlay.style, {
      position:'fixed', top:'10px', left:'50%', transform:'translateX(-50%)',
      zIndex:9999, background:'rgba(255,255,255,0.98)', padding:'12px 14px',
      borderRadius:'10px', boxShadow:'0 6px 20px rgba(0,0,0,0.15)', display:'flex',
      gap:'8px', alignItems:'center', minWidth:'320px', maxWidth:'90vw'
    });

    const input = document.createElement('input');
    input.type='search'; input.placeholder='Search products...';
    input.style='flex:1;padding:8px 10px;border-radius:6px;border:1px solid #ddd;font-size:15px';
    input.className='elaf-search-input';

    const btnSearch = document.createElement('button');
    btnSearch.innerHTML='<i class="fas fa-search"></i>';
    btnSearch.title='Search';
    btnSearch.style='padding:8px;border-radius:6px;border:none;cursor:pointer;background:#f3e5f5;color:#7a5c9e';

    const btnClose = document.createElement('button');
    btnClose.innerHTML='<i class="fas fa-times"></i>'; btnClose.title='Close';
    btnClose.style='padding:8px;border-radius:6px;border:none;cursor:pointer;background:transparent;color:#777';

    searchOverlay.appendChild(input); searchOverlay.appendChild(btnSearch); searchOverlay.appendChild(btnClose);
    document.body.appendChild(searchOverlay);

    btnClose.addEventListener('click', ()=>{ searchOverlay.remove(); searchOverlay=null; });
    btnSearch.addEventListener('click', ()=>{ doSearch(input.value.trim()); });
    input.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){doSearch(input.value.trim());}else if(e.key==='Escape'){searchOverlay.remove(); searchOverlay=null;}});
    setTimeout(()=>input.focus(),50);
  }

  function doSearch(q){
    if(!q){ alert('Please type something to search.'); return; }
    const cards = $$('.product-card');
    const matches = cards.filter(card=>{
      const titleEl = card.querySelector('h3,h4,h2,h1');
      const title = titleEl ? titleEl.textContent.trim().toLowerCase():'';
      const alt = (card.querySelector('img')?.alt||'').toLowerCase();
      return title.includes(q.toLowerCase())||alt.includes(q.toLowerCase());
    });
    showSearchResults(q,matches);
  }

  function showSearchResults(query,matches){
    const prev = document.getElementById('elaf-search-results'); if(prev) prev.remove();
    const wrap = document.createElement('div'); wrap.id='elaf-search-results';
    Object.assign(wrap.style,{position:'fixed',top:'80px',left:'50%',transform:'translateX(-50%)',maxWidth:'1000px',width:'90%',zIndex:9998,background:'#fff',borderRadius:'12px',boxShadow:'0 10px 30px rgba(0,0,0,0.15)',padding:'18px',maxHeight:'70vh',overflow:'auto'});
    const heading = document.createElement('div'); heading.innerHTML=`<strong>Search results for:</strong> "${escapeHtml(query)}"`; heading.style.marginBottom='12px'; wrap.appendChild(heading);

    if(matches.length===0){
      const notFound=document.createElement('div'); notFound.textContent='Product not found'; notFound.style.padding='30px'; notFound.style.textAlign='center'; notFound.style.fontSize='18px'; wrap.appendChild(notFound);
    } else{
      const grid=document.createElement('div'); grid.style.display='grid'; grid.style.gridTemplateColumns='repeat(auto-fill,minmax(180px,1fr))'; grid.style.gap='12px';
      matches.forEach(card=>{
        const clone=card.cloneNode(true); clone.style.width='100%'; clone.style.boxSizing='border-box'; grid.appendChild(clone);
        const addBtn=clone.querySelector('.elaf-add-btn')||clone.querySelector('button');
        if(addBtn){
          addBtn.addEventListener('click', ()=>{
            const title=(card.querySelector('h3,h4')?.textContent||'Product').trim();
            const img=card.querySelector('img')?.src||'';
            const priceText=card.querySelector('p')?.textContent||'';
            addToCart({id:makeId(title,priceText),title,price:formatPrice(priceText),priceText,imgSrc:img,size:null}); renderCartCount();
          });
        }
      });
      wrap.appendChild(grid);
    }

    const closeBtn=document.createElement('button'); closeBtn.textContent='Close'; closeBtn.style.marginTop='14px'; closeBtn.style.padding='8px 12px'; closeBtn.style.border='none'; closeBtn.style.borderRadius='8px'; closeBtn.style.cursor='pointer'; closeBtn.addEventListener('click',()=>wrap.remove());
    wrap.appendChild(closeBtn); document.body.appendChild(wrap);
  }

  const escapeHtml=(str)=>str.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  function makeId(title,priceText){ return `${title.replace(/\s+/g,'-').toLowerCase()}__${String(priceText).replace(/\s+/g,'')}`; }

  function injectAddButtonsToCards(){
    const cards=$$('.product-card');
    cards.forEach(card=>{
      if(card.querySelector('.elaf-add-btn')) return;
      const viewLink=card.querySelector('a[href="#product-detail"]');
      const addBtn=document.createElement('button');
      addBtn.textContent='Add to Cart'; addBtn.className='elaf-add-btn';
      addBtn.style.padding='8px 10px'; addBtn.style.borderRadius='6px'; addBtn.style.border='none'; addBtn.style.cursor='pointer'; addBtn.style.background='#d6b3e0'; addBtn.style.color='white'; addBtn.style.marginLeft='8px';
      if(viewLink && viewLink.parentNode){ viewLink.parentNode.appendChild(addBtn); } else { card.appendChild(addBtn); }
      addBtn.addEventListener('click',()=>{
        const title=(card.querySelector('h3,h4')?.textContent||'Product').trim();
        const img=card.querySelector('img')?.src||'';
        const priceText=card.querySelector('p')?.textContent||'';
        addToCart({id:makeId(title,priceText),title,price:formatPrice(priceText),priceText,imgSrc:img,size:null}); renderCartCount();
        addBtn.textContent='Added'; setTimeout(()=>addBtn.textContent='Add to Cart',900);
      });
    });
  }

  function wireProductDetailAdd(){
    if(!productDetailAddBtn) return;
    productDetailAddBtn.addEventListener('click',()=>{
      const title=productDetailSection.querySelector('h2')?.textContent||'Product';
      const img=productDetailSection.querySelector('img')?.src||'';
      const priceText=productDetailSection.querySelector('.price')?.textContent||'';
      let sizeVal=null; if(productDetailSelect) sizeVal=productDetailSelect.value||null;
      addToCart({id:makeId(title+(sizeVal?`_${sizeVal}`:''),priceText),title,price:formatPrice(priceText),priceText,imgSrc:img,size:sizeVal});
      renderCartCount();
      productDetailAddBtn.textContent='Added'; setTimeout(()=>productDetailAddBtn.textContent='Add to Cart',900);
    });
  }

  function addToCart(item){
    const existing=cart.find(c=>c.id===item.id);
    if(existing){ existing.qty=(existing.qty||1)+1; } else { cart.push({...item,qty:1}); }
    saveCart(cart);
  }
  function removeFromCart(id){ cart=cart.filter(i=>i.id!==id); saveCart(cart); renderCartCount(); renderCartSection(); }
  function changeQty(id,qty){ const it=cart.find(i=>i.id===id); if(!it) return; it.qty=Math.max(1,Number(qty)||1); saveCart(cart); renderCartCount(); renderCartSection(); }
  function cartTotal(){ return cart.reduce((s,i)=>s+(i.price||0)*(i.qty||1),0); }

  function ensureCartBadge(){
    let badge=$('.elaf-cart-badge');
    if(!badge){ badge=document.createElement('span'); badge.className='elaf-cart-badge'; Object.assign(badge.style,{display:'inline-block',minWidth:'20px',height:'20px',padding:'0 6px',borderRadius:'12px',background:'#e48bb3',color:'#fff',fontSize:'13px',textAlign:'center',lineHeight:'20px',marginLeft:'6px',verticalAlign:'middle'}); cartBtn.insertAdjacentElement('afterend',badge); }
    return badge;
  }

  function renderCartCount(){
    const badge=ensureCartBadge();
    const totalQty=cart.reduce((s,i)=>s+(i.qty||0),0);
    badge.textContent=totalQty; badge.style.display=totalQty?'inline-block':'none';
  }

  function renderCartSection(){
    if(!cartSection) return;
    cartSection.innerHTML=''; const h2=document.createElement('h2'); h2.textContent='Your Shopping Cart'; cartSection.appendChild(h2);
    if(cart.length===0){ const empty=document.createElement('p'); empty.textContent='Your cart is empty.'; empty.style.padding='12px 0'; cartSection.appendChild(empty); return; }
    cart.forEach(item=>{
      const itemWrap=document.createElement('div'); itemWrap.className='cart-item'; Object.assign(itemWrap.style,{display:'flex',gap:'12px',alignItems:'center',marginBottom:'18px'});
      const img=document.createElement('img'); img.src=item.imgSrc||''; img.alt=item.title; img.style.width='120px'; img.style.borderRadius='8px'; itemWrap.appendChild(img);
      const info=document.createElement('div'); info.style.flex='1';
      const title=document.createElement('h4'); title.textContent=item.title;
      const price=document.createElement('p'); price.textContent=item.priceText||`Rs. ${item.price}`;
      const size=document.createElement('p'); size.textContent=item.size?`Size: ${item.size}`:'';
      const qtyRow=document.createElement('div'); Object.assign(qtyRow.style,{display:'flex',gap:'8px',alignItems:'center',marginTop:'8px'});
      const qtyInput=document.createElement('input'); qtyInput.type='number'; qtyInput.value=item.qty||1; qtyInput.min=1; qtyInput.style.width='60px'; qtyInput.addEventListener('change',()=>changeQty(item.id,qtyInput.value));
      const removeBtn=document.createElement('button'); removeBtn.textContent='Remove'; Object.assign(removeBtn.style,{marginLeft:'8px',padding:'6px 10px',border:'none',borderRadius:'6px',background:'#ffb6c1',color:'#fff'}); removeBtn.addEventListener('click',()=>removeFromCart(item.id));
      qtyRow.appendChild(qtyInput); qtyRow.appendChild(removeBtn);
      info.appendChild(title); info.appendChild(price); if(item.size) info.appendChild(size); info.appendChild(qtyRow);
      itemWrap.appendChild(info); cartSection.appendChild(itemWrap);
    });
    const totalWrap=document.createElement('div'); totalWrap.className='cart-total'; Object.assign(totalWrap.style,{textAlign:'center',marginTop:'12px'});
    const totalH3=document.createElement('h3'); totalH3.textContent=`Total: Rs. ${cartTotal().toLocaleString()}`; totalWrap.appendChild(totalH3);
    const checkoutBtn=document.createElement('button'); checkoutBtn.textContent='Proceed to Checkout'; Object.assign(checkoutBtn.style,{padding:'10px 18px',border:'none',borderRadius:'8px',background:'#a78bdc',color:'#fff',cursor:'pointer'});
    checkoutBtn.addEventListener('click',()=>{ alert('Checkout not implemented. This is a demo frontend.'); });
    totalWrap.appendChild(checkoutBtn); cartSection.appendChild(totalWrap);
  }

  function wireCartButton(){ cartBtn.addEventListener('click', (e)=>{ e.preventDefault(); renderCartSection(); hideAllSections(); showSection(cartSection); }); }
  function wireSearchButton(){ if(!searchBtn) return; searchBtn.addEventListener('click',(e)=>{ e.preventDefault(); createSearchOverlay(); }); }
  function wireExploreNow(){ if(!heroExploreBtn) return; heroExploreBtn.addEventListener('click',(e)=>{ e.preventDefault(); if(allProductsSections.length) showSection(allProductsSections[0]); }); }

  function initVisibility(){ hideAllSections(); if(heroSection) heroSection.style.display=''; }
  function wireEscape(){ window.addEventListener('keydown', (e)=>{ if(e.key==='Escape'){ const res=document.getElementById('elaf-search-results'); if(res) res.remove(); if(searchOverlay){searchOverlay.remove(); searchOverlay=null;} } }); }

  function init(){
    initVisibility();
    initNav();
    injectAddButtonsToCards();
    wireProductDetailAdd();
    wireCartButton();
    wireSearchButton();
    wireExploreNow();
    wireEscape();
    renderCartCount();
    setTimeout(injectAddButtonsToCards,600);
  }

  document.addEventListener('DOMContentLoaded', init);

})();



