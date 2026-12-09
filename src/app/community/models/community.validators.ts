import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const nonWhitespace: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  return typeof control.value === 'string' && control.value.trim().length > 0
    ? null
    : { whitespace: true };
};
