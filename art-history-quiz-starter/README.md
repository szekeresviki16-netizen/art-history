# Művészettörténet Kvíz (web)
Egyszerű, bővíthető kvíz középiskolásoknak.

## Helyi futtatás
1) Telepítsd a Node.js-t (LTS).
2) Parancssorban:
```bash
npm install
npm run dev
```
A futó címet a Vite kiírja (általában http://localhost:5173).

## Deploy Vercelre (ajánlott)
1) Hozz létre egy GitHub repót és töltsd fel ezt a mappát.
2) Lépj a https://vercel.com oldalra, és importáld a repót.
3) Build parancs: `npm run build` | Output: `dist`
4) Deploy után kapsz egy linket, amit a diákok azonnal használhatnak.

## Kérdésbank szerkesztés
Az appban a jobb felső sarokban a „Kérdésbank kezelése” gombbal lehet JSON-t importálni/exportálni. A böngésző helyben (localStorage) tárolja.
