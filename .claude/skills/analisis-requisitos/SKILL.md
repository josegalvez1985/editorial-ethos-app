---
name: analisis-requisitos
description: Convertir un pedido de Jose en requisitos, criterios de aceptación verificables y un plan de tareas por agente antes de implementar. Usar ante pedidos nuevos o ambiguos, cambios que tocan varias pantallas o el .sql y el front a la vez, o cuando hace falta aprobación antes de programar. Para pasar una página de APEX o crear una pantalla nueva, usar modulo-apex, que ya trae su propio proceso.
---

# Análisis de requisitos

## 1. Entender
- **Objetivo**: qué tarea real del usuario resuelve (coordinador, administrador, Tesorería,
  facilitador en el celular).
- **Usuarios y permisos**: quién lo ve y con qué banderas de `ROLES_PAGINAS`; si es un modal,
  usa los permisos de su página.
- **Alcance / fuera de alcance**. Separar hechos (lo que dice el código o Jose) de supuestos.

## 2. Requisitos
- Funcionales y no funcionales: celular (el APK es el mismo sitio) y escritorio, claro y oscuro,
  volumen de datos (reportes que bajan todo a Excel).
- Reglas de `CLAUDE.md` y `README.md` que aplican: `grid-cols-1` de base, `rounded-xl`, Excel
  en todo reporte con detalle, íconos del menú que no se tocan, `CACHE_BUSTER` si cambia la
  forma de los datos, tablas compartidas con otra app (cero DDL).
- Datos: ¿ya los trae un endpoint (`src/lib/<tabla>.ts`)? ¿Hace falta un `backend/<tabla>.sql`
  nuevo o cambiado que corra Jose? ¿Cambia un contrato que usa el front publicado?

## 3. Criterios de aceptación
"Dado / cuando / entonces", verificables por QA. Incluir siempre:
- carga, error (con reintento), vacío, éxito, sin permiso, token vencido;
- celular (≤ 640px) y escritorio, claro y oscuro;
- el Excel o PDF, si es un reporte;
- qué queda documentado en `README.md` (es también el manual del asistente con IA).

## 4. Riesgos y preguntas
- Riesgos: endpoint publicado que cambia de forma, caché persistida con la forma vieja,
  triggers que saltan en otras tablas, la otra app que comparte la base, regresiones en
  componentes compartidos (`admin-ui.tsx`, `ficha-ui.tsx`, `catalogo-nombre.tsx`).
- Preguntas bloqueantes a Jose **antes** de implementar (reglas de negocio, textos, formato
  que decide la otra app).

## 5. Plan

| # | Tarea | Agente | Depende de | Archivos |
| --- | --- | --- | --- | --- |
| 1 | … | … | — | … |

Elegir el mínimo equipo (*Qué agentes según el pedido* en `CLAUDE.md`). Marcar lo que hace
Jose: correr un `.sql` en APEX (antes del push), dar de alta la página en Crear páginas y sus
permisos, aprobar el plan, pedir el push. En cambios amplios, esperar su aprobación antes de
implementar.
