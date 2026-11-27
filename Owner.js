/* =======================================================================
   KID.UP APPAREL — OWNER DASHBOARD
   Single-file demo application. In-memory data model, fully interactive.
======================================================================= */

/* ---------------------- OWNER LOGIN CHECK ---------------------- */
if (sessionStorage.getItem('kidupOwnerSession') !== 'true') {
  window.location.replace('index.html');
}

const fmtPHP = n =>
  '₱' +
  Number(n).toLocaleString(
    'en-PH',
    {
      minimumFractionDigits:0,
      maximumFractionDigits:0
    }
  );

const uid = p =>
  p +
  '-' +
  Math.random()
    .toString(36)
    .slice(2,7)
    .toUpperCase();

const PRODUCTS_KEY = 'kidupProducts';
const COLLECTIONS_KEY = 'kidupCollections';
const CUSTOMERS_KEY = 'kidupCustomers';
const RIDERS_KEY = 'kidupRiders';
const CUSTOMER_ORDERS_KEY = 'kidupCustomerOrders';
const ACTIVITY_KEY = 'kidupActivityLogs';
const OWNER_PROFILE_KEY = 'kidupOwnerProfile';
const OWNER_CREDENTIALS_KEY = 'kidupOwnerCredentials';


/* =========================================================
   SHARED LOCALSTORAGE
========================================================= */

const DEFAULT_COLLECTIONS = [
  {
    id:'signature',
    name:'Signature Collection',
    tagline:'Timeless pieces for everyday wear.',
    desc:'Timeless pieces for everyday wear.',
    img:'images/signature_model.webp',
    status:'Active',
    release:'2024-01-01',
    featured:true
  },

  {
    id:'vintage',
    name:'Vintage Collection',
    tagline:'Bold designs. Bright future.',
    desc:'Bold designs. Bright future.',
    img:'images/vintage_model.webp',
    status:'Active',
    release:'2024-02-01',
    featured:true
  },

  {
    id:'street',
    name:'Street Collection',
    tagline:'For the little kings and queens.',
    desc:'For the little kings and queens.',
    img:'images/street_model.webp',
    status:'Active',
    release:'2024-03-01',
    featured:true
  },

  {
    id:'premium',
    name:'Premium Plains Collection',
    tagline:'Street art inspired by youth culture.',
    desc:'Street art inspired by youth culture.',
    img:'images/premium_model.webp',
    status:'Active',
    release:'2024-04-01',
    featured:true
  }
];


const KIDUP_SIZES=['XS','S','M','L','XL','XXL'];
function getSizeStock(p,size){return Number(p?.colors?.[0]?.variants?.find(v=>v.size===size)?.stock||0);}

function makeVariants(sizes,base){
  return sizes.map(
    (s,i)=>({
      size:s,
      stock:Number(base[i] || 0),
      reorder:5
    })
  );
}


function sharedProduct(
  id,
  name,
  collection,
  price,
  stock,
  img,
  imgHover,
  desc
){
  return {
    id,
    name,
    collection,
    price,
    stock,
    img,
    imgHover,
    desc,
    sku:id,
    cost:Math.round(price * 0.4),
    status:'Active',
    dateAdded:'2026-01-01',
    icon:'👕',
    colors:[
      {
        color:'Default',
        variants:makeVariants(
          ['Default'],
          [stock]
        )
      }
    ]
  };
}


const DEFAULT_PRODUCTS = [
  sharedProduct(
    'P-1001',
    'Acid Wash',
    'signature',
    999.99,
    24,
    'images/acid_wash.webp',
    'images/signature_model.webp',
    'Heavyweight cotton tee with the signature marker-scrawled KID.UP logo across the chest.'
  ),

  sharedProduct(
    'P-1002',
    'Classy Cream',
    'vintage',
    999.99,
    12,
    'images/classic_cream.webp',
    'images/Classy Cream_Model.webp',
    'Boxy premium piece with a soft comfortable finish.'
  ),

  sharedProduct(
    'P-1003',
    'Raglan Tee',
    'street',
    1199.99,
    5,
    'images/raglan_tees.webp',
    'images/Raglan_Model.webp',
    'Street-inspired raglan tee.'
  ),

  sharedProduct(
    'P-1004',
    'Bloody Red',
    'signature',
    999.99,
    18,
    'images/red_carmine.webp',
    'images/CarmineRed_Model.webp',
    'Oversized tee featuring the fractured star graphic.'
  ),

  sharedProduct(
    'P-1005',
    'Premium Croptop Maroon',
    'premium',
    999.99,
    9,
    'images/premium_cropmaroon.webp',
    'images/Cropmaroon_Model.webp',
    'Premium cropped maroon top.'
  ),

  sharedProduct(
    'P-1006',
    'Premium Croptop White',
    'premium',
    999.99,
    0,
    'images/premium_cropwhite.webp',
    'images/Cropwhite_Model.webp',
    'Premium cropped white top.'
  ),

  sharedProduct(
    'P-1007',
    'Premium Black Tee',
    'premium',
    999.99,
    15,
    'images/premium_black.webp',
    'images/Premium Black_Model.webp',
    'Premium black tee in soft-washed cotton.'
  ),

  sharedProduct(
    'P-1008',
    'Premium Grey Tee',
    'premium',
    999.99,
    7,
    'images/premium_gray.webp',
    'images/Premium Gray_Model.webp',
    'Premium grey tee with a relaxed silhouette.'
  ),

  sharedProduct(
    'P-1009',
    'Choco Brown',
    'vintage',
    999.99,
    0,
    'images/vintage_brown.webp',
    'images/Chocobrown_Model.webp',
    'Minimal brown vintage-inspired tee.'
  ),

  sharedProduct(
    'P-1010',
    'Vintage Khaki',
    'vintage',
    999.99,
    20,
    'images/vintage_khaki.webp',
    'images/Khaki_Model.webp',
    'Heavyweight cotton relaxed-fit vintage tee.'
  ),

  sharedProduct(
    'P-1011',
    'Moon Black',
    'vintage',
    999.99,
    11,
    'images/vintage_black.webp',
    'images/Moonblack_Model.webp',
    'Vintage black streetwear piece.'
  ),

  sharedProduct(
    'P-1012',
    'Jersey Brazilian',
    'signature',
    999.99,
    6,
    'images/signature_brazil.webp',
    'images/Brazilian_Model.webp',
    'Signature Brazilian-inspired jersey.'
  ),

  sharedProduct(
    'P-1013',
    'Jersey Black',
    'signature',
    999.99,
    6,
    'images/signature_black.webp',
    'images/JerseyBlack_Model.webp',
    'Signature black jersey.'
  ),

  sharedProduct(
    'P-1014',
    'Charcoal Black',
    'street',
    999.99,
    6,
    'images/street_black.webp',
    'images/Charcoalblack_Model.webp',
    'Charcoal black street collection piece.'
  ),

  sharedProduct(
    'P-1015',
    'Navy Blue',
    'street',
    999.99,
    6,
    'images/street_navyblue.webp',
    '',
    'Premium cotton fabric with a lightweight, comfortable feel.'
  ),

  sharedProduct(
    'P-1016',
    'Royal Blue',
    'street',
    999.99,
    6,
    'images/street_royalblue.webp',
    'images/Royalblue_Model.webp',
    'Royal blue street collection piece.'
  )
];


const DEFAULT_CUSTOMERS = [];


function readShared(key,fallback=[]){
  try{
    const v = JSON.parse(
      localStorage.getItem(key)
    );

    return Array.isArray(v)
      ? v
      : fallback;

  }catch(e){
    return fallback;
  }
}


function writeShared(key,value){
  localStorage.setItem(
    key,
    JSON.stringify(value)
  );
}


function seedShared(key,defaults){

  const existing =
    readShared(
      key,
      []
    );

  if(existing.length){
    return existing;
  }

  const copy =
    JSON.parse(
      JSON.stringify(defaults)
    );

  writeShared(
    key,
    copy
  );

  return copy;
}


function normalizeProduct(p){

  const copy = {
    ...p
  };

  if(
    typeof copy.stock
    !==
    'number'
  ){
    copy.stock =
      (copy.colors || [])
      .reduce(
        (s,c) =>
          s +
          (c.variants || [])
          .reduce(
            (a,v) =>
              a +
              Number(
                v.stock || 0
              ),
            0
          ),
        0
      );
  }

  if(!copy.colors?.length){
    copy.colors = [
      {
        color:'Default',
        variants:KIDUP_SIZES.map(size=>({size,stock:size==='M'?(copy.stock||0):0,reorder:5}))
      }
    ];
  }

  copy.status = copy.status === 'Inactive' ? 'Inactive' : 'Active';

  copy.icon =
    copy.icon || '👕';

  copy.sku =
    copy.sku || copy.id;

  return copy;
}


let COLLECTIONS =
  seedShared(
    COLLECTIONS_KEY,
    DEFAULT_COLLECTIONS
  );


let PRODUCTS =
  seedShared(
    PRODUCTS_KEY,
    DEFAULT_PRODUCTS
  )
  .map(
    normalizeProduct
  );


seedShared(
  CUSTOMERS_KEY,
  DEFAULT_CUSTOMERS
);


function saveProducts(){
  writeShared(
    PRODUCTS_KEY,
    PRODUCTS
  );
}


function saveCollections(){
  writeShared(
    COLLECTIONS_KEY,
    COLLECTIONS
  );
}


function productTotalStock(p){

  return typeof p.stock === 'number'
    ? p.stock
    : (p.colors || [])
      .reduce(
        (s,c) =>
          s +
          (c.variants || [])
          .reduce(
            (a,v) =>
              a +
              Number(
                v.stock || 0
              ),
            0
          ),
        0
      );
}


function productStockStatus(p){

  const total =
    productTotalStock(p);

  if(total === 0){
    return 'Out of Stock';
  }

  if(total <= 5){
    return 'Low Stock';
  }

  return 'In Stock';
}


function collName(id){

  return (
    COLLECTIONS.find(
      c => c.id === id
    )?.name
    ||
    '—'
  );
}


/* =========================================================
   RIDERS
========================================================= */

function getRiders(){
  return readShared(
    RIDERS_KEY,
    []
  );
}


function saveRiders(list){
  writeShared(
    RIDERS_KEY,
    list
  );
}


function seedRiders(){

  let riders =
    getRiders();

  if(!riders.length){

    riders = [
      {
        id:'RID-001',
        name:'Mark Santos',
        contact:'0917 123 4567',
        address:'Mabolo, Cebu City',
        status:'Available'
      },

      {
        id:'RID-002',
        name:'John Reyes',
        contact:'0922 555 1234',
        address:'Lahug, Cebu City',
        status:'Available'
      },

      {
        id:'RID-003',
        name:'Paolo Cruz',
        contact:'0998 765 4321',
        address:'Mandaue City, Cebu',
        status:'Available'
      }
    ];

    saveRiders(
      riders
    );
  }

  return riders;
}


let RIDERS =
  seedRiders();


function riderById(id){
  return (
    RIDERS.find(
      r => r.id === id
    )
    ||
    null
  );
}


/* =========================================================
   ORDERS / CUSTOMERS / PAYMENTS
========================================================= */

const STATUS_FLOW = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered'
];

let CUSTOMERS = [];
let ORDERS = [];
let PAYMENTS = [];


const DEMO_ORDERS = [

  {
    id:'ORD-2031',
    createdAt:'2026-09-11T09:00:00.000Z',
    customer:'Mika Santos',
    customerId:'CUS-1042',
    date:'2026-09-11',
    items:[
      {
        product:'Acid Wash',
        sku:'P-1001',
        color:'Default',
        size:'Default',
        qty:1,
        price:999.99
      }
    ],
    subtotal:999.99,
    shipping:100,
    discount:0,
    total:1119.99,
    paymentMethod:'GCash',
    paymentStatus:'Paid',
    status:'Pending',
    riderId:null,
    trackingNo:'TRK-50000001'
  },

  {
    id:'ORD-2032',
    createdAt:'2026-09-10T09:00:00.000Z',
    customer:'Enzo Ramirez',
    customerId:'CUS-1043',
    date:'2026-09-10',
    items:[
      {
        product:'Classy Cream',
        sku:'P-1002',
        color:'Default',
        size:'Default',
        qty:1,
        price:999.99
      }
    ],
    subtotal:999.99,
    shipping:100,
    discount:0,
    total:1119.99,
    paymentMethod:'Bank Transfer',
    paymentStatus:'Paid',
    status:'Processing',
    riderId:null,
    trackingNo:'TRK-50000002'
  }
];


