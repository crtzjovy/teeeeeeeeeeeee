var $=function(i){return document.getElementById(i)},S=localStorage,user=null;
function get(k,d){try{return JSON.parse(S[k])}catch(e){return d}}
function put(k,v){S[k]=JSON.stringify(v)}
async function hash(p,salt){var e=new TextEncoder(),k=await crypto.subtle.importKey("raw",e.encode(p),"PBKDF2",false,["deriveBits"]);
 var b=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:e.encode(salt),iterations:100000},k,256);return Array.from(new Uint8Array(b)).join()}
function colour(c){S.acc=c;document.documentElement.style.setProperty("--acc",c)}
function login(){
 var a=get("account");
 $("m").innerHTML='<div id="lamp" style="text-align:center"><div id="bulb" style="font-size:70px;filter:drop-shadow(0 0 30px var(--acc))">💡</div>│<br><span style="color:var(--acc)">●</span><br><small>Pull the cord</small></div><div class="card"><h1>Welcome</h1><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (8+ characters)"><button class="go" id="in">'+(a?"Sign in":"Create account")+'</button><div id="er"></div></div>Light colour<div id="dots"></div>';
 ["#f4a524","#22d3ee","#22c55e","#e8e8e8","#ec4899"].forEach(function(c){var d=document.createElement("span");d.className="dot";d.style.background=c;d.onclick=function(){colour(c)};$("dots").appendChild(d)});
 $("lamp").onclick=function(){var c=$("m").querySelector(".card");c.hidden=!c.hidden;$("bulb").style.opacity=c.hidden?.25:1};
 $("in").onclick=async function(){var e=$("em").value.trim().toLowerCase(),p=$("pw").value;
  if(!e.includes("@")||p.length<8)return $("er").textContent="Enter an email and a password of 8 or more characters.";
  if(!a){var salt=String(crypto.getRandomValues(new Uint32Array(4)));put("account",{e:e,s:salt,h:await hash(p,salt)})}
  else if(a.e!==e||a.h!==await hash(p,a.s))return $("er").textContent="Wrong email or password.";
  user=e;menu();show("Signals")}
}
var tabs=["Signals","Learn","Practical","Quiz","Trade","Calc","History","Chat","Profile"];
function menu(){$("nav").innerHTML="";tabs.forEach(function(t){var b=document.createElement("button");b.textContent=t;b.onclick=function(){show(t)};$("nav").appendChild(b)})}
function show(t){
 [].forEach.call($("nav").children,function(b){b.className=b.textContent===t?"on":""});
 var m=$("m"),f=$("term");m.hidden=t==="Trade";f.hidden=t!=="Trade";
 if(t==="Trade"){if(!f.src)f.src="terminal.html";return}
 m.style.padding=t==="Learn"?"0":"14px";
 if(t==="Learn")m.innerHTML='<iframe src="lesson_viewer.html#1"></iframe>';
 if(t==="Signals")Sig.view(m);
 if(t==="Practical"){var done=get("checks",{});m.innerHTML=PR.map(function(p){return '<details class="card"><summary>'+p.t+' ('+p.level+')</summary><p>'+p.goal+'</p><ol>'+p.steps.map(function(s){return"<li>"+s+"</li>"}).join("")+'</ol>'+p.checks.map(function(c,i){var k=p.id+"."+i;return'<label><input type="checkbox" style="width:auto" data-k="'+k+'"'+(done[k]?" checked":"")+'> '+c+'</label><br>'}).join("")+'</details>'}).join("");
  m.onchange=function(e){var k=e.target.dataset.k;if(k){done[k]=e.target.checked;put("checks",done)}}}
 if(t==="Quiz")quiz(0,0);
 if(t==="Calc")calc(m);
 if(t==="History")history_(m);
 if(t==="Chat")chat(m);
 if(t==="Profile"){m.innerHTML='<div class="card">'+user.replace(/</g,"&lt;")+'<br>Best quiz score: '+get("best",0)+'%</div><button id="out">Sign out</button>';$("out").onclick=function(){location.reload()}}
}
function quiz(i,n){var m=$("m");if(i>=QS.length){var p=Math.round(100*n/QS.length);put("best",Math.max(p,get("best",0)));m.innerHTML="<h1>"+p+"%</h1>";return}
 var q=QS[i];m.innerHTML="<p>"+(i+1)+"/"+QS.length+". "+q.q+"</p>";
 q.o.forEach(function(o,j){var b=document.createElement("button");b.textContent=o;b.onclick=function(){var ok=j===q.a;b.textContent=(ok?"✓ ":"✗ ")+o;setTimeout(function(){quiz(i+1,n+ok)},700);[].forEach.call(m.querySelectorAll("button"),function(x){x.disabled=true})};m.appendChild(b)})}
