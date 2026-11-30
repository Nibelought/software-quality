
const { chromium } = require('playwright');
const fs=require('fs');
const OUT=process.argv[2];
fs.mkdirSync(OUT,{recursive:true});
const URL='https://www.saucedemo.com/';
const log={};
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
    href:e.querySelector('a')?.getAttribute('href'),
  })));
}
(async()=>{
  const browser=await chromium.launch({headless:true});
  log.version=browser.version();
  log.ua=null;
  // performance timing, 3 runs each
  for(const u of ['standard_user','performance_glitch_user']){
    log['timing_'+u]=[];
    for(let i=0;i<3;i++){
      const ctx=await browser.newContext({viewport:{width:1280,height:900}});
      const page=await ctx.newPage();
      log['timing_'+u].push(await login(page,u));
      await ctx.close();
    }
  }
  // standard baseline
  {
    const ctx=await browser.newContext({viewport:{width:1280,height:900}});
    const page=await ctx.newPage();
    log.ua=await page.evaluate(()=>navigator.userAgent);
    await page.goto(URL);
    await page.screenshot({path:OUT+'/01_login_page.png'});
    await login(page,'standard_user');
    log.std_items=await items(page);
    await page.screenshot({path:OUT+'/std_01_products.png'});
    await page.click('[data-test=add-to-cart-sauce-labs-backpack]');
    log.std_badge=await page.textContent('[data-test=shopping-cart-badge]');
    await page.click('[data-test=shopping-cart-link]');
    log.std_cart=await page.$$eval('[data-test=inventory-item]',els=>els.map(e=>e.innerText.replace(/\n+/g,' | ')));
    await page.screenshot({path:OUT+'/std_02_cart.png'});
    await page.click('[data-test=checkout]');
    await page.fill('[data-test=firstName]','Maksym');
    await page.fill('[data-test=lastName]','Dziuman');
    await page.fill('[data-test=postalCode]','49000');
    await page.screenshot({path:OUT+'/std_03_checkout_info.png'});
    await page.click('[data-test=continue]');
    log.std_overview=await page.innerText('[data-test=checkout-summary-container], .summary_info, #checkout_summary_container').catch(()=>null);
    await page.screenshot({path:OUT+'/std_04_overview.png'});
    await page.click('[data-test=finish]');
    log.std_finish=await page.innerText('[data-test=checkout-complete-container], #checkout_complete_container').catch(()=>null);
    await page.screenshot({path:OUT+'/std_05_finish.png'});
    // sort in standard
    await page.goto(URL+'inventory.html');
    await page.selectOption('[data-test=product-sort-container]','za');
    log.std_sort_za=(await items(page)).map(i=>i.name);
    await page.selectOption('[data-test=product-sort-container]','lohi');
    log.std_sort_lohi=(await items(page)).map(i=>i.price);
    await ctx.close();
  }
  fs.writeFileSync(OUT+'/log1.json',JSON.stringify(log,null,1));
  await browser.close();
})();
