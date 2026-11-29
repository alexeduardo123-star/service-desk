// Busca de chamados. Quem filtra é a API (?q=): ela acha pelo número ("123" ou
// "#123") e por palavras no título, descrição, comentários, solicitante,
// atendente, assunto, categoria e setor. Aqui ficam só os textos da tela.

export const PLACEHOLDER_BUSCA = "Buscar por nº, título, pessoa ou palavra-chave";
export const ATRASO_BUSCA = 300;

export function textoVazioDaBusca(q) {
  const termo = (q ?? "").trim();
  return termo ? `Nenhum chamado encontrado para "${termo}".` : "Nenhum chamado encontrado.";
}

// Atualiza a query string: valor vazio tira o parâmetro da URL.
export function comParametros(atuais, mudancas) {
  const params = new URLSearchParams(atuais);
  for (const [chave, valor] of Object.entries(mudancas)) {
    const texto = valor == null ? "" : String(valor).trim();
    if (texto) params.set(chave, texto);
    else params.delete(chave);
  }
  return params;
}
