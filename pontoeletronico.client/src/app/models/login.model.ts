// Contrato de envio para a API (Igual ao LoginRequestDto)
export interface LoginRequest {
  email: string;
  senha?: string; // O ponto de interrogação indica que pode ser opcional na inicialização
}

// Contrato de resposta retornado pela API (Igual ao LoginResponseDto)
export interface LoginResponse {
  token: string;
  nome: string;
  email: string;
  cargo: string;
}
