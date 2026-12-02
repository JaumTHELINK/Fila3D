class PedidoController {
  constructor(pedidoService) {
    if (!pedidoService) {
      throw new Error('pedidoService deve ser fornecido no construtor.');
    }
    this.pedidoService = pedidoService;

    this.criar = this.criar.bind(this);
    this.listar = this.listar.bind(this);
    this.buscarPorId = this.buscarPorId.bind(this);
    this.aprovar = this.aprovar.bind(this);
    this.iniciarImpressao = this.iniciarImpressao.bind(this);
    this.concluir = this.concluir.bind(this);
    this.entregar = this.entregar.bind(this);
    this.cancelar = this.cancelar.bind(this);
    this.excluir = this.excluir.bind(this);
  }

  async criar(req, res, next) {
    try {
      const pedido = await this.pedidoService.criar(req.body);
      return res.status(201).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async listar(req, res, next) {
    try {
      const pedidos = await this.pedidoService.listar();
      return res.status(200).json(pedidos);
    } catch (error) {
      return next(error);
    }
  }

  async buscarPorId(req, res, next) {
    try {
      const pedido = await this.pedidoService.buscarPorId(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async aprovar(req, res, next) {
    try {
      const pedido = await this.pedidoService.aprovar(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async iniciarImpressao(req, res, next) {
    try {
      const pedido = await this.pedidoService.iniciarImpressao(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async concluir(req, res, next) {
    try {
      const pedido = await this.pedidoService.concluir(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async entregar(req, res, next) {
    try {
      const pedido = await this.pedidoService.entregar(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async cancelar(req, res, next) {
    try {
      const pedido = await this.pedidoService.cancelar(req.params.id);
      return res.status(200).json(pedido);
    } catch (error) {
      return next(error);
    }
  }

  async excluir(req, res, next) {
    try {
      const resultado = await this.pedidoService.excluir(req.params.id);
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = PedidoController;