function rebuildOrders(){

  const saved =
    readShared(
      CUSTOMER_ORDERS_KEY,
      []
    )
    .map(
      (co,index)=>{

        const delivery =
          co.deliveryInfo
          ||
          co.customerSnapshot
          ||
          {};

        const items =
          (co.items || [])
          .map(
            i=>({
              product:
                i.name
                ||
                i.product
                ||
                'Product',

              sku:
                i.productId
                ||
                i.sku
                ||
                '',

              color:
                i.color
                ||
                '—',

              size:
                i.size
                ||
                '—',

              qty:
                i.qty
                ||
                1,

              price:
                i.price
                ||
                0
            })
          );

        return {
          id:co.orderNo,
          createdAt:
            co.createdAt
            ||
            '',

          customer:
            delivery.name
            ||
            'Customer',

          customerId:
            co.customerId
            ||
            co.customerSnapshot?.id
            ||
            '',

          deliveryInfo:
            delivery,

          trackingNo:
            co.trackingNo
            ||
            'Not available yet',

          date:
            co.date,

          items,

          subtotal:
            co.productSubtotal
            ??
            items.reduce(
              (sum,item) =>
                sum +
                item.price *
                item.qty,
              0
            ),

          shipping:
            co.shippingSubtotal
            ??
            0,

          discount:0,

          total:
            co.total
            ||
            0,

          paymentMethod:
            co.paymentMethod
            ||
            'GCash',

          paymentStatus: (['GCash','Bank Transfer'].includes(co.paymentMethod)) ? 'Paid' : 'Pending',

          status:
            co.status
            ||
            'Processing',

          riderId:
            co.riderId
            ||
            null,

          customerOrder:true,

          _sortIndex:index
        };
      }
    );


  const demo =
    JSON.parse(
      JSON.stringify(
        DEMO_ORDERS
      )
    );


  ORDERS = [
    ...saved
  ]
  .sort(
    (a,b)=>{

      const ta =
        Date.parse(
          a.createdAt
          ||
          a.date
          ||
          ''
        )
        ||
        0;

      const tb =
        Date.parse(
          b.createdAt
          ||
          b.date
          ||
          ''
        )
        ||
        0;

      if(tb !== ta){
        return tb - ta;
      }

      return (
        (a._sortIndex ?? 999999)
        -
        (b._sortIndex ?? 999999)
      );
    }
  );


  PAYMENTS =
    ORDERS.map(
      (o,i)=>({
        id:
          'PAY-'
          +
          (8801 + i),

        orderId:
          o.id,

        customer:
          o.customer,

        method:
          o.paymentMethod,

        amount:
          o.total,

        date:
          o.date,

        createdAt:
          o.createdAt
          ||
          '',

        reference:
          'REF'
          +
          String(
            100000 + i
          ),

        status:
          o.paymentStatus
      })
    );
}


function rebuildCustomers(){

  const base =
    readShared(
      CUSTOMERS_KEY,
      DEFAULT_CUSTOMERS
    )
    .map(
      (c,index)=>({
        ...c,

        orders:0,

        totalSpent:0,

        lastOrder:'—',

        lastActivityAt:
          c.updatedAt
          ||
          c.createdAt
          ||
          '',

        _sortIndex:index,

        status:
          c.status === 'Inactive'
            ? 'Inactive'
            : 'Active'
      })
    );


  const customerOrders =
    readShared(
      CUSTOMER_ORDERS_KEY,
      []
    );


  customerOrders.forEach(
    o=>{

      const d =
        o.deliveryInfo
        ||
        o.customerSnapshot
        ||
        {};

      let c =
        base.find(
          x=>
            x.id === o.customerId
            ||
            (
              d.email
              &&
              x.email
                ?.toLowerCase()
              ===
              d.email
                .toLowerCase()
            )
        );


      if(
        !c
        &&
        d.email
      ){

        c = {
          id:
            o.customerId
            ||
            uid('CUST'),

          name:
            d.name
            ||
            'Customer',

          email:
            d.email,

          phone:
            d.phone
            ||
            '',

          status:
            'Active',

          createdAt:
            o.createdAt
            ||
            '',

          lastActivityAt:
            o.createdAt
            ||
            '',

          orders:0,

          totalSpent:0,

          lastOrder:'—',

          _sortIndex:-1
        };

        base.push(
          c
        );
      }


      if(c){

        c.orders++;

        c.totalSpent +=
          Number(
            o.total
            ||
            0
          );

        const orderTime =
          o.createdAt
          ||
          '';

        const currentTime =
          c.lastActivityAt
          ||
          '';

        if(
          !currentTime
          ||
          (
            Date.parse(orderTime)
            ||
            0
          )
          >=
          (
            Date.parse(currentTime)
            ||
            0
          )
        ){

          c.lastOrder =
            o.date
            ||
            c.lastOrder;

          c.lastActivityAt =
            orderTime
            ||
            currentTime;
        }
      }
    }
  );


  CUSTOMERS =
    base.sort(
      (a,b)=>{

        const ta =
          Date.parse(
            a.lastActivityAt
            ||
            a.createdAt
            ||
            ''
          )
          ||
          0;

        const tb =
          Date.parse(
            b.lastActivityAt
            ||
            b.createdAt
            ||
            ''
          )
          ||
          0;

        if(tb !== ta){
          return tb - ta;
        }

        return (
          (a._sortIndex ?? 999999)
          -
          (b._sortIndex ?? 999999)
        );
      }
    );
}


function refreshSharedState(){

  COLLECTIONS =
    readShared(
      COLLECTIONS_KEY,
      DEFAULT_COLLECTIONS
    );

  PRODUCTS =
    readShared(
      PRODUCTS_KEY,
      DEFAULT_PRODUCTS
    )
    .map(
      normalizeProduct
    );

  RIDERS =
    getRiders();

  rebuildOrders();
  rebuildCustomers();
}


refreshSharedState();


/* =========================================================
   ACTIVITY / OWNER PROFILE
========================================================= */

const DEFAULT_ACTIVITY = [
  {
    ts:'2026-09-11 09:14',
    owner:'Jamie Dela Cruz',
    action:'Order status changed',
    module:'Orders',
    desc:'ORD-2042 marked as Shipped'
  },

  {
    ts:'2026-09-11 08:52',
    owner:'Jamie Dela Cruz',
    action:'Owner login',
    module:'System',
    desc:'Owner signed in'
  },

  {
    ts:'2026-09-10 19:20',
    owner:'Jamie Dela Cruz',
    action:'Inventory updated',
    module:'Inventory',
    desc:'Product stock updated'
  }
];


const DEFAULT_OWNER_PROFILE = {
  ownerName:'Jamie Dela Cruz',
  ownerEmail:'hello@kidupapparel.com',
  ownerPhone:'+63 917 555 0142',
  storeName:'KID.UP APPAREL',
  currency:'PHP'
};


const DEFAULT_OWNER_CREDENTIALS = {
  username:'owner',
  password:'owner123'
};


function readObject(
  key,
  fallback
){

  try{

    const v =
      JSON.parse(
        localStorage.getItem(key)
      );

    return (
      v
      &&
      typeof v === 'object'
      &&
      !Array.isArray(v)
    )
      ? {
          ...fallback,
          ...v
        }
      : {
          ...fallback
        };

  }catch(e){

    return {
      ...fallback
    };
  }
}


function writeObject(
  key,
  value
){
  localStorage.setItem(
    key,
    JSON.stringify(value)
  );
}


let ACTIVITY =
  readShared(
    ACTIVITY_KEY,
    []
  );


if(false && !ACTIVITY.length){

  ACTIVITY =
    JSON.parse(
      JSON.stringify(
        DEFAULT_ACTIVITY
      )
    );

  writeShared(
    ACTIVITY_KEY,
    ACTIVITY
  );
}


let OWNER_PROFILE =
  readObject(
    OWNER_PROFILE_KEY,
    DEFAULT_OWNER_PROFILE
  );


if(
  !localStorage.getItem(
    OWNER_PROFILE_KEY
  )
){
  writeObject(
    OWNER_PROFILE_KEY,
    OWNER_PROFILE
  );
}




function activityTimestamp(){

  const d =
    new Date();

  const pad =
    n=>
      String(n)
        .padStart(
          2,
          '0'
        );

  return (
    `${d.getFullYear()}-`
    +
    `${pad(d.getMonth()+1)}-`
    +
    `${pad(d.getDate())} `
    +
    `${pad(d.getHours())}:`
    +
    `${pad(d.getMinutes())}:`
    +
    `${pad(d.getSeconds())}`
  );
}


function logActivity(
  action,
  module,
  desc
){

  OWNER_PROFILE =
    readObject(
      OWNER_PROFILE_KEY,
      DEFAULT_OWNER_PROFILE
    );

  ACTIVITY =
    readShared(
      ACTIVITY_KEY,
      []
    );

  ACTIVITY.unshift({
    ts:
      activityTimestamp(),

    owner:
      OWNER_PROFILE.ownerName
      ||
      'Owner',

    action,
    module,
    desc
  });

  writeShared(
    ACTIVITY_KEY,
    ACTIVITY
  );

  if(
    currentPage === 'activity'
  ){
    renderActivity();
  }

  if(
    currentPage === 'dashboard'
  ){
    renderDashboard();
  }
}


/* =========================================================
   NAVIGATION
========================================================= */

const NAV = [

  {
    group:'Main',

    items:[
      {
        id:'dashboard',
        label:'Dashboard',
        icon:'grid'
      },

      {
        id:'orders',
        label:'Orders',
        icon:'box',
        badge:
          ()=>
            ORDERS
              .filter(
                o=>
                  o.status === 'Pending'
              )
              .length
      },

      {
        id:'customers',
        label:'Customers',
        icon:'users'
      }
    ]
  },


  {
    group:'Catalog',

    items:[
      {
        id:'products',
        label:'Products',
        icon:'tag'
      },

      {
        id:'collections',
        label:'Collections',
        icon:'star'
      },

      {
        id:'inventory',
        label:'Inventory',
        icon:'archive',
        badge:
          ()=>
            PRODUCTS
              .filter(
                p=>
                  productStockStatus(p)
                  ===
                  'Low Stock'
              )
              .length
      }
    ]
  },


  {
    group:'Sales',

    items:[
      {
        id:'payments',
        label:'Payments',
        icon:'card'
      }
    ]
  },


  {
    group:'Delivery',

    items:[
      {
        id:'riders',
        label:'Rider Management',
        icon:'users'
      }
    ]
  },


  {
    group:'System',

    items:[
      {
        id:'activity',
        label:'Activity Logs',
        icon:'clock'
      },

      {
        id:'profile',
        label:'Profile',
        icon:'users'
      }
    ]
  }
];


const ICONS = {

  grid:
    '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',

  box:
    '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',

  users:
    '<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>',

  tag:
    '<path d="M20.59 13.41L11 3.83A2 2 0 009.59 3.24H4a1 1 0 00-1 1v5.59a2 2 0 00.59 1.41l9.58 9.59a2 2 0 002.83 0l4.59-4.59a2 2 0 000-2.83z"/><circle cx="7.5" cy="7.5" r="1.5"/>',

  layers:
    '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',

  star:
    '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',

  archive:
    '<rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 002 2h12a2 2 0 002-2V9"/><path d="M10 13h4"/>',

  card:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',

  chart:
    '<path d="M3 3v18h18"/><path d="M7 15l4-6 3 3 5-8"/>',

  doc:
    '<path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/><path d="M9 13h6M9 17h6"/>',

  clock:
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',

  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9c.2.63.77 1.06 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>'
};


let currentPage = 'dashboard';


