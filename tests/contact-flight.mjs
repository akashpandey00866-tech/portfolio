import {chromium} from "playwright-core";
import assert from "node:assert/strict";
const browser=await chromium.launch({channel:"chrome",args:["--disable-webgl"]});
try {
 for(const [width,reducedMotion] of [[1280,"no-preference"],[360,"no-preference"],[390,"reduce"]]){
  const p=await browser.newPage({viewport:{width,height:840},reducedMotion,hasTouch:width<600});
  p.setDefaultTimeout(12000);
  await p.goto(process.env.SITE_URL||"http://127.0.0.1:3310");
  await p.waitForTimeout(950);
  const link=p.locator("#home").getByRole("link",{name:"Contact me"});
  await link.waitFor();
  await p.screenshot({path:"test-output/contact-"+width+".png"});
  if(width<600)await link.tap();else await link.press("Enter");
  if(reducedMotion==="no-preference")await p.locator("[data-flight]").waitFor({state:"attached"});
  await p.waitForURL("**/contact");
  await p.waitForFunction(()=>document.activeElement?.getAttribute("name")==="name");
  await p.locator("[data-flight]").waitFor({state:"detached"});
  assert.ok(await p.locator('#contact input[name=name]').evaluate(el=>el===document.activeElement && el.getBoundingClientRect().top>0 && el.getBoundingClientRect().bottom<innerHeight));
  assert.equal(await p.locator("[data-flight]").count(),0);
  await p.goBack();
  await p.waitForTimeout(400);
  if(width===1280){
    await p.locator('[data-world="Uranus"] a').press("Enter");
    await p.waitForURL("**/contact");
    await p.waitForFunction(()=>document.activeElement?.getAttribute("name")==="name");
  await p.locator("[data-flight]").waitFor({state:"detached"});
  assert.ok(await p.locator('#contact input[name=name]').evaluate(el=>el===document.activeElement));
  }
  console.log(width,reducedMotion,"passed");
  await p.close();
 }
}finally{await browser.close()}
