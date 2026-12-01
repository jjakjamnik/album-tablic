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
 for(const top of [.48,.56,.63]){
  const h=Math.max(.2,.985-top),scale=12;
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
let openCvPromise=null;
function loadOpenCv(){
 if(window.cv&&window.cv.Mat)return Promise.resolve(window.cv);
 if(openCvPromise)return openCvPromise;
 openCvPromise=new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src="https://docs.opencv.org/4.x/opencv.js";script.async=true;
  script.onload=async()=>{try{if(window.cv&&typeof window.cv.then==="function")await window.cv;const started=Date.now();const poll=()=>{if(window.cv&&window.cv.Mat)return resolve(window.cv);if(Date.now()-started>18000)return reject(new Error("OpenCV nie wystartował"));setTimeout(poll,120)};poll()}catch(e){reject(e)}};
  script.onerror=()=>reject(new Error("Nie udało się załadować korekty perspektywy"));document.head.appendChild(script);
 });return openCvPromise;
}
function orderQuad(points){const sums=points.map(p=>p.x+p.y),diffs=points.map(p=>p.y-p.x);return[points[sums.indexOf(Math.min(...sums))],points[diffs.indexOf(Math.min(...diffs))],points[sums.indexOf(Math.max(...sums))],points[diffs.indexOf(Math.max(...diffs))]]}
async function detectPlatePerspective(source){
 const cv=await loadOpenCv(),w0=source.naturalWidth||source.width,h0=source.naturalHeight||source.height,scale=Math.min(1,1600/Math.max(w0,h0));
 const work=document.createElement("canvas");work.width=Math.max(1,Math.round(w0*scale));work.height=Math.max(1,Math.round(h0*scale));work.getContext("2d").drawImage(source,0,0,work.width,work.height);
 let src=null,gray=null,blur=null,edges=null,contours=null,hierarchy=null,kernel=null;
 try{
  src=cv.imread(work);gray=new cv.Mat();blur=new cv.Mat();edges=new cv.Mat();cv.cvtColor(src,gray,cv.COLOR_RGBA2GRAY);cv.GaussianBlur(gray,blur,new cv.Size(5,5),0);cv.Canny(blur,edges,55,165);
  kernel=cv.getStructuringElement(cv.MORPH_RECT,new cv.Size(3,3));cv.morphologyEx(edges,edges,cv.MORPH_CLOSE,kernel);
  contours=new cv.MatVector();hierarchy=new cv.Mat();cv.findContours(edges,contours,hierarchy,cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE);
  const imageArea=work.width*work.height;let best=null,bestScore=0;
  for(let i=0;i<contours.size();i++){
   const contour=contours.get(i),perimeter=cv.arcLength(contour,true),area=Math.abs(cv.contourArea(contour));
   if(area<imageArea*.0012||perimeter<=0){contour.delete();continue}
   const approx=new cv.Mat();cv.approxPolyDP(contour,approx,.025*perimeter,true);
   if(approx.rows===4&&cv.isContourConvex(approx)){
    const pts=[];for(let j=0;j<4;j++)pts.push({x:approx.intAt(j,0),y:approx.intAt(j,1)});
    const q=orderQuad(pts),top=Math.hypot(q[1].x-q[0].x,q[1].y-q[0].y),bottom=Math.hypot(q[2].x-q[3].x,q[2].y-q[3].y),left=Math.hypot(q[3].x-q[0].x,q[3].y-q[0].y),right=Math.hypot(q[2].x-q[1].x,q[2].y-q[1].y),ratio=((top+bottom)/2)/Math.max(1,(left+right)/2),bounds=cv.boundingRect(approx),rectArea=Math.max(1,bounds.width*bounds.height),rectangularity=area/rectArea;
    if(ratio>=2.1&&ratio<=6.5&&rectangularity>.58){const score=area* Math.min(1,rectangularity);if(score>bestScore){bestScore=score;best=q}}
   }approx.delete();contour.delete();
  }
  if(!best)return null;
  const tw=720,th=160,from=cv.matFromArray(4,1,cv.CV_32FC2,best.flatMap(p=>[p.x,p.y])),to=cv.matFromArray(4,1,cv.CV_32FC2,[0,0,tw-1,0,tw-1,th-1,0,th-1]),transform=cv.getPerspectiveTransform(from,to),warped=new cv.Mat();
  cv.warpPerspective(src,warped,transform,new cv.Size(tw,th),cv.INTER_CUBIC,cv.BORDER_REPLICATE);const output=document.createElement("canvas");cv.imshow(output,warped);
  from.delete();to.delete();transform.delete();warped.delete();return output;
 }finally{[src,gray,blur,edges,contours,hierarchy,kernel].forEach(m=>{if(m&&typeof m.delete==="function")m.delete()})}
}
async function recognizeRegions(regions){
 const worker=await Tesseract.createWorker("eng");
 try{
  const results={};
  for(const [name,image] of Object.entries(regions)){
   setStatus("Odczytuję "+({left:"niebieskiego paska",plate:"numeru tablicy",right:"prawego pola / departamentu"}[name])+"…");
   if(name==="left"){
    await worker.setParameters({tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZ",preserve_interword_spaces:"0"});
    const variants=Array.isArray(image)?image:[image];
    let best="",bestValid="",bestValidScore=-1,bestScore=-1;
    // Kody UE mają zwykle 1–3 litery; sprawdzamy kilka dolnych wycinków
    // oraz tryb pojedynczego słowa/wiersza/znaku.
    for(const variant of variants){
     for(const mode of ["8","7","10","11"]){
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
    await worker.setParameters({tessedit_char_whitelist:"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ",tessedit_pageseg_mode:"7"});
    const result=await worker.recognize(image);
    results[name]=cleanText(result.data.text);
   }
  }
  return results;
 }finally{await worker.terminate()}
}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Nie udało się wczytać zdjęcia"))};img.src=url})}
$("run-ocr").addEventListener("click",async()=>{
 if(!sourceImage)return;
 if(!window.Tesseract){setStatus("Moduł OCR się nie załadował. Sprawdź internet i odśwież stronę.");return}
 $("run-ocr").disabled=true;
 try{
  const img=await loadImage(sourceImage);
  let workingImage=null;
  try{setStatus("Szukam tablicy i prostuję jej perspektywę…");workingImage=await detectPlatePerspective(img)}catch(error){console.warn("Automatyczne wykrywanie niedostępne — używam zaznaczenia ręcznego:",error)}
  const scanSource=workingImage||img;let sx=0,sy=0,sw=0,sh=0;
  if(workingImage){sw=workingImage.width;sh=workingImage.height;setStatus("Znalazłem tablicę. Przygotowuję odczyt…")}
  else if(selectionBox){sx=selectionBox.x/selection.clientWidth*img.naturalWidth;sy=selectionBox.y/selection.clientHeight*img.naturalHeight;sw=selectionBox.w/selection.clientWidth*img.naturalWidth;sh=selectionBox.h/selection.clientHeight*img.naturalHeight;setStatus("Nie znalazłem pewnego obrysu. Używam ręcznego zaznaczenia…")}
  else{setStatus("Nie udało się znaleźć tablicy. Zaznacz ją palcem i spróbuj ponownie.");return}
  const leftBand=findVerticalBlueBand(scanSource,sx,sy,sw,sh,"left");
  const rightBand=findVerticalBlueBand(scanSource,sx,sy,sw,sh,"right");
  const leftX=leftBand?leftBand.x:sx,leftW=leftBand?leftBand.width:0;
  const rightEdge=rightBand?rightBand.x:sx+sw;
  const mainX=leftBand?leftX+leftW:sx,mainW=Math.max(1,rightEdge-mainX);
  const regions={plate:cropRegion(scanSource,mainX,sy,mainW,sh)};
  if(leftBand)regions.left=countryOcrRegions(scanSource,leftX,sy,leftW,sh);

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
 finally{$("run-ocr").disabled=false}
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