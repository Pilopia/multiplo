# Apply evidence — Request #58

Fecha de ejecución: 2026-12-11. Worktree: `request-58-01-base-i18n-contrato-claves-y-validacio`.
La identidad SHA inmutable del candidato la establecerá la consolidación posterior;
esta evidencia no usa una versión publicada.

## Implementación

- Una sola base: `js/i18n-contract.js`; inventario derivado en
  `js/i18n-inventory.js`; integración mínima en `js/app.js`.
- Modelo tipado con `key`, `locale`, `text`, `context`, `parameters` y
  `audio_id` opcional.
- Locales autorizados `es-419`, `pt-BR`, `en-US`; alias `es → es-419`.
  Solo `es-419` está completo/habilitado en este Change.
- Inventario de superficies presentes: aventura, adultos, PWA, accesibilidad,
  errores y offline. Futuro excluido: selector de idioma, portal familiar,
  traducción masiva, mundos y audios no aprobados.
- Se conserva el enlace exacto `https://pilopia.com/familias/`, `language: es`,
  `<html lang="es">`, el manifest y `audioFallback`; no se crean audios ni
  transporte MP3/TSV.

## Comandos y resultados

| Comando | Resultado |
|---|---|
| `node --test tests/i18n-contract.test.js tests/i18n-contract-e2e.test.js` | PASS, 7/7, exit 0 |
| `npm test` | PASS, 207 aprobadas, 34 omitidas, 0 fallos, exit 0 |
| `npm run test:unit` | PASS, 106 pruebas, 0 fallos, exit 0 |
| `npm run test:e2e` | PASS, 36 pruebas, 0 fallos, exit 0 |

Las pruebas usan fixtures sintéticos, almacenamiento en memoria, mocks y
servidores/interceptores locales. No se navegaron sitios públicos, no se
enviaron datos infantiles reales y no se ejecutó despliegue.

## Alcance y secuencia

La secuencia FIFO queda documentada como `#53 → #58 → #59 → #62 → #67 → #68`;
`#53` no se reabre y `#11` permanece disabled. Los archivos modificados se
limitan al contrato, inventario, fixtures, pruebas, documentación de contrato,
la integración mínima en `app.js`, `package.json` y los artefactos de este Change.
No hay cambios en Pages, DNS, proxy, base path, API, workflows, SQL, otros
repositorios, mini me ni despliegue.

## Estado de entrega

El único PR del Change queda preparado para la coordinación posterior. Apply no
declara Verify, merge ni despliegue; la evidencia debe ligarse al SHA inmutable
del candidato cuando exista.

