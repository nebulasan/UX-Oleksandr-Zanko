# SmartEnergy — Implementovaný prototyp (3. odovzdávka)

Interaktívny webový prototyp aplikácie **SmartEnergy** na monitorovanie domácej spotreby elektrickej energie, implementovaný v HTML, CSS a Reacte (TypeScript + Vite) na základe digitálneho prototypu z Figma projektu (`UX2-Oleksandr-Zanko`). Aplikácia využíva simulované lokálne dáta bez potreby databázy alebo backendu.

---

## 1. Návod na inštaláciu a spustenie projektu

### Inštalácia a spustenie
```bash
# 1. Prejdite do priečinka projektu
cd smart-energy

# 2. Nainštalujte závislosti
npm install

# 3. Spustite vývojový server
npm run dev
```

### Produkčný build a náhľad
```bash
npm run build
npm run preview
```

---

## 2. Videoprezentácia finálneho prototypu

- **Odkaz na YouTube video:**`(https://youtu.be/OCq7AjxI7gs)`

## 3. Reflexia výsledku a najdôležitejších zmien oproti digitálnemu prototypu

Pri prenose digitálneho prototypu z Figmy do webovej aplikácie v Reacte + TypeScripte sa pôvodné statické obrazovky s pevnou šírkou (`1280 × 820 px`) prepracovali na responzívne rozloženie pomocou CSS Grid/Flexbox, centralizované dizajnové tokeny (`src/styles/tokens.css`) a modulárne komponenty s reálnym lokálnym stavom (okamžitý prepočet spotreby, nákladov, limitov a upozornení). Oproti statickému prototypu pribudli aj kľúčové interakcie, ktoré v reálnom používaní zvyšujú prehľadnosť a ovládateľnosť:
- **Zjednotený dizajn a svetlý/tmavý režim:** Všetky tlačidlá, prepínače `ON/OFF` a ikony zatvárania používajú jednotný vizuálny štýl a plynulé animácie pri otváraní aj zatváraní prvkov (`prefers-reduced-motion` kompatibilné), doplnené o prepínač témy (*Light / Dark / System*).
- **Kontextové rozbaľovacie panely namiesto zbytočného prepínania obrazoviek:** Kliknutím na ľubovoľný stĺpec grafu sa priamo v rozložení plynulo rozbalí detail dennej spotreby (vrátane rozpadu po zariadeniach a vyznačenia výpadku dát); rovnakým spôsobom sa dajú priamo v zozname upravovať existujúce zariadenia (názov, výkon, ikona, miestnosť, limity v kWh/€ aj vymazanie).
- **Kompletné hlavné aj problémové scenáre (PP01–PP05) so simulátorom v *Help*:** Implementované boli nielen hlavné scenáre (prvé spustenie s `0,00 kW` a *Init* oknom, zbalené/rozbalené menu, detail upozornenia na vysokú spotrebu, nastavenie limitu v kWh aj v € s živým prepočtom), ale aj oba problémové scenáre výpadku spojenia **PP04** (karta *No connection* + obrazovka riešenia) a **PP04 Alt** (modálne okno po krokoch) s vyznačenou medzerou v grafe.

### Ktoré pôvodné rozhodnutie sa ukázalo ako nesprávne
- **Statické absolútne rozloženie obrazoviek a duplicitné stavy menu:** V digitálnom prototype boli obrazovky navrhnuté len pre desktop `1280 px` s oddelenými kópiami pre zbalené a rozbalené menu. Pri implementácii sa ukázalo, že takýto prístup zlyháva na mobilných obrazovkách a pri dlhšom zozname zariadení odtláča spodné tlačidlo *Notifications* mimo obrazovku. Preto bolo rozloženie nahradené responzívnou mriežkou, ukotveným bočným panelom (`position: sticky`) na desktope a výsuvným menu (drawer) na mobile.
- **Nejednotné ovládacie prvky a chýbajúca validácia formulárov:** V pôvodnom návrhu sa miešali podčiarknuté textové odkazy s rôzne vysokými tlačidlami a chýbali validačné stavy vo formulároch (*Add new device*, *Add room*, *Account*). V implementácii sa všetky akčné prvky zjednotili do jedného systému tlačidiel a formuláre dostali prístupnú validáciu (`aria-invalid`, `aria-describedby`, `<dialog>` s klávesnicou).
- **Príliš izolované zadávanie a úprava zariadení:** Pri reálnom používaní sa ukázalo, že možnosť nastaviť len názov a výkon nestačí — pribudla voliteľná konfigurácia ikony, miestnosti a individuálnych limitov (kWh/€) pri pridávaní, ako aj priama úprava existujúcich zariadení bez nutnosti prechádzať na samostatnú stránku.

### Ktorý problém zostal nevyriešený
- **Automatizácia a časové plány:** Aplikácia upozorní na prekročenie celkového aj individuálnych limitov (kWh aj €), ale zatiaľ neobsahuje automatické vypínanie spotrebičov ani plánovač podľa hodín dňa.

### Čo by som testoval alebo zmenil v ďalšej iterácii
- **Používateľské testovanie na mobilnom zariadení** so zameraním na zrozumiteľnosť oboch variantov obnovy spojenia (**PP04** karta + samostatná obrazovka vs. **PP04 Alt** krokové modálne okno) a čitateľnosť vyznačenej medzery v grafe na menšom displeji.
- **Perzistentné ukladanie stavu** (zariadenia, miestnosti, limity, história výpadkov) do `localStorage` alebo backendu a doplnenie pravidiel automatického vypínania spotrebičov pri prekročení limitu.

---

## 4. Deklarácia použitia generatívnej AI

- **Použitie AI:** Áno
- **Nástroje:** Antigravity (AI asistent s napojením na Figma MCP server)
- **Účely:** Testovanie, pomoc pri implementácii niektorých funkcií
- **Kritické posúdenie:** Počas implementácie AI pôvodne vložila na obrazovku *New device* dodatočné tlačidlo *Preview connection error* navyše oproti Figma dizajnu a pri dokončení párovania senzora spôsobila v React `StrictMode` duplicitné pridanie senzora. Dodatočné tlačidlo bolo z obrazovky *New device* odstránené, aby rozhranie verne zodpovedalo návrhu, a aktualizácia stavu pri pripojení senzora bola opravená.
