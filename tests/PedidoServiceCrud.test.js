jest.mock('../src/infrastructure/repositories/PedidoRepositoryPrisma');
jest.mock('../src/infrastructure/repositories/ClienteRepositoryPrisma');
jest.mock('../src/infrastructure/repositories/MaterialRepositoryPrisma');

const PedidoService = require('../src/application/useCases/PedidoService');
const Pedido = require('../src/domain/entities/Pedido');
const Material = require('../src/domain/entities/Material');
const StatusPedido = require('../src/domain/entities/StatusPedido');
const TipoCliente = require('../src/domain/entities/TipoCliente');
const TipoMaterial = require('../src/domain/entities/TipoMaterial');
const PedidoRepositoryPrisma = require('../src/infrastructure/repositories/PedidoRepositoryPrisma');
const ClienteRepositoryPrisma = require('../src/infrastructure/repositories/ClienteRepositoryPrisma');
const MaterialRepositoryPrisma = require('../src/infrastructure/repositories/MaterialRepositoryPrisma');
const {
  NaoEncontradoError,
  RegraDeNegocioError,
} = require('../src/utils/errors');

function criarMaterial(estoqueGramas = 500) {
  return new Material({
    id: 20,
    nome: 'PLA Branco',
    tipo: TipoMaterial.PLA,
    precoPorGrama: 0.15,
    estoqueGramas,
  });
}

function criarPedido(status = StatusPedido.ORCAMENTO) {
  return Pedido.reconstituir({
    id: 1,
    clienteId: 10,
    materialId: 20,
    descricao: 'Suporte 3D',
    pesoGramas: 100,
    tempoHoras: 2,
    status,
    valorTotal: 115,
    criadoEm: new Date('2026-12-01T10:00:00.000Z'),
  });
}

