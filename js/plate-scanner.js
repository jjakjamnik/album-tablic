(function(){
"use strict";
const $=id=>document.getElementById(id);
const video=$("camera-preview"),canvas=$("scan-canvas"),preview=$("scan-image-preview");
let stream=null,sourceImage=null;
const countries={PL:"PL",D:"DE",DE:"DE",F:"FR",FR:"FR",NL:"NL",B:"BE",BE:"BE",L:"LU",LU:"LU",I:"IT",IT:"IT",E:"ES",ES:"ES",P:"PT",PT:"PT",A:"AT",AT:"AT",CH:"CH",CZ:"CZ",SK:"SK",DK:"DK",S:"SE",SE:"SE",N:"NO",NO:"NO",FIN:"FI",FI:"FI",GB:"GB",UK:"GB",IRL:"IE",RO:"RO",BG:"BG",GR:"GR",H:"HU",HU:"HU",HR:"HR",SLO:"SI",SI:"SI",EST:"EE",EE:"EE",LV:"LV",LT:"LT",UA:"UA",TR:"TR",AL:"AL",SRB:"RS",MNE:"ME",IS:"IS"};
function setStatus(s){$("scan-status").textContent=s}
function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}video.srcObject=null}
$("start-camera").addEventListener("click",async()=>{
try{stopCamera();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false});video.srcObject=stream;video.style.display="block";preview.style.display="none";$("take-photo").hidden=false;setStatus("Aparat gotowy. Ustaw tablicę w kadrze i zrób zdjęcie.");}
catch(e){setStatus("Nie udało się uruchomić aparatu. Sprawdź uprawnienia lub wybierz zdjęcie z telefonu.");}
});
$("take-photo").addEventListener("click",()=>{if(!stream)return;canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext("2d").drawImage(video,0,0);canvas.toBlob(blob=>{sourceImage=blob;preview.src=URL.createObjectURL(blob);preview.style.display="block";video.style.display="none";stopCamera();$("run-ocr").hidden=false;setStatus("Zdjęcie gotowe. Uruchom odczyt tablicy.");},"image/jpeg",.92)});
$("image-file").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];if(!file)return;sourceImage=file;preview.src=URL.createObjectURL(file);preview.style.display="block";video.style.display="none";stopCamera();$("run-ocr").hidden=false;setStatus("Zdjęcie wczytane. Uruchom odczyt tablicy.")});
function makeWhitePlateCrop(file){
 return new Promise((resolve,reject)=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{
   try{
    const scale=Math.min(1,520/Math.max(img.naturalWidth,img.naturalHeight));
    const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
    const work=document.createElement("canvas");work.width=w;work.height=h;
    const ctx=work.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
    const pixels=ctx.getImageData(0,0,w,h).data,seen=new Uint8Array(w*h),components=[];
    for(let i=0;i<w*h;i++){
     const p=i*4,r=pixels[p],g=pixels[p+1],b=pixels[p+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
     if(max>168 && max-min<82)seen[i]=1;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const start=y*w+x;if(!seen[start])continue;
     const stack=[start];seen[start]=0;let minX=x,maxX=x,minY=y,maxY=y,count=0;
     while(stack.length){const n=stack.pop(),nx=n%w,ny=(n-nx)/w;count++;if(nx<minX)minX=nx;if(nx>maxX)maxX=nx;if(ny<minY)minY=ny;if(ny>maxY)maxY=ny;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=nx+dx,yy=ny+dy;if(xx<0||yy<0||xx>=w||yy>=h)continue;const q=yy*w+xx;if(seen[q]){seen[q]=0;stack.push(q)}}
     }
     const bw=maxX-minX+1,bh=maxY-minY+1,ratio=bw/bh,area=bw*bh;
     if(ratio>=2.0&&ratio<=7.2&&bw>=w*.16&&bh>=h*.035&&area>=w*h*.012&&count>=area*.12){
      const density=count/area,score=area*density*(ratio>2.5&&ratio<5.8?1.25:1);
      components.push({x:minX,y:minY,w:bw,h:bh,score});
     }
    }
    components.sort((a,b)=>b.score-a.score);
    let box=components[0];
    if(!box){
     // Gdy automat nie znajdzie wyraźnego białego prostokąta, ograniczamy analizę do środkowego pasa zdjęcia.
     box={x:Math.round(w*.05),y:Math.round(h*.25),w:Math.round(w*.9),h:Math.round(h*.5)};
    }
    const padX=Math.round(box.w*.035),padY=Math.round(box.h*.08);
    const sx=Math.max(0,box.x-padX),sy=Math.max(0,box.y-padY),sw=Math.min(w-sx,box.w+padX*2),sh=Math.min(h-sy,box.h+padY*2);
    const out=document.createElement("canvas");out.width=Math.max(1,sw*3);out.height=Math.max(1,sh*3);
    const o=out.getContext("2d",{willReadFrequently:true});o.fillStyle="#fff";o.fillRect(0,0,out.width,out.height);o.drawImage(work,sx,sy,sw,sh,0,0,out.width,out.height);
    const data=o.getImageData(0,0,out.width,out.height),d=data.data;
    for(let i=0;i<d.length;i+=4){const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2];const v=lum<145?0:255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}
    o.putImageData(data,0,0);
    out.toBlob(blob=>{URL.revokeObjectURL(url);if(blob)resolve(blob);else reject(new Error("Nie udało się przygotować obrazu"))},"image/png");
   }catch(e){URL.revokeObjectURL(url);reject(e)}
  };
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Nie udało się wczytać zdjęcia"))};
  img.src=url;
 });
}
function guessCountry(text){const upper=text.toUpperCase().replace(/[^A-Z]/g," ");const tokens=upper.split(/\s+/).filter(Boolean);for(const token of tokens){if(countries[token])return countries[token]}const compact=upper.replace(/\s/g,"");if(/^PL[A-Z0-9]{4,}/.test(compact))return"PL";if(/^\d{2}[A-Z]{2,3}\d{2,3}$/.test(compact))return"FR";if(/^[A-Z]{2}\d{2,3}[A-Z]{2,3}$/.test(compact))return"IT";if(/^[A-Z]{1,2}\d{1,2}[A-Z]{2,3}$/.test(compact))return"GB";return""}
$("run-ocr").addEventListener("click",async()=>{if(!sourceImage)return;if(!window.Tesseract){setStatus("Moduł OCR się nie załadował. Sprawdź internet i odśwież stronę.");return}$("run-ocr").disabled=true;setStatus("Wyszukuję białe pole tablicy i odczytuję wyłącznie jego znaki…");try{const plateOnlyImage=await makeWhitePlateCrop(sourceImage);preview.src=URL.createObjectURL(plateOnlyImage);const result=await Tesseract.recognize(plateOnlyImage,"eng",{logger:m=>{if(m.status==="recognizing text")setStatus("Odczyt białego pola tablicy: "+Math.round((m.progress||0)*100)+"%")}});const raw=result.data.text||"";const lines=raw.toUpperCase().split(/\n/).map(x=>x.replace(/[^A-Z0-9 -]/g," ").replace(/\s+/g," ").trim()).filter(x=>x.length>=4);const plate=(lines.sort((a,b)=>b.replace(/\s/g,"").length-a.replace(/\s/g,"").length)[0]||"").replace(/\s+/g," ").trim();$("detected-plate").value=plate;const country=guessCountry(raw+" "+plate);$("detected-country").value=country;$("country-confidence").textContent=country?"Kraj zasugerowany na podstawie odczytu. Sprawdź go przed przejściem dalej.":"Nie udało się pewnie ustalić kraju. Wybierz go ręcznie."; $("scan-result").style.display="block";setStatus(plate?"Odczyt zakończony — sprawdź i popraw wynik.":"Nie udało się odczytać numeru. Spróbuj zrobić ostrzejsze zdjęcie.");}catch(e){console.error(e);setStatus("Odczyt nie powiódł się. Spróbuj ponownie lub wpisz numer ręcznie.")}finally{$("run-ocr").disabled=false}});
$("continue-to-form").addEventListener("click",()=>{const plate=$("detected-plate").value.trim(),country=$("detected-country").value;if(!plate||!country){setStatus("Uzupełnij numer i wybierz kraj.");return}const params=new URLSearchParams({scanPlate:plate,scanCountry:country});window.location.href="./album.html?"+params.toString()});
window.addEventListener("pagehide",stopCamera);
})();