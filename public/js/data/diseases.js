/* Catálogo de doenças: rótulos, cores, taxas, endpoints e orientações de saúde. */

const DISEASES = {
  dengue: {
    label: 'Dengue',
    shortLabel: 'Dengue',
    color: '#3185b8',
    deathRate: 0.0009,
    recoveryRate: 0.965,
    firstYear: 1981,
    endpoint: '/arboviroses/dengue',
    responseKey: 'dengue',
    query: '?nu_ano=2025&limit=250',
    guidance: {
      prevention: [
        { title: 'Eliminação de criadouros', text: 'Esvazie pratos de plantas, calhas, pneus e recipientes que acumulem água parada semanalmente.' },
        { title: 'Proteção individual', text: 'Use repelentes registrados na Anvisa, telas em janelas e roupas que cubram braços e pernas.' },
        { title: 'Imunização SUS', text: 'Verifique a disponibilidade da vacina contra a dengue nas unidades básicas de saúde para o público elegível.' }
      ],
      treatment: [
        { title: 'Hidratação imediata', text: 'Ingira líquidos abundantemente (água, soro de reidratação oral e sucos naturais) desde os primeiros sintomas.' },
        { title: 'Controle sintomático', text: 'Utilize apenas antitérmicos prescritos (como dipirona ou paracetamol) sob orientação médica.' },
        { title: 'Medicações proibidas', text: 'Nunca utilize ácido acetilsalicílico (AAS) ou anti-inflamatórios não esteroidais pelo risco de hemorragia.' }
      ],
      alerts: [
        { title: 'Dor abdominal intensa', text: 'Dor contínua na barriga ou sensibilidade ao toque indica possível evolução para dengue grave.' },
        { title: 'Sangramentos e tontura', text: 'Sangramento nasal, gengival, vômitos persistentes ou queda de pressão exigem atendimento de urgência.' },
        { title: 'Letargia ou irritabilidade', text: 'Sonolência excessiva ou agitação súbita após a queda da febre são sinais críticos.' }
      ]
    }
  },
  mpox: {
    label: 'Mpox',
    shortLabel: 'Mpox',
    color: '#9b6bc7',
    deathRate: 0.0016,
    recoveryRate: 0.975,
    firstYear: 2022,
    endpoint: '/vigilancia-e-meio-ambiente/mpox',
    responseKey: 'mpox',
    query: '?limit=250',
    guidance: {
      prevention: [
        { title: 'Evitar contato com lesões', text: 'Não toque em erupções cutâneas, crostas ou fluidos corporais de pessoas com suspeita ou confirmação.' },
        { title: 'Higiene e objetos pessoais', text: 'Não compartilhe toalhas, roupas de cama, talheres ou utensílios e higienize as mãos regularmente.' },
        { title: 'Vacinação prioritária', text: 'Grupos de maior exposição devem buscar os centros de referência para imunização preventiva.' }
      ],
      treatment: [
        { title: 'Isolamento domiciliar', text: 'Mantenha isolamento até que todas as crostas das lesões caiam e uma nova camada de pele se forme.' },
        { title: 'Cuidado com as lesões', text: 'Mantenha as erupções limpas, secas e cobertas quando necessário para evitar infecções bacterianas secundárias.' },
        { title: 'Suporte clínico', text: 'O tratamento é focado no alívio da dor, febre e hidratação; antivirais específicos são restritos a casos graves.' }
      ],
      alerts: [
        { title: 'Acometimento ocular ou oral', text: 'Lesões próximas aos olhos ou na boca/garganta que dificultem engolir exigem avaliação médica imediata.' },
        { title: 'Infecção secundária', text: 'Vermelhidão intensa, pus ou aumento de dor nas lesões indicam necessidade de antibiótico prescrito.' },
        { title: 'Imunossuprimidos e gestantes', text: 'Pessoas com baixa imunidade, crianças e gestantes requerem monitoramento hospitalar próximo.' }
      ]
    }
  },
  chikungunya: {
    label: 'Chikungunya',
    shortLabel: 'Chikungunya',
    color: '#e06d53',
    deathRate: 0.0011,
    recoveryRate: 0.945,
    firstYear: 2014,
    endpoint: '/arboviroses/chikungunya',
    responseKey: 'chikungunya',
    query: '?limit=250',
    guidance: {
      prevention: [
        { title: 'Controle do Aedes aegypti', text: 'Mantenha caixas d’água vedadas e elimine qualquer foco de água parada no ambiente doméstico.' },
        { title: 'Barreiras físicas', text: 'Instale mosquiteiros e telas milimétricas em portas e janelas, especialmente em áreas com surtos.' },
        { title: 'Repelentes tópicos', text: 'Reaplique repelente conforme orientação do fabricante durante todo o período diurno.' }
      ],
      treatment: [
        { title: 'Repouso e hidratação', text: 'Repouso absoluto na fase febril aguda associado à ingestão contínua de líquidos.' },
        { title: 'Manejo da dor articular', text: 'Analgésicos escalonados prescritos pelo médico; fisioterapia pode ser indicada na fase subaguda/crônica.' },
        { title: 'Evitar automedicação', text: 'Não use corticoides ou anti-inflamatórios na fase inicial sem avaliação médica para descartar dengue.' }
      ],
      alerts: [
        { title: 'Febre alta persistente', text: 'Febre acima de 39°C por mais de 3 dias associada a dor articular incapacitante.' },
        { title: 'Sinais neurológicos', text: 'Confusão mental, rigidez de nuca ou fraqueza muscular extrema requerem pronto-socorro.' },
        { title: 'Idosos e neonatos', text: 'Recém-nascidos e idosos com comorbidades têm maior risco de complicações sistêmicas.' }
      ]
    }
  },
  oropouche: {
    label: 'Febre do Oropouche',
    shortLabel: 'Oropouche',
    color: '#38a879',
    deathRate: 0.0005,
    recoveryRate: 0.985,
    firstYear: 1960,
    endpoint: '/arboviroses/oropouche',
    responseKey: 'oropouche',
    query: '?limit=250',
    guidance: {
      prevention: [
        { title: 'Proteção contra o maruim', text: 'Use roupas de manga longa e calças compridas em áreas de mata, rios e plantações, sobretudo ao entardecer.' },
        { title: 'Limpeza de matéria orgânica', text: 'Evite acúmulo de folhas úmidas, cascas de frutas e lixo orgânico nos quintais, onde o vetor se reproduz.' },
        { title: 'Telas de malha fina', text: 'Prefira telas com trama bem fechada, pois o mosquito-pólvora (Culicoides paraensis) é menor que o pernilongo.' }
      ],
      treatment: [
        { title: 'Tratamento de suporte', text: 'Não há antiviral específico; recomenda-se repouso, hidratação rigorosa e controle de febre e cefaleia.' },
        { title: 'Acompanhamento de recidiva', text: 'Os sintomas podem retornar após 1 a 2 semanas; mantenha repouso caso haja recaída.' },
        { title: 'Diagnóstico diferencial', text: 'Procure a UBS para testagem laboratorial e diferenciação de dengue e malária.' }
      ],
      alerts: [
        { title: 'Cefaleia intensa e fotofobia', text: 'Dor de cabeça muito forte atrás dos olhos ou intolerância à luz podem sinalizar meningite asséptica.' },
        { title: 'Gestantes', text: 'Gestantes com febre ou manchas na pele devem buscar acompanhamento pré-natal especializado imediatamente.' },
        { title: 'Vômitos e prostração', text: 'Incapacidade de manter hidratação oral exige suporte venoso em unidade de saúde.' }
      ]
    }
  },
  covid: {
    label: 'COVID-19 (e-SUS Notifica)',
    shortLabel: 'COVID',
    color: '#37b5ae',
    deathRate: 0.0182,
    recoveryRate: 0.981,
    firstYear: 2020,
    endpoint: '/vigilancia-e-meio-ambiente/notificacoes-de-sindrome-gripal-leve-2024',
    responseKey: 'notificacoes_sindrome_gripal_leve',
    query: '?limit=250',
    guidance: {
      prevention: [
        { title: 'Vacinação atualizada', text: 'Mantenha as doses de reforço em dia, especialmente idosos, gestantes, imunossuprimidos e profissionais de saúde.' },
        { title: 'Ventilação de ambientes', text: 'Mantenha janelas abertas e priorize espaços bem arejados em locais com aglomeração.' },
        { title: 'Uso de máscaras', text: 'Utilize máscara bem ajustada ao apresentar sintomas respiratórios ou ao visitar hospitais.' }
      ],
      treatment: [
        { title: 'Antivirais precoces', text: 'Pacientes de alto risco com teste positivo devem ser avaliados até o 5º dia para uso de antiviral pelo SUS.' },
        { title: 'Isolamento respiratório', text: 'Permaneça em repouso, hidratado e afastado de pessoas vulneráveis durante o período de transmissão.' },
        { title: 'Monitoramento de oxigênio', text: 'Acompanhe a temperatura e, se disponível, a saturação de oxigênio com oxímetro.' }
      ],
      alerts: [
        { title: 'Falta de ar ou cansaço', text: 'Dificuldade para respirar aos pequenos esforços ou saturação de oxigênio abaixo de 95%.' },
        { title: 'Dor ou pressão no peito', text: 'Desconforto torácico persistente exige avaliação médica imediata.' },
        { title: 'Febre persistente', text: 'Retorno da febre após melhora inicial pode indicar pneumonia secundária.' }
      ]
    }
  },
  srag: {
    label: 'SRAG',
    shortLabel: 'SRAG',
    color: '#e3a94d',
    deathRate: 0.084,
    recoveryRate: 0.89,
    firstYear: 2009,
    endpoint: '/vigilancia-e-meio-ambiente/srag-2019-2026',
    responseKey: 'srag_2019_2026',
    query: '?limit=250',
    guidance: {
      prevention: [
        { title: 'Imunização combinada', text: 'Vacine-se anualmente contra Influenza e mantenha em dia as vacinas contra COVID-19 e Pneumococo.' },
        { title: 'Higiene das mãos', text: 'Lave as mãos com água e sabão ou use álcool 70% após contato com superfícies compartilhadas.' },
        { title: 'Proteção de lactentes e idosos', text: 'Evite contato de pessoas gripadas com bebês prematuros e idosos frágeis.' }
      ],
      treatment: [
        { title: 'Atendimento hospitalar', text: 'A SRAG exige avaliação médica urgente para suporte ventilatório e oxigenoterapia quando necessário.' },
        { title: 'Antivirais específicos', text: 'Uso precoce de oseltamivir em casos suspeitos de Influenza grave conforme protocolo do Ministério da Saúde.' },
        { title: 'Coleta de painel viral', text: 'Swab nasofaríngeo para identificar Influenza A/B, VSR, SARS-CoV-2 ou outros vírus respiratórios.' }
      ],
      alerts: [
        { title: 'Desconforto respiratório grave', text: 'Respiração acelerada, batimento de asa de nariz ou retração intercostal (especialmente em crianças).' },
        { title: 'Cianose', text: 'Coloração azulada nos lábios ou pontas dos dedos indica baixa oxigenação crítica.' },
        { title: 'Rebaixamento de consciência', text: 'Sonolência extrema, desorientação ou queda abrupta da pressão arterial.' }
      ]
    }
  }
};
