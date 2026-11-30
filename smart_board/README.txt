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
