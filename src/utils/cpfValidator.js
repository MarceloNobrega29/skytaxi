// Algoritmo completo de validação de CPF.

export function limparCpf(cpf) {
  return (cpf || '').replace(/\D/g, '');
}

export function validarCPF(cpf) {
  const cleaned = limparCpf(cpf);
  if (cleaned.length !== 11) return false;

  // Evita CPFs como 111.111.111-11
  if (/^(\d)\1+$/.test(cleaned)) return false;

  // Primeiro dígito
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cleaned.charAt(i), 10) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cleaned.charAt(9), 10)) return false;

  // Segundo dígito
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cleaned.charAt(i), 10) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(cleaned.charAt(10), 10)) return false;

  return true;
}

export function formatarCpf(cpf) {
  const c = limparCpf(cpf);
  if (c.length !== 11) return cpf;
  return `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6, 9)}-${c.slice(9, 11)}`;
}