function renderSidebar(){

  const nav =
    document.getElementById(
      'sbNav'
    );

  nav.innerHTML =
    NAV.map(
      g=>`

        <div class="sb-group">

          <div class="sb-group-label">
            ${g.group}
          </div>

          ${
            g.items.map(
              it=>{

                const badge =
                  it.badge
                    ? it.badge()
                    : 0;

                return `
                  <a
                    href="#"
                    class="sb-link ${it.id === currentPage ? 'active' : ''}"
                    onclick="navigate('${it.id}');return false;"
                  >

                    <span class="sb-icon">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        ${ICONS[it.icon]}
                      </svg>
                    </span>

                    <span class="label">
                      ${it.label}
                    </span>

                    ${
                      badge > 0
                        ? `
                          <span class="sb-badge">
                            ${badge}
                          </span>
                        `
                        : ''
                    }

                  </a>
                `;
              }
            )
            .join('')
          }

        </div>
      `
    )
    .join('');
}


function toggleSidebar(){

  const shell =
    document.getElementById(
      'shell'
    );

  const btn =
    document.querySelector(
      '.sb-collapse-btn'
    );

  shell.classList.toggle(
    'collapsed'
  );

  const collapsed =
    shell.classList.contains(
      'collapsed'
    );

  if(btn){

    btn.innerHTML =
      collapsed
        ? `
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
          >
            <path d="M9 18l6-6-6-6"/>
          </svg>
        `
        : `
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
          >
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        `;
  }
}


const PAGE_META = {
  dashboard:{
    title:'Dashboard',
    crumb:'Main / Dashboard'
  },

  orders:{
    title:'Orders',
    crumb:'Main / Orders'
  },

  customers:{
    title:'Customers',
    crumb:'Main / Customers'
  },

  products:{
    title:'Products',
    crumb:'Catalog / Products'
  },

  collections:{
    title:'Collections',
    crumb:'Catalog / Collections'
  },

  inventory:{
    title:'Inventory',
    crumb:'Catalog / Inventory'
  },

  payments:{
    title:'Payments',
    crumb:'Sales / Payments'
  },

  riders:{
    title:'Rider Management',
    crumb:'Delivery / Rider Management'
  },

  activity:{
    title:'Activity Logs',
    crumb:'System / Activity Logs'
  },

  profile:{
    title:'Profile',
    crumb:'System / Profile'
  }
};


function navigate(page){

  currentPage =
    page;

  document
    .querySelectorAll(
      '.page'
    )
    .forEach(
      p=>
        p.classList.remove(
          'active'
        )
    );

  document
    .getElementById(
      'page-' + page
    )
    .classList.add(
      'active'
    );

  renderSidebar();

  window.scrollTo({
    top:0,
    behavior:'instant'
  });

  renderPage(
    page
  );
}


function renderPage(page){

  refreshSharedState();

  if(page === 'dashboard'){
    renderDashboard();
  }

  if(page === 'orders'){
    renderOrders();
  }

  if(page === 'customers'){
    renderCustomers();
  }

  if(page === 'products'){
    renderProducts();
  }

  if(page === 'collections'){
    renderCollections();
  }

  if(page === 'inventory'){
    renderInventory();
  }

  if(page === 'payments'){
    renderPayments();
  }

  if(page === 'riders'){
    renderRiders();
  }

  if(page === 'activity'){
    renderActivity();
  }

  if(page === 'profile'){
    renderProfileManagement();
  }

  updateSidebarOwnerInfo();
}


/* =========================================================
   TOASTS
========================================================= */

function toast(
  msg,
  type=''
){

  const stack =
    document.getElementById(
      'toastStack'
    );

  const el =
    document.createElement(
      'div'
    );

  el.className =
    'toast ' + type;

  el.innerHTML = `
    <span class="toast-dot"></span>
    <span>${msg}</span>
  `;

  stack.appendChild(
    el
  );

  setTimeout(
    ()=>{

      el.style.transition =
        'opacity .25s, transform .25s';

      el.style.opacity =
        '0';

      el.style.transform =
        'translateY(6px)';

      setTimeout(
        ()=>el.remove(),
        250
      );
    },
    3000
  );
}



/* =========================================================
   STATUS BADGE
========================================================= */

function statusBadge(status){

  const key =
    String(status || '')
      .toLowerCase()
      .replace(
        /\s+/g,
        ''
      );

  return `
    <span class="badge ${key}">
      <span class="dot"></span>
      ${status}
    </span>
  `;
}


/* =========================================================
   DASHBOARD
========================================================= */

let charts = {};


function destroyChart(key){

  if(charts[key]){

    charts[key].destroy();

    delete charts[key];
  }
}


function renderDashboard(){

  refreshSharedState();

  ACTIVITY = readShared(ACTIVITY_KEY, []).sort((a,b)=>Date.parse(b.ts)-Date.parse(a.ts));

  const totalProducts =
    PRODUCTS.length;

  const inStock =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'In Stock'
    )
    .length;

  const lowStock =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'Low Stock'
    )
    .length;

  const outOfStock =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'Out of Stock'
    )
    .length;


  const paidPayments =
    PAYMENTS.filter(
      p=>
        p.status
        ===
        'Paid'
    );


  const pendingPayments =
    PAYMENTS.filter(
      p=>
        p.status
        ===
        'Pending'
    )
    .length;





  const paidAmount =
    paidPayments.reduce(
      (sum,p)=>
        sum + p.amount,
      0
    );


  const activeCustomers =
    CUSTOMERS.filter(
      c=>
        c.status
        ===
        'Active'
    )
    .length;


  const recentOrders =
    ORDERS.slice(
      0,
      5
    );


  const kpis = [

    {
      label:'RECENT ORDERS',
      value:String(
        recentOrders.length
      ),
      change:
        `${ORDERS.length} total`,
      up:true,
      sub:'orders recorded'
    },

    {
      label:'TOTAL PRODUCTS',
      value:String(
        totalProducts
      ),
      change:
        `${inStock} in stock`,
      up:true,
      sub:'products in catalog'
    },

    {
      label:'LOW STOCK',
      value:String(
        lowStock
      ),
      change:
        lowStock
          ? 'Needs attention'
          : 'All good',
      up:
        lowStock === 0,
      sub:
        `${outOfStock} out of stock`
    },

    {
      label:'PAID PAYMENTS',
      value:
        fmtPHP(
          paidAmount
        ),
      change:
        `${paidPayments.length} paid`,
      up:true,
      sub:
        `${pendingPayments} pending`
    },

    {
      label:'CUSTOMERS',
      value:String(
        CUSTOMERS.length
      ),
      change:
        `${activeCustomers} active`,
      up:true,
      sub:'customer accounts'
    },

    {
      label:'RECENT ACTIVITIES',
      value:String(
        Math.min(
          ACTIVITY.length,
          5
        )
      ),
      change:
        `${ACTIVITY.length} total`,
      up:true,
      sub:'activity records'
    }
  ];


  document.getElementById(
    'kpiGrid'
  )
  .innerHTML =
    kpis.map(
      k=>`

        <div class="kpi-card">

          <div class="kpi-label">
            ${k.label}
          </div>

          <div class="kpi-value">
            ${k.value}
          </div>

          <div class="kpi-foot">

            <span
              class="kpi-change ${k.up ? 'up' : 'down'}"
            >
              ${k.change}
            </span>

            <span class="kpi-sub">
              ${k.sub}
            </span>

          </div>

        </div>
      `
    )
    .join('');


  document.getElementById(
    'recentOrdersBody'
  )
  .innerHTML =
    recentOrders
      .map(
        o=>orderRow(o)
      )
      .join('');


  document.getElementById(
    'inventoryOverview'
  )
  .innerHTML = `

    <div class="overview-stat-list">

      <div class="overview-stat-row">

        <div>

          <div class="overview-stat-label">
            Total products
          </div>

          <div class="overview-stat-note">
            All products in the catalog
          </div>

        </div>

        <strong>
          ${totalProducts}
        </strong>

      </div>


      <div class="overview-stat-row">

        <div>

          <div class="overview-stat-label">
            In stock
          </div>

          <div class="overview-stat-note">
            Stock level is healthy
          </div>

        </div>

        ${statusBadge('In Stock')}

        <strong>
          ${inStock}
        </strong>

      </div>


      <div class="overview-stat-row">

        <div>

          <div class="overview-stat-label">
            Low stock
          </div>

          <div class="overview-stat-note">
            At or below reorder level
          </div>

        </div>

        ${statusBadge('Low Stock')}

        <strong>
          ${lowStock}
        </strong>

      </div>


      <div class="overview-stat-row">

        <div>

          <div class="overview-stat-label">
            Out of stock
          </div>

          <div class="overview-stat-note">
            No available stock
          </div>

        </div>

        ${statusBadge('Out of Stock')}

        <strong>
          ${outOfStock}
        </strong>

      </div>

    </div>
  `;


  document.getElementById(
    'paymentOverview'
  )
  .innerHTML = `

    <div class="overview-summary-row">

      <div class="overview-summary-box">
        <span>Paid</span>
        <strong>${paidPayments.length}</strong>
      </div>

      <div class="overview-summary-box">
        <span>Pending</span>
        <strong>${pendingPayments}</strong>
      </div>



    </div>


    <div class="overview-mini-list">

      ${
        PAYMENTS
          .slice(
            0,
            4
          )
          .map(
            p=>`

              <div class="overview-mini-row">

                <div>

                  <div class="list-title">
                    ${p.id} · ${p.customer}
                  </div>

                  <div class="list-meta">
                    ${p.method} · ${p.date}
                  </div>

                </div>


                <div class="overview-mini-right">

                  <div class="mono">
                    ${fmtPHP(p.amount)}
                  </div>

                  ${statusBadge(p.status)}

                </div>

              </div>
            `
          )
          .join('')
      }

    </div>
  `;


  const recentCustomers =
    CUSTOMERS.slice(
      0,
      5
    );


  document.getElementById(
    'customerOverview'
  )
  .innerHTML = `

    <div class="overview-mini-list">

      ${
        recentCustomers
          .map(
            c=>`

              <div class="overview-mini-row">

                <div class="row-flex">

                  <div class="avatar-sm">
                    ${
                      c.name
                        .split(' ')
                        .map(
                          n=>n[0]
                        )
                        .join('')
                        .slice(0,2)
                    }
                  </div>

                  <div>

                    <div class="list-title">
                      ${c.name}
                    </div>

                    <div class="list-meta">
                      ${c.email}
                    </div>

                  </div>

                </div>


                <div class="overview-mini-right">

                  ${statusBadge(c.status)}

                  <div class="list-meta">
                    ${c.orders} orders
                  </div>

                </div>

              </div>
            `
          )
          .join('')
      }

    </div>
  `;


  document.getElementById(
    'activityOverview'
  )
  .innerHTML = `

    <div class="overview-mini-list">

      ${
        ACTIVITY
          .slice(
            0,
            5
          )
          .map(
            a=>`

              <div class="overview-mini-row activity-mini-row">

                <div class="activity-dot"></div>

                <div class="activity-copy">

                  <div class="list-title">
                    ${a.action}
                  </div>

                  <div class="list-meta">
                    ${a.desc}
                  </div>

                  <div class="overview-time">
                    ${a.ts} · ${a.module}
                  </div>

                </div>

              </div>
            `
          )
          .join('')
      }

    </div>
  `;
}


/* =========================================================
   ORDER ROW
========================================================= */

function orderRow(o){

  const rider =
    riderById(
      o.riderId
    );

  return `
    <tr
      class="clickable"
      onclick="openOrderDrawer('${o.id}')"
    >

      <td class="mono">
        ${o.id}
      </td>

      <td class="cell-main">
        ${o.customer}
      </td>

      <td>
        ${o.date}
      </td>

      <td>
        ${o.items.length}
      </td>

      <td class="mono">
        ${fmtPHP(o.total)}
      </td>

      <td>
        ${statusBadge(o.paymentStatus)}
      </td>

      <td>
        ${statusBadge(o.status)}
      </td>

      <td>
        ${
          rider
            ? `
              <div class="cell-main">
                ${rider.name}
              </div>

              <div class="cell-sub">
                ${rider.contact}
              </div>
            `
            : `
              <span class="rider-unassigned">
                Unassigned
              </span>
            `
        }
      </td>

      <td>

        <button
          class="btn btn-sm btn-ghost"
          onclick="
            event.stopPropagation();
            openOrderDrawer('${o.id}')
          "
        >
          View
        </button>

      </td>

    </tr>
  `;
}


