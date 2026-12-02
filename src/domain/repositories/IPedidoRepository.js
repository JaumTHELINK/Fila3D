// Padrão Repository (GRASP: Protected Variations + Low Coupling).
// Esta interface é o contrato que o service conhece; a regra de negócio não
// depende de Prisma nem de SQL. Trocar o banco não altera os services.
/* eslint-disable no-unused-vars */
class IPedidoRepository {
  async criar(pedido) {
    throw new Error('Método não implementado');
  }

  async buscarPorId(id) {
    throw new Error('Método não implementado');
  }

  async listar() {
    throw new Error('Método não implementado');
  }

  async atualizar(pedido) {
    throw new Error('Método não implementado');
  }

  async deletar(id) {
    throw new Error('Método não implementado');
  }
}

module.exports = IPedidoRepository;
