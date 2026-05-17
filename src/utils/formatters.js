import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatarData(iso) {
  if (!iso) return '-';
  try {
    return format(parseISO(iso), 'dd/MM/yyyy', { locale: ptBR });
  } catch {
    return iso;
  }
}

export function formatarHora(hhmm) {
  if (!hhmm) return '-';
  return hhmm;
}

export function formatarDataHora(iso, hora) {
  return `${formatarData(iso)} às ${formatarHora(hora)}`;
}

export function dataParaISO(date) {
  // Date → 'YYYY-MM-DD'
  return format(date, 'yyyy-MM-dd');
}

export function horaParaString(date) {
  // Date → 'HH:mm'
  return format(date, 'HH:mm');
}

export function statusLabel(status) {
  switch (status) {
    case 'agendado': return 'Agendado';
    case 'concluido': return 'Concluído';
    case 'cancelado': return 'Cancelado';
    default: return status || '-';
  }
}

export function statusVariant(status) {
  switch (status) {
    case 'agendado': return 'warning';
    case 'concluido': return 'success';
    case 'cancelado': return 'danger';
    default: return 'neutral';
  }
}