/* =========================================================
   ORDERS
========================================================= */

const ordersState = {
  q:'',
  status:'',
  payment:'',
  page:1,
  pageSize:6
};


function filteredOrders(){

  return ORDERS.filter(
    o=>
      (
        !ordersState.q
        ||
        (
          o.id
          +
          o.customer
        )
        .toLowerCase()
        .includes(
          ordersState.q
            .toLowerCase()
        )
      )
      &&
      (
        !ordersState.status
        ||
        o.status
        ===
        ordersState.status
      )
      &&
      (
        !ordersState.payment
        ||
        o.paymentStatus
        ===
        ordersState.payment
      )
  );
}


function renderOrders(){

  rebuildOrders();

  const data =
    filteredOrders();

  const {
    page,
    pageSize
  } =
    ordersState;

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        data.length
        /
        pageSize
      )
    );

  ordersState.page =
    Math.min(
      page,
      totalPages
    );

  const slice =
    data.slice(
      (
        ordersState.page
        -
        1
      )
      *
      pageSize,

      ordersState.page
      *
      pageSize
    );


  document.getElementById(
    'ordersBody'
  )
  .innerHTML =
    slice
      .map(
        orderRow
      )
      .join('');


  document.getElementById(
    'ordersEmpty'
  )
  .innerHTML =
    data.length
      ? ''
      : emptyState(
          'No orders found',
          'Try adjusting your search or filters.',
          'clearOrderFilters()'
        );


  renderPagination(
    'ordersPagination',
    ordersState.page,
    totalPages,
    data.length,
    p=>{
      ordersState.page = p;
      renderOrders();
    }
  );
}


function clearOrderFilters(){

  ordersState.q = '';
  ordersState.status = '';
  ordersState.payment = '';
  ordersState.page = 1;

  renderOrders();

  document
    .querySelectorAll(
      '#page-orders .search-inline input'
    )
    .forEach(
      i=>i.value=''
    );

  document
    .querySelectorAll(
      '#page-orders .filter-select'
    )
    .forEach(
      s=>s.value=''
    );
}


/* =========================================================
   PAGINATION / EMPTY STATE
========================================================= */

function renderPagination(
  elId,
  page,
  totalPages,
  total,
  onGo
){

  const el =
    document.getElementById(
      elId
    );

  el.innerHTML = `

    <div>
      Showing page ${page}
      of ${totalPages}
      — ${total} results
    </div>

    <div class="pg-btns">

      <button
        class="pg-btn"
        ${page <= 1 ? 'disabled' : ''}
        onclick="
          (${onGo.toString()})(${page - 1})
        "
      >
        ‹
      </button>

      <button
        class="pg-btn"
        ${page >= totalPages ? 'disabled' : ''}
        onclick="
          (${onGo.toString()})(${page + 1})
        "
      >
        ›
      </button>

    </div>
  `;
}


function emptyState(
  title,
  sub,
  clearFn
){

  return `
    <div class="empty-state">

      <div class="es-icon">

        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <circle
            cx="11"
            cy="11"
            r="8"
          />

          <path
            d="M21 21l-4.3-4.3"
          />
        </svg>

      </div>

      <h3>
        ${title}
      </h3>

      <p>
        ${sub}
      </p>

      ${
        clearFn
          ? `
            <button
              class="btn btn-sm"
              onclick="${clearFn}"
            >
              Clear filters
            </button>
          `
          : ''
      }

    </div>
  `;
}


/* =========================================================
   ORDER DRAWER
========================================================= */

function openOrderDrawer(orderId){

  const o =
    ORDERS.find(
      x => x.id === orderId
    );

  if(!o){
    return;
  }

  RIDERS =
    getRiders();

  const rider =
    riderById(
      o.riderId
    );

  const delivery =
    o.deliveryInfo
    ||
    {};

  const flowIdx =
    STATUS_FLOW.indexOf(
      o.status
    );


  const timeline =
    STATUS_FLOW.map(
      (st,i)=>{

        const done =
          i < flowIdx;

        const current =
          i === flowIdx;

        return `
          <div class="tl-step ${current ? 'active' : ''}">

            <div
              class="tl-line ${done || current ? 'done' : ''}"
            ></div>

            <div
              class="tl-dot ${done ? 'done' : ''} ${current ? 'current' : ''}"
            ></div>

            <div class="tl-label">
              ${st}
            </div>

          </div>
        `;
      }
    )
    .join('');


  document.getElementById(
    'orderDrawerContent'
  )
  .innerHTML = `

    <div class="drawer-head">

      <div>

        <div class="drawer-title mono">
          ${o.id}
        </div>

        <div class="card-sub">
          Placed ${o.date}
        </div>

      </div>

      <button
        class="drawer-close"
        onclick="closeDrawer('orderDrawerOverlay')"
      >
        ✕
      </button>

    </div>


    ${statusBadge(o.status)}


    <div class="timeline">${timeline}</div>


    <div class="drawer-section">

      <h4>
        Customer & Delivery
      </h4>

      <div class="kv-row">
        <span class="kv-label">Name</span>
        <span class="kv-val">${delivery.name || o.customer}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Customer ID</span>
        <span class="kv-val mono">${o.customerId || '—'}</span>
      </div>

      ${
        delivery.email
          ? `
            <div class="kv-row">
              <span class="kv-label">Email</span>
              <span class="kv-val">${delivery.email}</span>
            </div>
          `
          : ''
      }

      ${
        delivery.phone
          ? `
            <div class="kv-row">
              <span class="kv-label">Phone</span>
              <span class="kv-val">${delivery.phone}</span>
            </div>
          `
          : ''
      }

      ${
        delivery.address
          ? `
            <div class="kv-row">
              <span class="kv-label">Address</span>
              <span class="kv-val">${delivery.address}</span>
            </div>
          `
          : ''
      }

      <div class="kv-row">
        <span class="kv-label">Tracking No.</span>
        <span class="kv-val mono">${o.trackingNo || '—'}</span>
      </div>

    </div>


    <div class="drawer-section">

      <h4>
        Items
      </h4>

      ${
        o.items
          .map(
            it=>`

              <div class="line-item">

                <div class="list-thumb">
                  👕
                </div>

                <div class="list-main">

                  <div class="list-title">
                    ${it.product}
                  </div>

                  <div class="list-meta">
                    ${it.color}
                    ·
                    ${it.size}
                    ·
                    Qty ${it.qty}
                    ·
                    <span class="mono">
                      ${it.sku}
                    </span>
                  </div>

                </div>

                <div class="list-val">
                  ${fmtPHP(it.price * it.qty)}
                </div>

              </div>
            `
          )
          .join('')
      }

    </div>


    <div class="drawer-section">

      <h4>
        Payment
      </h4>

      <div class="kv-row">
        <span class="kv-label">Product subtotal</span>
        <span class="kv-val">${fmtPHP(o.subtotal)}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Shipping</span>
        <span class="kv-val">${fmtPHP(o.shipping)}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Total</span>
        <span class="kv-val">${fmtPHP(o.total)}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Method</span>
        <span class="kv-val">${o.paymentMethod}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Status</span>
        <span class="kv-val">${statusBadge(o.paymentStatus)}</span>
      </div>

    </div>


    <div class="drawer-section">

      <h4>
        Assigned Rider
      </h4>

      ${
        rider
          ? `
            <div class="kv-row">
              <span class="kv-label">Name</span>
              <span class="kv-val">${rider.name}</span>
            </div>

            <div class="kv-row">
              <span class="kv-label">Contact</span>
              <span class="kv-val">${rider.contact}</span>
            </div>

            <div class="kv-row">
              <span class="kv-label">Address</span>
              <span class="kv-val">${rider.address}</span>
            </div>
          `
          : `
            <p class="card-sub">
              No rider assigned yet.
            </p>
          `
      }

      <select
        class="filter-select"
        id="assignedRiderSelect"
        style="
          width:100%;
          margin:10px 0;
        "
      >

        <option value="">
          No rider assigned
        </option>

        ${
          RIDERS.map(
            r=>`
              <option
                value="${r.id}"
                ${r.id === o.riderId ? 'selected' : ''}
                ${r.status !== 'Available' ? 'disabled' : ''}
              >
                ${r.name}${r.status !== 'Available' ? ' (Unavailable)' : ''}
              </option>
            `
          )
          .join('')
        }

      </select>

      <button
        class="btn btn-primary"
        style="
          width:100%;
          justify-content:center;
        "
        onclick="assignRiderToOrder('${o.id}')"
      >
        Save rider assignment
      </button>

    </div>


    <div class="drawer-section">

      <h4>
        Update status
      </h4>

      <select
        class="filter-select"
        style="
          width:100%;
          margin-bottom:10px;
        "
        id="orderStatusSelect"
      >

        ${
          [
            'Pending',
            'Confirmed',
            'Processing',
            'Ready for Pickup',
            'Shipped',
            'Delivered'
          ]
          .map(
            st=>`
              <option
                ${st === o.status ? 'selected' : ''}
              >
                ${st}
              </option>
            `
          )
          .join('')
        }

      </select>

      <button
        class="btn btn-primary"
        style="
          width:100%;
          justify-content:center;
        "
        onclick="updateOrderStatus('${o.id}')"
      >
        Update order
      </button>

    </div>
  `;


  document.getElementById(
    'orderDrawerOverlay'
  )
  .classList.add(
    'open'
  );
}


function syncCustomerOrder(
  orderId,
  changes
){

  try{

    const list =
      JSON.parse(
        localStorage.getItem(
          CUSTOMER_ORDERS_KEY
        )
      )
      ||
      [];

    const found =
      list.find(
        x =>
          x.orderNo === orderId
      );

    if(found){

      Object.assign(
        found,
        changes
      );

      localStorage.setItem(
        CUSTOMER_ORDERS_KEY,
        JSON.stringify(list)
      );
    }

  }catch(e){

    console.error(e);
  }
}


function assignRiderToOrder(orderId){

  const o =
    ORDERS.find(
      x => x.id === orderId
    );

  if(!o){
    return;
  }

  const riderId =
    document.getElementById(
      'assignedRiderSelect'
    )
    .value
    ||
    null;

  // Do not allow new assignments to unavailable drivers.
  const selectedRider = riderId ? riderById(riderId) : null;
  if (riderId && (!selectedRider || selectedRider.status !== 'Available')) {
    toast('This rider is unavailable and cannot be assigned.', 'error');
    openOrderDrawer(orderId);
    return;
  }

  o.riderId =
    riderId;

  syncCustomerOrder(
    orderId,
    {
      riderId
    }
  );

  const rider =
    riderById(
      riderId
    );

  logActivity(
    'Rider assignment updated',
    'Rider Management',
    rider
      ? `${rider.name} assigned to ${o.id}`
      : `Rider removed from ${o.id}`
  );

  toast(
    rider
      ? `${rider.name} assigned to ${o.id}`
      : `Rider removed from ${o.id}`,
    'success'
  );

  openOrderDrawer(
    orderId
  );

  renderOrders();
  renderSidebar();
}


function updateOrderStatus(orderId){

  const o =
    ORDERS.find(
      x => x.id === orderId
    );

  if(!o){
    return;
  }

  const newStatus =
    document.getElementById(
      'orderStatusSelect'
    )
    .value;

  const old =
    o.status;

  o.status =
    newStatus;
  o.paymentStatus=['GCash','Bank Transfer'].includes(o.paymentMethod)?'Paid':'Pending';


  syncCustomerOrder(
    orderId,
    {
      status:o.status,
      paymentStatus:o.paymentStatus
    }
  );

  logActivity(
    'Order status changed',
    'Orders',
    `${o.id} changed from ${old} to ${newStatus}`
  );

  closeDrawer(
    'orderDrawerOverlay'
  );

  toast(
    `${o.id} updated to "${newStatus}"`,
    'success'
  );

  renderPage(
    currentPage
  );
}


function closeDrawer(id){

  document
    .getElementById(id)
    .classList.remove(
      'open'
    );
}


/* =========================================================
   CUSTOMERS
========================================================= */

