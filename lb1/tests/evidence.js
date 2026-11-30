
const { chromium } = require('playwright');
const fs=require('fs');
const OUT=process.argv[2];
fs.mkdirSync(OUT,{recursive:true});
const URL='https://www.saucedemo.com/';
(async()=>{
  const browser=await chromium.launch({headless:true});
  const timing={date:new Date().toISOString(),browser:'Chromium (headless) '+browser.version(),url:URL,runs:{}};
  for(const u of ['standard_user','performance_glitch_user']){
    timing.runs[u]=[];
    for(let i=0;i<5;i++){
      const ctx=await browser.newContext({viewport:{width:1280,height:720}});
      const page=await ctx.newPage();
      await page.goto(URL);
      await page.fill('[data-test=username]',u);
      await page.fill('[data-test=password]','secret_sauce');
      const t0=Date.now();
      await page.click('[data-test=login-button]');
      await page.waitForSelector('[data-test=inventory-container]');
      timing.runs[u].push(Date.now()-t0);
      await ctx.close();
    }
    const a=timing.runs[u]; timing.runs[u+'_avg_ms']=Math.round(a.reduce((x,y)=>x+y,0)/a.length);
  }
  fs.writeFileSync(OUT+'/timing.json',JSON.stringify(timing,null,1));
  // video for performance_glitch_user
  const ctx=await browser.newContext({viewport:{width:1280,height:720},recordVideo:{dir:OUT+'/vid',size:{width:1280,height:720}}});
  const page=await ctx.newPage();
  await page.goto(URL);
  await page.fill('[data-test=username]','performance_glitch_user');
  await page.fill('[data-test=password]','secret_sauce');
  await page.screenshot({path:OUT+'/performance_glitch_user_login_form.png'});
  await page.waitForTimeout(800);
  await page.click('[data-test=login-button]');
  await page.waitForSelector('[data-test=inventory-container]');
  await page.waitForTimeout(800);
  await page.screenshot({path:OUT+'/performance_glitch_user_products_after_delay.png'});
  const v=page.video();
  await ctx.close();
  fs.renameSync(await v.path(),OUT+'/performance_glitch_user_login_delay.webm');
  fs.rmdirSync(OUT+'/vid');
  await browser.close();
})();
