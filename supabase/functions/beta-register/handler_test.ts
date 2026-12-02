import { createHandler } from "./handler.ts";
function assert(value: unknown) { if (!value) throw new Error("Assertion failed"); }
const settings: Record<string,string> = { BETA_ALLOWED_ORIGINS:"https://pierrefullerlabs.com",TURNSTILE_SECRET_KEY:"server-only",BETA_RATE_LIMIT_SALT:"test-salt",SUPABASE_URL:"https://example.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"server-only" };
const base = { firstName:"Ada",lastName:"Lovelace",email:" ADA@example.com ",appId:"habitsquares",marketingConsent:false,website:"",token:"valid-token" };
function fixture() {
 const records = new Map(); let attempts=0;
 const database = (() => ({ rpc: () => Promise.resolve({data:++attempts<=10,error:null}), from: () => ({insert: (record: Record<string,unknown>) => {
  const id=record.email+":"+record.app_id;
  if(records.has(id)) return Promise.resolve({error:{code:"23505"}});
  records.set(id,record); return Promise.resolve({error:null});
 }}) })) as unknown as NonNullable<Parameters<typeof createHandler>[0]>["database"];
 const verify = (() => Promise.resolve(Response.json({success:true,action:"beta-register",hostname:"pierrefullerlabs.com"}))) as typeof fetch;
 const handler = createHandler({database,verify,env:name=>settings[name]});
 const send=(body:unknown=base,origin="https://pierrefullerlabs.com",method="POST") => handler(new Request("https://example.com",{method,headers:{origin,"content-type":"application/json","cf-connecting-ip":"192.0.2.1"},...(method==="POST"?{body:JSON.stringify(body)}:{})}));
 return {records,handler,send,database};
}
Deno.test("new and duplicate return identical success; duplicates preserve consent; cross-app works",async()=>{
 const f=fixture(); const first=await f.send(); const duplicate=await f.send({...base,marketingConsent:true});
 assert(first.status===200 && duplicate.status===200 && await first.text()===await duplicate.text());
 assert(f.records.size===1 && !f.records.get("ada@example.com:habitsquares").marketing_consent);
 const other=await f.send({...base,appId:"routeplanner",marketingConsent:true});assert(other.status===200);
 const record=f.records.get("ada@example.com:routeplanner");assert(record.marketing_consent && record.marketing_consented_at && f.records.size===2);
});
Deno.test("origin, methods, validation, size and persistent-limit responses",async()=>{
 const f=fixture();
 for (const [request,status] of [[f.send(base,"https://evil.example"),403],[f.send(base,""),403],[f.send(base,undefined,"GET"),405],[f.send(base,undefined,"OPTIONS"),204],[f.send({...base,email:"bad"}),400],[f.send({...base,website:"bot"}),400],[f.send({...base,token:"x".repeat(9000)}),413]] as const) assert((await request).status===status);
 for(let i=0;i<10;i++) assert((await f.send()).status===200);
 assert((await f.send()).status===429);
});
Deno.test("verification failure, wrong action and hostname fail closed",async()=>{
 const f=fixture();
 for(const result of [{success:false},{success:true,action:"wrong",hostname:"pierrefullerlabs.com"},{success:true,action:"beta-register",hostname:"evil.example"}]) {
  const handler=createHandler({database:f.database,verify:(()=>Promise.resolve(Response.json(result))) as typeof fetch,env:name=>settings[name]});
  const response=await handler(new Request("https://example.com",{method:"POST",headers:{origin:settings.BETA_ALLOWED_ORIGINS,"content-type":"application/json","cf-connecting-ip":"192.0.2.1"},body:JSON.stringify(base)}));assert(response.status===400);
 }
 assert(f.records.size===0);
});