const customersState = {
  q:'',
  status:'',
  page:1,
  pageSize:7
};


function filteredCustomers(){

  return CUSTOMERS.filter(
    c=>
      (
        !customersState.q
        ||
        (
          c.name
          +
          c.email
          +
          c.phone
        )
        .toLowerCase()
        .includes(
          customersState.q
            .toLowerCase()
        )
      )
      &&
      (
        !customersState.status
        ||
        c.status
        ===
        customersState.status
      )
  );
}


function customerRow(c){

  return `
    <tr
      class="clickable"
      onclick="openCustomerDrawer('${c.id}')"
    >

      <td>

        <div class="row-flex">

          <div class="avatar-sm">
            ${
              c.name
                .split(' ')
                .map(
                  x=>x[0]
                )
                .join('')
                .slice(0,2)
            }
          </div>

          <div>

            <div class="cell-main">
              ${c.name}
            </div>

            <div class="cell-sub mono">
              ${c.id}
            </div>

          </div>

        </div>

      </td>

      <td>
        ${c.email}
      </td>

      <td>
        ${c.phone}
      </td>

      <td>
        ${c.orders}
      </td>

      <td class="mono">
        ${fmtPHP(c.totalSpent)}
      </td>

      <td>
        ${c.lastOrder}
      </td>

      <td>
        ${statusBadge(c.status)}
      </td>

      <td class="customer-actions-cell">
        <div class="customer-actions">
          <button type="button" class="btn btn-sm" onclick="event.stopPropagation();openCustomerDrawer('${c.id}')">View</button>
        </div>
      </td>

    </tr>
  `;
}


function renderCustomers(){

  rebuildCustomers();

  const data =
    filteredCustomers();

  const {
    page,
    pageSize
  } =
    customersState;

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        data.length
        /
        pageSize
      )
    );

  customersState.page =
    Math.min(
      page,
      totalPages
    );

  const slice =
    data.slice(
      (
        customersState.page
        -
        1
      )
      *
      pageSize,

      customersState.page
      *
      pageSize
    );


  document.getElementById(
    'customersBody'
  )
  .innerHTML =
    slice
      .map(
        customerRow
      )
      .join('');


  document.getElementById(
    'customersEmpty'
  )
  .innerHTML =
    data.length
      ? ''
      : emptyState(
          'No customers found',
          'Try a different search term.',
          'clearCustomerFilters()'
        );


  renderPagination(
    'customersPagination',
    customersState.page,
    totalPages,
    data.length,
    p=>{
      customersState.page = p;
      renderCustomers();
    }
  );
}


function clearCustomerFilters(){

  customersState.q = '';
  customersState.status = '';
  customersState.page = 1;

  renderCustomers();

  document
    .querySelectorAll(
      '#page-customers .search-inline input'
    )
    .forEach(
      i=>i.value=''
    );

  document
    .querySelectorAll(
      '#page-customers .filter-select'
    )
    .forEach(
      s=>s.value=''
    );
}


function openCustomerDrawer(custId){

  const c =
    CUSTOMERS.find(
      x => x.id === custId
    );

  if(!c){
    return;
  }

  const customerOrders =
    ORDERS.filter(
      o =>
        o.customerId === custId
    );


  document.getElementById(
    'customerDrawerContent'
  )
  .innerHTML = `

    <div class="drawer-head">

      <div>

        <div class="drawer-title">
          ${c.name}
        </div>

        <div class="card-sub">
          ${c.id}
        </div>

      </div>

      <button
        class="drawer-close"
        onclick="closeDrawer('customerDrawerOverlay')"
      >
        ✕
      </button>

    </div>


    ${statusBadge(c.status)}
    <div style="margin:12px 0"><button type="button" class="btn" onclick="toggleCustomerActive('${c.id}','${c.status}',true)">${c.status==='Inactive'?'Activate customer':'Deactivate customer'}</button></div>

    <div class="drawer-section">

      <h4>
        Contact
      </h4>

      <div class="kv-row">
        <span class="kv-label">Email</span>
        <span class="kv-val">${c.email}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Phone</span>
        <span class="kv-val">${c.phone}</span>
      </div>

    </div>


    <div class="drawer-section">

      <h4>
        Summary
      </h4>

      <div class="kv-row">
        <span class="kv-label">Total orders</span>
        <span class="kv-val">${c.orders}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Total spent</span>
        <span class="kv-val">${fmtPHP(c.totalSpent)}</span>
      </div>

      <div class="kv-row">
        <span class="kv-label">Last order</span>
        <span class="kv-val">${c.lastOrder}</span>
      </div>

    </div>


    <div class="drawer-section">

      <h4>
        Recent orders
      </h4>

      ${
        customerOrders.length
          ? customerOrders
              .map(
                o=>`

                  <div
                    class="line-item"
                    style="cursor:pointer"
                    onclick="
                      closeDrawer('customerDrawerOverlay');
                      setTimeout(
                        ()=>openOrderDrawer('${o.id}'),
                        150
                      )
                    "
                  >

                    <div class="list-main">

                      <div class="list-title mono">
                        ${o.id}
                      </div>

                      <div class="list-meta">
                        ${o.date}
                      </div>

                    </div>

                    ${statusBadge(o.status)}

                    <div class="list-val">
                      ${fmtPHP(o.total)}
                    </div>

                  </div>
                `
              )
              .join('')
          : `
            <p class="card-sub">
              No orders on record.
            </p>
          `
      }

    </div>
  `;


  document.getElementById(
    'customerDrawerOverlay'
  )
  .classList.add(
    'open'
  );
}


/* =========================================================
   PRODUCTS
========================================================= */

const productsState = {
  q:'',
  status:'',
  page:1,
  pageSize:7
};


function filteredProducts(){

  return PRODUCTS.filter(
    p=>{

      return (
        (
          !productsState.q
          ||
          (
            p.name
            +
            p.sku
          )
          .toLowerCase()
          .includes(
            productsState.q
              .toLowerCase()
          )
        )
        &&
        (
          !productsState.status
          ||
          p.status
          ===
          productsState.status
        )
      );
    }
  );
}


function productRow(p){

  return `
    <tr>

      <td>
        ${p.icon}
        ${p.name}
      </td>

      <td>
        ${p.sku}
      </td>

      <td>
        ${collName(p.collection)}
      </td>

      <td>
        ${fmtPHP(p.price)}
      </td>

      <td>
        ${productTotalStock(p)}
      </td>

      <td>
        ${statusBadge(p.status)}
      </td>

      <td>

        <button
          class="btn btn-sm"
          onclick="openProductModal('${p.id}')"
        >
          Edit
        </button>

      </td>

    </tr>
  `;
}


function renderProducts(){

  const data =
    filteredProducts();

  const {
    page,
    pageSize
  } =
    productsState;

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        data.length
        /
        pageSize
      )
    );

  productsState.page =
    Math.min(
      page,
      totalPages
    );

  const slice =
    data.slice(
      (
        productsState.page
        -
        1
      )
      *
      pageSize,

      productsState.page
      *
      pageSize
    );


  document.getElementById(
    'productsBody'
  )
  .innerHTML =
    slice
      .map(
        productRow
      )
      .join('');


  document.getElementById(
    'productsEmpty'
  )
  .innerHTML =
    data.length
      ? ''
      : emptyState(
          'No products found',
          'Try clearing filters or add a new product.',
          'clearProductFilters()'
        );


  renderPagination(
    'productsPagination',
    productsState.page,
    totalPages,
    data.length,
    p=>{
      productsState.page = p;
      renderProducts();
    }
  );
}


function clearProductFilters(){

  productsState.q = '';
  productsState.status = '';
  productsState.page = 1;

  renderProducts();

  document
    .querySelectorAll(
      '#page-products .search-inline input'
    )
    .forEach(
      i=>i.value=''
    );

  document
    .querySelectorAll(
      '#page-products .filter-select'
    )
    .forEach(
      s=>s.value=''
    );
}



/* =========================================================
   PRODUCT ADD / EDIT
========================================================= */

function openProductModal(id=null){

  const editing =
    Boolean(id);

  const p =
    editing
      ? PRODUCTS.find(
          x => x.id === id
        )
      : null;


  document.getElementById(
    'productModalContent'
  )
  .innerHTML = `

    <div class="modal-head">

      <div class="modal-title">
        ${editing ? 'Edit Product' : 'Add Product'}
      </div>

      <button
        class="drawer-close"
        onclick="closeModal('productModalOverlay')"
      >
        ✕
      </button>

    </div>


    <div class="form-row">

      <label>
        Product name
      </label>

      <input
        id="pmName"
        value="${editing ? p.name : ''}"
        placeholder="e.g. Kid.Up Classic Tee"
      >

    </div>


    <div class="form-grid-2">

      <div class="form-row">

        <label>
          SKU / Product ID
        </label>

        <input
          id="pmSku"
          value="${editing ? p.sku : ''}"
          placeholder="KUC-BLK"
        >

      </div>


      <div class="form-row">

        <label>
          Price (₱)
        </label>

        <input
          id="pmPrice"
          type="number"
          min="0.01"
          step="0.01"
          required
          value="${editing ? p.price : ''}"
          placeholder="895"
        >

      </div>

    </div>


    <div class="form-grid-2">

      <div class="form-row">

        <label>
          Collection
        </label>

        <select id="pmCollection">

          ${
            COLLECTIONS.map(
              c=>`
                <option
                  value="${c.id}"
                  ${
                    editing
                    &&
                    p.collection === c.id
                      ? 'selected'
                      : ''
                  }
                >
                  ${c.name}
                </option>
              `
            )
            .join('')
          }

        </select>

      </div>


      <div class="form-row">

        <label>Stock by size (XS–XXL)</label>
        <div class="kidup-size-grid">
          ${KIDUP_SIZES.map(size=>`<label class="kidup-size-field">${size}<input class="pm-size-stock" data-size="${size}" type="number" min="0" step="1" value="${editing ? getSizeStock(p,size) : 0}"></label>`).join('')}
        </div>
        <small>Total stock: <strong id="pmStockTotal">${editing ? productTotalStock(p) : 0}</strong></small>

      </div>

    </div>


    <div class="form-row">
      <label>Product picture (JPEG, PNG, or WebP; up to 5 MB)</label>
      <input id="pmImageUpload" type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadProductPhoto(this)">
      <input id="pmImagePath" type="hidden" value="${editing ? (p.img || '') : ''}">
      <div id="pmImagePreview" style="margin-top:8px">${editing && p.img ? `<img src="${p.img}" alt="Product preview" style="width:110px;height:110px;object-fit:cover">` : ''}</div>
      <small id="pmUploadMessage">Select an image to save it to this website.</small>
    </div>
    <div class="form-row">
      <label>Hover picture (JPEG, PNG, or WebP; up to 5 MB)</label>
      <input id="pmHoverUpload" type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadCatalogPhoto(this,'pmHoverPath','pmHoverPreview','pmHoverMessage')">
      <input id="pmHoverPath" type="hidden" value="${editing ? (p.imgHover || '') : ''}">
      <div id="pmHoverPreview" style="margin-top:8px">${editing && p.imgHover ? `<img src="${p.imgHover}" alt="Hover preview" style="width:110px;height:110px;object-fit:cover">` : ''}</div>
      <small id="pmHoverMessage">Shown when the customer hovers over the product.</small>
    </div>

    <div class="form-row">

      <label>
        Product details
      </label>

      <textarea
        id="pmDesc"
        rows="3"
        placeholder="Short product description"
      >${editing ? (p.desc || '') : ''}</textarea>

    </div>


    <div class="form-row">

      <label>
        Visibility status (manually selected)
      </label>

      <select id="pmStatus">

        ${
          [
            'Active',
            'Inactive'
          ]
          .map(
            status=>`
              <option
                ${
                  editing
                  &&
                  p.status === status
                    ? 'selected'
                    : ''
                }
              >
                ${status}
              </option>
            `
          )
          .join('')
        }

      </select>

    </div>


    <div class="modal-actions">

      <button
        class="btn"
        onclick="closeModal('productModalOverlay')"
      >
        Cancel
      </button>

      <button
        class="btn btn-primary"
        onclick="saveProduct(${editing ? `'${id}'` : 'null'})"
      >
        ${editing ? 'Save changes' : 'Add Product'}
      </button>

    </div>
  `;


  document.querySelectorAll('.pm-size-stock').forEach(input=>input.addEventListener('input',()=>{
    document.getElementById('pmStockTotal').textContent=Array.from(document.querySelectorAll('.pm-size-stock')).reduce((a,x)=>a+(Number(x.value)||0),0);
  }));
  document.getElementById('productModalOverlay').classList.add('open');
}


