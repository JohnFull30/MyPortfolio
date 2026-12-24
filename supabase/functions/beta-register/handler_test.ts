import { createHandler } from "./handler.ts";
function assert(value: unknown) { if (!value) throw new Error("Assertion failed"); }
const settings: Record<string,string> = { BETA_ALLOWED_ORIGINS:"https://pierrefullerlabs.com",TURNSTILE_SECRET_KEY:"server-only",BETA_RATE_LIMIT_SALT:"test-salt",SUPABASE_URL:"https://example.supabase.co",SUPABASE_SERVICE_ROLE_KEY:"server-only" };
const base = { firstName:"Ada",lastName:"Lovelace",email:" ADA@example.com ",appId:"habitsquares",marketingConsent:false,website:"",token:"valid-token" };
function fixture(failOnceForApp = "") {
 const records = new Map(); let attempts=0; let verifications=0; let failed=false;
 const database = (() => ({ rpc: () => Promise.resolve({data:++attempts<=10,error:null}), from: () => ({insert: (record: Record<string,unknown>) => {
  if (record.app_id === failOnceForApp && !failed) { failed=true; return Promise.resolve({error:{code:"temporary"}}); }
  const id=record.email+":"+record.app_id;
  if(records.has(id)) return Promise.resolve({error:{code:"23505"}});
  records.set(id,record); return Promise.resolve({error:null});
 }}) })) as unknown as NonNullable<Parameters<typeof createHandler>[0]>["database"];
 const verify = (() => { verifications++; return Promise.resolve(Response.json({success:true,action:"beta-register",hostname:"pierrefullerlabs.com"})); }) as typeof fetch;
 const handler = createHandler({database,verify,env:name=>settings[name]});
 const send=(body:unknown=base,origin="https://pierrefullerlabs.com",method="POST") => handler(new Request("https://example.com",{method,headers:{origin,"content-type":"application/json","cf-connecting-ip":"192.0.2.1"},...(method==="POST"?{body:JSON.stringify(body)}:{})}));
 return {records,handler,send,database,get attempts(){return attempts;},get verifications(){return verifications;}};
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

const { appId: _legacyApp, ...multiBase } = base;
Deno.test("one request verifies once and stores one registration per selected app", async () => {
  const f=fixture();
  assert((await f.send({ ...multiBase, appIds:["habitsquares","routeplanner","leaveontime"] })).status===200);
  assert(f.records.size===3 && f.attempts===1 && f.verifications===1);
  for (const app of ["habitsquares","routeplanner","leaveontime"]) assert(f.records.get(`ada@example.com:${app}`).app_id===app);
});
Deno.test("mixed existing and new selections preserve existing invitation status and consent", async () => {
  const f=fixture(); await f.send();
  const original=f.records.get("ada@example.com:habitsquares"); original.status="invited";
  assert((await f.send({ ...multiBase, appIds:["habitsquares","routeplanner"], marketingConsent:true })).status===200);
  assert(f.records.size===2 && original.status==="invited" && original.marketing_consent===false);
  assert(f.records.get("ada@example.com:routeplanner").marketing_consent===true);
});
Deno.test("interrupted multi-app registration can be retried without duplicates or lost selections", async () => {
  const f=fixture("routeplanner");
  const request={ ...multiBase, appIds:["habitsquares","routeplanner","leaveontime"] };
  assert((await f.send(request)).status===503 && f.records.size===1);
  assert((await f.send(request)).status===200 && f.records.size===3);
  assert((await f.send(request)).status===200 && f.records.size===3);
});
Deno.test("invalid mixed selections are rejected before verification or database writes", async () => {
  const f=fixture();
  assert((await f.send({ ...multiBase, appIds:["habitsquares","closed"] })).status===400);
  assert(f.records.size===0 && f.attempts===0 && f.verifications===0);
});
