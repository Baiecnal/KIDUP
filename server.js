// KID.UP API: every write goes through your stored procedures.
// Setup: npm install  ->  set DB_USER / DB_PASS (and DB_SERVER if not localhost)  ->  npm start  ->  http://localhost:3000
const express = require('express');
const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const sql = require('mssql/msnodesqlv8');

const cfg = {
  server: 'BAIECNAL\\MSSQLSERVER01',
  database: 'KIDUP',

  options: {
    trustedConnection: true,
    trustServerCertificate: true
  }
};

const poolP = sql.connect(cfg);

const app = express();
app.use((req, res, next) => { res.set({ 'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' });
  if (req.method === 'OPTIONS') return res.sendStatus(204); next(); });
app.use(express.json());
// Shared token is kept by the browser's localStorage so tabs on the same origin share login.
// The SQL database is consulted on every session validation, including disabled accounts.
const sessions = new Map();
function newSession(role, id) {
  const token = randomUUID() + randomUUID();
  sessions.set(token, { role, id });
  return token;
}
async function sessionFor(req) {
  const token = String(req.get('X-Kidup-Session') || '');
  const session = sessions.get(token);
  if (!session) return null;
  if (session.role === 'customer') {
    const rows = await q('SELECT CUSTOMER_ID, EMAIL, CUST_FNAME, CUST_LNAME, CONTACT_NUMBER FROM CUSTOMER WHERE CUSTOMER_ID=@id AND ACCOUNT_ACTIVE=1',{id:session.id});
    if (!rows.length) { sessions.delete(token); return null; }
    return { role:'customer', id:session.id, customer:rows[0] };
  }
  const owners = await q('SELECT OWNER_ID FROM OWNER_PROFILE WHERE OWNER_ID=@id',{id:session.id});
  if (!owners.length) { sessions.delete(token); return null; }
  return {role:'owner',id:session.id};
}
app.get('/api/session', async (req,res) => {
  try {const a=await sessionFor(req); if(!a) return res.status(401).json({error:'Sign in required'});
    return res.json({role:a.role, ...(a.customer?{id:'CUST-'+a.id,name:a.customer.CUST_FNAME+' '+a.customer.CUST_LNAME,email:a.customer.EMAIL,phone:a.customer.CONTACT_NUMBER}:{})});
  } catch(e){res.status(500).json({error:e.message});}
});
app.post('/api/logout',(req,res)=>{sessions.delete(String(req.get('X-Kidup-Session')||''));res.json({ok:true});});
app.use(express.static(__dirname));

async function run(proc, inp = {}, out = {}) {
  const r = (await poolP).request();
  for (const [k, [t, v]] of Object.entries(inp)) r.input(k, t, v);
  for (const [k, t] of Object.entries(out)) r.output(k, t);
  return r.execute(proc);
}
const q = async (text, p = {}) => { const r = (await poolP).request();
  for (const [k, v] of Object.entries(p)) r.input(k, V, v); return (await r.query(text)).recordset; };
const log = (a) => run('sp_Log_Add', { ACTOR: [sql.VarChar, 'owner'], ACTION: [sql.VarChar, a] }).catch(() => {});
const wrap = (fn) => async (req, res) => { try { res.json(await fn(req)); }
  catch (e) { res.status(400).json({ error: e.message }); } };
const V = sql.VarChar, I = sql.Int, M = sql.Money;
async function shippingFee(){const rows=await q('SELECT SHIPPING_FEE AS FEE_AMOUNT FROM dbo.OWNER_PROFILE WHERE OWNER_ID=1');return Number(rows[0]?.FEE_AMOUNT??100);}
app.get('/api/shipping-fee',wrap(async()=>({fee:await shippingFee()})));


const optimizedImage = (url) => { if(typeof url!=='string')return url;const webp=url.replace(/\.png$/i,'.webp');return webp!==url && webp.startsWith('images/') && fs.existsSync(path.join(__dirname,webp))?webp:url; };
const toColl = (c) => ({ id: String(c.COLLECTION_ID), name: c.COLLECTION_NAME, tagline: c.COLLECTION_DESCRIPTION || '',
  desc: c.COLLECTION_DESCRIPTION || '', img: optimizedImage(c.IMAGE_URL) || '', status: c.COLLECTION_STATUS ? 'Active' : 'Inactive', release: '2024-01-01', featured: true });
