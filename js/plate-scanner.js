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
function plateOcrRegions(img,sx,sy,sw,sh){
 // Ograniczamy rozmiar roboczy. Zdjęcia z telefonów potrafią mieć 4–8 tys. pikseli,
 // a bez limitu mnożenie cropu x6 mogło zawiesić pamięć telefonu.
 const scale=Math.min(4,2200/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
 const base=document.createElement("canvas");base.width=w;base.height=h;
 const bctx=base.getContext("2d",{willReadFrequently:true});
 bctx.imageSmoothingEnabled=true;bctx.imageSmoothingQuality="high";
 bctx.drawImage(img,sx,sy,sw,sh,0,0,w,h);
 const source=bctx.getImageData(0,0,w,h),pixels=source.data,gray=new Uint8Array(w*h);
 for(let p=0,j=0;p<gray.length;p++,j+=4){
  gray[p]=Math.max(0,Math.min(255,Math.round(.299*pixels[j]+.587*pixels[j+1]+.114*pixels[j+2])));
 }
 const natural=document.createElement("canvas");natural.width=w;natural.height=h;
 const nctx=natural.getContext("2d");const nimg=nctx.createImageData(w,h);
 const contrast=document.createElement("canvas");contrast.width=w;contrast.height=h;
 const cctx=contrast.getContext("2d");const cimg=cctx.createImageData(w,h);
 for(let p=0,j=0;p<gray.length;p++,j+=4){
  const v=gray[p],enhanced=Math.max(0,Math.min(255,Math.round((v-128)*1.45+128)));
  nimg.data[j]=nimg.data[j+1]=nimg.data[j+2]=v;nimg.data[j+3]=255;
  cimg.data[j]=cimg.data[j+1]=cimg.data[j+2]=enhanced;cimg.data[j+3]=255;
 }
 nctx.putImageData(nimg,0,0);cctx.putImageData(cimg,0,0);
 return [natural,contrast];
}
function rawRegion(img,sx,sy,sw,sh){const out=document.createElement("canvas");out.width=Math.max(1,Math.round(sw*4));out.height=Math.max(1,Math.round(sh*4));const c=out.getContext("2d");c.imageSmoothingEnabled=false;c.drawImage(img,sx,sy,sw,sh,0,0,out.width,out.height);return out}
function findVerticalBlueBand(img,sx,sy,sw,sh,side){
 // Szukamy pasa wewnątrz ręcznie zaznaczonej TABLICY, a nie dowolnego niebieskiego elementu kadru.
 // Prawdziwy pas kraju jest pionowym, szerokim obszarem koloru, widocznym przez większość wysokości.
 if(sw<=0||sh<=0)return null;
 const zoneW=sw*.24,zoneX=side==="left"?sx:sx+sw-zoneW;
 const sample=document.createElement("canvas");sample.width=160;sample.height=80;
 const ctx=sample.getContext("2d",{willReadFrequently:true});
 ctx.drawImage(img,zoneX,sy,zoneW,sh,0,0,160,80);
 const pixels=ctx.getImageData(0,0,160,80).data;
 const y0=10,y1=70,active=[];
 for(let x=0;x<160;x++){
  let blue=0,seen=0;
  for(let y=y0;y<y1;y++){
   const i=(y*160+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];
   // Odcień niebieski musi wyraźnie dominować nad czerwienią i zielenią.
   if(b>75&&b-r>35&&b>g*1.18&&b>r*1.35)blue++;
   seen++;
  }
  active[x]=blue/seen>=.55;
 }
 let best=null,run=-1;
 for(let x=0;x<=160;x++){
  if(x<160&&active[x]){if(run<0)run=x;continue;}
  if(run>=0){
   const width=x-run;
   const relative=width/160*(zoneW/sw);
   // Odrzucamy cienkie niebieskie listwy/napisy i zbyt szerokie kolorowe fragmenty.
   if(relative>=.045&&relative<=.17&&(!best||width>best.width))best={start:run,end:x-1,width};
   run=-1;
  }
 }
 if(!best)return null;
 const relStart=best.start/160*(zoneW/sw),relWidth=best.width/160*(zoneW/sw);
 const bandX=side==="left"?sx+relStart*sw:sx+sw-(zoneW/sw-relStart)*sw;
 const bandWidth=relWidth*sw;
 // Potwierdzenie: obok pasa musi znajdować się jasne pole właściwej tablicy.
 const checkX=side==="left"?Math.min(sx+sw-bandWidth-1,bandX+bandWidth+Math.max(1,sw*.015)):Math.max(sx,bandX-Math.max(1,sw*.06));
 const checkW=Math.max(1,Math.min(sw*.06,side==="left"?sx+sw-checkX:bandX-checkX));
 const verify=document.createElement("canvas");verify.width=24;verify.height=40;
 const vctx=verify.getContext("2d",{willReadFrequently:true});
 vctx.drawImage(img,checkX,sy+sh*.15,checkW,sh*.7,0,0,24,40);
 const vd=vctx.getImageData(0,0,24,40).data;let light=0,total=0;
 for(let i=0;i<vd.length;i+=4){const lum=.299*vd[i]+.587*vd[i+1]+.114*vd[i+2];if(lum>155)light++;total++}
 if(light/total<.32)return null;
 const pad=sw*.004;
 return {x:Math.max(sx,bandX-pad),width:Math.min(sw*.19,bandWidth+pad*2)};
}
function countryOcrRegions(img,sx,sy,sw,sh){
 // Kod kraju znajduje się POD gwiazdkami UE. Tworzymy kilka ciasnych wycinków
 // dolnej części niebieskiego pola, żeby gwiazdki nie zakłócały OCR.
 const variants=[];
 for(const top of [.52,.64]){
  const h=Math.max(.2,.985-top),scale=Math.min(8,1200/Math.max(sw,sh*h));
  const out=document.createElement("canvas");
  out.width=Math.max(1,Math.round(sw*scale));out.height=Math.max(1,Math.round(sh*h*scale));
  const ctx=out.getContext("2d",{willReadFrequently:true});
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,sx,sy+sh*top,sw,sh*h,0,0,out.width,out.height);
  const image=ctx.getImageData(0,0,out.width,out.height),d=image.data;
  // Białe litery kodu zamieniamy na czarne, niebieskie tło na białe.
  for(let i=0;i<d.length;i+=4){
   const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2];
   const v=lum>145?0:255;
   d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  variants.push(out);
 }
 return variants;
}
function cleanText(text){return String(text||"").toUpperCase().replace(/[^A-Z0-9 -]/g," ").replace(/\s+/g," ").trim()}
function guessCountry(text){
 const cleaned=cleanText(text);
 const tokens=cleaned.split(/\s+/).filter(Boolean);
 for(const token of tokens){if(countries[token])return countries[token]}
 const compact=cleaned.replace(/[^A-Z]/g,"");
 if(countries[compact])return countries[compact];
 if(compact==="P1"||compact==="PI"||compact==="FL")return "PL";
 if(compact==="D3")return "DE";
 return "";
}
async function recognizeRegions(regions){
 setStatus("Uruchamiam silnik OCR…");
 const worker=await Tesseract.createWorker("eng");
 try{
  const results={};
  const total=Object.values(regions).reduce((sum,image)=>sum+(Array.isArray(image)?image.length:1)*2,0);
  let completed=0;
  for(const [name,image] of Object.entries(regions)){
   setStatus("Odczytuję "+({left:"niebieskiego paska",plate:"numeru tablicy",right:"prawego pola / departamentu"}[name])+"…");
   if(name==="left"){
    await worker.setParameters({tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZ",preserve_interword_spaces:"0"});
    const variants=Array.isArray(image)?image:[image];
    let best="",bestValid="",bestValidScore=-1,bestScore=-1;
    // Kody UE mają zwykle 1–3 litery; sprawdzamy kilka dolnych wycinków
    // oraz tryb pojedynczego słowa/wiersza/znaku.
    for(const variant of variants){
     for(const mode of ["8","10"]){
      setStatus("Odczytuję "+({left:"niebieskiego paska",plate:"numeru tablicy",right:"prawego pola / departamentu"}[name])+"… ("+(++completed)+"/"+total+")");
      setStatus("Odczytuję "+({left:"niebieskiego paska",plate:"numeru tablicy",right:"prawego pola / departamentu"}[name])+"… ("+(++completed)+"/"+total+")");
      await worker.setParameters({tessedit_pageseg_mode:mode});
      const result=await worker.recognize(variant);
      const candidate=cleanText(result.data.text);
      const confidence=Number(result.data.confidence)||0;
      if(candidate&&confidence>bestScore){best=candidate;bestScore=confidence}
      if(guessCountry(candidate)&&confidence>bestValidScore){
       bestValid=candidate;bestValidScore=confidence;
      }
     }
    }
    results[name]=bestValid||best;
   }else{
    await worker.setParameters({tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ",preserve_interword_spaces:"1"});
    const variants=Array.isArray(image)?image:[image],modes=["7","6"];
    let bestText="",bestConfidence=-1;
    // Różne tablice mają różny krój, kontrast i odstępy. Porównujemy
    // kilka przygotowań obrazu oraz trybów Tesseract zamiast ufać jednemu.
    for(const variant of variants){
     for(const mode of modes){
      await worker.setParameters({tessedit_pageseg_mode:mode});
      const result=await worker.recognize(variant);
      const candidate=cleanText(result.data.text);
      const confidence=Number(result.data.confidence)||0;
      if(candidate&&confidence>bestConfidence){bestText=candidate;bestConfidence=confidence}
     }
    }
    results[name]=bestText;
   }
  }
  return results;
 }finally{await worker.terminate()}
}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Nie udało się wczytać zdjęcia"))};img.src=url})}
$("run-ocr").addEventListener("click",async()=>{
 if(!sourceImage)return;
 if(!selectionBox){setStatus("Najpierw zaznacz palcem cały prostokąt tablicy.");return}
 if(!window.Tesseract){setStatus("Moduł OCR się nie załadował. Sprawdź internet i odśwież stronę.");return}
 const runButton=$("run-ocr"),oldButtonText=runButton.textContent;
 runButton.disabled=true;runButton.textContent="ODCZYTUJĘ…";
 setStatus("Przygotowuję zdjęcie do analizy…");
 try{
  const img=await loadImage(sourceImage),sx=selectionBox.x/selection.clientWidth*img.naturalWidth,sy=selectionBox.y/selection.clientHeight*img.naturalHeight,sw=selectionBox.w/selection.clientWidth*img.naturalWidth,sh=selectionBox.h/selection.clientHeight*img.naturalHeight;
  const leftBand=findVerticalBlueBand(img,sx,sy,sw,sh,"left");
  const rightBand=findVerticalBlueBand(img,sx,sy,sw,sh,"right");
  const leftX=leftBand?leftBand.x:sx,leftW=leftBand?leftBand.width:0;
  const rightEdge=rightBand?rightBand.x:sx+sw;
  const mainX=leftBand?leftX+leftW:sx,mainW=Math.max(1,rightEdge-mainX);
  const regions={plate:plateOcrRegions(img,mainX,sy,mainW,sh)};
  if(leftBand)regions.left=countryOcrRegions(img,leftX,sy,leftW,sh);

  const result=await recognizeRegions(regions);
  $("detected-plate").value=result.plate.replace(/\s+/g," ").trim();
  $("detected-country-code").value=result.left||"";
  $("detected-department").value="";
  const country=guessCountry(result.left||"");
  $("detected-country").value=country;
  $("country-confidence").textContent=country?"Kraj zasugerowany na podstawie niebieskiego paska. Sprawdź wynik.":"Nie odczytałem kodu kraju z lewego paska — wybierz kraj ręcznie.";
  $("scan-result").style.display="block";
  setStatus($("detected-plate").value?"Odczyt zakończony. Numer i kraj odczytano automatycznie; prawe pole uzupełnij ręcznie.":"Nie udało się odczytać numeru. Popraw zaznaczenie lub wpisz go ręcznie.");
 }catch(e){console.error(e);setStatus("Odczyt nie powiódł się. Spróbuj ponownie lub wpisz numer ręcznie.")}
 finally{runButton.disabled=false;runButton.textContent=oldButtonText;}
});
function openScannerPhotoDb(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open("album-tablic-scanner",1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("photos"))request.result.createObjectStore("photos")};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error("Nie udało się otworzyć pamięci zdjęć."));
 });
}
async function prepareScannerPhoto(file){
 const img=await loadImage(file),maxSide=1920,scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
 const out=document.createElement("canvas");
 out.width=Math.max(1,Math.round(img.naturalWidth*scale));out.height=Math.max(1,Math.round(img.naturalHeight*scale));
 out.getContext("2d").drawImage(img,0,0,out.width,out.height);
 const toBlob=quality=>new Promise((resolve,reject)=>out.toBlob(blob=>blob?resolve(blob):reject(new Error("Nie udało się przygotować zdjęcia.")),"image/jpeg",quality));
 let blob=await toBlob(.88);
 if(blob.size>4.7*1024*1024)blob=await toBlob(.72);
 if(blob.size>5*1024*1024)throw new Error("Zdjęcie przekracza limit 5 MB.");
 const db=await openScannerPhotoDb();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction("photos","readwrite");
  tx.objectStore("photos").put(blob,"pending");
  tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error("Nie udało się zachować zdjęcia."));
 });
 db.close();
}
$("continue-to-form").addEventListener("click",async()=>{
 const plate=$("detected-plate").value.trim(),country=$("detected-country").value,department=$("detected-department").value.trim();
 if(!plate||!country){setStatus("Uzupełnij numer i wybierz kraj.");return}
 $("continue-to-form").disabled=true;
 try{
  if(sourceImage)await prepareScannerPhoto(sourceImage);
  const params=new URLSearchParams({scanPlate:plate,scanCountry:country,scanPhoto:"1"});if(department)params.set("scanDepartment",department);
  window.location.href="./album.html?"+params.toString();
 }catch(error){
  console.error("Nie udało się zachować zdjęcia ze skanera:",error);
  setStatus("Nie udało się przygotować zdjęcia do karty. Spróbuj ponownie.");
  $("continue-to-form").disabled=false;
 }
});
window.addEventListener("resize",()=>{if(preview.style.display!=="none")requestAnimationFrame(resetSelection)},{passive:true});
window.addEventListener("pagehide",stopCamera);
})();