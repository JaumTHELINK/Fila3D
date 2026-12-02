const { z } = require('zod');

const criarPedidoSchema = z.object({
  clienteId: z
    .number({ message: 'O ID do cliente deve ser um número.' })
    .int('O ID do cliente deve ser um número inteiro.')
    .positive('O ID do cliente deve ser um número positivo.'),
  materialId: z
    .number({ message: 'O ID do material deve ser um número.' })
    .int('O ID do material deve ser um número inteiro.')
    .positive('O ID do material deve ser um número positivo.'),
  descricao: z
    .string({ message: 'A descrição é obrigatória e deve ser um texto.' })
    .trim()
    .min(1, 'A descrição não pode ser vazia.'),
  pesoGramas: z
    .number({ message: 'O peso em gramas deve ser um número.' })
    .positive('O peso em gramas deve ser maior que zero.'),
  tempoHoras: z
    .number({ message: 'O tempo em horas deve ser um número.' })
    .positive('O tempo em horas deve ser maior que zero.'),
});

const idParamSchema = z.object({
  id: z.coerce
    .number({ message: 'O ID deve ser um número válido.' })
    .int('O ID deve ser um número inteiro.')
    .positive('O ID deve ser um número positivo.'),
});

module.exports = {
  criarPedidoSchema,
  idParamSchema,
};