const clothingSizes=['XS','S','M','L','XL','XXL'];
function productGroupKey(p){return [p.PROD_NAME,p.COLLECTION_ID??'',p.COLOR??''].join('\u0001');}
function groupProductRows(rows){
  const groups=new Map();
  for(const p of rows){
    const k=productGroupKey(p);
    if(!groups.has(k)) groups.set(k,[]);
    groups.get(k).push(p);
  }
  return [...groups.values()].map(group=>{
    const p=group.reduce((a,b)=>a.PRODUCT_ID<b.PRODUCT_ID?a:b);
    const quantity=group.reduce((sum,r)=>sum+Number(r.QUANTITY||0),0);
    return {id:'P-'+p.PRODUCT_ID,sku:'P-'+p.PRODUCT_ID,name:p.PROD_NAME,
      collection:p.COLLECTION_ID==null?'':String(p.COLLECTION_ID),price:Number(p.UNIT_PRICE),stock:quantity,
      cost:Math.round(Number(p.UNIT_PRICE)*0.4),img:optimizedImage(p.IMAGE_URL)||'',imgHover:optimizedImage(p.IMAGE_HOVER)||'',desc:p.DESCRIPTION||'',
      status:p.PRODUCT_STATUS?'Active':'Inactive',visibility:'Visible',dateAdded:'2026-01-01',
      colors:[{color:p.COLOR||'Default',variants:clothingSizes.map(size=>({size,stock:group.find(x=>x.SIZE===size)?.QUANTITY||0,reorder:5}))}]};
  });
}
app.use('/api', async (req,res,next)=>{
  if (['/login','/owner/login','/register','/session','/logout','/collections','/products','/riders','/shipping-fee'].includes(req.path) && (req.method==='GET' || ['/login','/owner/login','/register','/logout'].includes(req.path))) return next();
  try {
    const a=await sessionFor(req);
    if (!a) return res.status(401).json({error:'Please sign in again'});
    req.kidupAuth=a;
    const isOwnerOnly = req.path==='/shipping-fee' && req.method==='PUT' || req.path.startsWith('/reports/') || req.path.startsWith('/customers/') || req.path==='/customers' || req.path==='/riders' || req.path.startsWith('/riders/') || (req.path.startsWith('/products') && req.method!=='GET') || (req.path.startsWith('/collections') && req.method!=='GET') || (req.path.startsWith('/orders/') && req.method==='PATCH');
    if (isOwnerOnly && a.role!=='owner') return res.status(403).json({error:'Owner access required'});
    if (req.path==='/orders' && req.method==='POST' && a.role!=='customer') return res.status(403).json({error:'Customer access required'});
    next();
  } catch(e){res.status(500).json({error:e.message});}
});

// Owner password changes must use SQL Server, which also authenticates owner login.
app.put('/api/owner/password', wrap(async req => {
  if (req.kidupAuth?.role !== 'owner') throw new Error('Owner sign-in required');
  const current = req.body?.currentPassword;
  const next = req.body?.newPassword;
  if (typeof current !== 'string' || !current || typeof next !== 'string' || next.length < 8 || next.length > 255)
    throw new Error('Enter your current password and a new password of at least 8 characters');
  if (current === next) throw new Error('Choose a different new password');
  const result = await q(`UPDATE dbo.OWNER_PROFILE
     SET PASSWORD_HASH=dbo.fn_HashPassword(@next)
     OUTPUT inserted.OWNER_ID
     WHERE OWNER_ID=@id AND PASSWORD_HASH=dbo.fn_HashPassword(@current)`,
     {id:req.kidupAuth.id,current,next});
  if (!result.length) throw new Error('Current password is incorrect');
  await log('Owner password changed');
  // Invalidate other owner sessions. Retain the current session so the owner sees confirmation.
  const activeToken = String(req.get('X-Kidup-Session') || '');
  for (const [token, session] of sessions) {
    if (token !== activeToken && session.role === 'owner' && session.id === req.kidupAuth.id) sessions.delete(token);
  }
  return {ok:true};
}));

