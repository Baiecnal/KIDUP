const PLACEHOLDER = (label, bg='e8e4da', fg='171717') =>
  `https://placehold.co/600x600/${bg}/${fg}?text=${encodeURIComponent(label)}&font=roboto`;

/* =========================================================
   SHARED LOCALSTORAGE DATA
   Temporary prototype storage. Replace with backend later.
========================================================= */
const PRODUCTS_KEY = 'kidupProducts';
const COLLECTIONS_KEY = 'kidupCollections';
const CUSTOMERS_KEY = 'kidupCustomers';
const CUSTOMER_ORDERS_KEY = 'kidupCustomerOrders';
const RIDERS_KEY = 'kidupRiders';
const USERS_KEY = 'kidupUsers';
const SESSION_KEY = 'kidupCustomerEmail';
const CART_KEY_PREFIX = 'kidupCart_';
const GUEST_CART_KEY = 'kidupCart_guest';
let SHIPPING_FEE = 100;
async function refreshShippingFee(){try{const r=await fetch("/api/shipping-fee",{cache:"no-store"});if(r.ok){const d=await r.json();SHIPPING_FEE=Number(d.fee);}}catch(e){console.warn("Shipping fee unavailable:",e.message);}}
refreshShippingFee();
window.addEventListener("focus",refreshShippingFee);
const KIDUP_SIZES=['XS','S','M','L','XL','XXL'];
function getSizeStock(p,size){return Number(p?.colors?.[0]?.variants?.find(v=>v.size===size)?.stock||0);}
function sizeAvailable(p,size){return getSizeStock(p,size)>0;}
function sizeOf(item){return item.size||'M';}
function cartItemKey(item){return item.productId+'::'+sizeOf(item);}
function cartKeyOf(pid,size){return pid+'::'+size;}



const DEFAULT_COLLECTIONS = [
  { id:'signature', name:'Signature Collection', tagline:'Timeless pieces for everyday wear.', desc:'Timeless pieces for everyday wear.', img:'images/signature_model.webp', status:'Active', release:'2024-01-01', featured:true },
  { id:'vintage', name:'Vintage Collection', tagline:'Bold designs. Bright future.', desc:'Bold designs. Bright future.', img:'images/vintage_model.webp', status:'Active', release:'2024-02-01', featured:true },
  { id:'street', name:'Street Collection', tagline:'For the little kings and queens.', desc:'For the little kings and queens.', img:'images/street_model.webp', status:'Active', release:'2024-03-01', featured:true },
  { id:'premium', name:'Premium Plains Collection', tagline:'Street art inspired by youth culture.', desc:'Street art inspired by youth culture.', img:'images/premium_model.webp', status:'Active', release:'2024-04-01', featured:true }
];

function sharedProduct(id,name,collection,price,stock,img,imgHover,desc){
  return {
    id,name,collection,price,stock,img,imgHover,desc,
    sku:id,
    cost:Math.round(price*0.4),
    status:'Active',
    visibility:'Visible',
    dateAdded:'2026-01-01',
    icon:'👕',
    colors:[{color:'Default',variants:[{size:'Default',stock,reorder:5}]}]
  };
}

const DEFAULT_PRODUCTS = [
  sharedProduct('P-1001','Acid Wash','signature',999.99,24,'images/acid_wash.webp','images/signature_model.webp','Heavyweight cotton tee with the signature marker-scrawled KID.UP logo across the chest.'),
  sharedProduct('P-1002','Classy Cream','vintage',999.99,12,'images/classic_cream.webp','images/Classy Cream_Model.webp','Boxy premium piece with a soft comfortable finish.'),
  sharedProduct('P-1003','Raglan Tee','street',1199.99,5,'images/raglan_tees.webp','images/Raglan_Model.webp','Street-inspired raglan tee.'),
  sharedProduct('P-1004','Bloody Red','signature',999.99,18,'images/red_carmine.webp','images/CarmineRed_Model.webp','Oversized tee featuring the fractured star graphic.'),
  sharedProduct('P-1005','Premium Croptop Maroon','premium',999.99,9,'images/premium_cropmaroon.webp','images/Cropmaroon_Model.webp','Premium cropped maroon top.'),
  sharedProduct('P-1006','Premium Croptop White','premium',999.99,0,'images/premium_cropwhite.webp','images/Cropwhite_Model.webp','Premium cropped white top.'),
  sharedProduct('P-1007','Premium Black Tee','premium',999.99,15,'images/premium_black.webp','images/Premium Black_Model.webp','Premium black tee in soft-washed cotton.'),
  sharedProduct('P-1008','Premium Grey Tee','premium',999.99,7,'images/premium_gray.webp','images/Premium Gray_Model.webp','Premium grey tee with a relaxed silhouette.'),
  sharedProduct('P-1009','Choco Brown','vintage',999.99,0,'images/vintage_brown.webp','images/Chocobrown_Model.webp','Minimal brown vintage-inspired tee.'),
  sharedProduct('P-1010','Vintage Khaki','vintage',999.99,20,'images/vintage_khaki.webp','images/Khaki_Model.webp','Heavyweight cotton relaxed-fit vintage tee.'),
  sharedProduct('P-1011','Moon Black','vintage',999.99,11,'images/vintage_black.webp','images/Moonblack_Model.webp','Vintage black streetwear piece.'),
  sharedProduct('P-1012','Jersey Brazilian','signature',999.99,6,'images/signature_brazil.webp','images/Brazilian_Model.webp','Signature Brazilian-inspired jersey.'),
  sharedProduct('P-1013','Jersey Black','signature',999.99,6,'images/signature_black.webp','images/JerseyBlack_Model.webp','Signature black jersey.'),
  sharedProduct('P-1014','Charcoal Black','street',999.99,6,'images/street_black.webp','images/Charcoalblack_Model.webp','Charcoal black street collection piece.'),
  sharedProduct('P-1015','Navy Blue','street',999.99,6,'images/street_navyblue.webp','', 'Premium cotton fabric with a lightweight, comfortable feel.'),
  sharedProduct('P-1016','Royal Blue','street',999.99,6,'images/street_royalblue.webp','images/Royalblue_Model.webp','Royal blue street collection piece.')
];

const DEFAULT_CUSTOMERS = [];

function readShared(key,fallback=[]){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  }catch(e){ return fallback; }
}

function writeShared(key,value){
  localStorage.setItem(key,JSON.stringify(value));
}

function seedShared(key,defaults){
  const existing=readShared(key,[]);
  if(existing.length) return existing;

  const copy=JSON.parse(JSON.stringify(defaults));
  writeShared(key,copy);
  return copy;
}

function normalizeProduct(p){
  const copy={...p};

  if(typeof copy.stock!=='number'){
    copy.stock=(copy.colors||[]).reduce(
      (s,c)=>s+(c.variants||[]).reduce(
        (a,v)=>a+Number(v.stock||0),
        0
      ),
      0
    );
  }

  if(!copy.colors?.length){
    copy.colors=[
      {
        color:'Default',
        variants:[
          {
            size:'M',
            stock:copy.stock||0,
            reorder:5
          }
        ]
      }
    ];
  }

  copy.img=copy.img || PLACEHOLDER(copy.name);
  copy.desc=copy.desc || '';
  copy.status = copy.status === 'Active' ? 'Active' : 'Inactive';

  return copy;
}

function saveProducts(){
  writeShared(PRODUCTS_KEY,products);
}

function saveCollections(){
  writeShared(COLLECTIONS_KEY,collections);
}

function getStoredCustomers(){
  return readShared(CUSTOMERS_KEY,[]);
}

function saveStoredCustomers(list){
  writeShared(CUSTOMERS_KEY,list);
}

function getStoredCustomerOrders(){
  return readShared(CUSTOMER_ORDERS_KEY,[]);
}

