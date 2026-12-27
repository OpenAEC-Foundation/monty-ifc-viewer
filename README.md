# Monty IFC Viewer

Browserviewer voor gedeelde Speckle-modellen, met bouwvolgorde op basis van IFC/Revit Marks, selectie, filters, metingen en doorsneden.

- [Projectoverzicht en voorbeeldmodel](https://monty-ifc-viewer.open-aec.com/demo/)
- [Issues](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues)

## Ontwikkelen

Gebruik Node.js 22 en npm.

```sh
npm ci
npm run dev
```

De ontwikkelserver draait op `http://localhost:3052`. Open `/demo/` voor het projectoverzicht of `/demo/pr1` voor het voorbeeldmodel.

```sh
npm test
npm run build
```

Installeer de testbrowsers eenmalig. Met de ontwikkelserver actief controleren de browsertests credits, modellinks, vernieuwen, serverfouten, bouwvolgorde, filters en playback op het publieke voorbeeldmodel:

```sh
npx playwright install chromium firefox
MONTY_BASE_URL=http://127.0.0.1:3052 npm run test:browser
MONTY_BASE_URL=http://127.0.0.1:3052 MONTY_BROWSER=firefox npm run test:browser
```

`npm run test:deployment` controleert de live website op routes, assettypen en cachebeleid. Gebruik `MONTY_BASE_URL` om een andere deployment te controleren.

De Chromium-test gebruikt standaard de Playwright-browser. Met `CHROME_PATH=/pad/naar/chrome` kan een eigen Chromium/Chrome-installatie worden gebruikt. De browsertests hebben netwerktoegang tot het publieke Speckle-voorbeeld nodig; de unit-tests werken zonder die server.

## Modellen openen

Deze branch (`main`) laadt modellen van een Speckle-server. Een project moet openbaar toegankelijk zijn; privéprojecten en rechtstreeks lokale IFC-bestanden openen worden hier niet ondersteund.

- Hele project: `/?project=PROJECT_ID`
- Specifiek model: `/?project=PROJECT_ID&model=MODEL_ID`
- Bestaande links met een branchnaam: `/?project=PROJECT_ID&model=MODELNAAM`
- Specifiek object: `/?project=PROJECT_ID&object=OBJECT_ID`
- Gedeelde Speckle-link: `/?url=` gevolgd door de URL-gecodeerde `https://speckle.example.com/projects/PROJECT_ID/models/MODEL_ID`
- Een vastgelegde versie: gebruik `MODEL_ID@VERSION_ID` in de modellink.

Standaard wordt `https://speckle.open-aec.com` gebruikt. `?server=https://speckle.example.com` kiest een andere server; anders bepaalt een volledige `?url=`-link de server. Alleen HTTPS zonder gebruikersnaam of wachtwoord wordt geaccepteerd. Linkparameters blijven bewaard bij vernieuwen en delen.

De klant/projectroutes staan in `src/landing/projects-config.ts`. Zie [Speckle en deployment](deploy/speckle/README.md) voor de inrichting van het huidige voorbeeld en de server.

## Web en desktop zijn aparte ontwikkellijnen

| Branch | Implementatie | Bestanden |
| --- | --- | --- |
| `main` | Vite/TypeScript met `@speckle/viewer` | Modellen via Speckle |
| `release/desktop` | Tauri/Solid.js met `web-ifc` | Lokale IFC-bestanden |

[PR #20](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/pull/20) voegt de SuperCloud-koppeling toe op de desktoplijn. Release-, signing- en installerwijzigingen horen op die lijn thuis. Zie [issuebeoordeling](docs/issue-triage.md) voor de verdeling en openstaande verificatie.

## Licentie

LGPL-3.0-only, overeenkomstig de bestaande licentietekst op `release/desktop`. Dezelfde tekst is verdeeld over [LICENSE.md](LICENSE.md) (LGPL v3) en [COPYING](COPYING) (bijbehorende GPL v3). Afhankelijkheden behouden hun eigen licenties.

## Ontwikkelaars en credits

Gemaakt door [Piet Mol](https://github.com/piyton), onderdeel van de [OpenAEC Foundation](https://github.com/OpenAEC-Foundation).

Met bijdragen van [Maarten Vroegindeweij](https://github.com/DutchSailor), [John Heikens](https://github.com/JohnHeikens), [Mojtaba Karimi](https://github.com/mojtabakarimi), [boazeggs](https://github.com/boazeggs), [Caspar](https://github.com/Caspar97) en [Dammis987](https://github.com/Dammis987). Zie ook [alle bijdragers](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/graphs/contributors).

De knop **Over Monty en credits** in het projectoverzicht en de viewer toont deze credits ook in de applicatie. Dank aan de makers van Speckle Viewer (Apache-2.0), Three.js (MIT), Vite (MIT) en TypeScript (Apache-2.0).
