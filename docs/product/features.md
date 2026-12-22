# Fonctionnalités

Ce que l'app sait faire aujourd'hui.

| ID | Fonctionnalité | Depuis | Stories | Code |
| --- | --- | --- | --- | --- |
| F-001 | Architecture à pilotes, interface guidée par les capacités | 0.2.0 | US-101 | [`src/core/device`](../../src/core/device) |
| F-002 | Souris Scyrox, ATK et autres modèles Compx | 0.2.0 | US-101 | [`src/drivers`](../../src/drivers) |
| F-003 | Connexion, reconnexion automatique, gestion de la veille | 0.2.0 | US-102, US-103, US-104 | [`store.js`](../../src/core/device/store.js) |
| F-004 | Souris de démonstration | 0.2.0 | US-105 | [`demo`](../../src/drivers/demo) |
| F-005 | Attribution des boutons | 0.2.0 | US-301 | [`ButtonsSection.vue`](../../src/views/sections/ButtonsSection.vue) |
| F-006 | Niveaux de DPI | 0.2.0 | US-201 | [`DpiPanel.vue`](../../src/views/sections/performance/DpiPanel.vue) |
| F-007 | Taux de rapport et capteur | 0.2.0 | US-202, US-203 | [`PerformanceSection.vue`](../../src/views/sections/PerformanceSection.vue) |
| F-008 | Veille et anti-rebond | 0.2.0 | US-204 | [`SettingsSection.vue`](../../src/views/sections/SettingsSection.vue) |
| F-009 | Vue d'ensemble et restauration des boutons | 0.3.0 | US-302 | [`OverviewSection.vue`](../../src/views/sections/OverviewSection.vue) |
| F-010 | Profils embarqués, enregistrés, exportés, renommés | 0.3.0 | US-401, US-402, US-403, US-406 | [`profiles.js`](../../src/core/device/profiles.js) |
| F-011 | Thème clair ou sombre, français et anglais | 0.2.0 | US-701 | [`i18n`](../../src/i18n), [`theme.js`](../../src/core/theme.js) |
| F-012 | Mesure du taux de rapport réel | 0.4.0 | US-503 | [`pollingMeter.js`](../../src/core/pollingMeter.js) |
| F-013 | Testeur de clics | 0.4.0 | US-503 | [`ClickTester.vue`](../../src/views/sections/settings/ClickTester.vue) |
| F-014 | Photos par modèle et coloris | 0.4.0 | US-603 | [`catalog.js`](../../src/drivers/catalog.js) |
| F-015 | Assistant de mise à jour du firmware | 0.4.0 | US-601, US-602 | [`firmwareFlow.js`](../../src/core/firmwareFlow.js) |
| F-016 | Annuler et rétablir | 0.5.0 | US-205 | [`history.js`](../../src/core/history.js) |
| F-017 | Raccourcis clavier | 0.5.0 | US-206 | [`shortcuts.js`](../../src/core/shortcuts.js) |
| F-018 | Calculateur de visée et conversion entre jeux | 0.5.0 | US-501, US-502 | [`sensitivity.js`](../../src/core/sensitivity.js) |
| F-019 | App installable, utilisable hors ligne | 0.5.0 | US-702 | [`sw.js`](../../public/sw.js) |
| F-020 | Rapport de diagnostic | 0.5.0 | US-106 | [`store.js`](../../src/core/device/store.js) |
| F-021 | Partage d'un profil par lien | 0.5.0 | US-404 | [`profiles.js`](../../src/core/device/profiles.js) |
| F-022 | Alerte de batterie faible | 0.5.0 | US-604 | [`batteryAlert.js`](../../src/core/batteryAlert.js) |
| F-023 | Nouveautés et numéro de version | 0.6.0 | US-704 | [`changelog.js`](../../src/core/changelog.js) |
| F-024 | Aperçu des changements d'un profil | 0.6.0 | US-407 | [`changes.js`](../../src/views/sections/profiles/changes.js) |