function saveStoredCustomerOrders(list){
  writeShared(CUSTOMER_ORDERS_KEY,list);
}

function getStoredRiders(){
  return readShared(RIDERS_KEY,[]);
}


/* =========================================================
   ACCOUNT-SPECIFIC CART STORAGE
========================================================= */

// A cart belongs to a specific validated customer identity, never just a
// numeric SQL ID (IDs can be reused when a development database is reset).
// Version 2 intentionally ignores old ID-only / guest demo cart records.
function customerCartStorageKey(user){
  if(!user || user.role !== 'customer' || !user.id || !user.email) return null;
  return CART_KEY_PREFIX + 'v2_' +
    encodeURIComponent(String(user.id)) + '_' +
    encodeURIComponent(String(user.email).trim().toLowerCase());
}

function currentCartStorageKey(){
  return customerCartStorageKey(window.KidupAuth?.get());
}

function loadCartForCurrentAccount(){
  const key = isLoggedIn() ? currentCartStorageKey() : null;
  if(!key){ cart=[]; updateCartBadge(); return; }
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    cart=Array.isArray(saved) ? saved : [];
  }catch(e){ cart=[]; }
  cart=cart.map(item=>({...item,selected:item.selected!==false}));
  updateCartBadge();
}

function saveCurrentCart(){
  const key = isLoggedIn() ? currentCartStorageKey() : null;
  if(!key) return;
  try{ localStorage.setItem(key,JSON.stringify(cart)); }catch(e){}
}

function loadCartForCustomer(user){
  // Only read the cart belonging to the customer returned by SQL login.
  // Don't import a guest cart or a cart from a previous account.
  const key=customerCartStorageKey(user);
  try{
    const saved=key ? JSON.parse(localStorage.getItem(key)) : null;
    cart=Array.isArray(saved) ? saved : [];
  }catch(e){ cart=[]; }
  cart=cart.map(item=>({...item,selected:item.selected!==false}));
  updateCartBadge();
}

function initializeEmptyCartForNewCustomer(user){
  // A freshly registered account always starts with zero items, even when
  // SQL Server identity values have been reused during local development.
  const key=customerCartStorageKey({...user,role:'customer'});
  if(key) localStorage.setItem(key,'[]');
  if(user?.id) localStorage.removeItem(CART_KEY_PREFIX+user.id);
}


/* =========================================================
   STATE
========================================================= */

let collections = seedShared(
  COLLECTIONS_KEY,
  DEFAULT_COLLECTIONS
);

let products = seedShared(
  PRODUCTS_KEY,
  DEFAULT_PRODUCTS
).map(normalizeProduct);

// Customer records are only sourced from SQL Server.


let customer = {id:'',name:'',email:'',phone:''};

let cart = [];

let orders = getStoredCustomerOrders();

let orderCounter = orders.length
  ? Math.max(
      ...orders.map(
        o =>
          Number(
            String(
              o.orderNo || ''
            ).replace(/\D/g,'')
          ) || 0
      )
    ) + 1
  : 1;

let receiptCounter = orders.length
  ? Math.max(
      ...orders.map(
        o =>
          Number(
            String(
              o.receiptId || ''
            ).replace(/\D/g,'')
          ) || 0
      )
    ) + 1
  : 1;

let activeProductFilter = {
  collection:'',
  stock:''
};

let activeCollectionFilter = null;
let searchQuery = '';


/* =========================================================
   SHARED CATALOG
========================================================= */

function refreshSharedCatalog(){
  collections=readShared(
    COLLECTIONS_KEY,
    DEFAULT_COLLECTIONS
  );

  products=readShared(
    PRODUCTS_KEY,
    DEFAULT_PRODUCTS
  ).map(normalizeProduct);
}

function storefrontProducts(){
  const availableCollections=new Set(
    collections.filter(c=>c.status !== 'Inactive').map(
      c=>c.id
    )
  );

  return products.filter(
    p =>
      p.status==='Active'
      && availableCollections.has(p.collection)
  );
}


/* =========================================================
   HELPERS
========================================================= */

const $ = sel =>
  document.querySelector(sel);

const $$ = sel =>
  Array.from(
    document.querySelectorAll(sel)
  );

const money = n =>
  `₱${Number(n || 0).toLocaleString(
    'en-PH',
    {
      minimumFractionDigits:2,
      maximumFractionDigits:2
    }
  )}`;

const findProduct = id =>
  products.find(
    p=>p.id===id
  );

const findCollection = id =>
  collections.find(
    c=>c.id===id
  );

function toast(msg){
  const t=$('#toast');

  if(!t){
    return;
  }

  t.textContent=msg;

  t.classList.add(
    'show'
  );

  clearTimeout(
    toast._t
  );

  toast._t=setTimeout(
    ()=>t.classList.remove('show'),
    2400
  );
}


/* =========================================================
   ROUTING
========================================================= */

function navigate(view){

  if(
    (
      view==='profile'
      ||
      view==='orders'
    )
    &&
    !isLoggedIn()
  ){
    openAuthModal('login');
    return;
  }

  $$('.view').forEach(
    v=>v.classList.remove('active')
  );

  const target=$('#view-' + view);

  if(!target){
    return;
  }

  target.classList.add('active');

  $$('nav.primary-nav button').forEach(
    b=>b.classList.toggle(
      'active',
      b.dataset.nav===view
    )
  );

  window.scrollTo({
    top:0,
    behavior:'smooth'
  });

  if(view==='home'){
    renderHome();
  }

  if(view==='products'){
    renderProducts();
  }

  if(view==='collections'){
    renderCollections();
  }

  if(view==='cart'){
    renderCart();
  }

  if(view==='orders'){
    renderOrders();
  }

  if(view==='profile'){
    renderProfile();
  }

  if(view==='search'){
    renderSearch();
  }
}

document.addEventListener(
  'click',
  e=>{

    const nav=e.target.closest(
      '[data-nav]'
    );

    if(nav){
      e.preventDefault();

      navigate(
        nav.dataset.nav
      );
    }
  }
);


/* =========================================================
   PRODUCT CARD
========================================================= */

function productCard(p){

  const coll=findCollection(
    p.collection
  );

  const inStock=
    p.stock>0;

  return `
    <div
      class="card"
      data-pid="${p.id}"
    >

      <div
        class="card-media"
        data-open-product="${p.id}"
      >

        <img
          class="card-img-default"
          src="${p.img}"
          alt="${p.name}"
          loading="lazy" decoding="async"
        >

        ${
          p.imgHover
            ? `
              <img
                class="card-img-hover"
                src="${p.imgHover}"
                alt="${p.name} model"
                loading="lazy" decoding="async"
              >
            `
            : ''
        }

        <span
          class="stock-flag ${inStock ? '' : 'out'}"
        >
          ${inStock ? 'In Stock' : 'No Stock'}
        </span>

        <span class="collection-flag">
          ${coll ? coll.name : ''}
        </span>

      </div>

      <div class="card-body">

        <h3 data-open-product="${p.id}">
          ${p.name}
        </h3>

        <div class="price-row">

          <span class="price">
            ${money(p.price)}
          </span>

          <span
            class="stock-txt ${inStock ? 'in' : 'out'}"
          >
            ${
              inStock
                ? 'In Stock'
                : 'Unavailable'
            }
          </span>

        </div>

        <div class="card-actions">

          <button
            class="btn btn-small"
            data-open-product="${p.id}"
            style="
              background:var(--paper);
              border-color:var(--ink);
            "
          >
            Details
          </button>

          <button
            class="btn btn-small"
            data-open-product="${p.id}"
            ${inStock ? '' : 'disabled'}
          >
            Add to Cart
          </button>

        </div>

      </div>

    </div>
  `;
}


/* =========================================================
   HOME
========================================================= */