async function uploadProductPhoto(input){ return uploadCatalogPhoto(input,'pmImagePath','pmImagePreview','pmUploadMessage'); }
async function uploadCatalogPhoto(input,pathId,previewId,messageId){
  const file=input.files && input.files[0];
  if(!file) return;
  const message=document.getElementById(messageId);
  const pathInput=document.getElementById(pathId);
  const preview=document.getElementById(previewId);
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){
    message.textContent='Use a JPEG, PNG, or WebP file smaller than 5 MB.';
    input.value=''; return;
  }
  message.textContent='Uploading image...';
  input.disabled=true;
  try{
    const token=JSON.parse(localStorage.getItem('kidupSharedAuth')||'null')?.token||'';
    const result=await fetch('/api/upload-product-image',{method:'POST',headers:{'Content-Type':file.type,'X-Kidup-Session':token},body:file});
    const data=await result.json();
    if(!result.ok) throw new Error(data.error||'Upload failed');
    pathInput.value=data.url;
    preview.innerHTML='';
    const img=document.createElement('img');img.src=data.url;img.alt='Uploaded preview';
    img.style.cssText='width:110px;height:110px;object-fit:cover';preview.appendChild(img);
    message.textContent='Image uploaded. Save the product to apply it.';
  }catch(e){message.textContent=e.message;}
  finally{input.disabled=false;}
}

function saveProduct(id){
  if(document.querySelector('#pmImageUpload:disabled, #pmHoverUpload:disabled')){toast('Finish uploading both product photos first','danger');return;}

  const name =
    document.getElementById(
      'pmName'
    )
    .value
    .trim();

  if(!name){

    toast(
      'Product name is required',
      'danger'
    );

    return;
  }


  const sku =
    document.getElementById(
      'pmSku'
    )
    .value
    .trim()
    ||
    uid('SKU');


  const price =
    Number(
      document.getElementById(
        'pmPrice'
      )
      .value
    )
    ||
    0;


  if(!Number.isFinite(price)||price<=0){toast("Product price must be greater than ₱0", "danger");document.getElementById("pmPrice").focus();return;}
  const sizeStocks={};
  for(const input of document.querySelectorAll('.pm-size-stock')){
    const qty=Number(input.value);
    if(!Number.isSafeInteger(qty)||qty<0){toast('Enter a nonnegative whole number for every size','danger');return;}
    sizeStocks[input.dataset.size]=qty;
  }
  const stock=Object.values(sizeStocks).reduce((a,n)=>a+n,0);
  const sizeVariants=KIDUP_SIZES.map(size=>({size,stock:sizeStocks[size],reorder:5}));


  const collection =
    document.getElementById(
      'pmCollection'
    )
    .value;


  const status = document.getElementById('pmStatus').value;


  const desc =
    document.getElementById(
      'pmDesc'
    )
    .value
    .trim();


  if(id){

    const p =
      PRODUCTS.find(
        x => x.id === id
      );

    if(!p){
      return;
    }

    Object.assign(
      p,
      {
        name,
        sku,
        price,
        stock,
        collection,
        status,
        desc,
        img: document.getElementById('pmImagePath').value.trim() || p.img,
        imgHover: document.getElementById('pmHoverPath').value.trim() || p.imgHover
      }
    );

    p.colors = [
      {
        color:'Default',
        variants:sizeVariants
      }
    ];

    saveProducts();

    logActivity(
      'Product updated',
      'Products',
      `Edited "${name}" including status and stock information`
    );

    toast(
      `"${name}" saved`,
      'success'
    );

  }else{

    PRODUCTS.unshift({

      id:
        'P-'
        +
        Math.random()
          .toString(36)
          .slice(2,7)
          .toUpperCase(),

      name,
      sku,
      price,

      cost:
        Math.round(
          price * 0.4
        ),

      collection,
      status,

      dateAdded:
        new Date()
          .toISOString()
          .slice(0,10),

      icon:'👕',
      img:document.getElementById('pmImagePath').value.trim(),
      imgHover:document.getElementById('pmHoverPath').value.trim(),
      desc,
      stock,

      colors:[
        {
          color:'Default',
          variants:sizeVariants
        }
      ]
    });

    saveProducts();

    logActivity(
      'Product created',
      'Products',
      `Added "${name}"`
    );

    toast(
      `"${name}" added to catalog`,
      'success'
    );
  }

  closeModal(
    'productModalOverlay'
  );

  renderPage(
    currentPage
  );

  renderSidebar();
}


/* =========================================================
   MODALS / CONFIRM
========================================================= */

function closeModal(id){

  document
    .getElementById(id)
    .classList.remove(
      'open'
    );
}


function openSalesReportModal(){

  const yearInput = document.getElementById('salesYear');
  const fromSelect = document.getElementById('salesFrom');
  const toSelect = document.getElementById('salesTo');

  if(yearInput && !yearInput.value){
    yearInput.value = new Date().getFullYear();
  }

  if(fromSelect && !fromSelect.value){
    fromSelect.value = 1;
  }

  if(toSelect && !toSelect.value){
    toSelect.value = 12;
  }

  document
    .getElementById('salesReportModalOverlay')
    .classList.add('open');
}


function openConfirm({
  title,
  body,
  confirmLabel,
  danger,
  onConfirm
}){

  window.__confirmAction =
    onConfirm;


  document.getElementById(
    'confirmModalContent'
  )
  .innerHTML = `

    <div class="confirm-icon">

      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >

        <path d="M12 9v4M12 17h.01"/>

        <path
          d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
        />

      </svg>

    </div>


    <div
      class="modal-title"
      style="margin-bottom:8px;"
    >
      ${title}
    </div>


    <p
      style="
        color:var(--stone);
        font-size:13px;
        margin:0 0 4px;
      "
    >
      ${body}
    </p>


    <div class="modal-actions">

      <button
        class="btn"
        onclick="closeModal('confirmModalOverlay')"
      >
        Cancel
      </button>

      <button
        class="btn ${danger ? 'btn-danger' : 'btn-primary'}"
        onclick="
          window.__confirmAction();
          closeModal('confirmModalOverlay')
        "
      >
        ${confirmLabel}
      </button>

    </div>
  `;


  document.getElementById(
    'confirmModalOverlay'
  )
  .classList.add(
    'open'
  );
}


/* =========================================================
   COLLECTION MANAGEMENT
========================================================= */

function renderCollections(){

  document.getElementById(
    'collectionsGrid'
  )
  .innerHTML =
    COLLECTIONS.map(
      c=>{

        const count =
          PRODUCTS.filter(
            p=>
              p.collection === c.id
          )
          .length;

        return `
          <div class="coll-card">

            <div class="coll-cover">

              <img src="${c.img || 'images/signature_model.webp'}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover;display:block">

              ${
                c.featured
                  ? `
                    <span class="coll-feat">
                      Featured
                    </span>
                  `
                  : ''
              }

            </div>


            <div class="coll-body">

              <div class="coll-name">
                ${c.name}
              </div>

              <div class="coll-desc">
                ${c.desc || c.tagline || ''}
              </div>
              <div class="coll-meta">${statusBadge(c.status === 'Inactive' ? 'Inactive' : 'Active')}</div>

              <div class="coll-meta">

                <span>
                  ${count} products
                </span>

                ${
                  c.release
                    ? `
                      <span>
                        ${c.release}
                      </span>
                    `
                    : ''
                }

              </div>


              <div class="coll-actions">

                <button
                  class="btn btn-sm"
                  onclick="openCollectionModal('${c.id}')"
                >
                  Edit
                </button>

              </div>

            </div>

          </div>
        `;
      }
    )
    .join('');
}


function openCollectionModal(id=null){

  const editing =
    Boolean(id);

  const c =
    editing
      ? COLLECTIONS.find(
          x => x.id === id
        )
      : null;


  document.getElementById(
    'collectionModalContent'
  )
  .innerHTML = `

    <div class="modal-head">

      <div class="modal-title">
        ${editing ? 'Edit Collection' : 'Add Collection'}
      </div>

      <button
        class="drawer-close"
        onclick="closeModal('collectionModalOverlay')"
      >
        ✕
      </button>

    </div>


    <div class="form-row">

      <label>
        Collection name
      </label>

      <input
        id="cmName"
        value="${editing ? c.name : ''}"
        placeholder="e.g. Summer Collection"
      >

    </div>


    <div class="form-row">

      <label>
        Tagline
      </label>

      <input
        id="cmTagline"
        value="${editing ? (c.tagline || '') : ''}"
        placeholder="Short collection tagline"
      >

    </div>


    <div class="form-row">

      <label>
        Collection information
      </label>

      <textarea
        id="cmDesc"
        rows="3"
        placeholder="Collection description"
      >${editing ? (c.desc || '') : ''}</textarea>

    </div>


    <div class="form-row">
      <label>Collection cover picture (JPEG, PNG, WebP; up to 5 MB)</label>
      <input id="cmImageUpload" type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadCatalogPhoto(this,'cmImage','cmImagePreview','cmUploadMessage')">
      <input id="cmImage" type="hidden" value="${editing ? (c.img || '') : ''}">
      <div id="cmImagePreview" style="margin-top:8px">${editing && c.img ? `<img src="${c.img}" alt="Collection picture" style="width:110px;height:110px;object-fit:cover">` : ''}</div>
      <small id="cmUploadMessage">Uploaded picture appears in both dashboards.</small>
    </div>
    <div class="form-row">
      <label>Collection visibility</label>
      <select id="cmStatus">
        <option value="Active" ${!editing || c.status !== 'Inactive' ? 'selected' : ''}>Active — show customers</option>
        <option value="Inactive" ${editing && c.status === 'Inactive' ? 'selected' : ''}>Inactive — hide from customers</option>
      </select>
    </div>


    <div class="modal-actions">

      <button
        class="btn"
        onclick="closeModal('collectionModalOverlay')"
      >
        Cancel
      </button>

      <button
        class="btn btn-primary"
        onclick="saveCollection(${editing ? `'${id}'` : 'null'})"
      >
        ${editing ? 'Save changes' : 'Add Collection'}
      </button>

    </div>
  `;


  document.getElementById(
    'collectionModalOverlay'
  )
  .classList.add(
    'open'
  );
}


function saveCollection(id){
  if(document.getElementById('cmImageUpload')?.disabled){toast('Finish uploading the collection photo first','danger');return;}

  const name =
    document.getElementById(
      'cmName'
    )
    .value
    .trim();

  if(!name){

    toast(
      'Collection name is required',
      'danger'
    );

    return;
  }


  const tagline =
    document.getElementById(
      'cmTagline'
    )
    .value
    .trim();


  const desc =
    document.getElementById(
      'cmDesc'
    )
    .value
    .trim();


  const img =
    document.getElementById(
      'cmImage'
    )
    .value
    .trim();


  const status=document.getElementById('cmStatus').value;


  if(id){

    const c =
      COLLECTIONS.find(
        x => x.id === id
      );

    if(!c){
      return;
    }

    Object.assign(
      c,
      {
        name,
        tagline,
        desc,
        img,
        status
      }
    );

    logActivity(
      'Collection updated',
      'Collections',
      `Edited "${name}"`
    );

    toast(
      `"${name}" updated`,
      'success'
    );

  }else{

    const collection = {

      id:
        'COL-'
        +
        Math.random()
          .toString(36)
          .slice(2,7)
          .toLowerCase(),

      name,
      tagline,
      desc,
      img,
      status,

      release:
        new Date()
          .toISOString()
          .slice(0,10),

      featured:false,

    };

    COLLECTIONS.unshift(
      collection
    );

    logActivity(
      'Collection created',
      'Collections',
      `Added "${name}"`
    );

    toast(
      `"${name}" added`,
      'success'
    );
  }

  saveCollections();

  closeModal(
    'collectionModalOverlay'
  );

  renderCollections();
}


