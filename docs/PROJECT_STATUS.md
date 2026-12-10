# Projectstatus

**Bijgewerkt:** 10-12-2026
**Huidige fase:** Fase 0 — Discovery en ontwerp: **afgerond en goedgekeurd door de PO (10-12-2026)**, met toevoeging verhuisplanning (B-25).
**Volgende fase:** Fase 1 — Klikbaar prototype in de echte app-structuur. Plan wordt eerst voorgelegd; bouwen pas na akkoord op dat plan.

## Afgerond

- Ontwikkelcontext geïnventariseerd: GitHub-toegang werkt; Family Planner gevonden (`matthijsve1997/family-planner`, privé) en alleen gelezen; browser- en webonderzoek beschikbaar.
- Family Planner geïnspecteerd: wat echt gebouwd is en wat herbruikbaar is (TECHNICAL_ARCHITECTURE §1).
- Concurrentieonderzoek: PLOTT, MijnVerbouwPlanner, RenoTasker, Bouwctrl, RenovMate, Tynko + Dé Opleverapp, HomeZada (COMPETITOR_ANALYSIS).
- Productspecificatie, gebruikersreizen, informatiearchitectuur, UX-concept met wireframes.
- Technische architectuur, datamodel, planningsengine, Gantt-strategie, AI-architectuur, beveiliging.
- Backlog met acceptatiecriteria en roadmap.

## Wat niet geverifieerd kon worden

- Geen van de concurrerende apps is hands-on gebruikt (geen accounts aangemaakt); bevindingen komen uit openbare pagina's, helpcentra, release notes en app-stores, met labels [D]/[M]/[A].
- Tynko: alleen de Google Play-vermelding; klein Pools product.
- AI-prijzen komen uit de Anthropic-documentatie (cache 03-11-2026) en FP (06-11-2026); opnieuw controleren bij Fase 5.
- SVAR React Gantt: licentie-indeling MIT/PRO van de prijspagina; compatibiliteit met React 19/Next 16 volgt uit de spike.
- Supabase Free-limiet van 2 projecten: van supabase.com/pricing. De PO regelt het project zelf (O2).

## Belangrijkste besluiten (voorgesteld)

B-05 één activiteitenmodel · B-07 engine schuift alleen vooruit en verplaatst vaste datums nooit stil · B-09/B-10 AI stelt voor via opgeslagen voorstellen, geen schrijf-tools · B-13 Gantt-component alleen voor weergave · B-21 engine vroeg, inkoop/keuzes vóór AI. Volledig: [DECISIONS.md](DECISIONS.md).

## Open punten

~~O1~~ beantwoord: oplevering al geweest, opleverpunten blijven in Fase 6 · ~~O2~~ beantwoord: PO regelt het Supabase-project vóór Fase 2 · O3 privé repo akkoord: PO maakt een lege repo `home-planner` aan, Claude zet de documenten erin · ~~O4~~ beantwoord: inkoop en keuzes vóór AI · O5 tabbalk · O6 inlogmail · O7 AI-gesprekken bewaren. Details en advies in [DECISIONS.md §3](DECISIONS.md).

## Aanbevolen volgende acties

1. Fase 1-plan voorleggen (scope, AC, Gantt-spike) en akkoord afwachten.
2. Open kleine punten O5–O7 beslissen tijdens/na het prototype.
3. Optioneel: PLOTT en MijnVerbouwPlanner 15 minuten zelf proberen voor UX-indrukken.

## Locatie documenten

Privé repository `matthijsve1997/home-planner` (zodra aangemaakt); tot dan de projectbestanden `home-planner/`.