describe('PedidoService (CRUD, estoque e fluxo)', () => {
  let pedidoRepository;
  let clienteRepository;
  let materialRepository;
  let service;

  beforeEach(() => {
    jest.clearAllMocks();

    pedidoRepository = new PedidoRepositoryPrisma();
    clienteRepository = new ClienteRepositoryPrisma();
    materialRepository = new MaterialRepositoryPrisma();

    pedidoRepository.criar.mockImplementation(async (pedido) =>
      Pedido.reconstituir({
        id: 1,
        clienteId: pedido.clienteId,
        materialId: pedido.materialId,
        descricao: pedido.descricao,
        pesoGramas: pedido.pesoGramas,
        tempoHoras: pedido.tempoHoras,
        status: pedido.status,
        valorTotal: pedido.valorTotal,
        criadoEm: pedido.criadoEm,
      }),
    );
    pedidoRepository.listar.mockResolvedValue([criarPedido()]);
    pedidoRepository.buscarPorId.mockResolvedValue(criarPedido());
    pedidoRepository.atualizar.mockImplementation(async (pedido) => pedido);
    pedidoRepository.deletar.mockResolvedValue(true);

    clienteRepository.buscarPorId.mockResolvedValue({
      id: 10,
      nome: 'Ana Souza',
      email: 'ana@email.com',
      tipo: TipoCliente.PESSOA_FISICA,
    });

    materialRepository.buscarPorId.mockResolvedValue(criarMaterial(500));
    materialRepository.abaterEstoque.mockResolvedValue(criarMaterial(400));
    materialRepository.reporEstoque.mockResolvedValue(criarMaterial(600));

    service = new PedidoService(
      pedidoRepository,
      clienteRepository,
      materialRepository,
    );
  });

  describe('criar', () => {
    it('cria pedido em ORCAMENTO com preço calculado para PESSOA_FISICA', async () => {
      const pedido = await service.criar(10, 20, 'Suporte 3D', 100, 2);

      expect(pedido.status).toBe(StatusPedido.ORCAMENTO);
      expect(pedido.valorTotal).toBe(115);
      expect(pedidoRepository.criar).toHaveBeenCalledTimes(1);
    });

    it('cria pedido em ORCAMENTO com desconto de 15% para EMPRESA', async () => {
      clienteRepository.buscarPorId.mockResolvedValue({
        id: 10,
        tipo: TipoCliente.EMPRESA,
      });

      const pedido = await service.criar({
        clienteId: 10,
        materialId: 20,
        descricao: 'Lote industrial',
        pesoGramas: 100,
        tempoHoras: 2,
      });

      expect(pedido.status).toBe(StatusPedido.ORCAMENTO);
      expect(pedido.valorTotal).toBe(97.75);
    });

    it('lança 404 se o cliente não existir', async () => {
      clienteRepository.buscarPorId.mockResolvedValue(null);

      await expect(
        service.criar(999, 20, 'Peça', 100, 2),
      ).rejects.toBeInstanceOf(NaoEncontradoError);
      expect(pedidoRepository.criar).not.toHaveBeenCalled();
    });

    it('lança 404 se o material não existir', async () => {
      materialRepository.buscarPorId.mockResolvedValue(null);

      await expect(
        service.criar(10, 999, 'Peça', 100, 2),
      ).rejects.toBeInstanceOf(NaoEncontradoError);
      expect(pedidoRepository.criar).not.toHaveBeenCalled();
    });
  });

  describe('listar e buscarPorId', () => {
    it('lista todos os pedidos', async () => {
      const pedidos = await service.listar();

      expect(pedidos).toHaveLength(1);
      expect(pedidoRepository.listar).toHaveBeenCalledTimes(1);
    });

    it('busca pedido por id', async () => {
      const pedido = await service.buscarPorId(1);

      expect(pedido.id).toBe(1);
    });

    it('lança 404 ao buscar pedido inexistente', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(null);

      await expect(service.buscarPorId(99)).rejects.toBeInstanceOf(
        NaoEncontradoError,
      );
    });
  });

  describe('aprovar', () => {
    it('lança 400 e mantém estoque intacto quando não há estoque suficiente', async () => {
      const material = criarMaterial(50);
      materialRepository.buscarPorId.mockResolvedValue(material);

      await expect(service.aprovar(1)).rejects.toThrow(RegraDeNegocioError);
      await expect(service.aprovar(1)).rejects.toThrow(/estoque insuficiente/i);
      expect(material.estoqueGramas).toBe(50);
      expect(materialRepository.abaterEstoque).not.toHaveBeenCalled();
      expect(pedidoRepository.atualizar).not.toHaveBeenCalled();
    });

    it('abate estoque do material, persiste e muda pedido para APROVADO', async () => {
      const material = criarMaterial(500);
      materialRepository.buscarPorId.mockResolvedValue(material);

      const pedido = await service.aprovar(1);

      expect(material.estoqueGramas).toBe(400);
      expect(materialRepository.abaterEstoque).toHaveBeenCalledWith(20, 100);
      expect(pedido.status).toBe(StatusPedido.APROVADO);
      expect(pedidoRepository.atualizar).toHaveBeenCalledWith(pedido);
    });

    it('lança 400 e não abate estoque se o pedido já não estiver em ORCAMENTO', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.APROVADO),
      );

      await expect(service.aprovar(1)).rejects.toBeInstanceOf(
        RegraDeNegocioError,
      );
      expect(materialRepository.abaterEstoque).not.toHaveBeenCalled();
      expect(pedidoRepository.atualizar).not.toHaveBeenCalled();
    });
  });

  describe('transições iniciarImpressao, concluir e entregar', () => {
    it('executa iniciarImpressao, concluir e entregar com sucesso', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.APROVADO),
      );
      const imprimindo = await service.iniciarImpressao(1);
      expect(imprimindo.status).toBe(StatusPedido.IMPRIMINDO);

      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.IMPRIMINDO),
      );
      const concluido = await service.concluir(1);
      expect(concluido.status).toBe(StatusPedido.CONCLUIDO);

      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.CONCLUIDO),
      );
      const entregue = await service.entregar(1);
      expect(entregue.status).toBe(StatusPedido.ENTREGUE);
    });

    it('lança 400 em transição inválida', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.ORCAMENTO),
      );

      await expect(service.concluir(1)).rejects.toBeInstanceOf(
        RegraDeNegocioError,
      );
      expect(pedidoRepository.atualizar).not.toHaveBeenCalled();
    });
  });

  describe('cancelar', () => {
    it('cancela pedido em ORCAMENTO sem devolver estoque', async () => {
      const pedido = await service.cancelar(1);

      expect(pedido.status).toBe(StatusPedido.CANCELADO);
      expect(materialRepository.reporEstoque).not.toHaveBeenCalled();
      expect(pedidoRepository.atualizar).toHaveBeenCalledWith(pedido);
    });

    it('cancela pedido APROVADO e devolve o estoque do material', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.APROVADO),
      );
      const material = criarMaterial(400);
      materialRepository.buscarPorId.mockResolvedValue(material);

      const pedido = await service.cancelar(1);

      expect(pedido.status).toBe(StatusPedido.CANCELADO);
      expect(material.estoqueGramas).toBe(500);
      expect(materialRepository.reporEstoque).toHaveBeenCalledWith(20, 100);
      expect(pedidoRepository.atualizar).toHaveBeenCalledWith(pedido);
    });
  });

  describe('excluir', () => {
    it('exclui pedido em ORCAMENTO', async () => {
      const resultado = await service.excluir(1);

      expect(pedidoRepository.deletar).toHaveBeenCalledWith(1);
      expect(resultado).toEqual({ mensagem: 'Pedido removido com sucesso.' });
    });

    it('lança 400 ao tentar excluir pedido fora de ORCAMENTO', async () => {
      pedidoRepository.buscarPorId.mockResolvedValue(
        criarPedido(StatusPedido.APROVADO),
      );

      await expect(service.excluir(1)).rejects.toBeInstanceOf(
        RegraDeNegocioError,
      );
      expect(pedidoRepository.deletar).not.toHaveBeenCalled();
    });
  });
});
