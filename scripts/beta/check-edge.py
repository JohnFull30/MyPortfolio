"""Run before public launch. Uses invalid tokens; must never create a tester."""
import json, ssl, certifi, urllib.request, urllib.error, subprocess, uuid
REF='tqinpwdeiwlaaslignlp'
BASE=f'https://{REF}.supabase.co'
CONTEXT=ssl.create_default_context(cafile=certifi.where())
keys=json.loads(subprocess.check_output(['supabase','projects','api-keys','--project-ref',REF,'-o','json'],stderr=subprocess.DEVNULL))
admin=next(k['api_key'] for k in keys if k['name']=='service_role')
def request(path,method='POST',body=None,headers=None):
    raw=json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(BASE+path,method=method,data=raw,headers={'Content-Type':'application/json',**(headers or {})})
    try:
        with urllib.request.urlopen(req,timeout=25,context=CONTEXT) as result: return result.status,result.read()
    except urllib.error.HTTPError as error: return error.code,error.read()
def rate_rows():
    status,body=request('/rest/v1/beta_rate_limits?select=key_hash','GET',headers={'apikey':admin,'Authorization':'Bearer '+admin})
    assert status==200,status
    return {r['key_hash'] for r in json.loads(body)}
path='/functions/v1/beta-register'
origin={'Origin':'https://pierrefullerlabs.com'}
base={'firstName':'Synthetic','lastName':'Edge Test','email':f'edge-{uuid.uuid4().hex}@example.com','appId':'habitsquares','marketingConsent':False,'website':'','token':'intentionally-invalid'}
assert request(path,'OPTIONS',headers=origin)[0]==204
assert request(path,'GET',headers=origin)[0]==405
assert request(path,body=base,headers={'Origin':'https://invalid.example'})[0]==403
assert request(path,body=base)[0]==403
before=rate_rows()
try:
    assert request(path,body={**base,'email':'bad'},headers=origin)[0]==400
    assert request(path,body={**base,'website':'bot'},headers=origin)[0]==400
    assert request(path,body={**base,'token':'x'*9000},headers=origin)[0]==413
    statuses=[]
    for i in range(11):
        # The hosted gateway must replace these client-supplied forwarding values.
        headers={**origin,'CF-Connecting-IP':f'192.0.2.{i+1}','X-Forwarded-For':f'198.51.100.{i+1}'}
        statuses.append(request(path,body=base,headers=headers)[0])
    if statuses == [403]*11:
        # Managed ingress rejects injected forwarding headers before the handler.
        statuses=[request(path,body=base,headers=origin)[0] for _ in range(11)]
    assert statuses==[400]*10+[429],statuses
    print('PASS: live origin/method/body validation, Turnstile rejection, 10/hour rate limit and forwarding-header spoof resistance.')
finally:
    for key in rate_rows()-before:
        status,_=request('/rest/v1/beta_rate_limits?key_hash=eq.'+key,'DELETE',headers={'apikey':admin,'Authorization':'Bearer '+admin})
        assert status in (200,204), 'Rate-limit test cleanup failed'
