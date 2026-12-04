/* Dados estáticos das UFs (população, região, código IBGE) e constantes geográficas. */

// [UF, Nome, Região, População em milhares (IBGE), Código IBGE UF]
const STATES_META = [
  ['AC', 'Acre', 'Norte', 880, '12'],
  ['AL', 'Alagoas', 'Nordeste', 3220, '27'],
  ['AP', 'Amapá', 'Norte', 802, '16'],
  ['AM', 'Amazonas', 'Norte', 4281, '13'],
  ['BA', 'Bahia', 'Nordeste', 14850, '29'],
  ['CE', 'Ceará', 'Nordeste', 9233, '23'],
  ['DF', 'Distrito Federal', 'Centro-Oeste', 2982, '53'],
  ['ES', 'Espírito Santo', 'Sudeste', 4102, '32'],
  ['GO', 'Goiás', 'Centro-Oeste', 7350, '52'],
  ['MA', 'Maranhão', 'Nordeste', 7010, '21'],
  ['MT', 'Mato Grosso', 'Centro-Oeste', 3836, '51'],
  ['MS', 'Mato Grosso do Sul', 'Centro-Oeste', 2901, '50'],
  ['MG', 'Minas Gerais', 'Sudeste', 21322, '31'],
  ['PA', 'Pará', 'Norte', 8664, '15'],
  ['PB', 'Paraíba', 'Nordeste', 4145, '25'],
  ['PR', 'Paraná', 'Sul', 11824, '41'],
  ['PE', 'Pernambuco', 'Nordeste', 9539, '26'],
  ['PI', 'Piauí', 'Nordeste', 3375, '22'],
  ['RJ', 'Rio de Janeiro', 'Sudeste', 17219, '33'],
  ['RN', 'Rio Grande do Norte', 'Nordeste', 3446, '24'],
  ['RS', 'Rio Grande do Sul', 'Sul', 11229, '43'],
  ['RO', 'Rondônia', 'Norte', 1746, '11'],
  ['RR', 'Roraima', 'Norte', 716, '14'],
  ['SC', 'Santa Catarina', 'Sul', 8058, '42'],
  ['SP', 'São Paulo', 'Sudeste', 45973, '35'],
  ['SE', 'Sergipe', 'Nordeste', 2291, '28'],
  ['TO', 'Tocantins', 'Norte', 1577, '17']
];

const TOTAL_BRAZIL_POP = STATES_META.reduce((acc, [, , , pop]) => acc + pop, 0);

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const IBGE_CODE_TO_UF = {
  '11': 'RO', '12': 'AC', '13': 'AM', '14': 'RR', '15': 'PA', '16': 'AP', '17': 'TO',
  '21': 'MA', '22': 'PI', '23': 'CE', '24': 'RN', '25': 'PB', '26': 'PE', '27': 'AL', '28': 'SE', '29': 'BA',
  '31': 'MG', '32': 'ES', '33': 'RJ', '35': 'SP',
  '41': 'PR', '42': 'SC', '43': 'RS',
  '50': 'MS', '51': 'MT', '52': 'GO', '53': 'DF'
};

const REGION_CLASS_BY_NAME = {
  'Norte': 'reg-norte',
  'Nordeste': 'reg-nordeste',
  'Centro-Oeste': 'reg-centro',
  'Sudeste': 'reg-sudeste',
  'Sul': 'reg-sul'
};
