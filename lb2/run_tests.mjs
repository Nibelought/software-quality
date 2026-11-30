
import { chromium } from 'playwright';
import fs from 'fs';
const out=process.argv[2];
const cases=[
 {id:'TC-LOGIN-01',u:'standard_user',p:'secret_sauce'},
 {id:'TC-LOGIN-02',u:'standard_user',p:'wrong_password'},
 {id:'TC-LOGIN-03',u:'locked_out_user',p:'secret_sauce'},
];
const b=await chromium.launch({headless:true});
const res=[];
for(const c of cases){
 const ctx=await b.newContext({viewport:{width:1000,height:700}});
 const pg=await ctx.newPage();
 await pg.goto('https://www.saucedemo.com/');
 const before=pg.url();
 await pg.fill('#user-name',c.u); await pg.fill('#password',c.p);
 await pg.screenshot({path:out+'/'+c.id+'-before.png'});
 await pg.click('#login-button');
 await pg.waitForTimeout(1500);
 const err=await pg.locator('[data-test="error"]').allTextContents();
 const title=await pg.locator('[data-test="title"]').allTextContents();
 res.push({id:c.id,before,url:pg.url(),err,title,pageTitle:await pg.title()});
 await pg.screenshot({path:out+'/'+c.id+'-after.png'});
 await ctx.close();
}
await b.close();
fs.writeFileSync(out+'/results.json',JSON.stringify(res,null,2));
console.log(JSON.stringify(res,null,2));