function renderHome(){

  refreshSharedCatalog();

  const visible=
    storefrontProducts();

  const activeCollections=
    collections.filter(c=>c.status !== 'Inactive');

  $('#featuredGrid').innerHTML=
    visible
      .slice(0,4)
      .map(productCard)
      .join('');

  $('#homeCollGrid').innerHTML=
    activeCollections
      .map(collCard)
      .join('');
}

function collCard(c){

  const count=
    storefrontProducts()
      .filter(
        p=>p.collection===c.id
      )
      .length;

  return `
    <div class="coll-card">

      <div
        class="cimg"
        style="
          background-image:url('${c.img}')
        "
      >
      </div>

      <div class="coll-count">
        ${count}
        Product${count!==1 ? 's' : ''}
      </div>

      <h3>
        ${c.name}
      </h3>

      <p>
        ${c.tagline}
      </p>

      <button
        class="btn btn-small"
        data-view-collection="${c.id}"
      >
        Shop Collection
      </button>

    </div>
  `;
}


/* =========================================================
   COLLECTIONS
========================================================= */

function renderCollections(){

  refreshSharedCatalog();

  $('#collectionsGrid').innerHTML=
    collections.filter(c=>c.status !== 'Inactive')
      .map(collCard)
      .join('');
}


/* =========================================================
   PRODUCTS
========================================================= */

function populateCollectionFilter(){

  const sel=
    $('#filterCollection');

  sel.innerHTML=
    '<option value="">All Collections</option>'
    +
    collections.filter(c=>c.status !== 'Inactive')
      .map(
        c=>`
          <option value="${c.id}">
            ${c.name}
          </option>
        `
      )
      .join('');
}

function renderProducts(){

  refreshSharedCatalog();

  populateCollectionFilter();

  if(activeCollectionFilter){

    $('#filterCollection').value=
      activeCollectionFilter;

    activeProductFilter.collection=
      activeCollectionFilter;

    activeCollectionFilter=
      null;

  }else{

    $('#filterCollection').value=
      activeProductFilter.collection;
  }

  $('#filterStock').value=
    activeProductFilter.stock;

  applyProductFilters();
}

function applyProductFilters(){

  let list=
    storefrontProducts().slice();

  const {
    collection,
    stock
  }=activeProductFilter;

  if(collection){
    list=list.filter(
      p=>p.collection===collection
    );
  }

  if(stock==='in'){
    list=list.filter(
      p=>p.stock>0
    );
  }

  if(stock==='out'){
    list=list.filter(
      p=>p.stock===0
    );
  }

  $('#productCount').textContent=
    `${list.length} product${list.length!==1 ? 's' : ''}`;

  $('#productsGrid').innerHTML=
    list.length
      ? list.map(productCard).join('')
      : `
        <div
          class="empty"
          style="grid-column:1/-1;"
        >
          <div class="stamp">
            Nada Here
          </div>

          <p>
            No products match these filters.
          </p>

        </div>
      `;
}


/* =========================================================
   SEARCH
========================================================= */

function renderSearch(){
  // The navigation-bar search is the sole customer search field.
  $('#quickSearch').value = searchQuery;
  runSearch();
}

function runSearch(){

  const q=
    searchQuery
      .trim()
      .toLowerCase();

  let results=[];

  if(q){

    results=
      storefrontProducts()
        .filter(
          p=>{

            const coll=
              findCollection(
                p.collection
              );

            return (
              p.name
                .toLowerCase()
                .includes(q)
              ||
              (
                coll
                &&
                coll.name
                  .toLowerCase()
                  .includes(q)
              )
            );
          }
        );
  }

  $('#searchCount').textContent=
    q
      ? `${results.length} result${results.length!==1 ? 's' : ''} for "${searchQuery}"`
      : 'Type a product or collection name to begin';

  $('#searchGrid').innerHTML=
    !q
      ? `
        <div
          class="empty"
          style="grid-column:1/-1;"
        >
          <div class="stamp">
            Ready When You Are
          </div>

          <p>
            Search across every product and collection in the store.
          </p>

        </div>
      `
      : results.length
      ? results
          .map(productCard)
          .join('')
      : `
        <div
          class="empty"
          style="grid-column:1/-1;"
        >
          <div class="stamp">
            No Match
          </div>

          <p>
            Nothing found for "${searchQuery}".
          </p>

        </div>
      `;
}


/* =========================================================
   PRODUCT MODAL
========================================================= */

function openProductModal(pid){

  refreshSharedCatalog();

  const p=
    findProduct(pid);

  if(!p){
    return;
  }

  const coll=
    findCollection(
      p.collection
    );

  const inStock=
    p.stock>0;

  $('#pmName').textContent=
    p.name;

  $('#productModalBody').innerHTML=`
    <div class="product-detail-image-frame">
      <img
        class="product-detail-image"
        src="${p.img}"
        alt="${p.name}"
        decoding="async"
      >
    </div>

    <div class="field">
      <label>Product ID</label>
      <div class="value">
        ${p.id}
      </div>
    </div>

    <div class="field">
      <label>Collection</label>
      <div class="value">
        ${coll ? coll.name : '—'}
      </div>
    </div>

    <div class="field">
      <label>Price</label>
      <div class="value">
        ${money(p.price)}
      </div>
    </div>

    <div class="field">

      <label>
        Availability
      </label>

      <div
        class="value stock-txt ${inStock ? 'in' : 'out'}"
      >
        ${
          inStock
            ? 'In Stock'
            : 'No Stock Available'
        }
      </div>

    </div>

    <div class="field">

      <label>
        Description
      </label>

      <div
        class="value"
        style="font-weight:400;"
      >
        ${p.desc}
      </div>

    </div>

    <div class="field">
      <label>Choose size</label>
      <div id="kidupSizeButtons" class="kidup-size-buttons" role="group" aria-label="Choose clothing size">
        ${KIDUP_SIZES.map(size=>`<button type="button" class="kidup-size-btn ${sizeAvailable(p,size)?'is-available':''}" data-select-size="${size}" aria-pressed="false" ${sizeAvailable(p,size)?'':'disabled aria-label="'+size+' out of stock"'}>${size}</button>`).join('')}
      </div>
      <input type="hidden" id="kidupSelectedSize" value="">
      <div id="kidupSizeMessage" class="kidup-size-hint" aria-live="polite">${inStock?'Select an available size':'No Stock Available'}</div>
    </div>
    <button
      class="btn full"
      data-add-cart="${p.id}"
      disabled
      style="margin-top:6px;"
    >
      ${inStock?'Select a Size':'No Stock Available'}
    </button>
  `;

  openModal(
    'productModalBackdrop'
  );
}


/* =========================================================
   CART
========================================================= */

function addToCart(pid,requestedSize){
  if(!isLoggedIn()){ openAuthModal('login'); toast('Please log in to add products to your cart'); return; }

  refreshSharedCatalog();

  const p=
    findProduct(pid);

  if(
    !p
    ||
    p.stock<=0
    || p.status !== 'Active'
    || !collections.some(c=>c.id===p.collection && c.status !== 'Inactive')
  ){
    return;
  }

  const size=requestedSize||document.getElementById('kidupSelectedSize')?.value;
  if(!size||!sizeAvailable(p,size)){toast('This size is out of stock');return;}
  const available=getSizeStock(p,size);
  const existing=cart.find(c=>c.productId===pid&&sizeOf(c)===size);

  if(existing){

    if(existing.qty>=available){

      toast(
        `No more stock available for ${p.name} (${size})`
      );

      return;
    }

    existing.qty++;
    existing.selected=true;

  }else{

    cart.push({
      productId:pid,
      size,
      qty:1,
      selected:true
    });
  }

  saveCurrentCart();
  updateCartBadge();

  toast(
    `Added "${p.name}" (${size}) to cart`
  );
}

