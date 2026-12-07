# Issuebeoordeling — 7 december 2026

Bijgewerkt na de inventarisatie van 12 november: alle 17 huidige open issues, inclusief reacties, en beide open PR’s (#20 en #23) opnieuw bekeken. Na `git fetch --prune` staat `main` nog op `6bea1bf` en `release/desktop` op `d920bbd`. De meest recente wijzigingen staan op aparte werkplekbranches. Dit document maakt onderscheid tussen geïmplementeerde webverbeteringen en nog openstaande desktop-/platformeisen.

## Eerst oppakken: laden en foutmeldingen

- [#2 Website werkt niet](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/2) en [#3 Voorbeeldmodellen laden niet](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/3): de catalogus gebruikt inmiddels één nieuw, openbaar voorbeeld in plaats van de oude NAS-projecten. De huidige GraphQL-endpoint geeft voor dit voorbeeld een object terug. Dit bewijst nog niet dat de historische browsermeldingen volledig zijn opgelost.
- De laadcode op `main` zocht een model-ID uit `/projects/…/models/…` op als branchnaam. Hersteld in deze wijziging: model-ID via de model-API, behoud van branchnaamlinks en ondersteuning voor `MODEL_ID@VERSION_ID`.
- Hersteld in deze wijziging: GraphQL-fouten en ontbrekende toegang worden zichtbaar gemeld; netwerkverzoeken hebben een timeout. Projecten met meer dan één pagina branches worden volledig opgehaald.
- Hersteld in deze wijziging: `?project`, `?model`, `?url` en serverkeuze blijven in de adresbalk, zodat vernieuwen en delen dezelfde invoer behouden.
- Afsluiten van #2/#3 vraagt nog een controle van de gedeployde wijziging in de gemelde browsers, waaronder Firefox en Brave, en vergelijking met de oorspronkelijke foutbeelden.

## Beoordeling per issue

| Issue | Bevinding | Concrete vervolgstap |
| --- | --- | --- |
| [#1 Weergave, prestaties en openingen](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/1) | Meerdere afzonderlijke problemen; de oorspronkelijke IFC-bestanden en 8 GB-reproductie ontbreken in de checkout. | Reproduceer met dezelfde modellen; meet serverconversie, download, opbouw van de viewer en geheugen apart. Controleer openingen in bron, conversie en rendering voordat de engine wordt gewijzigd. |
| [#2 Website werkt niet](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/2) | Deployment- en assetcontroles bestaan al; lokale laadverbeteringen hierboven. | Browserreproductie en deploymentcontrole. |
| [#3 Voorbeeldmodellen laden niet](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/3) | Huidige catalogus en server verwijzen naar één bereikbaar voorbeeld; oude melding noemt drie modellen. | Actuele demo testen in Firefox en Brave; oorspronkelijke fout vergelijken. |
| [#4 Apple Silicon start niet](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/4) | Desktopissue. Reactie op #11 meldt latere Developer ID-signing en notarization. | Download van de actuele DMG installeren op Apple Silicon en Gatekeeper/start controleren. Signing alleen bewijst geen werkende app. |
| [#5 Frappe-hosting](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/5) | Issue beschrijft vooral de Speckle-lijn. Desktop heeft inmiddels lokale IFC-verwerking. | Bouw voort op PR #20; bepaal welke branch de platformbundel levert. Geen tweede lokale IFC-engine op `main` bouwen zonder productbesluit. |
| [#6 Lokaal IFC laden](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/6) | Aanwezig op desktoplijn met `web-ifc`, afwezig op `main`. Dit is geen bewijs dat de gevraagde worker en metingen gereed zijn. | Desktop/platformroute testen zonder Speckle, inclusief WASM, worker, tijd en geheugen. |
| [#7 Licentie](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/7) | `main` miste README en licentie; desktop heeft al LGPL v3 plus GPL-tekst. | Bestaande tekst overgenomen in LICENSE.md (LGPL) en COPYING (GPL), metadata en README gelijkgetrokken. GitHub-herkenning na push controleren. |
| [#8 Onderzoeksvereisten](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/8) | Verzamelissue; meerdere functies bestaan op `main`, maar niet alle acceptatie-eisen zijn aangetoond. | Functies per branch met bewijs afvinken; prestaties, IFC-entiteiten, hoeveelheden en touch eerst verifiëren. |
| [#9 Ecosysteembereidheid](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/9) | Brede tracker met deels historische bron-audit. Web, desktop en platform hebben verschillende grenzen. | Capabilitymatrix per branch/release; DLL/API/MCP/AWS apart afbakenen en daadwerkelijk testen. |
| [#10 Jaar.week-versies](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/10) | `main` is 0.1.0, desktop 1.0.2; nieuwste release is v1.0.2. | Eén versiescript op desktoplijn voor npm, Cargo en Tauri, met ISO-weektests en releaseworkflow. Niet alleen de webpackage verhogen. |
| [#11 Signing](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/11) | Reactie meldt gepubliceerde macOS- en Linux-signatures; issue blijft terecht open voor afdwinging in workflow. | Desktopreleaseworkflow controleren, interne binaries/updatermetadata apart verifiëren, controles publicatie laten blokkeren. |
| [#12 Docker](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/12) | Gaat om de grafische Linux-desktopapp, niet om een statische webserver. | Blueprint-template beoordelen en aansluiten op gebouwde desktoprelease; stream, niet-rootgebruiker, gezondheid, signing en volumes testen. |
| [#13 Docs en assistent](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/13) | PR #20 bevat hostintegratie; PR #23 voegt directe Speckle-projectlinks toe op feat/werkplek-speckle. Dekking van alle issue-eisen moet per branch worden vastgesteld. | PR gericht beoordelen en acceptatiecriteria testen, inclusief foutafhandeling en sandbox. |
| [#14 Goedgekeurd logo](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/14) | Webbron en generator aanwezig via #15/#16; desktop heeft #17/#18 en release v1.0.2. | Bestaande assets en draaiende pakketten controleren; geen nieuw logo genereren. Sluiten vereist geïnstalleerd bewijs. |
| [#19 Platformbouw](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/19) | PR #20 bestaat; reactie meldt integratie in bench met commitpin, nog zonder release-tag. | PR testen/integreren, desktop na web-ifc-update controleren en daarna release-tag koppelen. |
| [#22 Ontwikkelaarscredits](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/22) | Credits toegevoegd aan projectoverzicht, viewer en README; Piet Mol en alle huidige GitHub-bijdragers genoemd, plus de gebruikte open-sourceprojecten. | Dialoog controleren op toetsenbordbediening, smalle schermen en donker thema. |
| [#21 BCF](https://github.com/OpenAEC-Foundation/monty-ifc-viewer/issues/21) | Nieuwe workflow, afhankelijk van stabiele mapping van IFC GlobalId naar viewerobject. | Na laadblokkades starten: BCF-versie/mapping kiezen, viewpoint-roundtrip met onafhankelijke app bewijzen. |

## Aanbevolen volgorde

1. Deze laadverbeteringen en documentatie op `main` valideren en integreren.
2. PR #20 beoordelen op de desktoplijn; lokale IFC-route en desktopregressies testen.
3. Desktopversies en signing als één afgebakende releaseverbetering aanpakken (#4/#10/#11).
4. Daarna Dockerdistributie en gemeten modelprestaties; vervolgens BCF.

Issues worden pas gesloten wanneer hun eigen acceptatiecriteria zijn geverifieerd. Het ingelogde account heeft geen schrijfrechten op de oorspronkelijke repository. Daarom worden deze wijzigingen op een fork gepusht en via een pull request aangeboden. Integratie in `main` activeert de bestaande deploymentworkflow; een push op de fork werkt de officiële website niet bij.

## Verificatie van 12 november 2026 (historisch)

- 15 unit-/regressietests geslaagd, inclusief de bestaande bouwvolgordetests.
- Strikte TypeScript-controle en Vite-productiebuild geslaagd.
- De nieuwe resolver op de echte Speckle-server gecontroleerd voor project, model-ID, vaste versie en branchnaam. Alle vier geven het verwachte voorbeeldobject terug.
- Beide bestaande HTTP-deploymenttests slagen op de huidige live website. Dit controleert de bestaande deployment, niet de nog lokale code.
- Geen browserrenderingcontrole in Firefox/Brave of installatiecontrole op desktop uitgevoerd in deze ronde.
- De lokale schijf liep vol bij `npm ci`; afhankelijkheden zijn voor de controles tijdelijk in geheugenopslag geïnstalleerd. De bestaande lockfile rapporteert 19 afhankelijkheidskwetsbaarheden (7 moderate, 12 high). Die vragen een aparte, geteste dependency-update.

## Aanvullende implementatie op 7 december 2026

- De ontwikkelserver serveert `/?url=…` expliciet als `index.html`; anders behandelt Vite de `url`-query als bestandsimport en geeft de navigatie 403.
- De bouwvolgorde gebruikt een Set voor al bekende ongemarkeerde objecten. Dit voorkomt de kwadratische zoekactie bij het aanvullen van de lijst. Dit bewijst niet dat het volledige 8 GB-prestatieprobleem van #1 is opgelost.
- De browserregressies gebruiken geïnstalleerde Playwright Chromium/Firefox-versies en controleren modellinks, vernieuwen, zichtbare serverfouten, credits en de bestaande bouwvolgordefuncties.
- De lokale schijfruimte is hersteld; een gewone `npm ci` slaagt. De bestaande lockfile meldt nu 19 kwetsbaarheden (5 moderate, 14 high); er is geen ongeteste dependency-upgrade toegepast.

## Actuele verificatie

- `npm test`: 15 tests geslaagd.
- `npm run build`: strikte TypeScript-controle en productiebuild geslaagd.
- `npm run test:deployment`: beide HTTP-tests op de bestaande officiële deployment geslaagd; de forkpush deployt deze wijzigingen daar niet.
- `MONTY_BROWSER=firefox npm run test:browser`: geslaagd op Playwright Firefox 146.0.1. Modellinks, vaste versie, vernieuwen, GraphQL-foutmelding, credits, 386 fases, 388 gemarkeerde elementen, filters en playback gecontroleerd zonder JavaScript-fouten.
- Credits visueel gecontroleerd in donker thema; automatische controle op 390 px breedte en toetsenbordfocus geslaagd. Geen Brave- of geïnstalleerde desktopcontrole uitgevoerd.
- `npm run test:browser`: dezelfde volledige controle geslaagd op Playwright Chromium 145.0.7632.6, zonder JavaScript-fouten. Chromium is geen onafhankelijke Brave-controle.
