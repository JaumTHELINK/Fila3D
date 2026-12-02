const Pedido = require('../src/domain/entities/Pedido');
const StatusPedido = require('../src/domain/entities/StatusPedido');
const OrcamentoState = require('../src/domain/states/OrcamentoState');
const AprovadoState = require('../src/domain/states/AprovadoState');
const ImprimindoState = require('../src/domain/states/ImprimindoState');
const ConcluidoState = require('../src/domain/states/ConcluidoState');
const EntregueState = require('../src/domain/states/EntregueState');
const CanceladoState = require('../src/domain/states/CanceladoState');
const IPedidoRepository = require('../src/domain/repositories/IPedidoRepository');
const PedidoRepositoryPrisma = require('../src/infrastructure/repositories/PedidoRepositoryPrisma');

describe('IPedidoRepository', () => {
  it('métodos não implementados devem rejeitar', async () => {
    const repository = new IPedidoRepository();

    await expect(repository.criar({})).rejects.toThrow(
      'Método não implementado',
    );
    await expect(repository.buscarPorId(1)).rejects.toThrow(
      'Método não implementado',
    );
    await expect(repository.listar()).rejects.toThrow(
      'Método não implementado',
    );
    await expect(repository.atualizar({})).rejects.toThrow(
      'Método não implementado',
    );
    await expect(repository.deletar(1)).rejects.toThrow(
      'Método não implementado',
    );
  });
});

