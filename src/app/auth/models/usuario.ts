export interface Usuario {
  readonly id: string;
  readonly correo: string;
  readonly nombre: string;
  readonly apellido: string;
  readonly matricula: string;
  readonly creado: string;
  readonly ultimo_login: string | null;
  readonly foto_url: string | null;
}

export interface Sesion {
  readonly token: string;
  readonly expira: string;
  readonly debeCambiarClave: boolean;
  readonly usuario: Usuario;
}

export interface Perfil {
  readonly usuario: Usuario;
  readonly debeCambiarClave: boolean;
  readonly estudiante: string | null;
}

export interface NuevoUsuario {
  readonly correo: string;
  readonly nombre: string;
  readonly apellido: string;
  readonly clave: string;
}
