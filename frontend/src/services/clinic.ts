import { request, type PageResponse } from './api'
export type Tutor = {
  id: number
  nome: string
  cpf: string
  telefone: string
  email: string
  endereco: string
}
export type Paciente = {
  id: number
  tutorId: number
  tutorNome: string
  nome: string
  especie: string
  raca: string
  sexo: string
  dataNascimento: string
  peso: number
  observacoes: string
  fotoVersao: string | null
  alertas?: AlertasPaciente
}
export type AlertasPaciente = {
  alergias: string | null
  restricoesAlimentares: string | null
  cuidadosManejo: string | null
}
export type Evolucao = {
  id: number
  internacaoId: number
  profissionalId: number
  profissionalNome: string
  texto: string
  dataHoraRegistro: string
}
export type AgendaAlimentacao = {
  id: number
  internacaoId: number
  pacienteNome: string
  baiaIdentificacao: string
  internacaoStatus: string
  alimento: string
  quantidade: string
  horario: string
  status: 'PENDENTE' | 'CONCLUIDA' | 'CANCELADA'
  jejumAtivo: boolean
  concluidaEm: string | null
  responsavelNome: string | null
  observacao: string | null
  motivoCancelamento: string | null
}
export const localDate = (date = new Date()) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
export function agendaPath(date: string, admissionId?: string) {
  const start = new Date(date + 'T00:00:00')
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return (
    '/alimentacao/agenda?' +
    new URLSearchParams({
      inicio: start.toISOString(),
      fim: end.toISOString(),
      ...(admissionId ? { internacaoId: admissionId } : {}),
    })
  )
}
export type Baia = {
  id: number
  identificacao: string
  status: 'DISPONIVEL' | 'OCUPADA' | 'MANUTENCAO'
  observacao: string
}
export type Internacao = {
  id: number
  pacienteId: number
  pacienteNome: string
  fotoVersao?: string | null
  baiaId: number
  baiaIdentificacao: string
  veterinarioId: number
  veterinarioNome: string
  alertas?: AlertasPaciente
  uuidToken: string
  entradaInternacao: string
  saidaInternacao: string | null
  motivo: string
  diagnosticoInicial: string
  status: 'ATIVA' | 'ALTA' | 'OBITO'
  observacoes: string
}
export type Veterinario = { id: number; name: string }
export type Cuidado = Pick<Internacao, 'id' | 'pacienteNome' | 'baiaIdentificacao' | 'status' | 'alertas' | 'fotoVersao'>
export type Jejum = {
  id: number
  motivo: string
  dataHoraInicio: string
  dataHoraFim: string | null
  ativo: boolean
}
export type Alimentacao = {
  id: number
  responsavelNome: string
  alimento: string
  quantidade: string
  aceitacaoObservacao: string | null
  dataHoraRegistro: string
  usuarioId: number
}
export type Medicacao = {
  id: number
  internacaoId: number
  usuarioId: number
  responsavelNome: string
  medicamento: string
  dose: string
  unidade: string
  via: string
  prescricao: string
  observacoes: string | null
  dataHoraRegistro: string
}
export type PublicInternacao = {
  pacienteNome: string
  temFoto: boolean
  especie: string
  raca: string
  sexo: string
  baiaIdentificacao: string
  motivo: string
  status: string
  jejumAtivo: boolean
  entradaInternacao: string
  saidaInternacao: string | null
  veterinarioNome: string
  alertas: AlertasPaciente
  evolucoes: PageResponse<Pick<Evolucao, 'profissionalNome' | 'texto' | 'dataHoraRegistro'>>
}
export type QrCode = {
  uuidToken: string
  url: string
  base64: string
  tutorUrl: string
  tutorEmail: string
}
export type Session = { jti: string; createdAt: string; expiresAt: string }
export type AuditLog = {
  id: number
  timestamp: string
  userId: number | null
  userEmail: string | null
  ipAddress: string | null
  action: string
  resourceName: string
  resourceId: string | null
  details: string | null
}
export async function allPages<T>(path: string): Promise<T[]> {
  const items: T[] = []
  let page = 0
  while (true) {
    const result = await request<PageResponse<T>>(
      `${path}${path.includes('?') ? '&' : '?'}page=${page}&size=100`
    )
    items.push(...result.items)
    if (++page >= result.pages) return items
  }
}
export const clinicApi = {
  list: <T>(path: string, page = 0, filters: Record<string, string | number | boolean | undefined> = {}) => {
    const query = new URLSearchParams({ page: String(page), size: '12' })
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') query.set(key, String(value))
    })
    return request<PageResponse<T>>(`${path}?${query}`)
  },
  save: <T>(path: string, body: unknown, method = 'POST') => request<T>(path, { method, body }),
  publicDetails: (token: string, page = 0) =>
    request<PublicInternacao>(`/public/internacoes/qr/${encodeURIComponent(token)}?page=${page}&size=5`, {
      retryAuthentication: false,
      authenticated: false,
    }),
}
export const dateTime = (value: string | null) =>
  value && !Number.isNaN(Date.parse(value))
    ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : '—'
export const dateOnly = (value: string) => (value ? value.split('-').reverse().join('/') : '—')
export const toStartOfDayIso = (date: string) =>
  date ? new Date(date + 'T00:00:00').toISOString() : undefined
export const toEndOfDayIso = (date: string) =>
  date ? new Date(date + 'T23:59:59.999').toISOString() : undefined

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const searchText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
export function paginate<T>(items: T[], page: number, size = 12) {
  const pages = Math.ceil(items.length / size)
  const current = Math.min(page, Math.max(0, pages - 1))
  return {
    items: items.slice(current * size, (current + 1) * size),
    page: current,
    pages,
    total: items.length,
    size,
  }
}
export const labels: Record<string, string> = {
  DISPONIVEL: 'Disponível',
  OCUPADA: 'Ocupada',
  MANUTENCAO: 'Manutenção',
  ATIVA: 'Ativa',
  ALTA: 'Alta',
  OBITO: 'Óbito',
}
