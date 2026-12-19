"""Illustrative Hyderabad stops, route lengths and fare rules for the demo."""
import math
import os
import re
from difflib import SequenceMatcher
import httpx
from .sync import NAMES

# Approximate simulated road lengths in km, not official or metered fares.
KM = {
    "Adilabad":305,"Bhongir":50,"Jagtial":220,"Jangaon":90,"Kamareddy":120,
    "Karimnagar":165,"Khammam":195,"Kodad":175,"Mahbubnagar":105,"Medak":100,
    "Miryalaguda":145,"Nagarkurnool":130,"Nalgonda":105,"Nizamabad":175,
    "Sangareddy":55,"Siddipet":105,"Suryapet":140,"Vikarabad":80,
    "Warangal":150,"Yadagirigutta":65,
}
# Coordinates refer to demo station areas, not a complete city stop inventory.
STATIONS = {
 "Musheerabad": (17.4187,78.4995,"ముషీరాబాద్","मुशीराबाद",3),
 "Secunderabad":(17.4344,78.5013,"సికింద్రాబాద్","सिकंदराबाद",6),
 "RTC X Roads":(17.4063,78.5001,"ఆర్టీసీ క్రాస్ రోడ్స్","आरटीसी क्रॉस रोड्स",2),
 "MGBS":(17.3785,78.4847,"ఎంజీబీఎస్","एमजीबीएस",5),
 "Koti":(17.3855,78.4865,"కోఠి","कोटी",3),
 "Charminar":(17.3628,78.4759,"చార్మినార్","चारमीनार",4),
 "Afzalgunj":(17.3727,78.4749,"అఫ్జల్‌గంజ్","अफ़ज़लगंज",2),
 "Mehdipatnam":(17.3952,78.4393,"మెహదీపట్నం","मेहदीपट्टनम",3),
 "Ameerpet":(17.4372,78.4481,"అమీర్‌పేట్","अमीरपेट",5),
 "Uppal":(17.4003,78.5591,"ఉప్పల్","उप्पल",3),
 "Hitec City":(17.4507,78.3807,"హైటెక్ సిటీ","हाइटेक सिटी",5),
 "LB Nagar":(17.3492,78.5486,"ఎల్బీ నగర్","एलबी नगर",3),
 "Lakdikapul":(17.4035,78.4653,"లక్డీకాపూల్","लकड़ी का पुल",2)
}
LANDMARKS={
 "Gandhi Hospital":(17.4241,78.5020,"గాంధీ ఆసుపత్రి","गांधी अस्पताल"),
 "Secunderabad Railway Station":(17.4340,78.5019,"సికింద్రాబాద్ రైల్వే స్టేషన్","सिकंदराबाद रेलवे स्टेशन"),
 "Salar Jung Museum":(17.3714,78.4803,"సాలార్ జంగ్ మ్యూజియం","सालार जंग संग्रहालय"),
 "Cyber Towers":(17.4501,78.3819,"సైబర్ టవర్స్","साइबर टावर्स"),
 "Birla Mandir":(17.4062,78.4691,"బిర్లా మందిరం","बिड़ला मंदिर"),
 "Osmania General Hospital":(17.3728,78.4738,"ఉస్మానియా ఆసుపత్రి","उस्मानिया अस्पताल")
}
POINTS={**STATIONS,**LANDMARKS}
ALIASES={
 "Gandhi Hospital":["gandhi hospittal","gandi hospital","gandhi hosp","gandhi medical college","గాంధీ హాస్పిటల్","గాంధీ ఆస్పత్రి","गांधी हॉस्पिटल","गाँधी अस्पताल"],
 "Musheerabad":["musharraf","musheerbad","musheer abad","mushirabad","musheerabad x roads","ముషారఫ్","मुशर्रफ","मुशीराबाद"],
 "MGBS":["mahatma gandhi bus station","imlibun"],
 "RTC X Roads":["rtc cross roads"],"Hitec City":["hitech city"],"LB Nagar":["l b nagar"]
}

def hav(a,b):
    x,y=map(math.radians,a[:2])
    z,w=map(math.radians,b[:2])
    h=math.sin((x-z)/2)**2+math.cos(x)*math.cos(z)*math.sin((y-w)/2)**2
    return 12742*math.asin(min(1,math.sqrt(h)))

