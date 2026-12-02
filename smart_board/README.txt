SMART BOARD (Phone -> TV)  — POORA OFFLINE
==========================================
Chalane ka tareeka (internet ki zarurat nahi):
 1. TV/Laptop par Node.js install hona chahiye (nodejs.org, ek baar).
 2. start.bat (Windows) ya start.sh (Mac/Linux) double-click karein, ya:  node server.js
 3. TV/Laptop par browser me  http://localhost:8080  kholein -> "TV par kholein".
 4. Phone ko usi WiFi / phone-hotspot se jodein, TV par dikhe QR ko scan karein
    (ya terminal me dikhe  http://192.168.x.x:8080  ko phone me kholein aur Room Code daalein).
 Port badalna ho:  PORT=9000 node server.js

Features
 - Pen, Highlighter, Eraser (asli), Laser pointer, Undo/Redo, Colors, Brush size
 - Shapes: line, arrow, double arrow, rect, circle, triangle, star, heart, hex... (fill option)
 - Shape snap: haath se circle/box/triangle/line banao -> saaf shape
 - Select/Move: kisi bhi cheez ko chhuo, kheencho; 2 ungli se bada/chhota + ghumao; Copy, Delete, Color, Aage/Peeche
 - Text edit, 11 Hindi fancy styles (Temple, Royal, Neon, Rainbow, Kesariya, Tiranga, Agni, Barf, Panna, Chrome, Chalk)
 - Smart mode (INSTANT, offline): haath se likho -> rukte hi typed text (~0.3-0.5s). Pehle turant wala local recogniser (A-Z, a-z, 0-9, hindi akshar),
   shak ho to Google (Auto mode) ya Tesseract. Akshar-akshar likhne par shabd judta jaata hai; galat akshar ho to neeche aaye options par tap karke theek karein.
   Sabse achhi pehchan: bade, saaf, alag-alag akshar. Hindi me ek-ek akshar (क ख ग...) likhein; poore shabd ke liye Auto (internet) behtar hai.
 - Naya mobile design: neeche dock (कलम, मार्कर, मिटाओ, चुनो, आकार, लिखो, स्मार्ट...), upar rang/moti-patli, 'और' se sheet. Phone aada (landscape) karne par bada board
 - Image upload / camera photo / drag-drop / paste (TV par)
 - Stickers (ॐ 🛕 🪔 ✅ ❌ ...), Voice typing (sirf Chrome + internet)
 - Pages: add, duplicate, delete, next/prev; Backgrounds: White, Black, Green board, Cream, Grid, Ruled, Dots, Graph
 - Phone par TV ka live preview; kai phones ek saath; Draw Lock
 - TV par seedha likhna (Tools button), keyboard: Ctrl+Z/Y, Delete, arrows, +/-, F
 - Export PNG / PDF / Project: TV par seedha, YA phone ke "Page" tab me 📄PDF→Phone / 🖼PNG→Phone / 💾Project→Phone (Android TV me storage nahi hota, isliye file phone me aati hai: Save ya Share WhatsApp/Drive/Gmail). Auto-save reload par bacha rehta hai

Dhyan dein
 - Offline handwriting recognition saaf, bade akshar me behtar chalti hai (Tesseract ki seema).
 - Bina server ke (file seedha kholne par) sirf internet-mode (PeerJS) chalega, offline recognition nahi.

==== v4 NAYA ====
* "सब" (All) mode: Smart panel > Bhasha me "सब" chuniye. Hindi + English (CAPITAL/small) +
  ank (0-9) + maths chinh (+ - × ÷ = ( ) etc.) + swar/matra sab ek hi board par pehchane jaate hain.
  Ek hi line me mix likh sakte hain: "2+3=5", "2x3" -> "2×3", "HELLO", "नमस्ते".
  Capital/small ka faisla akshar ki ooonchai se hota hai (barabar = CAPITAL, chhota = small).
* Keyboard/voice se type kiya hua text ab Smart style (Hindi fancy style) me aata hai.
  Panel me "Type style": Auto / Plain / koi ek style.
* '=' ke do dandon ko ab ek chinh maana jaata hai; digits ke beech x -> ×, t -> +.

==== v5 NAYA: 🎓 गुरुजी (Teacher mode) ====
Phone me neeche dock me "🎓 गुरुजी" dabaiye.
* Sawaal likhiye ya "🎤 बोलकर पूछो" dabakar boliye (Chrome/Android; awaaz pehchaan ko internet chahiye).
* Guruji TV ke board par STEP-BY-STEP likhte hain (hara board, naye panne par) aur PHONE se bolkar samjhate hain.
* Bina internet ke (offline) hal hone wala ganit:
  - hisaab (BODMAS: ( ) ^ x ÷ + -), bhinn (1/2+1/3 LCM ke saath), vargmool, ghaat
  - sameekaran: 2x+5=17, 3x-7=2x+4, 2(x+3)=14, x^2-5x+6=0 (D, sutra, jaanch)
  - pratishat (20% of 450, 45 kitna % hai 60 ka), sadharan byaj
  - HCF/LCM, abhajya gunankhand, pahada (7 ka pahada)
  - kshetrafal/parimap: vritt, aayat, varg, tribhuj
  - bolkar bhi: "do jama teen", "twenty five plus ten", "x plus 5 equals 12"
* "🎯 अभ्यास सवाल" — Guruji naya milta-julta sawaal dete hain; bachcha phone par jawab likhe/bole,
  Guruji "shabash" ya samjha dete hain.
* Controls (neeche floating bar): 🔁 dobara bolo, ⏸ ruko, ⏭ agla step, ⏹ band.
  "कैसे चले" me "हर स्टेप पर ⏭" chuniye to teacher apni raftaar se padha sakte hain.
* Doosre vishay (vigyan, itihas, vyakaran…) ke liye AI jodiye: Guruji panel > "🤖 AI जोड़ें"
  - Claude (Anthropic API key), OpenAI/Groq/Gemini (OpenAI-compatible) ya Ollama (apne computer par, free/offline LAN).
  - Ollama: computer par  OLLAMA_ORIGINS=* OLLAMA_HOST=0.0.0.0 ollama serve  chalaiye,
    URL me  http://computer-ka-IP:11434  daaliye. (Page ko bhi local server (http) se kholiye.)
  - API key sirf us phone ke browser me save hoti hai. Bachchon ke phone me apni key mat daaliye.
* Files: smart_math.js (offline ganit engine), smart_teach.js (UI, AI, awaaz).

==== v6 NAYA: text ko pakadna / auto-arrange / board zoom ====
* Lamba ya copy-paste kiya text ab bikhra nahi aata: apne aap DIBBE me wrap hokar, pure board me FIT hokar
  aata hai (bahut lamba ho to agle pannon me baant diya jaata hai). Phone par Ctrl+V / long-press Paste
  ya "🔠 अरेंज" panel me "📋 क्लिपबोर्ड से चिपकाओ".
* Text ko 👆 चुनो se chhuiye -> chaaron taraf handles aate hain (TV aur phone ke mirror dono par):
  - kona (gola)  = pakadkar kheenchiye: text bada/chhota (doosre kone par tika rehta hai)
  - kinara (dandi) = chaudai badhaiye/ghataiye: text khud naye sire se line todta hai (reflow)
  - ⟳ upar wala = ghumaiye (15° par chipakta hai)
  - beech me pakadkar = idhar-udhar le jaiye
  - 2 ungli se = bada/chhota + ghumana
* "🔠 अरेंज" panel: A−/A+ (font), ⇤⇥ (chaudai), ◧▣◨ (left/beech/right), 🪄 pure pej me fit,
  ⬆⬇⬅➡ jagah badalna, ↵ agli line me, ⇢ bagal me, 🧹 poore panne ka text auto-arrange / barabar doori / beech me.
* Poore board ka ZOOM: kuch bhi chuna na ho to 2 ungli se pinch = zoom, 2 ungli khiskana = idhar-udhar dekhna
  (6x tak). Panel me 🔍＋ 🔍－ 🎯 chune hue par zoom ⟲ poora board. TV par mouse wheel se bhi.
  Zoom me likhna/mitana/chunna sab sahi jagah par hota hai.
* Files: smart_layout.js (naya UI), baaki core smart_board.html me.

==== v7 NAYA ====
* Mobile LANDSCAPE: opsan-patti ab board ke DAAYEN taraf seedhi patti me hai, isliye board bada dikhta hai.
* ⚡ Quick rail (phone): baayen kinare par chhota ⚡ tab. Dabaiye -> 🧽 mitao, ✋ khiskao (1 ungli se board
  ghumao), 🔍 paas, 🔎 door, ⟲ poora board, ↶ ↷ . ~4 second baad apne aap chhup jaata hai.
* Word jaisa text-edit mode:
  - kuch likhne/paste karne ke turant baad text apne aap chuna jaata hai (handles dikhte hain)
  - kalam/marker me kisi text ya chiz par ungli ~0.5 sec dabaakar rakhiye -> wahi chun jaati hai
  - chune hue text par DO BAAR tap -> text badalne ka box
  - dusre tool par jaate hi chayan hat jaata hai
* Guruji / lamba text ab upar ke status chip ke neeche se shuru hota hai (kat-ta nahi).

==== v8 NAYA ====
* Text ko DABAKAR PAKADKAR KHEENCHNA: kalam/marker me text par ungli ~0.5 sec dabaiye (chun jaata hai),
  ungli uthaye bina seedha kheenchiye -> text usi ungli ke saath chalta hai (drag & drop).
* Pakad ab ASAAN: text ke aas-paas ~1 cm tak chhuna bhi chalta hai; pehle se chuna hua text ke aas-paas se
  kheenchne par chayan nahi chhutta.
* Drag ke samay phone ke mirror ka refresh tez (~14 fps) hota hai, isliye chalta hua text saath dikhta hai.
* ✨ स्टाइल panel (nayi): likhe hue (plain) text ko baad me Smart/koi bhi style (Royal, Neon, Kesariya…)
  ya wapas Plain. "सिर्फ़ चुना हुआ" ya "पूरे पन्ने का टेक्स्ट". Lambe/paste kiye text par bhi chalta hai.
  Text chunte hi neeche ki patti me "✨ स्टाइल" button bhi aata hai.
