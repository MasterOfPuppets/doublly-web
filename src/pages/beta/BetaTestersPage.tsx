import { detectLanguage, type AppLanguage } from '../../lib/locale'

interface ItemGroup {
  title: string
  items: string[]
}

interface BetaPageContent {
  title: string
  subtitle: string
  aboutTitle: string
  aboutText: string
  feedback: ItemGroup
  backlogTitle: string
  backlogGroups: ItemGroup[]
  evolution: ItemGroup
}

const CONTENT: Record<AppLanguage, BetaPageContent> = {
  pt: {
    title: 'Beta-testers',
    subtitle: 'Espaço de apoio aos testes beta. Esta página pode evoluir para Help no futuro.',
    aboutTitle: 'Sobre o sistema e o que estamos a validar',
    aboutText:
      'O Doublly organiza a gestão financeira por projetos, com contas e subcontas em árvore. ' +
      'Em cada conta podes definir orçamento, registar movimentos e acompanhar o total gasto e o valor restante. ' +
      'Nesta fase beta, estamos a validar usabilidade, velocidade de operação e consistência visual dos fluxos principais.',
    feedback: {
      title: 'Como dar feedback',
      items: [
        'Usa o botão de feedback visível na app.',
        'Explica o que estavas a fazer e o que esperavas que acontecesse.',
        'Se houver erro, inclui o comportamento observado e os passos para reproduzir.',
      ],
    },
    backlogTitle: 'Backlog',
    backlogGroups: [
      {
        title: 'Estabilidade e UX atual',
        items: [
          'Sistema global de mensagens de sucesso, erro e aviso.',
          'Mensagens mais claras nos modais em vez de erro genérico.',
          'Rever atualização de dados após ações para evitar informação desatualizada.',
        ],
      },
      {
        title: 'Conta, login e onboarding',
        items: ['Adicionar registo com email/password para novos utilizadores.'],
      },
      {
        title: 'Orçamento e visualização financeira',
        items: [
          'Escolha por projeto entre modo restante e modo desvio.',
          'Resumo em ramos colapsados com totais e contagens.',
        ],
      },
      {
        title: 'Produtividade de movimentos',
        items: [
          'Ordenação de movimentos por conta (data, alfabética e manual).',
          'Criar movimento a partir de fatura/talão por foto (v2).',
          'Estado do movimento com histórico de transições.',
        ],
      },
    ],
    evolution: {
      title: 'Evolução',
      items: [
        'Movimentos recorrentes.',
        'Metas de poupança.',
        'Relatórios e gráficos.',
        'Partilha de projeto.',
        'Reconciliação de conta.',
        'Alertas e notificações.',
        'Templates de projeto para acelerar a criação de novos projetos.',
        'App Android nativa.',
      ],
    },
  },
  en: {
    title: 'Beta testers',
    subtitle: 'Support area for beta testing. This page may become Help in the future.',
    aboutTitle: 'About the system and what we are validating',
    aboutText:
      'Doublly organises financial management by project, with accounts and sub-accounts in a tree. ' +
      'For each account you can set a budget, log expenses and track the total spent and the amount left. ' +
      'During this beta we are validating usability, speed of use and visual consistency of the main flows.',
    feedback: {
      title: 'How to give feedback',
      items: [
        'Use the feedback button available in the app.',
        'Explain what you were doing and what you expected to happen.',
        'If something went wrong, include what you saw and the steps to reproduce it.',
      ],
    },
    backlogTitle: 'Backlog',
    backlogGroups: [
      {
        title: 'Stability and current UX',
        items: [
          'Global success, error and warning messages.',
          'Clearer messages in dialogs instead of generic errors.',
          'Refresh data after actions to avoid showing stale information.',
        ],
      },
      {
        title: 'Account, sign-in and onboarding',
        items: ['Email/password sign-up for new users.'],
      },
      {
        title: 'Budget and financial view',
        items: [
          'Per-project choice between remaining and deviation mode.',
          'Totals and counts summary on collapsed branches.',
        ],
      },
      {
        title: 'Expense productivity',
        items: [
          'Sort expenses per account (date, alphabetical and manual).',
          'Create an expense from a photo of a receipt or invoice (v2).',
          'Expense status with transition history.',
        ],
      },
    ],
    evolution: {
      title: 'Roadmap',
      items: [
        'Recurring expenses.',
        'Savings goals.',
        'Reports and charts.',
        'Project sharing.',
        'Account reconciliation.',
        'Alerts and notifications.',
        'Project templates to speed up creating new projects.',
        'Native Android app.',
      ],
    },
  },
}

function ItemList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function BetaTestersPage() {
  const content = CONTENT[detectLanguage()]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{content.subtitle}</p>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">{content.aboutTitle}</h2>
        <p className="mt-3 text-sm leading-6 text-gray-700">{content.aboutText}</p>

        <h3 className="mt-6 text-sm font-semibold text-gray-900">{content.feedback.title}</h3>
        <ItemList items={content.feedback.items} />

        <h3 className="mt-6 text-sm font-semibold text-gray-900">{content.backlogTitle}</h3>
        {content.backlogGroups.map((group) => (
          <div key={group.title}>
            <h4 className="mt-4 text-sm font-semibold text-gray-900">{group.title}</h4>
            <ItemList items={group.items} />
          </div>
        ))}

        <h3 className="mt-6 text-sm font-semibold text-gray-900">{content.evolution.title}</h3>
        <ItemList items={content.evolution.items} />
      </section>
    </div>
  )
}
