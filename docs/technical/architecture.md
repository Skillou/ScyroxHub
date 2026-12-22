# Architecture

Application Vue 3 sans serveur. L'interface ne connaît aucune marque : elle lit les capacités
déclarées par un pilote et lui demande d'appliquer des modifications.

```mermaid
flowchart LR
  UI[Écrans Vue] -->|setSetting| Store[store.js]
  Store -->|apply path, value| Session[Pilote]
  Session --> Proto[Protocole Compx]
  Proto --> HID[HidTransport]
  HID <-->|WebHID| Mouse[(Souris)]
  Session -->|info, capacités, config, état| Store
  Store --> UI
  Registry[registry.js] -->|choix selon VID, PID, usage page| Session
```

## Écriture d'un réglage

```mermaid
sequenceDiagram
  participant E as Écran
  participant S as Store
  participant P as Pilote
  participant M as Souris
  E->>S: setSetting("debounce", 4)
  S->>E: valeur affichée tout de suite
  S->>P: apply("debounce", 4)
  P->>M: écriture en mémoire
  alt réussite
    M-->>P: accusé de réception
    S->>S: ajout à l'historique
  else échec
    S->>E: ancienne valeur restaurée, message d'erreur
  end
```

## Dossiers

| Dossier | Rôle |
| --- | --- |
| `src/core` | Logique sans interface : connexion, store, profils, historique, calculs |
| `src/drivers` | Un pilote par marque ou protocole ([guide](../../src/drivers/README.md)) |
| `src/ui` | Composants réutilisables |
| `src/views` | Écrans |
| `src/i18n` | Textes français et anglais |
| `scripts` | Outils de documentation et de release |
| `tests` | Tests unitaires Vitest |

## Décisions

- [ADR-0001 · Des pilotes et des capacités](adr/0001-pilotes-et-capacites.md)
- [ADR-0002 · WebHID, sans serveur](adr/0002-webhid-sans-serveur.md)
- [ADR-0003 · Firmware confié à l'outil officiel](adr/0003-firmware-par-l-outil-officiel.md)