app.put('/api/shipping-fee',wrap(async req=>{if(req.kidupAuth.role!=='owner')throw Error('Owner access required');const raw=String(req.body?.fee??'');const fee=Number(raw);if(!/^\d+(?:\.\d{1,2})?$/.test(raw)||!Number.isFinite(fee)||fee<0||fee>9999999)throw Error('Invalid shipping fee');await q('UPDATE dbo.OWNER_PROFILE SET SHIPPING_FEE=@fee WHERE OWNER_ID=1',{fee});return {fee};}));
app.get('/api/reports/sales',wrap(async req=>{if(req.kidupAuth.role!=='owner')throw Error('Owner access required');const year=Number(req.query.year),from=Number(req.query.from),to=Number(req.query.to);if(!Number.isSafeInteger(year)||year<2000||year>2100||!Number.isInteger(from)||!Number.isInteger(to)||from<1||to>12||from>to)throw Error('Invalid date range');const rows=await q(`SELECT MONTH(o.ORDER_DATE) month,COUNT(*) orders,COALESCE(SUM(o.TOTAL_AMOUNT),0) sales,COALESCE(SUM(o.SHIPPING_FEE),0) shipping FROM dbo.ORDERS o JOIN dbo.PAYMENT p ON p.PAYMENT_ID=o.PAYMENT_ID WHERE YEAR(o.ORDER_DATE)=@year AND MONTH(o.ORDER_DATE) BETWEEN @from AND @to AND p.PAYMENT_METHOD IN ('GCash','Bank Transfer') GROUP BY MONTH(o.ORDER_DATE)`,{year,from,to});const months=Array.from({length:to-from+1},(_,i)=>{const x=rows.find(z=>Number(z.month)===from+i);const sales=Number(x?.sales||0),shipping=Number(x?.shipping||0);return {month:from+i,orders:Number(x?.orders||0),sales,shipping,total:sales+shipping};});return {year,from,to,months,totals:months.reduce((a,x)=>({orders:a.orders+x.orders,sales:a.sales+x.sales,shipping:a.shipping+x.shipping,total:a.total+x.total}),{orders:0,sales:0,shipping:0,total:0})};}));

app.get('/api/collections', wrap(async () => (await q('SELECT * FROM COLLECTION ORDER BY COLLECTION_ID')).map(toColl)));
app.get('/api/products', wrap(async () => {
  return groupProductRows(await q('SELECT * FROM PRODUCT ORDER BY PRODUCT_ID'));
}));

// Save owner-uploaded product photos on the same localhost server.
const imageDir = path.join(__dirname, 'images', 'uploads');
fs.mkdirSync(imageDir, {recursive:true});
app.post('/api/upload-product-image', express.raw({type:['image/jpeg','image/png','image/webp'],limit:'5mb'}), async (req,res)=>{
  try {
    const account=await sessionFor(req);
    if(!account || account.role!=='owner') return res.status(403).json({error:'Owner sign-in required'});
    const types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'};
    const mime=(req.headers['content-type']||'').split(';')[0].trim();
    if(!types[mime] || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({error:'Choose a JPEG, PNG, or WebP image'});
    const buffer=req.body;
    const valid=mime==='image/png'?buffer.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')):mime==='image/jpeg'?(buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff):(buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP');
    if(!valid) return res.status(400).json({error:'File is not a valid image'});
    const filename=randomUUID()+types[mime];
    await fs.promises.writeFile(path.join(imageDir,filename),buffer,{flag:'wx'});
    return res.json({url:'images/uploads/'+filename});
  }catch(e){res.status(e.type==='entity.too.large'?413:500).json({error:e.message});}
});
// Customer profile is stored in SQL Server, not only in browser storage.
// The registration phone therefore remains the profile and checkout default after signing in again.
app.put('/api/customer/profile', wrap(async (req) => {
  if (req.kidupAuth.role !== 'customer') throw new Error('Customer sign-in required');
  const b=req.body || {};
  const name=String(b.name||'').trim();
  const email=String(b.email||'').trim().toLowerCase();
  const phone=String(b.phone||'').trim();
  if(!name || name.length>101) throw new Error('Enter your full name');
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address');
  if(!validPhone(phone)) throw new Error('Use 09XXXXXXXXX or +639XXXXXXXXX');
  const [first,last]=split(name);
  const existing=await q('SELECT CUSTOMER_ID FROM CUSTOMER WHERE EMAIL=@email AND CUSTOMER_ID<>@id', {email,id:req.kidupAuth.id});
  if(existing.length) throw new Error('That email is already registered');
  await q(`UPDATE CUSTOMER SET CUST_FNAME=@first, CUST_LNAME=@last,
    EMAIL=@email, CONTACT_NUMBER=@phone WHERE CUSTOMER_ID=@id AND ACCOUNT_ACTIVE=1`,
    {first,last,email,phone,id:req.kidupAuth.id});
  const updated=(await q('SELECT CUSTOMER_ID,CUST_FNAME,CUST_LNAME,EMAIL,CONTACT_NUMBER FROM CUSTOMER WHERE CUSTOMER_ID=@id AND ACCOUNT_ACTIVE=1',{id:req.kidupAuth.id}))[0];
  if(!updated) throw new Error('Customer account is not active');
  return {id:'CUST-'+updated.CUSTOMER_ID,name:updated.CUST_FNAME+' '+updated.CUST_LNAME,email:updated.EMAIL,phone:updated.CONTACT_NUMBER,role:'customer'};
}));

