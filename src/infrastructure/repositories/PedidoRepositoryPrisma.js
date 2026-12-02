// Padrão Repository (implementação com Prisma).
// GRASP: Pure Fabrication (classe técnica que concentra o acesso a dados),
// Low Coupling (recebe o PrismaClient por injeção, vindo do Singleton
// DatabaseConnection) e Information Expert (só ela sabe converter registro
// do banco em entidade Pedido).
const IPedidoRepository = require('../../domain/repositories/IPedidoRepository');
const Pedido = require('../../domain/entities/Pedido');

class PedidoRepositoryPrisma extends IPedidoRepository {
  constructor(prismaClient) {
    super();
    if (!prismaClient) {
      throw new Error('PrismaClient deve ser fornecido no construtor.');
    }
    this.prisma = prismaClient;
  }

  async criar(pedido) {
    const registro = await this.prisma.pedido.create({
      data: {
        clienteId: pedido.clienteId,
        materialId: pedido.materialId,
        descricao: pedido.descricao,
        pesoGramas: pedido.pesoGramas,
        tempoHoras: pedido.tempoHoras,
        status: pedido.status,
        valorTotal: pedido.valorTotal ?? 0,
      },
    });

    return this._paraEntidade(registro);
  }

  async buscarPorId(id) {
    const registro = await this.prisma.pedido.findUnique({
      where: { id: Number(id) },
    });

    return this._paraEntidade(registro);
  }

  async listar() {
    const registros = await this.prisma.pedido.findMany();
    return registros.map((registro) => this._paraEntidade(registro));
  }

  async atualizar(pedido) {
    const registro = await this.prisma.pedido.update({
      where: { id: Number(pedido.id) },
      data: {
        clienteId: pedido.clienteId,
        materialId: pedido.materialId,
        descricao: pedido.descricao,
        pesoGramas: pedido.pesoGramas,
        tempoHoras: pedido.tempoHoras,
        status: pedido.status,
        valorTotal: pedido.valorTotal,
      },
    });

    return this._paraEntidade(registro);
  }

  async deletar(id) {
    await this.prisma.pedido.delete({
      where: { id: Number(id) },
    });
    return true;
  }

  _paraEntidade(registro) {
    if (!registro) return null;
    return Pedido.reconstituir({
      id: registro.id,
      clienteId: registro.clienteId,
      materialId: registro.materialId,
      descricao: registro.descricao,
      pesoGramas: registro.pesoGramas,
      tempoHoras: registro.tempoHoras,
      status: registro.status,
      valorTotal: registro.valorTotal,
      criadoEm: registro.criadoEm,
    });
  }
}

module.exports = PedidoRepositoryPrisma;
