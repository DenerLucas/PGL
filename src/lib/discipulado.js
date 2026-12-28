// Constrói a floresta (várias árvores) a partir da lista plana de relações.
// Uma "raiz" é qualquer pessoa que discipula alguém mas que ninguém, no
// sistema, regista como discipulando dela.
export function buildForest(pessoas, discipulados) {
  const pessoaById = new Map(pessoas.map((p) => [p.id, p]));
  const childrenOf = new Map();
  const temDiscipulador = new Set(discipulados.map((d) => d.discipulando_id));
  const todosIds = new Set();

  discipulados.forEach((d) => {
    todosIds.add(d.discipulador_id);
    todosIds.add(d.discipulando_id);
    if (!childrenOf.has(d.discipulador_id)) childrenOf.set(d.discipulador_id, []);
    childrenOf.get(d.discipulador_id).push(d.discipulando_id);
  });

  const rootIds = [...todosIds].filter((id) => !temDiscipulador.has(id));

  function buildNode(id) {
    const filhos = (childrenOf.get(id) || []).map(buildNode);
    return { id, pessoa: pessoaById.get(id), children: filhos };
  }
  return rootIds.map(buildNode);
}

// Para a página simples: por nome, com a árvore de "euId" em primeiro lugar.
export function construirArvores(pessoas, discipulados, euId) {
  const contem = (no) => no.id === euId || no.children.some(contem);
  const porNome = (a, b) => (a.pessoa?.nome || "").localeCompare(b.pessoa?.nome || "", "pt");
  const ordenar = (nos) => nos.map((no) => ({ ...no, children: ordenar(no.children) })).sort(porNome);
  return ordenar(buildForest(pessoas, discipulados)).sort((a, b) => contem(b) - contem(a));
}