app.get('/api/customers', wrap(async () => (await q('SELECT * FROM CUSTOMER')).map((c) => ({
  id: 'CUST-' + c.CUSTOMER_ID, name: c.CUST_FNAME + ' ' + c.CUST_LNAME, email: c.EMAIL, phone: c.CONTACT_NUMBER, status: c.ACCOUNT_ACTIVE ? 'Active' : 'Inactive' }))));
app.patch('/api/customers/:id/status',wrap(async req=>{if(req.kidupAuth.role!=='owner')throw Error('Owner access required');if(typeof req.body?.active!=='boolean')throw Error('Invalid account state');const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)throw Error('Invalid customer ID');const result=await q('UPDATE dbo.CUSTOMER SET ACCOUNT_ACTIVE=@active OUTPUT inserted.CUSTOMER_ID WHERE CUSTOMER_ID=@id',{active:req.body.active?1:0,id});if(!result.length)throw Error('Customer not found');return {ok:true};}));

function checkProductPrice(b){const value=Number(b?.price);if(!Number.isFinite(value)||value<=0||value>9999999)throw Error('Product price must be greater than zero');}
const prodArgs = (b) => ({ PROD_NAME: [V, b.name], DESCRIPTION: [sql.VarChar(sql.MAX), b.desc || null],
  COLOR: [V, null], QUANTITY: [I, +b.stock || 0], UNIT_PRICE: [M, +b.price || 0],
  COLLECTION_ID: [I, b.collectionId || null], PRODUCT_STATUS: [sql.Bit, b.status !== 'Inactive' ? 1 : 0] });
function validateSizeStocks(b){
  if(!b.sizes || typeof b.sizes!=='object') throw new Error('Stocks per size are required');
  const sizes={};
  for(const sz of clothingSizes){
    const n=Number(b.sizes[sz]??0);
    if(!Number.isSafeInteger(n)||n<0) throw new Error('Invalid stock quantity for '+sz);
    sizes[sz]=n;
  }
  return sizes;
}
async function saveProductSizes(id,sizes){
  const t=new sql.Table('dbo.ProductSizeType');
  t.columns.add('SIZE',V,{nullable:false});t.columns.add('QUANTITY',I,{nullable:false});
  for(const sz of clothingSizes)t.rows.add(sz,sizes[sz]);
  const r=(await poolP).request();r.input('PRODUCT_ID',I,id);r.input('Sizes',t);
  await r.execute('sp_Product_SetSizes');
}
app.post('/api/products', wrap(async (req) => {
  checkProductPrice(req.body);
  const sizes=validateSizeStocks(req.body);
  const r = await run('sp_Product_Insert', {...prodArgs(req.body),QUANTITY:[I,Object.values(sizes).reduce((a,n)=>a+n,0)]}, { NEW_PRODUCT_ID: I });
  const id = r.output.NEW_PRODUCT_ID;
  await saveProductSizes(id,sizes);
  await run('sp_Product_SetImages', { PRODUCT_ID: [I, id], IMG: [V, req.body.img || null], HOVER: [V, req.body.imgHover || null] });
  await log('Added product ' + req.body.name); return { id };
}));
app.put('/api/products/:id', wrap(async (req) => {
  checkProductPrice(req.body);
  const sizes=validateSizeStocks(req.body);
  await run('sp_Product_Update', { PRODUCT_ID: [I, +req.params.id], ...prodArgs(req.body),QUANTITY:[I,Object.values(sizes).reduce((a,n)=>a+n,0)] });
  await saveProductSizes(+req.params.id,sizes);
  await run('sp_Product_SetImages', { PRODUCT_ID: [I, +req.params.id], IMG: [V, req.body.img || null], HOVER: [V, req.body.imgHover || null] });
  await log('Edited product ' + req.body.name); return { ok: true };
}));
// Product deletion is intentionally disabled; products can be marked inactive instead.
app.delete('/api/products/:id', (req,res) => res.status(405).json({error:'Product deletion is disabled'}));

