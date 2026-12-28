// Só o Louvor permite várias funções para a mesma pessoa no mesmo culto.
export function permiteVariasFuncoes(departamento) {
  return departamento?.nome === "Louvor";
}

// Uma presença = uma pessoa num culto (data + período + departamento), mesmo que
// tenha várias funções. Na tabela há uma linha por função; "itens" guarda-as todas.
export function agruparPresencas(escalas) {
  const mapa = new Map();
  escalas.forEach((e) => {
    const chave = `${e.data}|${e.periodo}|${e.departamentoId}|${e.pessoaId}`;
    if (!mapa.has(chave)) mapa.set(chave, { ...e, chave, itens: [] });
    mapa.get(chave).itens.push(e);
  });
  return Array.from(mapa.values());
}

export function nomesFuncoes(presenca, funcoes) {
  return presenca.itens.map((e) => funcoes.find((f) => f.id === e.funcaoId)?.nome).filter(Boolean).join(", ");
}
