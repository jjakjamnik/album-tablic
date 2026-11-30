(function(){
"use strict";
const $=id=>document.getElementById(id);
const video=$("camera-preview"),canvas=$("scan-canvas"),preview=$("scan-image-preview"),selection=$("scan-selection");
let stream=null,sourceImage=null,selectionBox=null,dragStart=null;
const countries={PL:"PL",D:"DE",DE:"DE",F:"FR",FR:"FR",NL:"NL",B:"BE",BE:"BE",L:"LU",LU:"LU",I:"IT",IT:"IT",E:"ES",ES:"ES",P:"PT",PT:"PT",A:"AT",AT:"AT",CH:"CH",CZ:"CZ",SK:"SK",DK:"DK",S:"SE",SE:"SE",N:"NO",NO:"NO",FIN:"FI",FI:"FI",GB:"GB",UK:"GB",IRL:"IE",RO:"RO",BG:"BG",GR:"GR",H:"HU",HU:"HU",HR:"HR",SLO:"SI",SI:"SI",EST:"EE",EE:"EE",LV:"LV",LT:"LT",UA:"UA",TR:"TR",AL:"AL",SRB:"RS",MNE:"ME",IS:"IS"};
function setStatus(s){$("scan-status").textContent=s}
function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}video.srcObject=null}
function resetSelection(){selectionBox=null;selection.width=Math.max(1,selection.clientWidth);selection.height=Math.max(1,selection.clientHeight);selection.getContext("2d").clearRect(0,0,selection.width,selection.height)}
function showPhoto(file){
 sourceImage=file;preview.onload=()=>{preview.style.display="block";video.style.display="none";$("scan-stage").hidden=false;requestAnimationFrame(resetSelection)};
 preview.src=URL.createObjectURL(file);stopCamera();$("run-ocr").hidden=false;$("scan-result").style.display="none";setStatus("Zaznacz palcem cały obszar tablicy — razem z niebieskimi polami po bokach.");
}
$("start-camera").addEventListener("click",async()=>{
 try{stopCamera();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false});video.srcObject=stream;video.style.display="block";$("scan-stage").hidden=true;$("take-photo").hidden=false;setStatus("Aparat gotowy. Ustaw tablicę w kadrze i zrób zdjęcie.")}
 catch(e){setStatus("Nie udało się uruchomić aparatu. Sprawdź uprawnienia lub wybierz zdjęcie z telefonu.")}
});
$("take-photo").addEventListener("click",()=>{if(!stream)return;canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext("2d").drawImage(video,0,0);canvas.toBlob(blob=>{if(blob)showPhoto(blob)},"image/jpeg",.94)});
$("image-file").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];if(file)showPhoto(file)});
function pointFromEvent(e){const r=selection.getBoundingClientRect();return{x:Math.max(0,Math.min(selection.width,e.clientX-r.left)),y:Math.max(0,Math.min(selection.height,e.clientY-r.top))}}
function drawSelection(){
 const ctx=selection.getContext("2d");ctx.clearRect(0,0,selection.width,selection.height);
 if(!selectionBox)return;
 const b=selectionBox;ctx.fillStyle="rgba(0,0,0,.38)";ctx.fillRect(0,0,selection.width,selection.height);ctx.clearRect(b.x,b.y,b.w,b.h);
 ctx.strokeStyle="#65ff9a";ctx.lineWidth=3;ctx.setLineDash([8,5]);ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.setLineDash([]);
 ctx.fillStyle="#65ff9a";ctx.font="bold 13px Arial";ctx.fillText("OBSZAR TABLICY",b.x+5,Math.max(16,b.y-7));
}
selection.addEventListener("pointerdown",e=>{if(!sourceImage)return;selection.setPointerCapture(e.pointerId);dragStart=pointFromEvent(e);selectionBox={x:dragStart.x,y:dragStart.y,w:0,h:0};drawSelection()});
selection.addEventListener("pointermove",e=>{if(!dragStart)return;const p=pointFromEvent(e);selectionBox={x:Math.min(dragStart.x,p.x),y:Math.min(dragStart.y,p.y),w:Math.abs(p.x-dragStart.x),h:Math.abs(p.y-dragStart.y)};drawSelection()});
function finishSelection(){if(!dragStart)return;dragStart=null;if(!selectionBox||selectionBox.w<35||selectionBox.h<12){selectionBox=null;drawSelection();setStatus("Zaznaczenie jest za małe. Zaznacz całą tablicę.");return}setStatus("Obszar tablicy zaznaczony. Możesz uruchomić odczyt.");}
selection.addEventListener("pointerup",finishSelection);selection.addEventListener("pointercancel",finishSelection);
function cropRegion(img,sx,sy,sw,sh){
 const out=document.createElement("canvas");const scale=4;out.width=Math.max(1,Math.round(sw*scale));out.height=Math.max(1,Math.round(sh*scale));
 const ctx=out.getContext("2d",{willReadFrequently:true});ctx.fillStyle="#fff";ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(img,sx,sy,sw,sh,0,0,out.width,out.height);
 const image=ctx.getImageData(0,0,out.width,out.height),d=image.data;
 let sum=0,count=0;for(let i=0;i<d.length;i+=4){const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2];sum+=lum;count++}
 const threshold=Math.max(95,Math.min(190,sum/Math.max(1,count)*.72));
 for(let i=0;i<d.length;i+=4){const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2];const v=lum<threshold?0:255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
 ctx.putImageData(image,0,0);return out;
}
function rawRegion(img,sx,sy,sw,sh){const out=document.createElement("canvas");out.width=Math.max(1,Math.round(sw*4));out.height=Math.max(1,Math.round(sh*4));const c=out.getContext("2d");c.imageSmoothingEnabled=false;c.drawImage(img,sx,sy,sw,sh,0,0,out.width,out.height);return out}
function hasBlueBand(img,sx,sy,sw,sh){
 if(sw<=0||sh<=0)return false;
 const sample=document.createElement("canvas");sample.width=40;sample.height=20;
 const ctx=sample.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,sx,sy,sw,sh,0,0,40,20);
 const pixels=ctx.getImageData(0,0,40,20).data;let blue=0,total=40*20;
 for(let i=0;i<pixels.length;i+=4){const r=pixels[i],g=pixels[i+1],b=pixels[i+2];if(b>75&&b>r*1.25&&b>g*1.08&&b-r>28)blue++}
 return blue/total>.16;
}
function cleanText(text){return String(text||"").toUpperCase().replace(/[^A-Z0-9 -]/g," ").replace(/\s+/g," ").trim()}
function guessCountry(text){const tokens=cleanText(text).split(/\s+/).filter(Boolean);for(const token of tokens){if(countries[token])return countries[token]}return ""}
async function recognizeRegions(regions){
 const worker=await Tesseract.createWorker("eng");
 try{
  await worker.setParameters({tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ",tessedit_pageseg_mode:"7"});
  const results={};
  for(const [name,image] of Object.entries(regions)){
   setStatus("Odczytuję "+({left:"niebieskiego paska",plate:"numeru tablicy",right:"prawego pola / departamentu"}[name])+"…");
   const result=await worker.recognize(image);results[name]=cleanText(result.data.text);
  }
  return results;
 }finally{await worker.terminate()}
}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Nie udało się wczytać zdjęcia"))};img.src=url})}
$("run-ocr").addEventListener("click",async()=>{
 if(!sourceImage)return;
 if(!selectionBox){setStatus("Najpierw zaznacz palcem cały prostokąt tablicy.");return}
 if(!window.Tesseract){setStatus("Moduł OCR się nie załadował. Sprawdź internet i odśwież stronę.");return}
 $("run-ocr").disabled=true;
 try{
  const img=await loadImage(sourceImage),sx=selectionBox.x/selection.clientWidth*img.naturalWidth,sy=selectionBox.y/selection.clientHeight*img.naturalHeight,sw=selectionBox.w/selection.clientWidth*img.naturalWidth,sh=selectionBox.h/selection.clientHeight*img.naturalHeight;
  const sideW=sw*.17;
  const leftBlue=hasBlueBand(img,sx,sy,sideW,sh),rightBlue=hasBlueBand(img,sx+sw-sideW,sy,sideW,sh);
  const leftW=leftBlue?sideW:0,rightW=rightBlue?sideW:0,mainX=sx+leftW,mainW=sw-leftW-rightW;
  const regions={plate:cropRegion(img,mainX,sy,mainW,sh)};
  if(leftBlue)regions.left=rawRegion(img,sx,sy,leftW,sh);
  if(rightBlue)regions.right=rawRegion(img,sx+sw-rightW,sy,rightW,sh);
  const result=await recognizeRegions(regions);
  $("detected-plate").value=result.plate.replace(/\s+/g," ").trim();
  $("detected-country-code").value=result.left||"";
  $("detected-department").value=(result.right||"").replace(/\s+/g," ").trim();
  const country=guessCountry(result.left||"");
  $("detected-country").value=country;
  $("country-confidence").textContent=country?"Kraj zasugerowany na podstawie niebieskiego paska. Sprawdź wynik.":"Nie odczytałem kodu kraju z lewego paska — wybierz kraj ręcznie.";
  $("scan-result").style.display="block";
  setStatus($("detected-plate").value?"Odczyt zakończony. Sprawdź osobno numer, kod kraju i departament.":"Nie udało się odczytać numeru. Popraw zaznaczenie lub wpisz go ręcznie.");
 }catch(e){console.error(e);setStatus("Odczyt nie powiódł się. Spróbuj ponownie lub wpisz numer ręcznie.")}
 finally{$("run-ocr").disabled=false}
});
$("continue-to-form").addEventListener("click",()=>{
 const plate=$("detected-plate").value.trim(),country=$("detected-country").value,department=$("detected-department").value.trim();
 if(!plate||!country){setStatus("Uzupełnij numer i wybierz kraj.");return}
 const params=new URLSearchParams({scanPlate:plate,scanCountry:country});if(department)params.set("scanDepartment",department);
 window.location.href="./album.html?"+params.toString();
});
window.addEventListener("resize",()=>{if(preview.style.display!=="none")requestAnimationFrame(resetSelection)},{passive:true});
window.addEventListener("pagehide",stopCamera);
})();