/* =========================================================
   INVENTORY
========================================================= */

function renderInventory(){

  const totalUnits =
    PRODUCTS.reduce(
      (s,p)=>
        s +
        productTotalStock(p),
      0
    );


  const inStock =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'In Stock'
    )
    .length;


  const low =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'Low Stock'
    )
    .length;


  const out =
    PRODUCTS.filter(
      p=>
        productStockStatus(p)
        ===
        'Out of Stock'
    )
    .length;


  document.getElementById(
    'invKpiGrid'
  )
  .innerHTML = `

    <div class="kpi-card">

      <div class="kpi-label">
        TOTAL PRODUCTS
      </div>

      <div class="kpi-value">
        ${PRODUCTS.length}
      </div>

      <div class="kpi-foot">
        <span class="kpi-sub">
          ${totalUnits} total units
        </span>
      </div>

    </div>


    <div class="kpi-card">

      <div class="kpi-label">
        IN STOCK
      </div>

      <div class="kpi-value">
        ${inStock}
      </div>

      <div class="kpi-foot">
        <span class="kpi-change up">
          Healthy
        </span>
      </div>

    </div>


    <div class="kpi-card">

      <div class="kpi-label">
        LOW STOCK
      </div>

      <div class="kpi-value">
        ${low}
      </div>

      <div class="kpi-foot">
        <span class="kpi-change down">
          Reorder soon
        </span>
      </div>

    </div>


    <div class="kpi-card">

      <div class="kpi-label">
        OUT OF STOCK
      </div>

      <div class="kpi-value">
        ${out}
      </div>

      <div class="kpi-foot">
        <span class="kpi-change down">
          Restock needed
        </span>
      </div>

    </div>
  `;


  const lowRows = [];


  PRODUCTS.forEach(
    p=>
      p.colors.forEach(
        c=>
          c.variants.forEach(
            v=>{

              if(
                v.stock
                <=
                v.reorder
              ){

                lowRows.push({

                  product:p.name,

                  sku:p.sku,

                  color:c.color,

                  size:v.size,

                  stock:v.stock,

                  reorder:v.reorder,

                  status:
                    v.stock === 0
                      ? 'Out of Stock'
                      : 'Low Stock'
                });
              }
            }
          )
      )
  );


  document.getElementById(
    'lowStockCount'
  )
  .textContent =
    lowRows.length
    +
    ' variants need attention';


  document.getElementById(
    'lowStockBody'
  )
  .innerHTML =
    lowRows.length
      ? lowRows
          .map(
            r=>`

              <tr>

                <td class="cell-main">
                  ${r.product}
                </td>

                <td class="mono">
                  ${r.sku}
                </td>

                <td>
                  ${r.color}
                </td>

                <td>
                  ${r.size}
                </td>

                <td class="mono">
                  ${r.stock}
                </td>

                <td class="mono">
                  ${r.reorder}
                </td>

                <td>
                  ${statusBadge(r.status)}
                </td>

              </tr>
            `
          )
          .join('')
      : `
        <tr>
          <td colspan="7">
            ${
              emptyState(
                'Nothing low on stock',
                'Every variant is above its reorder level.'
              )
            }
          </td>
        </tr>
      `;


  document.getElementById(
    'variantList'
  )
  .innerHTML =
    PRODUCTS.map(
      p=>`

        <div class="variant-block">

          <div class="variant-head">

            <div class="variant-name">

              ${p.icon}
              ${p.name}

              <span class="cell-sub mono">
                ${p.sku}
              </span>

            </div>

            ${
              statusBadge(
                productStockStatus(p)
              )
            }

          </div>


          ${
            p.colors.map(
              c=>`

                <div
                  style="
                    margin-bottom:8px;
                  "
                >

                  <div
                    class="cell-sub"
                    style="
                      margin-bottom:6px;
                    "
                  >
                    ${c.color}
                  </div>


                  <div class="variant-grid">

                    ${
                      c.variants
                        .map(
                          v=>`

                            <div
                              class="
                                variant-pill
                                ${
                                  v.stock === 0
                                    ? 'out'
                                    : (
                                        v.stock <= v.reorder
                                          ? 'low'
                                          : ''
                                      )
                                }
                              "
                            >

                              <span class="sz">
                                ${v.size}
                              </span>

                              <span class="qty">
                                ${v.stock}
                              </span>

                            </div>
                          `
                        )
                        .join('')
                    }

                  </div>

                </div>
              `
            )
            .join('')
          }

        </div>
      `
    )
    .join('');
}


/* =========================================================
   PAYMENTS
========================================================= */

const paymentsState = {
  q:'',
  status:'',
  method:'',
  page:1,
  pageSize:7
};


function filteredPayments(){

  return PAYMENTS.filter(
    p=>
      (
        !paymentsState.q
        ||
        (
          p.id
          +
          p.orderId
          +
          p.customer
        )
        .toLowerCase()
        .includes(
          paymentsState.q
            .toLowerCase()
        )
      )
      &&
      (
        !paymentsState.status
        ||
        p.status
        ===
        paymentsState.status
      )
      &&
      (
        !paymentsState.method
        ||
        p.method
        ===
        paymentsState.method
      )
  );
}


function renderPayments(){

  rebuildOrders();

  const data =
    filteredPayments();

  const {
    page,
    pageSize
  } =
    paymentsState;

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        data.length
        /
        pageSize
      )
    );

  paymentsState.page =
    Math.min(
      page,
      totalPages
    );

  const slice =
    data.slice(
      (
        paymentsState.page
        -
        1
      )
      *
      pageSize,

      paymentsState.page
      *
      pageSize
    );


  document.getElementById(
    'paymentsBody'
  )
  .innerHTML =
    slice
      .map(
        p=>`

          <tr>

            <td class="mono">
              ${p.id}
            </td>

            <td class="mono">
              ${p.orderId}
            </td>

            <td class="cell-main">
              ${p.customer}
            </td>

            <td>
              ${p.method}
            </td>

            <td class="mono">
              ${fmtPHP(p.amount)}
            </td>

            <td>
              ${p.date}
            </td>

            <td class="mono">
              ${p.reference.slice(0,4)}••••
            </td>

            <td>
              ${statusBadge(p.status)}
            </td>

          </tr>
        `
      )
      .join('');


  document.getElementById(
    'paymentsEmpty'
  )
  .innerHTML =
    data.length
      ? ''
      : emptyState(
          'No payments found',
          'Try a different search or filter.',
          'clearPaymentFilters()'
        );


  renderPagination(
    'paymentsPagination',
    paymentsState.page,
    totalPages,
    data.length,
    p=>{
      paymentsState.page = p;
      renderPayments();
    }
  );
}


function clearPaymentFilters(){

  paymentsState.q = '';
  paymentsState.status = '';
  paymentsState.method = '';
  paymentsState.page = 1;

  renderPayments();

  document
    .querySelectorAll(
      '#page-payments .search-inline input'
    )
    .forEach(
      i=>i.value=''
    );

  document
    .querySelectorAll(
      '#page-payments .filter-select'
    )
    .forEach(
      s=>s.value=''
    );
}


/* =========================================================
   RIDER MANAGEMENT
========================================================= */

function renderRiders(){

  RIDERS =
    getRiders();

  const body =
    document.getElementById(
      'ridersBody'
    );

  if(!body){
    return;
  }


  body.innerHTML =
    RIDERS.map(
      r=>{

        const assigned =
          ORDERS.filter(
            o=>
              o.riderId === r.id
          )
          .length;

        return `

          <tr>

            <td class="mono">
              ${r.id}
            </td>

            <td>

              <div class="rider-info">

                <div class="rider-avatar">
                  ${
                    r.name
                      .split(' ')
                      .map(
                        x=>x[0]
                      )
                      .join('')
                      .slice(0,2)
                  }
                </div>

                <div>

                  <div class="rider-name">
                    ${r.name}
                  </div>

                  <div class="rider-contact">
                    ${r.contact}
                  </div>

                </div>

              </div>

            </td>

            <td>
              ${r.contact}
            </td>

            <td>
              ${r.address}
            </td>

            <td>
              ${statusBadge(r.status)}
            </td>

            <td>
              ${assigned}
            </td>

            <td>

              <button
                class="btn btn-sm"
                onclick="openRiderModal('${r.id}')"
              >
                Edit
              </button>

            </td>

          </tr>
        `;
      }
    )
    .join('');


  document.getElementById(
    'ridersEmpty'
  )
  .innerHTML =
    RIDERS.length
      ? ''
      : emptyState(
          'No riders registered',
          'Add a rider to start assigning deliveries.'
        );
}


function openRiderModal(id=null){

  RIDERS =
    getRiders();

  const r =
    id
      ? RIDERS.find(
          x => x.id === id
        )
      : null;


  document.getElementById(
    'riderModalContent'
  )
  .innerHTML = `

    <div class="modal-head">

      <div class="modal-title">
        ${r ? 'Edit Rider' : 'Add Rider'}
      </div>

      <button
        class="drawer-close"
        onclick="closeModal('riderModalOverlay')"
      >
        ✕
      </button>

    </div>


    <div class="form-row">

      <label>
        Rider name
      </label>

      <input
        id="rmName"
        value="${r?.name || ''}"
      >

    </div>


    <div class="form-row">

      <label>
        Contact number
      </label>

      <input
        id="rmContact"
        value="${r?.contact || ''}"
      >

    </div>


    <div class="form-row">

      <label>
        Address
      </label>

      <input
        id="rmAddress"
        value="${r?.address || ''}"
      >

    </div>


    <div class="form-row">

      <label>
        Status
      </label>

      <select id="rmStatus">

        ${
          [
            'Available',
            'Unavailable'
          ]
          .map(
            st=>`

              <option
                ${
                  (r?.status === 'On Delivery' ? 'Unavailable' : r?.status) === st
                    ? 'selected'
                    : ''
                }
              >
                ${st}
              </option>
            `
          )
          .join('')
        }

      </select>

    </div>


    <div class="modal-actions">

      <button
        class="btn"
        onclick="closeModal('riderModalOverlay')"
      >
        Cancel
      </button>

      <button
        class="btn btn-primary"
        onclick="saveRider(${r ? `'${r.id}'` : 'null'})"
      >
        ${r ? 'Save changes' : 'Add Rider'}
      </button>

    </div>
  `;


  document.getElementById(
    'riderModalOverlay'
  )
  .classList.add(
    'open'
  );
}


function saveRider(id){

  const name =
    document.getElementById(
      'rmName'
    )
    .value
    .trim();

  const contact =
    document.getElementById(
      'rmContact'
    )
    .value
    .trim();

  const address =
    document.getElementById(
      'rmAddress'
    )
    .value
    .trim();

  const status =
    document.getElementById(
      'rmStatus'
    )
    .value;


  if(
    !name
    ||
    !contact
    ||
    !address
  ){

    toast(
      'Please complete all rider fields',
      'danger'
    );

    return;
  }


  RIDERS =
    getRiders();


  if(id){

    const existing =
      RIDERS.find(
        r => r.id === id
      );

    if(existing){

      Object.assign(
        existing,
        {
          name,
          contact,
          address,
          status
        }
      );
    }

  }else{

    const nums =
      RIDERS.map(
        r=>
          Number(
            String(
              r.id
            )
            .replace(
              /\D/g,
              ''
            )
          )
          ||
          0
      );


    const next =
      String(
        (
          nums.length
            ? Math.max(...nums)
            : 0
        )
        +
        1
      )
      .padStart(
        3,
        '0'
      );


    RIDERS.push({
      id:
        `RID-${next}`,
      name,
      contact,
      address,
      status
    });
  }


  saveRiders(
    RIDERS
  );


  logActivity(
    id
      ? 'Rider updated'
      : 'Rider created',

    'Rider Management',

    id
      ? `${name} information updated`
      : `${name} added as a rider`
  );


  closeModal(
    'riderModalOverlay'
  );


  toast(
    id
      ? `${name} updated`
      : `${name} added`,
    'success'
  );


  renderRiders();
}


/* =========================================================
   OWNER SIDEBAR INFO
========================================================= */

