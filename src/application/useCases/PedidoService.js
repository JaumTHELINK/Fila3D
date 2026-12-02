const Pedido = require('../../domain/entities/Pedido');
const StatusPedido = require('../../domain/entities/StatusPedido');
const CalculadoraDePreco = require('../../domain/services/CalculadoraDePreco');
const PrecoPessoaFisicaStrategy = require('../../domain/strategies/PrecoPessoaFisicaStrategy');
const PrecoEmpresaStrategy = require('../../domain/strategies/PrecoEmpresaStrategy');
const TipoCliente = require('../../domain/entities/TipoCliente');
const {
  NaoEncontradoError,
  RegraDeNegocioError,
} = require('../../utils/errors');

class PedidoService {
  constructor(pedidoRepository, clienteRepository, materialRepository) {
    if (!pedidoRepository || !clienteRepository || !materialRepository) {
      throw new Error(
        'pedidoRepository, clienteRepository e materialRepository devem ser fornecidos.',
      );
    }
    this.pedidoRepository = pedidoRepository;
    this.clienteRepository = clienteRepository;
    this.materialRepository = materialRepository;
  }

  async criar(clienteIdOuDados, materialId, descricao, pesoGramas, tempoHoras) {
    const dados =
      typeof clienteIdOuDados === 'object' && clienteIdOuDados !== null
        ? clienteIdOuDados
        : {
            clienteId: clienteIdOuDados,
            materialId,
            descricao,
            pesoGramas,
            tempoHoras,
          };

    const cliente = await this.clienteRepository.buscarPorId(dados.clienteId);
    if (!cliente) {
      throw new NaoEncontradoError('Cliente não encontrado.');
    }

    const material = await this.materialRepository.buscarPorId(
      dados.materialId,
    );
    if (!material) {
      throw new NaoEncontradoError('Material não encontrado.');
    }

    const calculadora = new CalculadoraDePreco(
      this._escolherStrategy(cliente.tipo),
    );
    const valorTotal = calculadora.calcular(
      Number(dados.pesoGramas),
      Number(dados.tempoHoras),
      Number(material.precoPorGrama),
    );

    const pedido = new Pedido({
      clienteId: Number(dados.clienteId),
      materialId: Number(dados.materialId),
      descricao: dados.descricao.trim(),
      pesoGramas: Number(dados.pesoGramas),
      tempoHoras: Number(dados.tempoHoras),
      valorTotal,
    });

    return await this.pedidoRepository.criar(pedido);
  }

  async listar() {
    return await this.pedidoRepository.listar();
  }

  async buscarPorId(id) {
    const pedido = await this.pedidoRepository.buscarPorId(id);
    if (!pedido) {
      throw new NaoEncontradoError('Pedido não encontrado.');
    }
    return pedido;
  }

  async aprovar(id) {
    const pedido = await this.buscarPorId(id);

    const material = await this.materialRepository.buscarPorId(
      pedido.materialId,
    );
    if (!material) {
      throw new NaoEncontradoError('Material do pedido não encontrado.');
    }

    const peso = Number(pedido.pesoGramas);

    if (pedido.status !== StatusPedido.ORCAMENTO) {
      this._executarTransicao(() => pedido.aprovar());
    }

    if (!material.temEstoque(peso)) {
      throw new RegraDeNegocioError(
        'Estoque insuficiente para essa quantidade.',
      );
    }

    try {
      material.abaterEstoque(peso);
    } catch (error) {
      throw new RegraDeNegocioError(error.message);
    }

    const materialAtualizado = await this.materialRepository.abaterEstoque(
      material.id,
      peso,
    );
    if (!materialAtualizado) {
      throw new RegraDeNegocioError(
        'Estoque insuficiente para essa quantidade.',
      );
    }

    this._executarTransicao(() => pedido.aprovar());

    return await this.pedidoRepository.atualizar(pedido);
  }

  async aprovarPedido(id) {
    const pedido = await this.pedidoRepository.buscarPorId(id);
    if (!pedido) {
      throw new NaoEncontradoError('Pedido não encontrado.');
    }

    const cliente = await this.clienteRepository.buscarPorId(pedido.clienteId);
    if (!cliente) {
      throw new NaoEncontradoError('Cliente do pedido não encontrado.');
    }

    const material = await this.materialRepository.buscarPorId(
      pedido.materialId,
    );
    if (!material) {
      throw new NaoEncontradoError('Material do pedido não encontrado.');
    }

    const calculadora = new CalculadoraDePreco(
      this._escolherStrategy(cliente.tipo),
    );
    const valorTotal = calculadora.calcular(
      Number(pedido.pesoGramas),
      Number(pedido.tempoHoras),
      Number(material.precoPorGrama),
    );

    this._executarTransicao(() => pedido.aprovar());
    pedido.valorTotal = valorTotal;

    return await this.pedidoRepository.atualizar(pedido);
  }

  async iniciarImpressao(id) {
    const pedido = await this.buscarPorId(id);
    this._executarTransicao(() => pedido.iniciarImpressao());
    return await this.pedidoRepository.atualizar(pedido);
  }

  async concluir(id) {
    const pedido = await this.buscarPorId(id);
    this._executarTransicao(() => pedido.concluir());
    return await this.pedidoRepository.atualizar(pedido);
  }

  async entregar(id) {
    const pedido = await this.buscarPorId(id);
    this._executarTransicao(() => pedido.entregar());
    return await this.pedidoRepository.atualizar(pedido);
  }

  async cancelar(id) {
    const pedido = await this.buscarPorId(id);
    const estavaAprovado = pedido.status === StatusPedido.APROVADO;

    this._executarTransicao(() => pedido.cancelar());

    if (estavaAprovado) {
      const material = await this.materialRepository.buscarPorId(
        pedido.materialId,
      );
      if (material) {
        const peso = Number(pedido.pesoGramas);
        if (typeof material.reporEstoque === 'function') {
          material.reporEstoque(peso);
        }
        await this.materialRepository.reporEstoque(pedido.materialId, peso);
      }
    }

    return await this.pedidoRepository.atualizar(pedido);
  }

  async excluir(id) {
    const pedido = await this.buscarPorId(id);
    if (!pedido.podeSerExcluido()) {
      throw new RegraDeNegocioError(
        'Apenas pedidos com status ORCAMENTO podem ser excluídos.',
      );
    }

    await this.pedidoRepository.deletar(id);
    return { mensagem: 'Pedido removido com sucesso.' };
  }

  _executarTransicao(operacao) {
    try {
      operacao();
    } catch (error) {
      throw new RegraDeNegocioError(error.message);
    }
  }

  _escolherStrategy(tipoCliente) {
    if (tipoCliente === TipoCliente.PESSOA_FISICA) {
      return new PrecoPessoaFisicaStrategy();
    }
    if (tipoCliente === TipoCliente.EMPRESA) {
      return new PrecoEmpresaStrategy();
    }
    throw new RegraDeNegocioError(
      `Tipo de cliente sem estratégia de preço: ${tipoCliente}`,
    );
  }
}

module.exports = PedidoService;