app.post('/api/collections', wrap(async (req) => {
  const r = await run('sp_Collection_Insert', { COLLECTION_NAME: [V, req.body.name], COLLECTION_DESCRIPTION: [V, req.body.desc || null], COLLECTION_STATUS: [sql.Bit,req.body.status === 'Inactive' ? 0 : 1] }, { NEW_COLLECTION_ID: I });
  const id = r.output.NEW_COLLECTION_ID;
  await run('sp_Collection_SetImage', { COLLECTION_ID: [I, id], IMG: [V, req.body.img || null] });
  await log('Added collection ' + req.body.name); return { id };
}));
app.put('/api/collections/:id', wrap(async (req) => {
  await run('sp_Collection_Update', { COLLECTION_ID: [I, +req.params.id], COLLECTION_NAME: [V, req.body.name], COLLECTION_DESCRIPTION: [V, req.body.desc || null], COLLECTION_STATUS: [sql.Bit,req.body.status === 'Inactive' ? 0 : 1] });
  await run('sp_Collection_SetImage', { COLLECTION_ID: [I, +req.params.id], IMG: [V, req.body.img || null] });
  await log('Edited collection ' + req.body.name); return { ok: true };
}));
app.delete('/api/collections/:id', wrap(async (req) => { await run('sp_Collection_Delete', { COLLECTION_ID: [I, +req.params.id] }); return { ok: true }; }));

const validPhone = (n) => /^(?:09\d{9}|\+639\d{9})$/.test(String(n||''));
const split = (n) => { const p = String(n).trim().split(/\s+/); const l = p.length > 1 ? p.pop() : '-'; return [p.join(' ') || n, l]; };
app.post('/api/register', wrap(async (req) => {
  const b = req.body||{}; if(!validPhone(b.phone)) throw new Error('Invalid Philippine phone number');
  const f=String(b.firstName||'').trim(),l=String(b.lastName||'').trim();
  if(!f||!l||f.length>50||l.length>50)throw Error('First and last name are required (50 characters maximum)');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email||'')))throw Error('A valid email address with @ is required');
  if(String(b.password||'').length<8)throw Error('Password must have at least 8 characters');
  const r = await run('sp_Customer_Insert', { CUST_LNAME: [V, l], CUST_FNAME: [V, f], EMAIL: [V, b.email],
    PASSWORD: [V, b.password], CONTACT_NUMBER: [V, b.phone], ADDRESS: [V, b.address || null] }, { NEW_CUSTOMER_ID: I });
  return { id: 'CUST-' + r.output.NEW_CUSTOMER_ID };
}));
app.post('/api/login', wrap(async (req) => {
  const r = (await run('sp_Customer_Login', { EMAIL: [V, req.body.email], PASSWORD: [V, req.body.password] })).recordset[0];
  if (!r) throw new Error('Wrong email or password');
  return { id: 'CUST-' + r.CUSTOMER_ID, name: r.CUST_FNAME + ' ' + r.CUST_LNAME, email: r.EMAIL, phone: r.CONTACT_NUMBER, role:'customer', token:newSession('customer',r.CUSTOMER_ID) };
}));
app.post('/api/owner/login', wrap(async (req) => {
  const r = (await run('sp_Owner_Login', { USERNAME: [V, req.body.username], PASSWORD: [V, req.body.password] })).recordset[0];
  if (!r) throw new Error('Wrong username or password');
  await log('Owner login'); return {...r, role:'owner',token:newSession('owner',r.OWNER_ID)};
}));