function calc(m){
 var f=[["b","Balance $",1000],["r","Risk %",1],["s","Stop (pips/points)",20],["g","Target (pips/points)",40],["p","Price",0],["q","1 unit of quote currency in $",1],["v","Leverage",100]];
 m.innerHTML='<div class="card"><select id="i">'+MK.map(function(x,n){return'<option value="'+n+'">'+x.Id+" "+x.Name+"</option>"}).join("")+"</select>"+f.map(function(x){return x[1]+'<input inputmode="decimal" id="'+x[0]+'" value="'+x[2]+'">'}).join("")+'<p id="o"></p></div>';
 function run(){var x=MK[$("i").value],n=function(k){return parseFloat($(k).value.replace(",","."))||0},pv=x.Pip*x.Contract*n("q"),risk=n("b")*n("r")/100,l=n("s")&&pv?risk/(n("s")*pv):0;
  $("o").innerHTML="Lot size: <b>"+l.toFixed(2)+"</b><br>Money at risk: $"+risk.toFixed(2)+"<br>Profit at target: $"+(pv*l*n("g")).toFixed(2)+"<br>Pip value per lot: $"+pv.toFixed(2)+"<br>Margin: $"+(l*x.Contract*n("p")*n("q")/Math.max(n("v"),1)).toFixed(2)}
 function pick(){var x=MK[$("i").value];$("p").value=x.Price;$("q").value=x.QuoteUSD;run()}
 $("i").onchange=pick;m.oninput=run;pick()}
function history_(m){var h=get("trades",[]),w=h.filter(function(x){return x.r==="Won"}).length,l=h.filter(function(x){return x.r==="Lost"}).length;
 m.innerHTML="<p>Won "+w+" · Lost "+l+(w+l?" · "+Math.round(100*w/(w+l))+"% won":"")+"</p>"+h.map(function(x,i){return'<div class="card">'+x.t+"<br>"+x.s+" <b>"+x.r+'</b><br><button data-i="'+i+'" data-r="Won">Won</button><button data-i="'+i+'" data-r="Lost">Lost</button></div>'}).join("");
 m.onclick=function(e){var d=e.target.dataset;if(d.r){h[d.i].r=d.r;put("trades",h);history_(m)}}}
var talk=[];
function chat(m){
 m.innerHTML='<input id="wu" placeholder="Worker URL"><input id="wk" type="password" placeholder="Worker key (APP_SECRET)"><div id="c"></div><input id="q" placeholder="Ask Nector"><button class="go" id="send">Send</button>';
 ["wu","wk"].forEach(function(k){$(k).value=S[k]||"";$(k).onchange=function(){S[k]=$(k).value.trim()}});
 function draw(){$("c").innerText=talk.map(function(x){return(x.role==="user"?"You: ":"Nector: ")+x.content}).join("\n\n")}
 draw();
 $("send").onclick=async function(){var q=$("q").value.trim();if(!q)return;talk.push({role:"user",content:q});$("q").value="";draw();
  try{var a=JSON.parse(await webkit.messageHandlers.chat.postMessage({url:S.wu,key:S.wk,body:JSON.stringify({messages:talk.slice(-10)})}));if(!a.reply)throw Error(a.error);talk.push({role:"assistant",content:a.reply})}
  catch(e){talk.pop();alert(e.message||e);$("q").value=q}
  if($("c"))draw()}}
login();
