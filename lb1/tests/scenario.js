
const { chromium } = require('playwright');
const fs=require('fs');
const OUT=process.argv[2];
fs.mkdirSync(OUT,{recursive:true});
const URL='https://www.saucedemo.com/';
const IDS=['sauce-labs-backpack','sauce-labs-bike-light','sauce-labs-bolt-t-shirt','sauce-labs-fleece-jacket','sauce-labs-onesie','test.allthethings()-t-shirt-(red)'];
const log={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function login(page,user){
  await page.goto(URL);
  await page.fill('[data-test=username]',user);
  await page.fill('[data-test=password]','secret_sauce');
  const t0=Date.now();
  await page.click('[data-test=login-button]');
  try{ await page.waitForSelector('[data-test=inventory-container], [data-test=error]',{timeout:30000}); }catch(e){}
  return Date.now()-t0;
}
async function items(page){
  return page.$$eval('[data-test=inventory-item]',els=>els.map(e=>({
    name:e.querySelector('[data-test=inventory-item-name]')?.textContent,
    price:e.querySelector('[data-test=inventory-item-price]')?.textContent,
    img:e.querySelector('img')?.getAttribute('src'),
    btn:e.querySelector('button')?.textContent,
  })));
}
async function badge(page){ return page.textContent('[data-test=shopping-cart-badge]',{timeout:1500}).catch(()=>null); }
async function scenario(browser,user){
  const L={};
  log[user]=L;
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await ctx.newPage();
  const errs=[]; const dialogs=[];
  page.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));
  page.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,200)); });
  page.on('dialog',async d=>{dialogs.push(d.message()); await d.accept();});
  L.loginMs=await login(page,user);
  if(user==='locked_out_user'){
    L.error=await page.textContent('[data-test=error]').catch(()=>null);
    L.url=page.url();
    await page.screenshot({path:OUT+'/'+user+'_01_login_error.png'});
    await ctx.close(); return;
  }
  const pre=user.split('_')[0];
  L.items=await items(page);
  await page.screenshot({path:OUT+'/'+user+'_01_products.png'});
  await page.screenshot({path:OUT+'/'+user+'_01_products_full.png',fullPage:true});
  // sort
  await page.selectOption('[data-test=product-sort-container]','za').catch(e=>L.sortErr=String(e).slice(0,100));
  await sleep(500);
  L.sortZA=(await items(page)).map(i=>i.name);
  await page.screenshot({path:OUT+'/'+user+'_02_sort_za.png'});
  await page.selectOption('[data-test=product-sort-container]','lohi').catch(()=>{});
  await sleep(500);
  L.sortLoHi=(await items(page)).map(i=>i.price);
  L.dialogsAfterSort=[...dialogs];
  // reset
  await page.goto(URL+'inventory.html'); await sleep(500);
  // add each item
  L.add={};
  for(const id of IDS){
    await page.click('[data-test="add-to-cart-'+id+'"]',{timeout:3000}).catch(e=>{L.add[id]='click-fail';});
    await sleep(250);
    const rem=await page.$('[data-test="remove-'+id+'"]');
    L.add[id]=(L.add[id]||'')+(rem?'ok(Remove shown)':'NO Remove button');
  }
  L.badgeAfterAdd=await badge(page);
  await page.screenshot({path:OUT+'/'+user+'_03_after_add_all.png'});
  // remove each
  L.remove={};
  for(const id of IDS){
    const has=await page.$('[data-test="remove-'+id+'"]');
    if(!has){L.remove[id]='n/a(no Remove)';continue;}
    await page.click('[data-test="remove-'+id+'"]').catch(()=>{L.remove[id]='click-fail'});
    await sleep(250);
    const still=await page.$('[data-test="remove-'+id+'"]');
    L.remove[id]=still?'Remove still shown':'ok';
  }
  L.badgeAfterRemove=await badge(page);
  L.dialogsAfterAdd=[...dialogs];
  // add backpack + bike light + (whatever works) then cart
  await page.goto(URL+'inventory.html'); await sleep(500);
  for(const id of IDS.slice(0,3)) await page.click('[data-test="add-to-cart-'+id+'"]',{timeout:2000}).catch(()=>{});
  await sleep(300);
  L.badgeBeforeCart=await badge(page);
  await page.click('[data-test=shopping-cart-link]');
  await sleep(1200);
  L.cartUrl=page.url();
  L.cart=await page.$$eval('[data-test=inventory-item]',els=>els.map(e=>e.innerText.replace(/\n+/g,' | ').slice(0,60)+' ...'+e.innerText.split('\n').filter(x=>/\$/.test(x)).join(',')));
  await page.screenshot({path:OUT+'/'+user+'_04_cart.png'});
  await page.click('[data-test=checkout]').catch(e=>L.checkoutErr=String(e).slice(0,100));
  await sleep(800);
  await page.fill('[data-test=firstName]','Maksym').catch(()=>{});
  await page.fill('[data-test=lastName]','Dziuman').catch(e=>L.lastNameErr=String(e).slice(0,100));
  await page.fill('[data-test=postalCode]','49000').catch(()=>{});
  await sleep(300);
  L.formValues=await page.$$eval('input',els=>els.map(e=>e.name||e.id+'='+e.value).concat(els.map(e=>e.value)));
  await page.screenshot({path:OUT+'/'+user+'_05_checkout_info.png'});
  await page.click('[data-test=continue]').catch(()=>{});
  await sleep(800);
  L.afterContinueUrl=page.url();
  L.formError=await page.textContent('[data-test=error]',{timeout:1000}).catch(()=>null);
  L.overview=await page.innerText('body').then(t=>t.replace(/\n+/g,' | ').slice(0,700)).catch(()=>null);
  await page.screenshot({path:OUT+'/'+user+'_06_overview.png'});
  await page.click('[data-test=finish]').catch(e=>L.finishErr=String(e).slice(0,100));
  await sleep(800);
  L.finishUrl=page.url();
  L.finishText=await page.innerText('body').then(t=>t.replace(/\n+/g,' | ').slice(0,300)).catch(()=>null);
  await page.screenshot({path:OUT+'/'+user+'_07_finish.png'});
  L.badgeAfterFinish=await badge(page);
  // item detail
  await page.goto(URL+'inventory.html'); await sleep(600);
  await page.click('[data-test=inventory-item-name] >> nth=0').catch(()=>{});
  await sleep(800);
  L.detailUrl=page.url();
  L.detailName=await page.textContent('[data-test=inventory-item-name]').catch(()=>null);
  await page.screenshot({path:OUT+'/'+user+'_08_detail_first.png'});
  L.dialogsTotal=[...dialogs];
  L.errors=errs;
  await ctx.close();
}
(async()=>{
  const browser=await chromium.launch({headless:true});
  log.version=browser.version();
  for(const u of ['standard_user','performance_glitch_user','problem_user','error_user','visual_user','locked_out_user']) {
    try{ await scenario(browser,u);}catch(e){ log[u]=log[u]||{}; log[u].fatal=String(e).slice(0,300);}
  }
  fs.writeFileSync(OUT+'/log2.json',JSON.stringify(log,null,1));
  await browser.close();
})();
