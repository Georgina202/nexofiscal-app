import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CourseApiService } from '../../shared/http/course-api.service';
import { ItemCatalogo } from '../models/pagina';

@Injectable({ providedIn: 'root' })
export class CatalogosService {
  private readonly api = inject(CourseApiService);

  /** `GET /catalogos/unidades_medida` → `[{ codigo, nombre }]`. */
  unidadesMedida(): Observable<readonly ItemCatalogo[]> {
    return this.api
      .request<{ items: ItemCatalogo[] }>('GET', '/catalogos/unidades_medida')
      .pipe(map(respuesta => respuesta.items));
  }
}