function updateCartBadge(){

  const badge=
    $('#cartBadge');

  if(!badge){
    return;
  }

  badge.textContent=
    cart.reduce(
      (s,c)=>s+c.qty,
      0
    );
}

function toggleCartItem(pid){

  const item=
    cart.find(
      c=>cartItemKey(c)===pid
    );

  if(!item){
    return;
  }

  item.selected=
    !item.selected;

  saveCurrentCart();
  renderCart();
}

function toggleSelectAllCart(){

  const allSelected=
    cart.length>0
    &&
    cart.every(
      c=>c.selected
    );

  cart.forEach(
    c=>{
      c.selected=
        !allSelected;
    }
  );

  saveCurrentCart();
  renderCart();
}

function selectedCartItems(){
  return cart.filter(
    c=>c.selected
  );
}

function selectedCartQuantity(){
  return selectedCartItems()
    .reduce(
      (s,c)=>s+c.qty,
      0
    );
}

function selectedCartTotal(){

  return selectedCartItems()
    .reduce(
      (s,c)=>{

        const p=
          findProduct(
            c.productId
          );

        return (
          s
          +
          (
            p
              ? p.price*c.qty
              : 0
          )
        );
      },
      0
    );
}

function renderCart(){

  refreshSharedCatalog();

  const container=
    $('#cartContent');

  cart=cart.filter(c=>findProduct(c.productId));

  saveCurrentCart();

  if(!cart.length){

    container.innerHTML=`
      <div class="empty">

        <div class="stamp">
          Cart's Empty
        </div>

        <p>
          Nothing here yet — go find something to wear.
        </p>

        <br>

        <button
          class="btn"
          data-nav="products"
        >
          Browse Products
        </button>

      </div>
    `;

    return;
  }

  const allSelected=
    cart.every(
      c=>c.selected
    );

  const selectedQty=
    selectedCartQuantity();

  const selectedTotal=
    selectedCartTotal();

  const rows=
    cart.map(
      c=>{

        const p=
          findProduct(
            c.productId
          );

        const subtotal=
          p.price*c.qty;

        const coll=
          findCollection(
            p.collection
          );

        return `
          <tr
            class="${c.selected ? 'cart-selected-row' : ''}"
            data-cart-pid="${p.id}"
          >

            <td
              style="
                width:44px;
                text-align:center;
              "
            >

              <input
                type="checkbox"
                class="cart-check"
                ${c.selected ? 'checked' : ''}
                onchange="toggleCartItem('${cartItemKey(c)}')"
              >

            </td>

            <td>

              <div class="cart-item-info">

                <img
                  src="${p.img}"
                  alt="${p.name}"
                >

                <div>

                  <strong>${p.name} — ${sizeOf(c)}</strong>

                  <br>

                  <span
                    style="
                      font-family:var(--font-mono);
                      font-size:11px;
                      color:var(--gray-500);
                    "
                  >
                    ${coll?.name || ''}
                  </span>

                </div>

              </div>

            </td>

            <td>
              ${money(p.price)}
            </td>

            <td>

              <div class="qty-control">

                <button
                  data-qty-minus="${cartItemKey(c)}"
                >
                  &minus;
                </button>

                <span>
                  ${c.qty}
                </span>

                <button
                  data-qty-plus="${cartItemKey(c)}"
                  ${c.qty>=getSizeStock(p,sizeOf(c)) ? 'disabled' : ''}
                >
                  &plus;
                </button>

              </div>

            </td>

            <td>
              ${money(subtotal)}
            </td>

            <td>

              <button
                class="remove-btn"
                data-remove-cart="${cartItemKey(c)}"
              >
                Remove
              </button>

            </td>

          </tr>
        `;
      }
    )
    .join('');

  container.innerHTML=`
    <div class="cart-select-bar">

      <label class="cart-select-all">

        <input
          type="checkbox"
          class="cart-check"
          ${allSelected ? 'checked' : ''}
          onchange="toggleSelectAllCart()"
        >

        <span>
          Select All (${cart.length})
        </span>

      </label>

    </div>

    <table class="cart-table">

      <thead>
        <tr>
          <th style="width:44px;"></th>
          <th>Product</th>
          <th>Price</th>
          <th>Quantity</th>
          <th>Subtotal</th>
          <th></th>
        </tr>
      </thead>

      <tbody>
        ${rows}
      </tbody>

    </table>

    <div class="cart-summary">

      <div class="summary-box">

        <div class="summary-row">
          <span>Selected Items</span>
          <span>${selectedQty}</span>
        </div>

        <div class="summary-row">
          <span>Shipping</span>
          <span>Calculated at checkout</span>
        </div>

        <div class="summary-row total">
          <span>Selected Total</span>
          <span>${money(selectedTotal)}</span>
        </div>

        <button
          class="btn full"
          id="checkoutBtn"
          style="margin-top:16px;"
          ${selectedQty===0 ? 'disabled' : ''}
        >
          Proceed to Checkout
          ${selectedQty ? ` (${selectedQty})` : ''}
        </button>

      </div>

    </div>
  `;
}


/* =========================================================
   ORDERS / CHECKOUT
========================================================= */

function checkout(){

  if(!isLoggedIn()){

    openAuthModal(
      'login'
    );

    return;
  }

  openCheckoutModal();
}

function currentCheckoutItems(){

  return cart
    .filter(
      c=>c.selected
    )
    .map(
      c=>{

        const p=
          findProduct(
            c.productId
          );

        return {
          productId:p.id,
          size:sizeOf(c),
          name:p.name,
          price:p.price,
          qty:c.qty,
          subtotal:p.price*c.qty,
          img:p.img
        };
      }
    );
}

async function openCheckoutModal(){
  await refreshShippingFee();

  if(
    currentCheckoutItems()
      .length===0
  ){

    toast(
      'Select at least one product to check out'
    );

    return;
  }

  const items=
    currentCheckoutItems();

  const productSubtotal=
    items.reduce(
      (s,i)=>s+i.subtotal,
      0
    );

  const shippingSubtotal=
    SHIPPING_FEE;

  const total=
    productSubtotal
    +
    shippingSubtotal;

  const itemCount=
    items.reduce(
      (s,i)=>s+i.qty,
      0
    );

  $('#checkoutModalBody').innerHTML=`
    <div class="checkout-section">

      <div class="checkout-section-title">
        Delivery Information
      </div>

      <div class="checkout-grid">

        <div class="checkout-field">
          <label>Full Name</label>
          <input id="coName" value="${customer.name}">
        </div>

        <div class="checkout-field">
          <label>Contact Number</label>
          <input id="coPhone" type="tel" inputmode="tel" maxlength="13" value="${String(customer.phone||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">
        </div>

        <div class="checkout-field">
          <label>Email</label>
          <input id="coEmail" type="email" value="${customer.email}">
        </div>

        <div
          class="checkout-field"
          style="grid-column:1/-1;"
        >
          <label>Delivery Address</label>
          <textarea
            id="coAddress"
            placeholder="Enter delivery address"
          ></textarea>
        </div>

      </div>

      <div class="checkout-note">
        You can edit these details for this order only.
        Your customer account information will not be changed.
      </div>

    </div>

    <div class="checkout-section">

      <div class="checkout-section-title">
        Products
      </div>

      <div class="checkout-items">

        ${
          items
            .map(
              i=>`
                <div class="checkout-item">

                  <img
                    src="${i.img}"
                    alt="${i.name}"
                  >

                  <div>

                    <div class="checkout-item-name">
                      ${i.name} (${i.size||'M'})
                    </div>

                    <div class="checkout-item-meta">
                      ${money(i.price)}
                      ×
                      ${i.qty}
                    </div>

                  </div>

                  <div class="checkout-item-price">
                    ${money(i.subtotal)}
                  </div>

                </div>
              `
            )
            .join('')
        }

      </div>

      <div class="checkout-totals">

        <div class="checkout-total-row">
          <span>Product Subtotal</span>
          <strong>${money(productSubtotal)}</strong>
        </div>

        <div class="checkout-total-row">
          <span>Shipping Subtotal</span>
          <strong>${money(shippingSubtotal)}</strong>
        </div>

        <div class="checkout-total-row grand">
          <span>Total</span>
          <span>${money(total)}</span>
        </div>

      </div>

    </div>

    <div class="checkout-section">

      <div class="checkout-section-title">
        Payment Method
      </div>

      <div class="payment-options">

        <label class="payment-option">

          <input
            type="radio"
            name="checkoutPayment"
            value="GCash"
            checked
          >

          <span class="payment-card">
            <span class="payment-title">GCash</span>
            <span class="payment-sub">Pay using your GCash account</span>
          </span>

        </label>

        <label class="payment-option">

          <input
            type="radio"
            name="checkoutPayment"
            value="Bank Transfer"
          >

          <span class="payment-card">
            <span class="payment-title">Bank Transfer</span>
            <span class="payment-sub">Pay by bank transfer</span>
          </span>

        </label>

      </div>

    </div>

    <div class="checkout-footer">

      <div>

        <div class="checkout-footer-summary">
          ${itemCount}
          item${itemCount!==1 ? 's' : ''}
        </div>

        <div class="checkout-footer-total">
          ${money(total)}
        </div>

      </div>

      <button
        class="btn checkout-place-btn"
        id="placeOrderBtn"
        onclick="placeOrder()"
      >
        Place Order
      </button>

    </div>
  `;

  openModal(
    'checkoutModalBackdrop'
  );
}

