"""Offline acceptance checks. Uses an isolated copy, no real keys or billable calls."""
from pathlib import Path
from unittest.mock import patch
import base64
import io
import json
import shutil
import tempfile
import time
import wave

import httpx
from fastapi.testclient import TestClient
from app import main,agent,database,travel,speech

def response(url,headers,json,timeout):
    if url.endswith("interactions"):
        assert "Telugu" in json["input"][0]["content"][0]["annotations"][0]["style"]
        data=base64.b64encode(bytes(4800)).decode()
        body={"steps":[{"type":"model_output","content":[{"type":"audio","data":data}]}]}
    else:
        assert "inlineData" in json["contents"][0]["parts"][0]
        call={"name":"search_buses","args":{"language":"te","value":"Warangal","transcript":"నాకు వరంగల్ వెళ్లాలి"}}
        body={"candidates":[{"content":{"parts":[{"functionCall":call}]}}]}
    return httpx.Response(200,request=httpx.Request("POST",url),json=body)

def run():
    with tempfile.TemporaryDirectory() as temp:
        database.CSV_PATH=Path(shutil.copy(database.CSV_PATH,temp))
        database.DB_PATH=Path(temp)/"test.db"
        main.ADMIN="demo-test"
        agent.KEY=""
        with TestClient(main.app) as client:
            for asset in ["/","/admin","/assets/guide.js","/assets/playback.js","/api/places","/sw.js"]:
                assert client.get(asset).status_code==200,asset
            def chat(q):
                return client.post("/api/chat",json={"message":q}).json()
            def snapshot():
                return client.get("/api/schedule").json()
            rows=snapshot()["buses"]
            assert all(b["cost"]["bus"]>0 and b["cost"]["auto"]>0 for b in rows)
            assert travel.fare(10,22)["bus"]>travel.fare(10,20)["bus"]
            for q,language,word in [("నాకు వరంగల్ వెళ్లాలి","te","బస్సు"),("मुझे वारंगल जाना है","hi","वारंगल"),("Warangal","en","Warangal"),("Naku Warangal vellali","te","బస్సు")]:
                r=chat(q)
                assert r["language"]==language and word in r["answer"],r["answer"]
            print("Language and costs passed for",len(rows),"services")
            for name in ("Gandhi Hospital","Musharraf","Gandhi Hospitl","గాంధీ ఆసుపత్రి","गांधी अस्पताल"):
                n=chat(name)["nearby"]
                assert n["station"]=="Musheerabad" and n["distance_km"]>=0,n
            assert chat("xxxxzz")["choices"]
            assert 110<travel.hav((0,0),(1,0))<112
            print("Local geocoding, aliases, suggestions and Haversine passed")
            agent.KEY="dummy"
            buf=io.BytesIO()
            with wave.open(buf,"wb") as f:
                f.setparams((1,2,16000,0,"NONE","NONE"))
                f.writeframes(bytes(32000))
            with patch("httpx.post",response):
                r=client.post("/api/voice",content=buf.getvalue(),headers={"Content-Type":"audio/wav"}).json()
                assert r["language"]=="te" and r["engine"]=="gemini"
                snd=client.post("/api/speech",json={"text":r["answer"],"locale":"te-IN"})
                assert snd.content.startswith(b"RIFF")
            agent.KEY=""
            print("Mocked audio request and cloud speech passed")
            def replace(old,new):
                f=database.CSV_PATH
                raw=f.read_text()
                assert old in raw,"Use the supplied original demo CSV for this fixture."
                last=snapshot()["version"]
                f.write_text(raw.replace(old,new,1))
                for _ in range(50):
                    time.sleep(.1)
                    if snapshot()["version"]!=last:return snapshot()
                raise AssertionError("No schedule event")
            changed=replace("Warangal,1,04:55,05:05,08:15","Warangal,2,04:55,05:10,08:20")
            assert not changed["csv_error"]
            assert client.get("/api/buses/BM-003").json()["departure_time"]=="05:10"
            assert replace("05:10,08:20","05:99,08:20")["csv_error"]
            assert client.get("/api/buses/BM-003").json()["departure_time"]=="05:10"
            replace("05:99,08:20","05:10,08:20")
            r=client.put("/api/admin/BM-003",headers={"Authorization":"Bearer demo-test"},json={"departure_time":"05:11"})
            assert r.status_code==200,r.text
            assert "05:11,08:20" in database.CSV_PATH.read_text()
            database.initialize_database()
            assert client.get("/api/buses/BM-003").json()["departure_time"]=="05:11"
            print("CSV watcher, invalid save recovery, staff edits and reload passed")
if __name__=="__main__":
    run()

