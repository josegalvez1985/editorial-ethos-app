---
name: registrar-decision
description: Dejar por escrito una decisión de Jose o una regla nueva y mantener sincronizados README, CLAUDE.md, agentes y skills que la repiten. Usar cuando Jose elige entre alternativas, acepta una excepción a una regla, pide algo "a partir de ahora", o un error revela una regla que hay que respetar.
---

# Registrar una decisión

1. **Redactarla** en una o dos oraciones, con fecha, quién y por qué, como el resto del repo:
   "(Jose, dd/mm/aaaa: <motivo>)". Si hay una alternativa que alguien podría "arreglar" sin
   querer, decir por qué se descartó.
2. **Ubicarla** donde corresponde:
   - Regla de un módulo o pantalla → su fila o sección en `README.md` (*Los módulos de hoy*,
     *Pantallas…*, *Reportes…*, *Una tabla que comparte otra app*).
   - Regla del backend o trampa de Oracle/ORDS → `backend/README.md`.
   - Regla de cómo trabaja Claude que no se puede romper → `CLAUDE.md` (*Reglas duras* o
     *Convenciones que más se olvidan*), corta, con un enlace a la sección del README.
3. **Si contradice una regla existente**, reemplazarla y dejar la anterior como historia
   ("Hasta el dd/mm/aaaa…"); no dejar las dos vigentes.
4. **Sincronizar en el mismo cambio**:
   - `grep -rn "<palabra clave>" CLAUDE.md README.md backend/README.md .claude/agents .claude/skills`
     y actualizar cada agente o skill que diga lo contrario.
   - Si la regla nace de un error: sumar la fila al mapa de síntomas de `diagnosticar-error`.
   - Si cambia lo que el usuario ve o cómo se usa una pantalla: el `README.md` es el manual
     del asistente con IA (`src/lib/asistente.ts` lo importa), así que con actualizarlo alcanza.
5. **Mostrarle a Jose** el texto agregado y la lista de archivos sincronizados.

`CLAUDE.md` prevalece sobre agentes y skills cuando no coinciden.