function updateSidebarOwnerInfo(){

  OWNER_PROFILE =
    readObject(
      OWNER_PROFILE_KEY,
      DEFAULT_OWNER_PROFILE
    );


  const nameEl =
    document.getElementById(
      'sidebarOwnerName'
    );


  const initialsEl =
    document.getElementById(
      'sidebarOwnerInitials'
    );


  if(nameEl){

    nameEl.textContent =
      OWNER_PROFILE.ownerName
      ||
      'Owner';
  }


  if(initialsEl){

    initialsEl.textContent =
      (
        OWNER_PROFILE.ownerName
        ||
        'Owner'
      )
      .split(' ')
      .filter(Boolean)
      .map(
        word=>
          word.charAt(0)
      )
      .join('')
      .slice(0,2)
      .toUpperCase();
  }
}


/* =========================================================
   PROFILE MANAGEMENT
========================================================= */

function renderProfileManagement(){

  loadShippingSetting();

  OWNER_PROFILE =
    readObject(
      OWNER_PROFILE_KEY,
      DEFAULT_OWNER_PROFILE
    );


  const values = {

    ownerProfileName:
      OWNER_PROFILE.ownerName,

    ownerProfileEmail:
      OWNER_PROFILE.ownerEmail,

    ownerProfilePhone:
      OWNER_PROFILE.ownerPhone,

    ownerStoreName:
      OWNER_PROFILE.storeName
  };


  Object.entries(
    values
  )
  .forEach(
    ([id,value])=>{

      const el =
        document.getElementById(
          id
        );

      if(el){
        el.value =
          value
          ||
          '';
      }
    }
  );


  [
    'ownerCurrentPassword',
    'ownerNewPassword',
    'ownerConfirmPassword'
  ]
  .forEach(
    id=>{

      const el =
        document.getElementById(
          id
        );

      if(el){
        el.value = '';
      }
    }
  );


  updateSidebarOwnerInfo();
}


function saveBusinessProfile(){

  OWNER_PROFILE =
    readObject(
      OWNER_PROFILE_KEY,
      DEFAULT_OWNER_PROFILE
    );


  const storeName =
    document.getElementById(
      'ownerStoreName'
    )
    .value
    .trim();


  if(!storeName){

    toast(
      'Store name is required',
      'danger'
    );

    return;
  }


  OWNER_PROFILE = {
    ...OWNER_PROFILE,
    storeName
  };


  writeObject(
    OWNER_PROFILE_KEY,
    OWNER_PROFILE
  );


  logActivity(
    'Business profile updated',
    'Profile',
    'Store name updated'
  );


  toast(
    'Business profile saved',
    'success'
  );
}


function saveOwnerInformation(){

  OWNER_PROFILE =
    readObject(
      OWNER_PROFILE_KEY,
      DEFAULT_OWNER_PROFILE
    );


  const ownerName =
    document.getElementById(
      'ownerProfileName'
    )
    .value
    .trim();


  const ownerEmail =
    document.getElementById(
      'ownerProfileEmail'
    )
    .value
    .trim();


  const ownerPhone =
    document.getElementById(
      'ownerProfilePhone'
    )
    .value
    .trim();


  if(
    !ownerName
    ||
    !ownerEmail
    ||
    !ownerPhone
  ){

    toast(
      'Please complete all owner information',
      'danger'
    );

    return;
  }


  OWNER_PROFILE = {
    ...OWNER_PROFILE,
    ownerName,
    ownerEmail,
    ownerPhone
  };


  writeObject(
    OWNER_PROFILE_KEY,
    OWNER_PROFILE
  );


  updateSidebarOwnerInfo();


  logActivity(
    'Owner information updated',
    'Profile',
    'Owner name, email or contact information updated'
  );


  toast(
    'Owner information saved',
    'success'
  );
}


async function changeOwnerPassword(){
  const currentEl = document.getElementById('ownerCurrentPassword');
  const nextEl = document.getElementById('ownerNewPassword');
  const confirmEl = document.getElementById('ownerConfirmPassword');
  const current = currentEl.value;
  const next = nextEl.value;
  const confirmed = confirmEl.value;

  if(!current){toast('Enter your current password','danger');return;}
  if(next.length < 8){toast('New password must be at least 8 characters','danger');return;}
  if(next !== confirmed){toast('New passwords do not match','danger');return;}
  if(current === next){toast('Choose a different new password','danger');return;}

  const button = document.querySelector('#page-profile button[onclick="changeOwnerPassword()"]');
  if(button) button.disabled = true;
  try{
    const res = await fetch('/api/owner/password',{
      method:'PUT',
      headers:{'Content-Type':'application/json','X-Kidup-Session':window.KidupAuth?.get()?.token||''},
      body:JSON.stringify({currentPassword:current,newPassword:next})
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'Password could not be changed');
    // Remove legacy browser credentials: SQL Server is now the only password authority.
    localStorage.removeItem(OWNER_CREDENTIALS_KEY);
    currentEl.value='';nextEl.value='';confirmEl.value='';
    logActivity('Password changed','Profile','Owner account password changed');
    toast('Password updated. Use your new password for your next login.','success');
  }catch(e){toast(e.message,'danger');}
  finally{if(button) button.disabled = false;}
}


/* =========================================================
   ACTIVITY LOGS
========================================================= */

function renderActivity(){

  ACTIVITY = readShared(ACTIVITY_KEY, []).sort((a,b)=>Date.parse(b.ts)-Date.parse(a.ts));

  document.getElementById(
    'activityBody'
  )
  .innerHTML =
    ACTIVITY.map(
      a=>`

        <tr>

          <td class="mono">
            ${a.ts}
          </td>

          <td>
            ${a.owner}
          </td>

          <td class="cell-main">
            ${a.action}
          </td>

          <td>
            ${a.module}
          </td>

          <td class="cell-sub">
            ${a.desc}
          </td>

        </tr>
      `
    )
    .join('');
}


/* =========================================================
   GLOBAL SEARCH
========================================================= */

function onGlobalSearch(v){

  if(!v){
    return;
  }
}


/* =========================================================
   INIT
========================================================= */

renderSidebar();

updateSidebarOwnerInfo();

renderDashboard();


if(
  sessionStorage.getItem(
    'kidupOwnerLoginActivityLogged'
  )
  !==
  'true'
){

  logActivity(
    'Owner login',
    'System',
    'Owner signed in'
  );

  sessionStorage.setItem(
    'kidupOwnerLoginActivityLogged',
    'true'
  );
}


/* =========================================================
   LOGOUT
========================================================= */

function ownerLogout(){
  if(!window.confirm('Are you sure you want to log out of your account?')) return;
  logActivity('Owner logout','System','Owner signed out');
  window.KidupAuth.clear();
  sessionStorage.removeItem('kidupOwnerLoginActivityLogged');
  window.location.replace('index.html');
}

/* =========================================================
   LIVE LOCALSTORAGE SYNC
========================================================= */

window.addEventListener(
  'storage',
  e=>{

    if(
      [
        PRODUCTS_KEY,
        COLLECTIONS_KEY,
        CUSTOMERS_KEY,
        CUSTOMER_ORDERS_KEY,
        RIDERS_KEY,
        ACTIVITY_KEY,
        OWNER_PROFILE_KEY
      ]
      .includes(
        e.key
      )
    ){

      refreshSharedState();

      renderSidebar();

      updateSidebarOwnerInfo();

      renderPage(
        currentPage
      );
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

      refreshSharedState();

      renderSidebar();

      updateSidebarOwnerInfo();

      renderPage(
        currentPage
      );
    }
  }
);
// Customer account activation is saved to SQL Server and takes effect at the next authenticated request.
async function toggleCustomerActive(id,status,fromDrawer=false){
 const next=status==='Inactive'?'Active':'Inactive';
 if(!confirm(`${next==='Inactive'?'Deactivate':'Activate'} this customer account?`))return;
 try{const token=window.KidupAuth?.get()?.token||'';const r=await fetch('/api/customers/'+encodeURIComponent(id.replace('CUST-',''))+'/status',{method:'PATCH',headers:{'Content-Type':'application/json','X-Kidup-Session':token},body:JSON.stringify({active:next==='Active'})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to update account');
 const list=JSON.parse(localStorage.getItem(CUSTOMERS_KEY)||'[]'); const c=list.find(x=>x.id===id);if(c)c.status=next;localStorage.setItem(CUSTOMERS_KEY,JSON.stringify(list));renderCustomers();if(fromDrawer){const updated=CUSTOMERS.find(x=>x.id===id);if(updated){updated.status=next;openCustomerDrawer(id);}}toast('Customer account '+next.toLowerCase());
 }catch(e){toast(e.message,'danger');}
}
async function loadShippingSetting(){try{const r=await fetch('/api/shipping-fee',{cache:'no-store'});if(!r.ok)return;const d=await r.json();const e=document.getElementById('ownerShippingFee');if(e)e.value=Number(d.fee).toFixed(2);}catch(e){console.warn(e);}}
async function saveShippingSetting(){const el=document.getElementById('ownerShippingFee');const fee=Number(el.value);if(!Number.isFinite(fee)||fee<0||!/^\d+(?:\.\d{1,2})?$/.test(el.value.trim())){toast('Enter a valid nonnegative shipping fee (up to 2 decimals)','danger');return;}try{const r=await fetch('/api/shipping-fee',{method:'PUT',headers:{'Content-Type':'application/json','X-Kidup-Session':window.KidupAuth?.get()?.token||''},body:JSON.stringify({fee})});const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to save');toast('Shipping fee updated');}catch(e){toast(e.message,'danger');}}
// Uses the browser's native Print / Save as PDF for an offline-compatible printable sales report.
async function exportSalesReport(){
 const year=Number(document.getElementById('salesYear').value),from=Number(document.getElementById('salesFrom').value),to=Number(document.getElementById('salesTo').value);
 if(!Number.isSafeInteger(year)||year<2000||year>2100){toast('Choose a valid year (2000–2100)','danger');return;}
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to>12||from>to){toast('Choose a valid starting and ending month','danger');return;}
 // A new window must be opened while the export button click is still active.
 const win=window.open('','_blank');
 if(!win){toast('Allow pop-ups for this website to export the PDF','danger');return;}
 win.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Preparing sales report</title></head><body><p>Preparing your sales report…</p></body></html>');
 win.document.close();
 try{
  const token=window.KidupAuth?.get()?.token||'';
  const r=await fetch('/api/reports/sales?'+new URLSearchParams({year,from,to}),{headers:{'X-Kidup-Session':token},cache:'no-store'});
  const d=await r.json();if(!r.ok)throw Error(d.error||'Unable to prepare report');
  const money=n=>'₱'+Number(n).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
  const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const rows=d.months.map(x=>`<tr><td>${names[x.month-1]}</td><td>${x.orders}</td><td>${money(x.sales)}</td><td>${money(x.shipping)}</td><td>${money(x.total)}</td></tr>`).join('');
  win.document.open();
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>KID.UP Sales ${year}</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#222}table{width:100%;border-collapse:collapse;margin-top:22px}td,th{padding:10px;border-bottom:1px solid #ccc;text-align:right}td:first-child,th:first-child{text-align:left}h1{margin-bottom:4px}small{color:#555}@page{size:A4;margin:16mm}</style></head><body><h1>KID.UP APPAREL — Sales Summary</h1><small>${names[from-1]}–${names[to-1]} ${year} · Paid orders (GCash and Bank Transfer)</small><table><thead><tr><th>Month</th><th>Orders</th><th>Product sales</th><th>Shipping</th><th>Collected total</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>TOTAL</th><th>${d.totals.orders}</th><th>${money(d.totals.sales)}</th><th>${money(d.totals.shipping)}</th><th>${money(d.totals.total)}</th></tr></tfoot></table><p><small>Generated ${new Date().toLocaleString('en-PH')}. Choose “Save as PDF” in the print dialog.</small></p></body></html>`);
  win.document.close();
  closeModal('salesReportModalOverlay');
  if(!win.closed){win.focus();setTimeout(()=>{if(!win.closed)win.print();},500);}
 }catch(e){if(!win.closed)win.close();toast('Sales report: '+e.message,'danger');}
}

loadShippingSetting();
