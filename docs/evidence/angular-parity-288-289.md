# Evidencia de paridad Angular — #288/#289

- Referencia legada: `4804ddf99d1b17175510335dac7221f82d49fb59`.
- Resolución comparada: `1280×900`, portada → mapa, sin red externa.
- Capturas locales: `/tmp/multiplo-legacy-map-stable.png` y `/tmp/multiplo-angular-map-stable.png`.
- SHA-256 de ambas capturas estables: `d0931da860eae181ecb848cc02428382794ada767c45a6778887d56eb3f39133`.
- Reutilización de controles: `tests/angular-shared-controls.test.js` verifica los seis componentes compartidos, el marco común y las tres entradas de mundo.
- Recorridos reales ya ejecutados contra `http://127.0.0.1:4210`: arrastre táctil y cancelación/scroll/audio; Trío ES/EN/PT; Manzana ES/EN/PT en recorrido final; los recorridos validan corrección, reintento, continuidad, audio y marco estable.
- Staging LAN verificado en `http://192.168.0.194:8101/`: smoke táctil completo y Ruedas/Trío ES mediante controles visibles. Artefacto `eedde17fb4e2c7c747c938493caa5c2eb3b8f793095b822ac61ddc2fc36f44e2`; rollback conservado en `webroot-62b2d020` e imagen `multiplo-staging:4804ddf99d1b17175510335dac7221f82d49fb59`.

Las capturas no se incorporan al artefacto de producción; el hash permite reproducir la comparación sin convertir evidencia de QA en recursos de la aplicación.
