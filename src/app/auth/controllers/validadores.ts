import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

export const MATRICULA = [Validators.required, Validators.pattern(/^\d{7,10}$/)];
export const CORREO = [Validators.required, Validators.email];
export const CLAVE_NUEVA = [Validators.required, Validators.minLength(6)];

/** Valida que el campo repita el valor de otro campo del mismo formulario. */
export function igualA(campo: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const otro = control.parent?.get(campo);
    return otro && control.value !== otro.value ? { noCoincide: true } : null;
  };
}
