const {default:makeWASocket,useMultiFileAuthState,DisconnectReason}=require("@whiskeysockets/baileys");
const pino=require("pino");
const readline=require("readline");
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
async function start(){
const {state,saveCreds}=await useMultiFileAuthState("./auth");
const sock=makeWASocket({auth:state,logger:pino({level:"info"}),printQRInTerminal:false});
sock.ev.on("creds.update",saveCreds);
sock.ev.on("connection.update",async(u)=>{
const {connection,lastDisconnect}=u;
console.log("Connection:",connection||"updating");
if(connection==="open") console.log("✅ Connected.");
if(connection==="close"){console.log("Closed:",lastDisconnect?.error);console.log("If pairing hangs: delete ./auth, reinstall deps, verify internet, and use a fresh pairing code.");}
});
sock.ev.on("messages.upsert",async({messages})=>{
const m=messages[0]; if(!m.message||m.key.fromMe)return;
const t=m.message.conversation||""; const chat=m.key.remoteJid;
if(t===".ping") await sock.sendMessage(chat,{text:"Pong 🟢"});
});
if(!state.creds.registered){
rl.question("WhatsApp number (country code): ",async n=>{
try{console.log("Logging in..."); const code=await sock.requestPairingCode(n.trim()); console.log("Pair code:",code);}
catch(e){console.error("Pairing failed:",e);}
finally{rl.close();}
});
}}
start().catch(console.error);