async function placeOrder(){
  await refreshShippingFee();

  if(
    currentCheckoutItems()
      .length===0
  ){

    closeModal(
      'checkoutModalBackdrop'
    );

    return;
  }

  const name=
    $('#coName')
      .value
      .trim();

  const phone=
    $('#coPhone')
      .value
      .trim();

  const email=
    $('#coEmail')
      .value
      .trim();

  const address=
    $('#coAddress')
      .value
      .trim();

  const payment=
    document.querySelector(
      'input[name="checkoutPayment"]:checked'
    )?.value;

  if(
    !name
    ||
    !phone
    ||
    !email
    ||
    !address
  ){

    toast(
      'Please complete the delivery information'
    );

    return;
  }

  if(!validPHPhone(phone)){ toast('Enter a valid Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX.'); return; }

  if(!payment){

    toast(
      'Please select a payment method'
    );

    return;
  }

  const items=
    currentCheckoutItems()
      .map(
        ({
          img,
          ...i
        })=>i
      );

  const productSubtotal=
    items.reduce(
      (s,i)=>s+i.subtotal,
      0
    );

  const shippingSubtotal=
    SHIPPING_FEE;

  const total=
    productSubtotal
    +
    shippingSubtotal;

  const orderNo=
    `ORD-${Date.now()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;

  const receiptId=
    `RCPT-${String(receiptCounter++)
      .padStart(6,'0')}`;

  const trackingNo=
    `TRK-${Date.now()
      .toString()
      .slice(-8)}`;

  const createdAt=
    new Date()
      .toISOString();

  const order={
    orderNo,
    receiptId,
    trackingNo,
    createdAt,

    date:
      new Date()
        .toLocaleDateString(
          'en-US',
          {
            year:'numeric',
            month:'short',
            day:'numeric'
          }
        ),

    items,
    productSubtotal,
    shippingSubtotal,
    total,
    paymentMethod:payment,
    paymentStatus:['GCash','Bank Transfer'].includes(payment) ? 'Paid' : 'Pending',
    status:'Pending',
    riderId:null,
    customerId:customer.id,

    deliveryInfo:{
      name,
      email,
      phone,
      address
    }
  };

  items.forEach(i=>{
    const p=findProduct(i.productId);
    if(!p)return;
    const v=p.colors?.[0]?.variants?.find(v=>v.size===i.size);
    if(v)v.stock=Math.max(0,v.stock-i.qty);
    p.stock=(p.colors?.[0]?.variants||[]).reduce((n,v)=>n+Number(v.stock||0),0);
  });

  saveProducts();

  const allOrders=
    getStoredCustomerOrders();

  allOrders.unshift(
    order
  );

  saveStoredCustomerOrders(
    allOrders
  );

  orders=
    allOrders;

  const directory=
    getStoredCustomers();

  const customerIndex=
    directory.findIndex(
      c=>c.id===customer.id
    );

  const now=
    new Date()
      .toISOString();

  if(customerIndex!==-1){

    directory[customerIndex]={
      ...directory[customerIndex],
      name:customer.name,
      email:customer.email,
      phone:customer.phone,
      status:
        directory[customerIndex].status
        ||
        'Active',
      lastActivityAt:now
    };

    const recentCustomer=
      directory.splice(
        customerIndex,
        1
      )[0];

    directory.unshift(
      recentCustomer
    );

  }else{

    directory.unshift({
      ...customer,
      status:'Active',
      createdAt:now,
      lastActivityAt:now
    });
  }

  saveStoredCustomers(
    directory
  );

  cart=
    cart.filter(
      item=>!item.selected
    );

  saveCurrentCart();
  updateCartBadge();

  closeModal(
    'checkoutModalBackdrop'
  );

  toast(
    `Order ${order.orderNo} placed!`
  );

  navigate(
    'orders'
  );
}


/* =========================================================
   ORDERS
========================================================= */

function statusClass(status){

  return status==='Delivered'
    ? 'status-delivered'
    : status==='Shipped'
    ? 'status-shipped'
    : 'status-processing';
}

function renderOrders(){

  if(window.KidupSync) window.KidupSync.refreshOrdersAndRiders();
  orders=
    getStoredCustomerOrders();

  const customerOrders=
    orders
      .filter(
        o=>o.customerId===customer.id || (o.deliveryInfo?.email || '').toLowerCase() === (customer.email || '').toLowerCase()
      )
      .sort(
        (a,b)=>
          new Date(
            b.createdAt || 0
          )
          -
          new Date(
            a.createdAt || 0
          )
      );

  const container=
    $('#ordersContent');

  if(
    customerOrders.length===0
  ){

    container.innerHTML=`
      <div class="empty">

        <div class="stamp">
          No Orders Yet
        </div>

        <p>
          Checkout from your cart to see your orders here.
        </p>

        <br>

        <button
          class="btn"
          data-nav="products"
        >
          Start Shopping
        </button>

      </div>
    `;

    return;
  }

  container.innerHTML=
    customerOrders
      .map(
        o=>`
          <div class="order-card">

            <div class="order-col">
              <label>Order Number</label>
              <span class="oid">${o.orderNo}</span>
            </div>

            <div class="order-col">
              <label>Order Date</label>
              <span>${o.date}</span>
            </div>

            <div class="order-col">
              <label>Total Price</label>
              <span>${money(o.total)}</span>
            </div>

            <div class="order-col">

              <label>
                Order Status
              </label>

              <span
                class="status-pill ${statusClass(o.status)}"
              >
                ${o.status}
              </span>

            </div>

            <button
              class="btn btn-small"
              style="margin-left:auto;"
              data-view-receipt="${o.orderNo}"
            >
              View Receipt
            </button>

          </div>
        `
      )
      .join('');
}


/* =========================================================
   RECEIPT
========================================================= */

function openReceipt(orderNo){

  if(window.KidupSync) window.KidupSync.refreshOrdersAndRiders();
  orders=
    getStoredCustomerOrders();

  const o=
    orders.find(
      x=>
        x.orderNo===orderNo
        &&
        (x.customerId===customer.id || (x.deliveryInfo?.email || '').toLowerCase() === (customer.email || '').toLowerCase())
    );

  if(!o){
    return;
  }

  const d=
    o.deliveryInfo
    ||
    o.customerSnapshot
    ||
    customer;

  const rider=
    getStoredRiders()
      .find(
        r=>r.id===o.riderId
      );

  const productSubtotal=
    o.productSubtotal
    ??
    o.items.reduce(
      (s,i)=>s+i.subtotal,
      0
    );

  const shippingSubtotal=
    o.shippingSubtotal
    ??
    0;

  $('#receiptBody').innerHTML=`
    <div class="receipt-block">

      <div class="receipt-block-title">
        Receipt Information
      </div>

      <div class="field">
        <label>Receipt Number</label>
        <div class="value">${o.receiptId}</div>
      </div>

      <div class="field">
        <label>Tracking Number</label>
        <div class="value">${o.trackingNo || 'Not available yet'}</div>
      </div>

    </div>

    <div class="receipt-block">

      <div class="receipt-block-title">
        Order Information
      </div>

      <div class="field">
        <label>Order Number</label>
        <div class="value">${o.orderNo}</div>
      </div>

      <div class="field">
        <label>Order Date</label>
        <div class="value">${o.date}</div>
      </div>

      <div class="field">

        <label>
          Order Status
        </label>

        <div class="value">

          <span
            class="status-pill ${statusClass(o.status)}"
          >
            ${o.status}
          </span>

        </div>

      </div>

    </div>

    <div class="receipt-block">

      <div class="receipt-block-title">
        Customer & Delivery Information
      </div>

      <div class="field">
        <label>Customer Name</label>
        <div class="value">${d.name}</div>
      </div>

      <div class="field">
        <label>Email</label>
        <div class="value">${d.email}</div>
      </div>

      <div class="field">
        <label>Contact Number</label>
        <div class="value">${d.phone}</div>
      </div>

      <div class="field">
        <label>Delivery Address</label>
        <div class="value">${d.address}</div>
      </div>

    </div>

    <div class="receipt-block">

      <div class="receipt-block-title">
        Ordered Products
      </div>

      <table class="receipt-table">

        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Subtotal</th>
          </tr>
        </thead>

        <tbody>

          ${
            o.items
              .map(
                i=>`
                  <tr>
                    <td>${i.name} (${i.size||'M'})</td>
                    <td>${i.qty}</td>
                    <td>${money(i.price)}</td>
                    <td>${money(i.subtotal)}</td>
                  </tr>
                `
              )
              .join('')
          }

        </tbody>

      </table>

      <div class="checkout-total-row">
        <span>Product Subtotal</span>
        <strong>${money(productSubtotal)}</strong>
      </div>

      <div class="checkout-total-row">
        <span>Shipping Subtotal</span>
        <strong>${money(shippingSubtotal)}</strong>
      </div>

      <div class="receipt-total">
        <span>Total Price</span>
        <span>${money(o.total)}</span>
      </div>

    </div>

    <div class="receipt-block">

      <div class="receipt-block-title">
        Payment Information
      </div>

      <div class="field">
        <label>Payment Method</label>
        <div class="value">${o.paymentMethod || '—'}</div>
      </div>

      <div class="field">
        <label>Payment Status</label>
        <div class="value">${(['GCash','Bank Transfer'].includes(o.paymentMethod)) ? 'Paid' : 'Pending'}</div>
      </div>

    </div>

    <div class="receipt-rider">

      <div class="receipt-block-title">
        Rider Information
      </div>

      ${
        rider
          ? `
            <div class="field">
              <label>Rider Name</label>
              <div class="value">${rider.name}</div>
            </div>

            <div class="field">
              <label>Contact Number</label>
              <div class="value">${rider.contact}</div>
            </div>

            <div class="field">
              <label>Rider Address</label>
              <div class="value">${rider.address}</div>
            </div>
          `
          : `
            <div
              class="value"
              style="
                color:var(--gray-500);
                font-weight:500;
              "
            >
              A rider has not been assigned to this order yet.
            </div>
          `
      }

    </div>
  `;

  openModal(
    'receiptModalBackdrop'
  );
}


/* =========================================================
   PROFILE
========================================================= */

function renderProfile(){

  $('#profileView').style.display=
    '';

  $('#profileEditForm').style.display=
    'none';

  $('#profileAvatar').textContent=
    customer.name
      .split(' ')
      .map(
        n=>n[0]
      )
      .join('')
      .slice(0,2)
      .toUpperCase();

  $('#pCustId').textContent=
    customer.id;

  $('#pName').textContent=
    customer.name;

  $('#pEmail').textContent=
    customer.email;

  $('#pPhone').textContent=
    customer.phone;
}

function openProfileEdit(){

  $('#editName').value=
    customer.name;

  $('#editEmail').value=
    customer.email;

  $('#editPhone').value=
    customer.phone;

  $('#profileView').style.display=
    'none';

  $('#profileEditForm').style.display=
    'block';
}


/* =========================================================
   MODALS
========================================================= */

function resetAuthForms(){
  document.getElementById('loginForm')?.reset();
  document.getElementById('registerForm')?.reset();
}

function openModal(id){
  $('#' + id)
    .classList.add(
      'active'
    );
}

function closeModal(id){
  if(id==='authModalBackdrop') resetAuthForms();
  $('#' + id)
    .classList.remove(
      'active'
    );
}


/* =========================================================
   EVENTS
========================================================= */

document.addEventListener(
  'click',
  e=>{

    const open=
      e.target.closest(
        '[data-open-product]'
      );

    if(open){

      openProductModal(
        open.dataset.openProduct
      );

      return;
    }

    const sizeButton=e.target.closest('[data-select-size]');
    if(sizeButton){
      if(sizeButton.disabled)return;
      const group=sizeButton.closest('#kidupSizeButtons');
      if(!group)return;
      group.querySelectorAll('[data-select-size]').forEach(button=>{
        const selected=button===sizeButton;
        button.classList.toggle('is-selected',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
      const selectedField=document.getElementById('kidupSelectedSize');
      if(selectedField)selectedField.value=sizeButton.dataset.selectSize;
      const addButton=document.querySelector('#productModalBody [data-add-cart]');
      if(addButton){addButton.disabled=false;addButton.textContent='Add to Cart';}
      const msg=document.getElementById('kidupSizeMessage');
      if(msg)msg.textContent='Selected: '+sizeButton.dataset.selectSize;
      return;
    }

    const add=
      e.target.closest(
        '[data-add-cart]'
      );

    if(
      add
      &&
      !add.disabled
    ){

      addToCart(add.dataset.addCart,document.getElementById('kidupSelectedSize')?.value||undefined);

      return;
    }

    const viewColl=
      e.target.closest(
        '[data-view-collection]'
      );

    if(viewColl){

      activeCollectionFilter=
        viewColl.dataset.viewCollection;

      navigate(
        'products'
      );

      return;
    }

    const viewReceipt=
      e.target.closest(
        '[data-view-receipt]'
      );

    if(viewReceipt){

      openReceipt(
        viewReceipt.dataset.viewReceipt
      );

      return;
    }

    const qtyMinus=
      e.target.closest(
        '[data-qty-minus]'
      );

    if(qtyMinus){

      const item=
        cart.find(
          c=>
            cartItemKey(c)===qtyMinus.dataset.qtyMinus
        );

      if(item){

        item.qty--;

        if(item.qty<=0){

          cart=
            cart.filter(
              c=>c!==item
            );
        }

        saveCurrentCart();
        updateCartBadge();
        renderCart();
      }

      return;
    }

    const qtyPlus=
      e.target.closest(
        '[data-qty-plus]'
      );

    if(qtyPlus){

      const item=
        cart.find(
          c=>
            cartItemKey(c)===qtyPlus.dataset.qtyPlus
        );

      const p=
        findProduct(
          item?.productId
        );

      if(
        item
        &&
        p
        &&
        item.qty<getSizeStock(p,sizeOf(item))
      ){

        item.qty++;

        saveCurrentCart();
        updateCartBadge();
        renderCart();
      }

      return;
    }

    const remove=
      e.target.closest(
        '[data-remove-cart]'
      );

    if(remove){

      cart=
        cart.filter(
          c=>
            cartItemKey(c)!==remove.dataset.removeCart
        );

      saveCurrentCart();
      updateCartBadge();
      renderCart();

      return;
    }

    if(
      e.target.id==='checkoutBtn'
    ){

      checkout();

      return;
    }

    const closeBtn=
      e.target.closest(
        '[data-close]'
      );

    if(closeBtn){

      closeModal(
        closeBtn.dataset.close
      );

      return;
    }

    if(
      e.target
        .classList
        .contains(
          'modal-backdrop'
        )
    ){

      if(e.target.id==='authModalBackdrop') resetAuthForms();
      e.target
        .classList
        .remove(
          'active'
        );

      return;
    }

    if(
      e.target.id==='editProfileBtn'
    ){

      openProfileEdit();

      return;
    }

    if(
      e.target.id==='cancelEditBtn'
    ){

      renderProfile();

      return;
    }

    if(
      e.target.id==='changePwBtn'
    ){

      openModal(
        'pwModalBackdrop'
      );

      return;
    }

    if(
      e.target.id==='logoutBtn'
    ){

      logoutCustomer();

      return;
    }

    const authTab=
      e.target.closest(
        '[data-auth-tab]'
      );

    if(authTab){

      switchAuthTab(
        authTab.dataset.authTab
      );

      return;
    }


  }
);


/* =========================================================
   PROFILE FORM
========================================================= */

$('#profileEditForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name=$('#editName').value.trim();
  const email=$('#editEmail').value.trim().toLowerCase();
  const phone=$('#editPhone').value.trim();
  if(!name || !email){toast('Enter your name and email.');return;}
  if(!validPHPhone(phone)){toast('Use 09XXXXXXXXX or +639XXXXXXXXX.');return;}
  const saveButton=e.target.querySelector('[type="submit"]');
  if(saveButton) saveButton.disabled=true;
  try {
    const token=window.KidupAuth?.get()?.token;
    if(!token) throw new Error('Please sign in again.');
    const response=await fetch('/api/customer/profile',{
      method:'PUT',headers:{'Content-Type':'application/json','X-Kidup-Session':token},
      body:JSON.stringify({name,email,phone})
    });
    const updated=await response.json();
    if(!response.ok)throw new Error(updated.error||'Unable to update profile');
    applyCustomer(updated);
    window.KidupAuth.save({...window.KidupAuth.get(),...updated});
    syncCustomerToUser();
    renderProfile();
    toast('Profile updated');
  }catch(err){toast(err.message||'Unable to update profile');}
  finally{if(saveButton)saveButton.disabled=false;}
});


/* =========================================================
   CUSTOMER PASSWORD
========================================================= */

$('#pwForm')
  .addEventListener(
    'submit',
    e=>{

      e.preventDefault();

      const currentEmail=
        sessionStorage.getItem(
          SESSION_KEY
        );

      const users=
        getUsers();

      const user=
        users.find(
          u=>
            u.email
              .toLowerCase()
            ===
            String(
              currentEmail || ''
            )
            .toLowerCase()
        );

      const currentInput=
        document.getElementById(
          'currentPassword'
        );

      const newInput=
        document.getElementById(
          'newPassword'
        );

      const confirmInput=
        document.getElementById(
          'confirmPassword'
        );

      if(
        user
        &&
        currentInput
        &&
        newInput
        &&
        confirmInput
      ){

        const current=
          currentInput.value;

        const next=
          newInput.value;

        const confirm=
          confirmInput.value;

        if(
          current
          !==
          user.password
        ){

          toast(
            'Current password is incorrect'
          );

          return;
        }

        if(next.length<6){

          toast(
            'New password must be at least 6 characters'
          );

          return;
        }

        if(next!==confirm){

          toast(
            'New passwords do not match'
          );

          return;
        }

        user.password=
          next;

        saveUsers(
          users
        );
      }

      closeModal(
        'pwModalBackdrop'
      );

      e.target.reset();

      toast(
        'Password updated'
      );
    }
  );


/* =========================================================
   FILTERS
========================================================= */

$('#filterCollection')
  .addEventListener(
    'change',
    e=>{

      activeProductFilter.collection=
        e.target.value;

      applyProductFilters();
    }
  );

$('#filterStock')
  .addEventListener(
    'change',
    e=>{

      activeProductFilter.stock=
        e.target.value;

      applyProductFilters();
    }
  );

$('#quickSearch')
  .addEventListener(
    'keydown',
    e=>{

      if(e.key==='Enter'){

        searchQuery=
          e.target.value;

        navigate(
          'search'
        );
      }
    }
  );


/* =========================================================
   MOBILE MENU
========================================================= */

$('#burgerBtn')
  .addEventListener(
    'click',
    ()=>{

      const nav=
        $('nav.primary-nav');

      const sq=
        $('.search-quick');

      const showing=
        nav.style.display==='flex';

      nav.style.display=
        showing
          ? 'none'
          : 'flex';

      sq.style.display=
        showing
          ? 'none'
          : 'flex';

      if(!showing){

        nav.style.flexDirection=
          'column';

        nav.style.position=
          'absolute';

        nav.style.top=
          '58px';

        nav.style.left=
          '0';

        nav.style.right=
          '0';

        nav.style.background=
          'var(--ink)';

        nav.style.padding=
          '16px 24px';
      }
    }
  );

document.addEventListener(
  'keydown',
  e=>{

    if(e.key==='Escape'){

      resetAuthForms();
    $$('.modal-backdrop.active')
        .forEach(
          m=>
            m.classList.remove(
              'active'
            )
        );
    }
  }
);


/* =========================================================
   AUTH
========================================================= */

const OWNER_CREDENTIALS_KEY=
  'kidupOwnerCredentials';

const DEFAULT_OWNER_CREDENTIALS={
  username:'owner',
  password:'owner123'
};

function getOwnerCredentials(){

  try{

    const value=
      JSON.parse(
        localStorage.getItem(
          OWNER_CREDENTIALS_KEY
        )
      );

    if(
      value
      &&
      typeof value==='object'
    ){

      return {
        ...DEFAULT_OWNER_CREDENTIALS,
        ...value
      };
    }

  }catch(e){}

  localStorage.setItem(
    OWNER_CREDENTIALS_KEY,
    JSON.stringify(
      DEFAULT_OWNER_CREDENTIALS
    )
  );

  return {
    ...DEFAULT_OWNER_CREDENTIALS
  };
}

function getUsers(){

  try{

    return (
      JSON.parse(
        localStorage.getItem(
          USERS_KEY
        )
      )
      ||
      []
    );

  }catch(e){

    return [];
  }
}

function saveUsers(list){

  try{

    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(list)
    );

  }catch(e){}
}

function isLoggedIn(){
  return window.KidupAuth?.get()?.role==='customer' && Boolean(window.KidupAuth.get().token);
}

function applyCustomer(u){

  customer={
    id:u.id,
    name:u.name,
    email:u.email,
    phone:u.phone
  };
}

function syncCustomerToUser(){

  const users=
    getUsers();

  const sessionEmail=
    sessionStorage.getItem(
      SESSION_KEY
    );

  const u=
    users.find(
      x=>
        x.email
          .toLowerCase()
        ===
        String(
          sessionEmail
          ||
          customer.email
        )
        .toLowerCase()
    );

  if(u){

    Object.assign(
      u,
      {
        name:customer.name,
        email:customer.email,
        phone:customer.phone
      }
    );

    saveUsers(
      users
    );

    sessionStorage.setItem(
      SESSION_KEY,
      customer.email
    );
  }

  const directory=
    getStoredCustomers();

  const existing=
    directory.find(
      x=>
        x.id===customer.id
        ||
        x.email
          ?.toLowerCase()
        ===
        customer.email
          .toLowerCase()
    );

  const now=
    new Date()
      .toISOString();

  if(existing){

    Object.assign(
      existing,
      {
        id:customer.id,
        name:customer.name,
        email:customer.email,
        phone:customer.phone,
        status:
          existing.status
          ||
          'Active',
        updatedAt:now,
        lastActivityAt:now
      }
    );

  }else{

    directory.unshift({
      ...customer,
      status:'Active',
      createdAt:now,
      lastActivityAt:now
    });
  }

  saveStoredCustomers(
    directory
  );
}


/* =========================================================
   AUTH MODAL
========================================================= */

function openAuthModal(tab){

  switchAuthTab(
    tab || 'login'
  );

  openModal(
    'authModalBackdrop'
  );
}

function switchAuthTab(tab){

  $$('.auth-tab')
    .forEach(
      b=>
        b.classList.toggle(
          'active',
          b.dataset.authTab===tab
        )
    );

  $$('.auth-panel')
    .forEach(
      p=>{

        p.style.display=
          p.dataset.panel===tab
            ? ''
            : 'none';
      }
    );

  $('#authTitle').textContent=
    tab==='register'
      ? 'Create Account'
      : 'Welcome Back';
}


/* =========================================================
   CUSTOMER LOGIN
========================================================= */

$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const email=$('#loginEmail').value.trim().toLowerCase();
  const password=$('#loginPassword').value;
  const isOwner=!email.includes('@');
  try {
    const response=await fetch(isOwner?'/api/owner/login':'/api/login',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(isOwner?{username:email,password}:{email,password})
    });
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||'Sign in failed');
    // No passwords are stored in browser storage.
    window.KidupAuth.save(result);
    resetAuthForms();
    closeModal('authModalBackdrop');
    if(isOwner){location.replace('Owner.html');return;}
    applyCustomer(result);
    loadCartForCustomer(result);
    toast('Welcome back, '+result.name.split(' ')[0]+'!');
    navigate('profile');
    if(window.KidupSync)window.KidupSync.refreshOrdersAndRiders();
  }catch(err){toast(err.message||'Unable to sign in. Please check SQL Server.');}
});

/* =========================================================
   REGISTER
========================================================= */

$('#registerForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const firstName=$('#regFirstName').value.trim();
  const lastName=$('#regLastName').value.trim();
  const email=$('#regEmail').value.trim().toLowerCase();
  if(!firstName||!lastName){toast('First name and last name are required');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Please enter a valid email address including @');return;}
  const phone=$('#regPhone').value.trim();
  const password=$('#regPassword').value;
  if(password!==$('#regConfirm').value){toast('Passwords do not match');return;}
  if(password.length<8){toast('Password must be at least 8 characters');return;}
  if(!validPHPhone(phone)){toast('Use 09XXXXXXXXX or +639XXXXXXXXX');return;}
  try{
    const response=await fetch('/api/register',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({firstName,lastName,email,phone,password})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||'Registration failed');
    initializeEmptyCartForNewCustomer({id:result.id,email});
    resetAuthForms();switchAuthTab('login');
    toast('Account created. Please log in.');
  }catch(err){toast(err.message||'Registration failed');}
});

/* =========================================================
   CUSTOMER LOGOUT
========================================================= */

function logoutCustomer(){
  if(!window.confirm('Are you sure you want to log out of your account?')) return;
  saveCurrentCart();
  window.KidupAuth.clear();
  customer={id:'',name:'',email:'',phone:''};
  cart=[];updateCartBadge();
  location.replace('index.html');
}

/* =========================================================
   DEMO CUSTOMER
========================================================= */

// Restore the validated database account to the customer dashboard.
(function restoreAccount(){
  const a=window.KidupAuth?.get();
  if(a?.role==='customer')applyCustomer(a);
})();

loadCartForCurrentAccount();


/* =========================================================
   INIT
========================================================= */

renderHome();
updateCartBadge();


/* =========================================================
   LIVE LOCALSTORAGE SYNC
========================================================= */

window.addEventListener(
  'storage',
  e=>{

    if(
      [
        PRODUCTS_KEY,
        COLLECTIONS_KEY
      ]
      .includes(
        e.key
      )
    ){

      refreshSharedCatalog();

      if(
        $('#view-home')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderHome();
      }

      if(
        $('#view-products')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderProducts();
      }

      if(
        $('#view-collections')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderCollections();
      }

      if(
        $('#view-cart')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderCart();
      }
    }

    if(
      e.key
      ===
      CUSTOMER_ORDERS_KEY
    ){

      orders=
        getStoredCustomerOrders();

      if(
        $('#view-orders')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderOrders();
      }
    }
  }
);


document.addEventListener(
  'visibilitychange',
  ()=>{

    if(
      document.visibilityState
      ===
      'visible'
    ){

      refreshSharedCatalog();

      orders=
        getStoredCustomerOrders();

      if(
        $('#view-orders')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderOrders();
      }

      if(
        $('#view-products')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderProducts();
      }

      if(
        $('#view-cart')
          ?.classList
          .contains(
            'active'
          )
      ){
        renderCart();
      }
    }
  }
);

// Philippine mobile number: local 09 + nine digits or international +639 + nine digits.
function validPHPhone(value){return /^(?:09\d{9}|\+639\d{9})$/.test(String(value||'').trim());}
function sanitizePHPhone(value){
  let v=String(value||'').replace(/[^\d+]/g,'');
  if(v.startsWith('+')) return '+63'+v.slice(3).replace(/\D/g,'').slice(0,10);
  return v.replace(/\D/g,'').slice(0,11);
}
document.addEventListener('input',e=>{
  if(['regPhone','editPhone','coPhone'].includes(e.target?.id)){
    const sanitized=sanitizePHPhone(e.target.value);
    if(e.target.value!==sanitized)e.target.value=sanitized;
  }
});

// Refresh visible catalog when owner edits inventory in another tab or the server returns a newer version.
window.addEventListener('kidup:catalog-updated',()=>{
  refreshSharedCatalog();
  const active=document.querySelector('.view.active');
  if(!active)return;
  if(active.id==='view-home')renderHome();
  else if(active.id==='view-products')renderProducts();
  else if(active.id==='view-collections')renderCollections();
  else if(active.id==='view-search')renderSearch();
  else if(active.id==='view-cart')renderCart();
  // Reopen the detail dialog against fresh inventory so selection cannot use stale stock.
  const backdrop=document.getElementById('productModalBackdrop');
  if(backdrop && (backdrop.classList.contains('open')||backdrop.classList.contains('active'))){
    const current=document.querySelector('#productModalBody [data-add-cart]');
    const pid=current?.dataset.addCart;
    if(pid)openProductModal(pid);
  }
});

// Preload large product photos as soon as the user approaches a product card.
const kidupImageCache=new Map();
function kidupPreload(src){if(!src||kidupImageCache.has(src))return;const img=new Image();img.decoding='async';img.src=src;kidupImageCache.set(src,img);}
document.addEventListener('pointerover',e=>{const target=e.target.closest('[data-open-product]');if(!target)return;const product=products.find(p=>p.id===target.dataset.openProduct);if(product){kidupPreload(product.img);kidupPreload(product.imgHover);}}, {passive:true});
