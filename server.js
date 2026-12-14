const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const store = path.join(root, 'data.json');
const seed = {
  menu: [
    {id:'m1',name:'Burrata & Heirloom Tomato',category:'Starters',price:340,veg:true,available:true,description:'Creamy burrata, ripe tomatoes, basil oil, grilled sourdough.',image:'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=900&q=85',tag:'Bestseller'},
    {id:'m2',name:'Wild Mushroom Risotto',category:'Mains',price:520,veg:true,available:true,description:'Arborio rice, wild mushrooms, aged parmesan, truffle.',image:'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=900&q=85',tag:'Chef’s pick'},
    {id:'m3',name:'Charred Citrus Salmon',category:'Mains',price:680,veg:false,available:true,description:'Pan-seared salmon, lemon beurre blanc, seasonal greens.',image:'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=85',tag:''},
    {id:'m4',name:'Crispy Truffle Fries',category:'Starters',price:220,veg:true,available:true,description:'Hand-cut potatoes, truffle oil, parmesan, herb aioli.',image:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85',tag:''},
    {id:'m5',name:'Garden Pesto Bowl',category:'Mains',price:420,veg:true,available:true,description:'Basil pesto, grilled zucchini, farro, whipped feta.',image:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',tag:'Plant based'},
    {id:'m6',name:'Burnt Basque Cheesecake',category:'Desserts',price:280,veg:true,available:true,description:'Silky centre, caramelised top, seasonal berries.',image:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',tag:''}
  ], orders: [], reservations: []
};
function read(){try{return JSON.parse(fs.readFileSync(store,'utf8'))}catch{fs.writeFileSync(store,JSON.stringify(seed,null,2));return structuredClone(seed)}}
function write(d){fs.writeFileSync(store,JSON.stringify(d,null,2))}
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'); const db=read();
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PATCH,DELETE,OPTIONS');
  if(req.method==='OPTIONS'){res.end();return}
  const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
  if(url.pathname.startsWith('/api/')){
    if(url.pathname==='/api/menu'&&req.method==='GET')return send(200,db.menu);
    if(url.pathname==='/api/orders'&&req.method==='GET')return send(200,db.orders);
    if(url.pathname==='/api/reservations'&&req.method==='GET')return send(200,db.reservations);
    let raw='';req.on('data',c=>raw+=c);req.on('end',()=>{let body={};try{body=JSON.parse(raw||'{}')}catch{return send(400,{error:'Invalid JSON'})}
      if(url.pathname==='/api/orders'&&req.method==='POST'){
        if(!body.name||!body.phone||!Array.isArray(body.items)||!body.items.length)return send(400,{error:'Name, phone and at least one item are required.'});
        const order={id:crypto.randomUUID(),number:'SS-'+String(Date.now()).slice(-6),createdAt:new Date().toISOString(),status:'Order placed',...body};db.orders.unshift(order);write(db);return send(201,order)
      }
      if(url.pathname==='/api/reservations'&&req.method==='POST'){
        if(!body.name||!body.phone||!body.date||!body.time||!body.guests)return send(400,{error:'Please complete all required fields.'});
        const conflict=db.reservations.some(r=>r.date===body.date&&r.time===body.time&&r.status!=='Cancelled');if(conflict)return send(409,{error:'That time is already reserved. Please choose another time.'});
        const reservation={id:crypto.randomUUID(),createdAt:new Date().toISOString(),status:'Pending',...body};db.reservations.unshift(reservation);write(db);return send(201,reservation)
      }
      const match=url.pathname.match(/^\/api\/(orders|reservations)\/([^/]+)$/);
      if(match&&req.method==='PATCH'){const list=db[match[1]],item=list.find(x=>x.id===match[2]);if(!item)return send(404,{error:'Record not found'});Object.assign(item,body);write(db);return send(200,item)}
      if(url.pathname==='/api/menu'&&req.method==='POST'){const item={id:crypto.randomUUID(),...body};db.menu.unshift(item);write(db);return send(201,item)}
      const menuMatch=url.pathname.match(/^\/api\/menu\/([^/]+)$/);
      if(menuMatch&&req.method==='PATCH'){const item=db.menu.find(x=>x.id===menuMatch[1]);if(!item)return send(404,{error:'Menu item not found'});Object.assign(item,body);write(db);return send(200,item)}
      if(url.pathname.startsWith('/api/menu/')&&req.method==='DELETE'){db.menu=db.menu.filter(x=>x.id!==url.pathname.split('/').pop());write(db);return send(200,{ok:true})}
      send(404,{error:'API endpoint not found'});
    });return
  }
  let file=path.join(root,url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\//,''));if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data)})
});
const port=Number(process.env.PORT)||4173;server.listen(port,'0.0.0.0',()=>console.log(`SmartServe running at http://localhost:${port}`));
