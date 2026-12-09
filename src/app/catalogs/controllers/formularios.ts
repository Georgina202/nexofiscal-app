import { AbstractControl } from '@angular/forms';

/** Quita los textos vacíos para no enviar al API campos que el usuario no llenó. */
export function sinVacios<T extends Record<string, unknown>>(valores: T): Partial<T> {
  const resultado: Partial<T> = {};
  for (const [clave, valor] of Object.entries(valores)) {
    const texto = typeof valor === 'string' ? valor.trim() : valor;
    if (texto !== '' && texto !== null && texto !== undefined) {
      (resultado as Record<string, unknown>)[clave] = texto;
    }
  }
  return resultado;
}

/** Mensaje de error de un campo, solo cuando el usuario ya lo tocó o intentó guardar. */
export function mensajeDeError(
  control: AbstractControl | null,
  mensajes: Readonly<Record<string, string>>,
): string | null {
  if (!control || !control.invalid || !(control.touched || control.dirty)) {
    return null;
  }
  const clave = Object.keys(control.errors ?? {}).find(error => error in mensajes);
  return clave ? mensajes[clave] : 'Revisa este campo.';
}
