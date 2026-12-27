const {openBrowser}=require('@remotion/renderer')
const fs=require('node:fs')
;(async()=>{
 const browser=await openBrowser('chrome',{logLevel:'error'})
 try{
 const tab=await browser.newPage({context:()=>null,logLevel:'error',indent:false,pageIndex:0,onBrowserLog:null,onLog:()=>{}})
 await tab.setViewport({width:1152,height:890,deviceScaleFactor:1,isMobile:false,hasTouch:false,isLandscape:true})
 await tab.goto({url:'http://127.0.0.1:'+Number(fs.readFileSync('.render-monitor/port','utf8'))+'/',timeout:8000})
 for(let i=0;i<2;i++){
 await new Promise(r=>setTimeout(r,1700))
 console.log(await tab.evaluate(()=>[document.querySelector('#online').innerText,document.querySelector('#stage').innerText,document.querySelector('#frames').innerText,document.querySelector('img').naturalWidth]))
 }
 const shot=await tab._client().send('Page.captureScreenshot',{format:'png'})
 fs.writeFileSync('.render-monitor/preview.png',Buffer.from(shot.value.data,'base64'))
 const client=tab._client()
 async function setOffline(offline){
  await client.send('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:-1,uploadThroughput:-1})
  for(let i=0;i<24;i++){
   await new Promise(r=>setTimeout(r,250))
   if(await tab.evaluate(()=>!document.querySelector('#retry').hidden)===offline)return
  }
  throw Error('Reconnect banner failed, offline='+offline)
 }
 await client.send('Network.enable',{})
 await setOffline(true)
 await setOffline(false)
 console.log('Recovered from offline test')
 console.log(await tab.evaluate(()=>{document.querySelector('#history button:last-child')?.click();return document.querySelector('#stage').innerText}))
 }finally{await browser.close({silent:true})}
})().catch(e=>{console.error(e.message);process.exitCode=1})
