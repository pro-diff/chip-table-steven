const $=s=>document.querySelector(s);
const state={room:null,players:[],pot:0,street:'等待开始',history:[],requests:[],activeTab:'requests',closed:false,hand:0};
function message(t){$('#lobbyMessage').textContent=t}
function renderSeats(){
 const p=state.players; const top=p.slice(0,3), left=p[3], right=p[4], bottom=p.slice(5);
 const card=x=>x?'<div class="seat '+(x.me?'me':'')+'"><div class="name">'+x.name+(x.me?'（我）':'')+'</div><div class="chips">筹码 '+x.stack+'</div><div class="bet">本轮下注 '+(x.bet||0)+'</div></div>':'';
 $('#topSeats').innerHTML=top.map(card).join('');$('#leftSeat').innerHTML=card(left);$('#rightSeat').innerHTML=card(right);$('#bottomSeats').innerHTML=bottom.map(card).join('');
 const me=p.find(x=>x.me);$('#myStack').textContent=me?.stack??0;$('#pot').textContent=state.pot;$('#street').textContent=state.street;
}
function renderTab(){
 document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===state.activeTab));
 const el=$('#tabContent');
 if(state.activeTab==='requests'){
  el.innerHTML='<h3>申请追加筹码</h3><div class="joinline"><input id="requestAmount" type="number" min="1" placeholder="申请数量"><button id="sendRequest" class="primary">提交申请</button></div><div class="small">荷官批准后筹码才会增加。</div>'+
  state.requests.map(r=>'<div class="request-row"><span>'+r.player+' 申请 '+r.amount+'</span><span>'+r.status+'</span></div>').join('');
  $('#sendRequest')?.addEventListener('click',()=>{const amount=Number($('#requestAmount').value);if(!amount||amount<1)return alert('请输入有效金额');state.requests.push({player:state.players.find(x=>x.me)?.name||'玩家',amount,status:'待审批'});renderTab()});
 }else if(state.activeTab==='history'){
  el.innerHTML='<h3>牌局记录</h3>'+(state.history.length?state.history.map(h=>'<div class="history-row"><span>'+h.label+'</span><strong>'+h.detail+'</strong></div>').join(''):'<p class="muted">暂无牌局记录</p>');
 }else{
  const me=state.players.find(x=>x.me);el.innerHTML='<h3>累计战绩</h3><div class="stat-grid"><div class="stat"><strong>'+state.hand+'</strong><span class="small">参与手数</span></div><div class="stat"><strong>'+state.history.filter(x=>x.win).length+'</strong><span class="small">获胜手数</span></div><div class="stat"><strong>'+(me?.stack??0)+'</strong><span class="small">当前筹码</span></div></div>';
 }
}
function enterRoom(code,host){
 state.room=code;state.closed=false;const name=$('#nickname').value.trim()||'玩家';
 state.players=[{name,stack:Number($('#startingStack').value)||300,bet:0,me:true},...['小花','小王','小李','阿杰','小美'].map((n,i)=>({name:n,stack:300,bet:0,me:false}))];
 $('#roomCode').textContent=code;$('#roomTitle').textContent='团建牌局';$('#lobby').hidden=true;$('#game').hidden=false;
 $('#closeRoom').hidden=!host;document.querySelectorAll('.dealer-controls').forEach(x=>x.hidden=!host);
 renderSeats();renderTab();
}
$('#createRoom').onclick=()=>enterRoom(String(Math.floor(100000+Math.random()*900000)),true);
$('#joinRoom').onclick=()=>{const c=$('#joinCode').value.trim();if(!/^\d{4,8}$/.test(c))return message('请输入有效房间编号');enterRoom(c,false)};
$('#copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(state.room);alert('房间编号已复制')}catch{alert('房间编号：'+state.room)}};
$('#closeRoom').onclick=()=>{if(confirm('确定关闭房间？演示数据将保留在当前页面。')){state.closed=true;state.street='房间已关闭';$('#turnHint').textContent='房间已关闭';renderSeats();alert('房间已关闭（仅本地演示）')}};
$('#startHand').onclick=()=>{if(state.closed)return;state.hand++;state.pot=0;state.players.forEach(p=>p.bet=0);state.street='翻牌前 Pre-flop';state.history.unshift({label:'第 '+state.hand+' 手',detail:'新一手开始'});renderSeats();renderTab()};
$('#nextStreet').onclick=()=>{const a=['翻牌 Flop','转牌 Turn','河牌 River','摊牌 Showdown'];let i=a.indexOf(state.street);state.street=a[Math.min(i+1,a.length-1)]||a[0];renderSeats()};
$('#settle').onclick=()=>{if(state.closed)return;const winner=prompt('输入赢家昵称',state.players[0]?.name||'');if(!winner)return;state.history.unshift({label:'第 '+state.hand+' 手结算',detail:winner+' 赢得 '+state.pot,win:state.players[0]?.name===winner});state.pot=0;state.street='等待下一手';renderSeats();renderTab()};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{if(state.closed)return alert('房间已关闭');const me=state.players.find(x=>x.me);const n=Number($('#betAmount').value)||0;const action=b.dataset.action;if(action==='fold'){state.street+=' · 我已弃牌'}else if(action==='check'){state.history.unshift({label:'行动记录',detail:me.name+' 过牌'})}else{const amount=action==='allin'?me.stack:n;if(amount>me.stack)return alert('筹码不足');me.stack-=amount;me.bet+=amount;state.pot+=amount;state.history.unshift({label:'行动记录',detail:me.name+' '+(action==='call'?'跟注':action==='raise'?'加注':'全下')+' '+amount})}renderSeats();renderTab()});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{state.activeTab=b.dataset.tab;renderTab()});