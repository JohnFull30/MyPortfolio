"""Explicit dedicated-project checks; secrets stay in memory. Uses disposable synthetic rows."""
import json, subprocess, urllib.request, urllib.error, uuid, ssl, certifi, secrets
REF = 'tqinpwdeiwlaaslignlp'
URL = f'https://{REF}.supabase.co/rest/v1/'
keys = json.loads(subprocess.check_output(['supabase','projects','api-keys','--project-ref',REF,'-o','json'], stderr=subprocess.DEVNULL))
admin = next(k['api_key'] for k in keys if k['name'] == 'service_role')
anon = next(k['api_key'] for k in keys if k['name'] == 'anon')
def call(key, method, path, payload=None, extra=None):
    headers = {'apikey':anon if key not in (admin,anon) else key,'Authorization':'Bearer '+key,'Content-Type':'application/json','Prefer':'return=representation',**(extra or {})}
    request = urllib.request.Request(URL+path, data=json.dumps(payload).encode() if payload is not None else None, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request,timeout=25,context=ssl.create_default_context(cafile=certifi.where())) as response:
            return response.status, json.loads(response.read() or 'null')
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read() or 'null')
email = f'beta-security-{uuid.uuid4().hex}@example.com'
record = {'first_name':'Synthetic','last_name':'Security Test','email':email,'app_id':'habitsquares'}
auth_id=None
try:
    password=secrets.token_urlsafe(32)
    def auth(path, key, method, payload=None):
        request=urllib.request.Request(f'https://{REF}.supabase.co/auth/v1/'+path, method=method, data=json.dumps(payload).encode() if payload else None, headers={'apikey':key,'Authorization':'Bearer '+key,'Content-Type':'application/json'})
        with urllib.request.urlopen(request,timeout=25,context=ssl.create_default_context(cafile=certifi.where())) as response: return json.loads(response.read() or 'null')
    user=auth('admin/users',admin,'POST',{'email':email,'password':password,'email_confirm':True})
    auth_id=user['id']
    token=auth('token?grant_type=password',anon,'POST',{'email':email,'password':password})['access_token']
    for method, path, payload in [('GET','beta_testers?select=id',None),('POST','beta_testers',record),('PATCH','beta_testers?email=eq.'+email,{'status':'invited'}),('DELETE','beta_testers?email=eq.'+email,None),('POST','rpc/beta_take_rate_limit',{'p_key':'security-check'}),('GET','beta_rate_limits?select=key_hash',None)]:
        for caller in (anon,token):
            status,_ = call(caller,method,path,payload)
            assert status in (401,403), (method,path,status)
    status,rows = call(admin,'POST','beta_testers',record); assert status == 201, status
    assert rows[0]['status']=='pending' and rows[0]['marketing_consented_at'] is None
    tester_id=rows[0]['id']
    status,_=call(admin,'POST','beta_testers',record); assert status == 409,status
    status,rows=call(admin,'POST','beta_testers',{**record,'app_id':'routeplanner','marketing_consent':True,'marketing_consented_at':'2026-12-01T00:00:00Z'}); assert status==201,status
    assert rows[0]['marketing_consent'] and rows[0]['marketing_consented_at']
    status,rows=call(admin,'PATCH','beta_testers?id=eq.'+tester_id,{'status':'invited'}); assert status==200,status
    assert rows[0]['invited_at']
    limiter_key='security-'+uuid.uuid4().hex
    for i in range(11):
        status,allowed=call(admin,'POST','rpc/beta_take_rate_limit',{'p_key':limiter_key}); assert status==200 and allowed==(i<10)
    call(admin,'DELETE','beta_rate_limits?key_hash=eq.'+limiter_key)
    print('PASS: live anonymous/authenticated CRUD/RPC denied; duplicate constraint; cross-app registration; consent timestamps; invitation trigger; rate limit.')
finally:
    status,_=call(admin,'DELETE','beta_testers?email=eq.'+email)
    assert status in (200,204), 'Synthetic data cleanup failed'
    if auth_id: auth('admin/users/'+auth_id,admin,'DELETE')
