# Cuentas sintéticas de prueba en Staging (`pilopia_staging`)

Este documento registra las cuentas sintéticas persistentes disponibles en el ambiente de staging de `pilopia-api` (`http://192.168.0.194:8104`, base de datos `pilopia_staging`) para pruebas E2E reales de Múltiplo (`http://192.168.0.194:8101`) e integraciones de identidad, sincronización y métricas agregadas.

> [!IMPORTANT]
> Nunca escribas contraseñas en texto plano en el repositorio, en OpenSpec ni en logs. Las credenciales se almacenan exclusivamente como **GitHub Secrets** en `Pilopia/multiplo`.

## Cuentas sintéticas disponibles

| Tipo | Usuario (`username`) | Rol / Contexto | `adultSubject` | `groupId` | `profileId` |
|---|---|---|---|---|---|
| Familia (`family`) | `staging_familia` | Titular familiar sintético | `staging-familia-owner-001` | `b9624233-b6a2-4002-a50e-e9dd438c0e87` | `4540088d-584d-4903-8f2a-7bdfd495ef9f` |
| Colegio (`school`) | `staging_colegio` | Docente escolar sintético | `staging-colegio-teacher-001` | `061fb188-32d5-4546-8419-010829b0dc53` | `025c3261-2e2f-4bf2-9c57-c5040311e2bd` |

## GitHub Secrets configurados en `Pilopia/multiplo`

Para ejecutar pruebas E2E en staging (`e2e-staging`) desde GitHub Actions o Playwright contra `http://192.168.0.194:8101` y `http://192.168.0.194:8104`, usa estos cuatro secrets:

- `MULTIPLO_STAGING_FAMILY_USER` (`staging_familia`)
- `MULTIPLO_STAGING_FAMILY_PASS`
- `MULTIPLO_STAGING_SCHOOL_USER` (`staging_colegio`)
- `MULTIPLO_STAGING_SCHOOL_PASS`

## Reglas de uso

1. **Solo datos sintéticos:** Estas cuentas están aisladas en `pilopia_staging` y no representan menores ni usuarios reales.
2. **Validación local vs. staging:** En pruebas unitarias y de PR locales se mantienen mocks y Wrangler `--local`; en el job `e2e-staging` posterior al merge a `main` se pueden consumir estos secrets contra el contenedor de staging en LAN (`192.168.0.194`).
3. **Prerequisito de autenticación infantil en `pilopia-api-staging`:** Las rutas `/api/v1/auth/child` en `192.168.0.194:8104` requieren `PILOPIA_SECURITY_ENABLED=true` en la configuración del servicio de staging cuando se prueben flujos autenticados reales.
