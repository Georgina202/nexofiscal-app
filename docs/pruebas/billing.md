# Casos de prueba · Emisión de facturas

Responsable: Elnni · Pantalla: `/billing/new`

> Las facturas son reales en DGII TesteCF. Ejecuta los casos de emisión (EMI-08 en adelante) pocas veces y nunca en bucle.

| ID | Caso | Pasos | Resultado esperado | Resultado |
| --- | --- | --- | --- | --- |
| EMI-01 | Sin sesión | Abrir `/billing/new` sin haber iniciado sesión | Aviso "Inicia sesión para emitir facturas" con botón al login | |
| EMI-02 | Tipo 31 sin cliente | Elegir Crédito fiscal (31) → Continuar | No avanza; mensaje "necesita un cliente con RNC" | |
| EMI-03 | Tipo 31 con cliente sin RNC | Elegir 31 → cliente sin RNC → Continuar | No avanza; mensaje de RNC no válido | |
| EMI-04 | Tipo 32 sin cliente | Elegir Consumo (32) → Continuar | Avanza al paso 2 | |
| EMI-05 | Sin productos | Paso 2 sin productos → Revisar factura | No avanza; mensaje "Agrega al menos un producto" | |
| EMI-06 | Cantidades | Agregar un producto dos veces y usar + / − | La cantidad sube y baja; el − se desactiva en 1; el subtotal cambia | |
| EMI-07 | Totales previos | Paso 3 | Subtotal, ITBIS por tasa y total coinciden con `/facturas/calcular` | |
| EMI-08 | GPS denegado | Negar el permiso de ubicación → Emitir | Mensaje "Activa el permiso de ubicación"; no se emite | |
| EMI-09 | Emitir 32 | 32 + un producto → Emitir | Resultado "Factura aceptada", NCF E32…, total correcto | |
| EMI-10 | Emitir 31 | 31 + cliente con RNC + productos → Emitir | "En revisión de la DGII" y luego estado final sin tocar nada | |
| EMI-11 | Bitácora | Revisar el portal después de EMI-09 y EMI-10 | Aparecen `/facturas/calcular`, `/facturas` y `/facturas/{id}/estado` | |
| EMI-12 | Nueva factura | En el resultado → Nueva factura | Vuelve al paso 1 vacío | |
| EMI-13 | APK | Repetir EMI-09 en el APK instalado en un celular | Igual que en el navegador; pide permiso de ubicación | |