describe('PedidoRepositoryPrisma', () => {
  let prisma;
  let repository;

  const dataCriacao = new Date('2026-12-01T12:00:00.000Z');
  const registroBase = {
    id: 1,
    clienteId: 10,
    materialId: 20,
    descricao: 'Suporte de headset',
    pesoGramas: 120,
    tempoHoras: 3.5,
    status: StatusPedido.ORCAMENTO,
    valorTotal: 0,
    criadoEm: dataCriacao,
  };

  beforeEach(() => {
    prisma = {
      pedido: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    repository = new PedidoRepositoryPrisma(prisma);
  });

  it('deve exigir PrismaClient no construtor', () => {
    expect(() => new PedidoRepositoryPrisma()).toThrow(
      'PrismaClient deve ser fornecido no construtor.',
    );
  });

  it('criar deve mapear entidade para banco e retornar instância de Pedido', async () => {
    prisma.pedido.create.mockResolvedValue(registroBase);

    const pedidoEntrada = new Pedido({
      clienteId: 10,
      materialId: 20,
      descricao: 'Suporte de headset',
      pesoGramas: 120,
      tempoHoras: 3.5,
      valorTotal: 0,
    });

    const resultado = await repository.criar(pedidoEntrada);

    expect(prisma.pedido.create).toHaveBeenCalledWith({
      data: {
        clienteId: 10,
        materialId: 20,
        descricao: 'Suporte de headset',
        pesoGramas: 120,
        tempoHoras: 3.5,
        status: StatusPedido.ORCAMENTO,
        valorTotal: 0,
      },
    });
    expect(resultado).toBeInstanceOf(Pedido);
    expect(resultado.id).toBe(1);
    expect(resultado.status).toBe(StatusPedido.ORCAMENTO);
    expect(resultado.estado).toBeInstanceOf(OrcamentoState);
    expect(resultado.criadoEm).toEqual(dataCriacao);
  });

  it('criar deve usar valorTotal 0 quando não informado na entidade', async () => {
    prisma.pedido.create.mockResolvedValue(registroBase);

    const pedidoSemValor = new Pedido({
      clienteId: 10,
      materialId: 20,
      descricao: 'Suporte de headset',
      pesoGramas: 120,
      tempoHoras: 3.5,
    });

    await repository.criar(pedidoSemValor);

    expect(prisma.pedido.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ valorTotal: 0 }),
    });
  });

  it('buscarPorId deve retornar instância de Pedido ou null', async () => {
    prisma.pedido.findUnique.mockResolvedValue(registroBase);

    const resultado = await repository.buscarPorId('1');

    expect(prisma.pedido.findUnique).toHaveBeenCalledWith({
      where: { id: 1 },
    });
    expect(resultado).toBeInstanceOf(Pedido);
    expect(resultado.id).toBe(1);
    expect(resultado.clienteId).toBe(10);
    expect(resultado.materialId).toBe(20);

    prisma.pedido.findUnique.mockResolvedValue(null);
    await expect(repository.buscarPorId(999)).resolves.toBeNull();
  });

  it('listar deve converter todos os registros em instâncias de Pedido', async () => {
    prisma.pedido.findMany.mockResolvedValue([
      registroBase,
      {
        ...registroBase,
        id: 2,
        status: StatusPedido.APROVADO,
        valorTotal: 115,
      },
    ]);

    const pedidos = await repository.listar();

    expect(prisma.pedido.findMany).toHaveBeenCalled();
    expect(pedidos).toHaveLength(2);
    expect(pedidos[0]).toBeInstanceOf(Pedido);
    expect(pedidos[0].estado).toBeInstanceOf(OrcamentoState);
    expect(pedidos[1]).toBeInstanceOf(Pedido);
    expect(pedidos[1].estado).toBeInstanceOf(AprovadoState);
    expect(pedidos[1].valorTotal).toBe(115);
  });

  it('atualizar deve persistir estado e dados da entidade e retornar Pedido', async () => {
    const pedido = Pedido.reconstituir(registroBase);
    pedido.aprovar();
    pedido.valorTotal = 115;

    prisma.pedido.update.mockResolvedValue({
      ...registroBase,
      status: StatusPedido.APROVADO,
      valorTotal: 115,
    });

    const resultado = await repository.atualizar(pedido);

    expect(prisma.pedido.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        clienteId: 10,
        materialId: 20,
        descricao: 'Suporte de headset',
        pesoGramas: 120,
        tempoHoras: 3.5,
        status: StatusPedido.APROVADO,
        valorTotal: 115,
      },
    });
    expect(resultado).toBeInstanceOf(Pedido);
    expect(resultado.status).toBe(StatusPedido.APROVADO);
    expect(resultado.estado).toBeInstanceOf(AprovadoState);
    expect(resultado.valorTotal).toBe(115);
  });

  it('deletar deve chamar Prisma com id numérico e retornar true', async () => {
    prisma.pedido.delete.mockResolvedValue(registroBase);

    await expect(repository.deletar('1')).resolves.toBe(true);
    expect(prisma.pedido.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  describe('reconstrução do State a partir do status salvo no banco', () => {
    it.each([
      [StatusPedido.ORCAMENTO, OrcamentoState],
      [StatusPedido.APROVADO, AprovadoState],
      [StatusPedido.IMPRIMINDO, ImprimindoState],
      [StatusPedido.CONCLUIDO, ConcluidoState],
      [StatusPedido.ENTREGUE, EntregueState],
      [StatusPedido.CANCELADO, CanceladoState],
    ])('status %s deve reconstruir com %p', async (status, ExpectedState) => {
      prisma.pedido.findUnique.mockResolvedValue({
        ...registroBase,
        status,
      });

      const pedido = await repository.buscarPorId(1);

      expect(pedido).toBeInstanceOf(Pedido);
      expect(pedido.status).toBe(status);
      expect(pedido.estado).toBeInstanceOf(ExpectedState);
    });

    it('deve manter comportamento do State após reconstituição (ex.: APROVADO permite iniciarImpressao)', async () => {
      prisma.pedido.findUnique.mockResolvedValue({
        ...registroBase,
        status: StatusPedido.APROVADO,
      });

      const pedido = await repository.buscarPorId(1);
      pedido.iniciarImpressao();

      expect(pedido.status).toBe(StatusPedido.IMPRIMINDO);
      expect(pedido.estado).toBeInstanceOf(ImprimindoState);
    });

    it('deve lançar erro se o status do banco for inválido', async () => {
      prisma.pedido.findUnique.mockResolvedValue({
        ...registroBase,
        status: 'STATUS_DESCONHECIDO',
      });

      await expect(repository.buscarPorId(1)).rejects.toThrow(
        'Status de pedido inválido: STATUS_DESCONHECIDO',
      );
    });
  });
});
