export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  descricao: string;
  preco: number;
  imagem: string;
  tamanhos_disponiveis: string[];
  disponivel: boolean;
}

export interface ProdutoRascunho extends Omit<Produto, 'id'> {
  id?: string;
}