def fare(km,hour):
    # Distance slabs plus the demo night factor (22:00 to 04:59).
    factor=1.2 if hour>=22 or hour<5 else 1
    bus=0 if not km else 10 if km<=5 else 15 if km<=10 else 25 if km<=20 else 25+1.4*(km-20)
    auto=30+16*max(0,km-1.5) if km else 0
    return dict(km=round(km,1),bus=math.ceil(bus*factor),auto=math.ceil(auto*factor),night=factor>1)

def route_cost(row):
    return fare(KM[row["destination"]],int(row["departure_time"][:2]))

def clean(q):
    return re.sub(r'[\s.,!?-]+',' ',q.casefold()).strip()

def variants(name):
    return [name,*POINTS[name][2:4],*ALIASES.get(name,[])]

def match_place(query):
    q=clean(query)
    if not q:return None
    choices=[]
    for name in POINTS:
        for v in variants(name):
            s=clean(v)
            if ((' '+s+' ') in (' '+q+' ') if s.isascii() else s in q):
                choices.append((len(s),name))
    if choices:return max(choices)[1]
    score,name=max((SequenceMatcher(None,q,clean(v)).ratio(),name)
                   for name in POINTS for v in variants(name))
    return name if score>=.84 else None

def suggest(query):
    q=clean(query)
    options={k:variants(k) for k in POINTS}
    options.update({k:[k,*v] for k,v in NAMES.items()})
    return sorted(options,key=lambda k:max(SequenceMatcher(None,q,clean(v)).ratio()
                  for v in options[k]),reverse=True)[:4]

def geocode(q):
    key=os.getenv("GOOGLE_MAPS_API_KEY","").strip()
    if not key or not q or len(q)>120:return None
    try:
        response=httpx.get("https://maps.googleapis.com/maps/api/geocode/json",params={
            "address":q+", Hyderabad, Telangana, India","region":"in","components":"country:IN",
            "bounds":"17.22,78.22|17.62,78.73","key":key},timeout=4)
        payload=response.json()
        if payload.get("status")!="OK":return None
        for item in payload["results"]:
            if item.get("partial_match") or "locality" in item.get("types",[]):continue
            point=item["geometry"]["location"]
            lat,lon=point["lat"],point["lng"]
            if 17.22<=lat<=17.62 and 78.22<=lon<=78.73:
                return lat,lon,q,q
    except (httpx.HTTPError,ValueError,TypeError,KeyError):
        return None

def nearby(query,hour,remote=False):
    name=match_place(query)
    p=POINTS[name] if name else geocode(query) if remote else None
    if not p:return None
    nearby_stops=sorted((hav(p,s),k) for k,s in STATIONS.items())
    dist,station=nearby_stops[0]
    if dist>10:return None
    # Estimate travel from MGBS to the matched place, distinct from the station gap.
    km=round(hav(STATIONS["MGBS"],p)*1.25,1)
    return dict(place=name or query,station=station,distance_km=round(dist,2),
                source="demo" if name else "google",cost=fare(km,hour),
                alternatives=[dict(station=k,distance_km=round(d,2)) for d,k in nearby_stops[1:3]])

def language(text,model_lang="",preferred="en"):
    if re.search(r"[\u0c00-\u0c7f]",text):return "te"
    if re.search(r"[\u0900-\u097f]",text):return "hi"
    if re.search(r"\b(naaku|naku|vellali|vellal[iy]|ekkada|eppudu|kavali|ki vellaali|velthundi|cheppu)\b",text,re.I):return "te"
    if re.search(r"\b(mujhe|mujko|jaana|jana hai|kaise|kab|chahiye|kahan|batao)\b",text,re.I):return "hi"
    if model_lang in ("te","hi","en"):return model_lang
    if re.search(r"\b(please|to|when|what|which|find|where|want|need|going|next)\b",text,re.I):return "en"
    if re.fullmatch(r"[a-zA-Z ]+",text.strip()):return "en"
    return preferred if preferred in ("te","hi","en") else "en"

