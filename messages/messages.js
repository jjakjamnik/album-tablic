(function(){
"use strict";
const client=window.albumAuth&&window.albumAuth.client;
const $=id=>document.getElementById(id);
let user=null, friends=[], activeFriend=null, type="chat", channel=null;
const esc=s=>String(s||"");
function status(s){$("status").textContent=s||""}
function badge(id,n){const el=$(id);if(!el)return;el.textContent=n?String(n):"";el.hidden=!n}
async function counts(){
 const r=await client.from("friend_messages").select("id,message_type").eq("recipient_id",user.id).is("read_at",null);
 if(r.error){console.warn(r.error);return}
 const rows=r.data||[], chat=rows.filter(x=>x.message_type==="chat").length, mail=rows.filter(x=>x.message_type==="mailbox").length;
 badge("chat-unread",chat);badge("mail-unread",mail);badge("total-unread",rows.length);
}
async function loadFriends(){
 const r=await client.from("friend_connections").select("requester_id,recipient_id").or("requester_id.eq."+user.id+",recipient_id.eq."+user.id).eq("status","accepted");
 if(r.error)throw r.error;
 const ids=[...new Set((r.data||[]).map(x=>x.requester_id===user.id?x.recipient_id:x.requester_id))];
 if(!ids.length){friends=[];renderFriends();return}
 const p=await client.from("account_profiles").select("user_id,username").in("user_id",ids);
 if(p.error)throw p.error;friends=p.data||[];renderFriends();
}
async function renderFriends(){
 const host=$("friend-list");host.replaceChildren();
 if(!friends.length){host.innerHTML='<div class="empty">Nie masz jeszcze zaakceptowanych znajomych.</div>';return}
 const countsResult=await client.from("friend_messages").select("sender_id").eq("recipient_id",user.id).eq("message_type",type).is("read_at",null);
 const unread={};(countsResult.data||[]).forEach(x=>unread[x.sender_id]=(unread[x.sender_id]||0)+1);
 friends.forEach(f=>{const b=document.createElement("button");b.className="friend"+(activeFriend===f.user_id?" active":"");b.type="button";const name=document.createElement("span");name.textContent=f.username;const n=unread[f.user_id]||0;b.append(name);if(n){const badgeEl=document.createElement("span");badgeEl.className="unread";badgeEl.textContent=n;b.append(badgeEl)}b.addEventListener("click",()=>openThread(f));host.append(b)});
}
async function openThread(friend){
 activeFriend=friend.user_id;$("thread-title").textContent=friend.username;$("message-body").disabled=false;$("send-button").disabled=false;
 await renderFriends();await loadMessages();
}
async function loadMessages(){
 if(!activeFriend)return;
 const r=await client.from("friend_messages").select("id,sender_id,recipient_id,body,created_at,read_at").eq("message_type",type).or("and(sender_id.eq."+user.id+",recipient_id.eq."+activeFriend+"),and(sender_id.eq."+activeFriend+",recipient_id.eq."+user.id+")").order("created_at",{ascending:true}).limit(250);
 if(r.error){status("Nie udało się pobrać wiadomości: "+r.error.message);return}
 const host=$("message-list");host.replaceChildren();
 if(!r.data.length)host.innerHTML='<div class="empty">To początek Waszej rozmowy. Napisz pierwszą wiadomość.</div>';
 r.data.forEach(m=>{const b=document.createElement("div");b.className="bubble"+(m.sender_id===user.id?" mine":"");b.textContent=m.body;const time=document.createElement("time");time.textContent=new Date(m.created_at).toLocaleString("pl-PL",{dateStyle:"short",timeStyle:"short"});b.append(time);host.append(b)});
 host.scrollTop=host.scrollHeight;
 const unread=r.data.filter(m=>m.recipient_id===user.id&&!m.read_at).map(m=>m.id);
 if(unread.length){const u=await client.from("friend_messages").update({read_at:new Date().toISOString()}).in("id",unread);if(u.error)status("Nie udało się oznaczyć wiadomości jako przeczytanych.");}
 await counts();await renderFriends();
}
async function sendMessage(body){
 if(!activeFriend||!body.trim())return;
 $("send-button").disabled=true;
 const r=await client.from("friend_messages").insert({sender_id:user.id,recipient_id:activeFriend,message_type:type,body:body.trim()});
 $("send-button").disabled=false;
 if(r.error){status("Nie udało się wysłać: "+r.error.message);return}
 $("message-body").value="";status("");await loadMessages();
}
$("compose").addEventListener("submit",e=>{e.preventDefault();sendMessage($("message-body").value)});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",async()=>{type=b.dataset.type;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("list-title").textContent=type==="chat"?"ROZMOWY":"SKRZYNKA ODBIORCZA";$("message-body").placeholder=type==="chat"?"Napisz na czacie…":"Napisz wiadomość do skrzynki…";await counts();await renderFriends();if(activeFriend)await loadMessages();else{$("message-list").innerHTML='<div class="empty">Wybierz osobę z listy.</div>'}}));
async function start(){
 if(!client){status("Nie udało się uruchomić połączenia z kontem.");return}
 user=await window.albumAuth.requireSession();if(!user)return;
 await loadFriends();await counts();
 const requestedFriend=new URLSearchParams(window.location.search).get("friend");
 if(requestedFriend){const match=friends.find(f=>f.user_id===requestedFriend);if(match)await openThread(match);}
 channel=client.channel("private-friend-messages-"+user.id).on("postgres_changes",{event:"*",schema:"public",table:"friend_messages"},async()=>{await counts();await renderFriends();if(activeFriend)await loadMessages()}).subscribe();
}
start().catch(e=>status("Błąd: "+e.message));
window.addEventListener("beforeunload",()=>{if(channel)client.removeChannel(channel)});
})();