// The SQL database is the source of truth for riders, order statuses and receipts.
app.get('/api/riders', wrap(async () => (await q('SELECT * FROM RIDERS ORDER BY RIDER_ID DESC')).map(r => ({
  id:r.RIDER_CLIENT_ID, name:r.RIDER_NAME, contact:r.RIDER_CONTACT, address:r.RIDER_ADDRESS, status:r.RIDER_STATUS
}))));
app.post('/api/riders', wrap(async req => {
  const b=req.body;
  if(!['Available','Unavailable'].includes(b.status)) throw new Error('Invalid rider status');
  const old=(await q('SELECT RIDER_ID FROM RIDERS WHERE RIDER_CLIENT_ID=@id',{id:b.id}))[0];
  if(old) return {id:b.id};
  const r=await run('sp_Rider_Insert',{
    RIDER_NAME:[V,b.name],RIDER_CONTACT:[V,b.contact],RIDER_ADDRESS:[V,b.address],
    RIDER_STATUS:[V,b.status],RIDER_CLIENT_ID:[V,b.id]
  },{NEW_RIDER_ID:I});
  return {id:b.id, databaseId:r.output.NEW_RIDER_ID};
}));
app.put('/api/riders/:id',wrap(async req=>{
  const b=req.body;
  if(!['Available','Unavailable'].includes(b.status)) throw new Error('Invalid rider status');
  const row=(await q('SELECT RIDER_ID FROM RIDERS WHERE RIDER_CLIENT_ID=@id',{id:req.params.id}))[0];
  if(!row) throw new Error('Rider not found');
  await run('sp_Rider_Update',{RIDER_ID:[I,row.RIDER_ID],RIDER_NAME:[V,b.name],
    RIDER_CONTACT:[V,b.contact],RIDER_ADDRESS:[V,b.address],RIDER_STATUS:[V,b.status]});
  return {ok:true};
}));
app.get('/api/orders', wrap(async (req) => {
  const rows = await q(`SELECT o.*, s.STATUS, p.PAYMENT_METHOD, c.EMAIL, c.CUST_FNAME, c.CUST_LNAME, c.CONTACT_NUMBER,
    r.RIDER_CLIENT_ID FROM ORDERS o JOIN STATUS s ON s.STATUS_ID=o.STATUS_ID
    LEFT JOIN PAYMENT p ON p.PAYMENT_ID=o.PAYMENT_ID LEFT JOIN CUSTOMER c ON c.CUSTOMER_ID=o.CUSTOMER_ID
    LEFT JOIN RIDERS r ON r.RIDER_ID=o.RIDER_ID ORDER BY o.ORDER_DATE DESC, o.ORDER_ID DESC`);
  const items = await q(`SELECT d.*,p.PROD_NAME,p.IMAGE_URL,
    (SELECT MIN(b.PRODUCT_ID) FROM PRODUCT b WHERE b.PROD_NAME=p.PROD_NAME
     AND (b.COLLECTION_ID=p.COLLECTION_ID OR (b.COLLECTION_ID IS NULL AND p.COLLECTION_ID IS NULL))
     AND ISNULL(b.COLOR,'')=ISNULL(p.COLOR,'')) AS BASE_PRODUCT_ID
    FROM ORDER_DETAILS d JOIN PRODUCT p ON p.PRODUCT_ID=d.PRODUCT_ID`);
  return rows.filter(x => req.kidupAuth.role==='owner' || x.CUSTOMER_ID===req.kidupAuth.id).map(x => ({
    orderNo:x.CLIENT_ORDER_NO,receiptId:'RCP-'+x.ORDER_ID,trackingNo:'TRK-'+x.ORDER_ID,
    createdAt:x.ORDER_DATE,date:new Date(x.ORDER_DATE).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}),
    items:items.filter(i=>i.ORDER_ID===x.ORDER_ID).map(i=>({productId:'P-'+i.BASE_PRODUCT_ID,name:i.PROD_NAME,
      qty:i.QUANTITY,size:i.SIZE||'M',price:Number(i.UNIT_PRICE),subtotal:Number(i.SUBTOTAL),img:optimizedImage(i.IMAGE_URL)})),
    productSubtotal:Number(x.TOTAL_AMOUNT),shippingSubtotal:Number(x.SHIPPING_FEE),
    total:Number(x.TOTAL_AMOUNT)+Number(x.SHIPPING_FEE), paymentMethod:x.PAYMENT_METHOD,
    paymentStatus:['GCash','Bank Transfer'].includes(x.PAYMENT_METHOD)?'Paid':'Pending',
    status:x.STATUS,riderId:x.RIDER_CLIENT_ID||null,customerId:'CUST-'+x.CUSTOMER_ID,
    deliveryInfo:{name:(x.CUST_FNAME||'')+' '+(x.CUST_LNAME||''),email:x.EMAIL,
      phone:x.CONTACT_NUMBER,address:x.DELIVERY_ADDRESS}
  }));
}));
app.post('/api/orders', wrap(async req=>{
  const b=req.body;
  if(!['Bank Transfer','GCash'].includes(b.payment)) throw new Error('Only Bank Transfer and GCash are accepted');
  if(!b.orderNo || !/^ORD-[a-zA-Z0-9-]+$/.test(b.orderNo)) throw new Error('Invalid order reference');
  const existing=(await q('SELECT ORDER_ID FROM ORDERS WHERE CLIENT_ORDER_NO=@id',{id:b.orderNo}))[0];
  if(existing) return {id:existing.ORDER_ID,orderNo:b.orderNo};
  const cust=(await q('SELECT CUSTOMER_ID FROM CUSTOMER WHERE CUSTOMER_ID=@id AND ACCOUNT_ACTIVE=1',{id:req.kidupAuth.id}))[0];
  if(!cust) throw new Error('Customer is not registered in the database');
  const pm=(await q('SELECT PAYMENT_ID FROM PAYMENT WHERE PAYMENT_METHOD=@m',{m:b.payment}))[0];
  if(!pm) throw new Error('Payment method missing in database; run SQL 2');
  if(!Array.isArray(b.items)||!b.items.length) throw new Error('Order must contain products');
  const t=new sql.Table('dbo.OrderSizedItemType');
  t.columns.add('PRODUCT_ID',I,{nullable:false});t.columns.add('QUANTITY',I,{nullable:false});t.columns.add('SIZE',V,{nullable:false});
  b.items.forEach(item=>{
    if(!clothingSizes.includes(item.size)) throw new Error('Choose a valid product size');
    if(!Number.isSafeInteger(Number(item.qty))||Number(item.qty)<1) throw new Error('Invalid order quantity');
    t.rows.add(Number(item.productId),Number(item.qty),item.size);
  });
  const r=(await poolP).request();
  r.input('CUSTOMER_ID',I,cust.CUSTOMER_ID);r.input('PAYMENT_ID',I,pm.PAYMENT_ID);
  r.input('DELIVERY_ADDRESS',V,b.address||'');r.input('CLIENT_ORDER_NO',V,b.orderNo);
  r.input('SHIPPING_FEE',M,await shippingFee());r.input('Items',t);r.output('NEW_ORDER_ID',I);
  const result=await r.execute('sp_Order_Create');
  await log('New order '+b.orderNo);
  return {id:result.output.NEW_ORDER_ID,orderNo:b.orderNo};
}));
app.patch('/api/orders/:orderNo',wrap(async req=>{
  const b=req.body;
  const existing=(await q('SELECT ORDER_ID FROM ORDERS WHERE CLIENT_ORDER_NO=@id',{id:req.params.orderNo}))[0];
  if(!existing) throw new Error('Order not found');
  if(b.status && !['Pending','Confirmed','Processing','Ready for Pickup','Shipped','Delivered'].includes(b.status)) throw new Error('Invalid order status');
  let statusId=null,riderId=null;
  if(b.status!==undefined){
    const st=(await q('SELECT STATUS_ID FROM STATUS WHERE STATUS=@s',{s:b.status}))[0];
    if(!st) throw new Error('Invalid order status');statusId=st.STATUS_ID;
  }
  if(b.riderId){
    const r=(await q('SELECT RIDER_ID, RIDER_STATUS FROM RIDERS WHERE RIDER_CLIENT_ID=@id',{id:b.riderId}))[0];
    if(!r) throw new Error('Rider not found in database');
    if(r.RIDER_STATUS!=='Available') throw new Error('This rider is unavailable and cannot be assigned');
    riderId=r.RIDER_ID;
  }
  if(b.riderId===null){
    await q('UPDATE ORDERS SET RIDER_ID=NULL WHERE ORDER_ID=@id',{id:existing.ORDER_ID});
  }
  await run('sp_Order_Update',{ORDER_ID:[I,existing.ORDER_ID],RIDER_ID:[I,riderId],STATUS_ID:[I,statusId]});
  await log('Order updated: '+req.params.orderNo);
  return {ok:true};
}));

app.listen(3000, () => console.log('KID.UP running on http://localhost:3000'));
