// يستبدل claude.use('db') و claude.use('sample') بخادم Supabase حقيقي
const SB_URL='https://goseskblavmiqvyouagz.supabase.co',SB_KEY='sb_publishable_qDf7Abhm_d0xtnO5ow9OZg_efD97jqy';
const sb=supabase.createClient(SB_URL,SB_KEY);
async function authed(){const {data}=await sb.auth.getSession();if(data.session)return;
 const email=prompt('البريد الإلكتروني:');if(!email)throw new Error('auth');
 const password=prompt('كلمة المرور:');if(!password)throw new Error('auth');
 const {error}=await sb.auth.signInWithPassword({email:email.trim(),password});
 if(error){alert('تعذر تسجيل الدخول: '+error.message);throw error}}
const col=t=>({
 doc:id=>({
  set:async d=>{await authed();const {error}=await sb.from(t).upsert({id,data:d});if(error)throw error},
  update:async p=>{await authed();const {data}=await sb.from(t).select('data').eq('id',id).single();
   const {error}=await sb.from(t).update({data:{...data.data,...p}}).eq('id',id);if(error)throw error}}),
 onSnapshot:cb=>{const load=async()=>{const {data}=await sb.from(t).select('id,data');
   cb({docs:(data||[]).map(r=>({id:r.id,data:()=>r.data}))})};
  load();sb.channel(t).on('postgres_changes',{event:'*',schema:'public',table:t},load).subscribe()}});
window.claude={use:async n=>n==='db'?{collection:col}:n==='sample'?{json:async p=>{
 const {data,error}=await sb.functions.invoke('translate',{body:{prompt:p}});if(error)throw error;return data}}:null};
