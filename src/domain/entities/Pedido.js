const StatusPedido = require('./StatusPedido');
const OrcamentoState = require('../states/OrcamentoState');
const AprovadoState = require('../states/AprovadoState');
const ImprimindoState = require('../states/ImprimindoState');
const ConcluidoState = require('../states/ConcluidoState');
const EntregueState = require('../states/EntregueState');
const CanceladoState = require('../states/CanceladoState');

const ESTADOS_POR_STATUS = {
  [StatusPedido.ORCAMENTO]: OrcamentoState,
  [StatusPedido.APROVADO]: AprovadoState,
  [StatusPedido.IMPRIMINDO]: ImprimindoState,
  [StatusPedido.CONCLUIDO]: ConcluidoState,
  [StatusPedido.ENTREGUE]: EntregueState,
  [StatusPedido.CANCELADO]: CanceladoState,
};

class Pedido {
  constructor({
    id = null,
    clienteId,
    materialId,
    descricao,
    pesoGramas,
    tempoHoras,
    valorTotal,
    criadoEm = new Date(),
  } = {}) {
    this.id = id;
    this.clienteId = clienteId;
    this.materialId = materialId;
    this.descricao = descricao;
    this.pesoGramas = pesoGramas;
    this.tempoHoras = tempoHoras;
    this.valorTotal = valorTotal;
    this.criadoEm = criadoEm;
    this.estado = new OrcamentoState();
  }

  get status() {
    return this.estado.nome();
  }

  definirEstado(estado) {
    this.estado = estado;
  }

  aprovar() {
    this.estado.aprovar(this);
  }

  iniciarImpressao() {
    this.estado.iniciarImpressao(this);
  }

  concluir() {
    this.estado.concluir(this);
  }

  entregar() {
    this.estado.entregar(this);
  }

  cancelar() {
    this.estado.cancelar(this);
  }

  podeSerExcluido() {
    return this.status === StatusPedido.ORCAMENTO;
  }

  toJSON() {
    return {
      id: this.id,
      clienteId: this.clienteId,
      materialId: this.materialId,
      descricao: this.descricao,
      pesoGramas: this.pesoGramas,
      tempoHoras: this.tempoHoras,
      status: this.status,
      valorTotal: this.valorTotal,
      criadoEm: this.criadoEm,
    };
  }

  static reconstituir({
    id,
    clienteId,
    materialId,
    descricao,
    pesoGramas,
    tempoHoras,
    status,
    valorTotal,
    criadoEm,
  }) {
    const StateClass = ESTADOS_POR_STATUS[status];
    if (!StateClass) {
      throw new Error(`Status de pedido inválido: ${status}`);
    }

    const pedido = new Pedido({
      id,
      clienteId,
      materialId,
      descricao,
      pesoGramas,
      tempoHoras,
      valorTotal,
      criadoEm,
    });
    pedido.definirEstado(new StateClass());
    return pedido;
  }
}

module.exports = Pedido;
