// Interface para o registro de ponto retornado pela API
export interface RegistroPontoResponse {
  id: number;
  dataHora: string;
  tipo: string;
  ipOrigem: string;
}

// Interface para o request de registro de ponto
export interface RegistroPontoRequest {
  tipoRegistro: number; // 0 = Entrada, 1 = Saída
}
