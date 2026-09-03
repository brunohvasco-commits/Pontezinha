import { PageHeader, Card, Badge } from "../../components/ui";
import type { ReactNode } from "react";

export default function ManualPage() {
  return (
    <div>
      <PageHeader
        title="Manual da Pontezinha"
        subtitle="Guia completo do sistema — como cada papel funciona e as dúvidas mais comuns. Visível só para administradores."
      />

      <ManualSection title="Visão geral">
        <Card>
          <p className="text-sm text-gray-700">
            A Pontezinha organiza a entrada e a saída das crianças na área
            infantil, com um número por criança a cada dia, etiqueta
            impressa, mensagens com os voluntários e histórico de
            atividades. O sistema cobre as unidades cadastradas em{" "}
            <span className="font-medium text-brand-700">Igrejas</span> —
            cada uma com seus próprios horários de culto, voluntários e
            numeração diária. Qualquer pessoa se cadastra sozinha pelo link
            do sistema, escolhendo se é pai/responsável ou voluntário; o
            acesso é liberado na hora, sem precisar confirmar e-mail.
          </p>
        </Card>
      </ManualSection>

      <ManualSection title="Os três papéis">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <RoleCard
            icon="👨‍👩‍👧"
            title="Pai / Responsável"
            description="Cadastra os filhos e quem mais pode buscá-los, solicita o check-in e acompanha tudo em tempo real."
            items={[
              "Meus filhos + autorizados a buscar",
              "Solicitar check-in",
              "Conversa com a Pontezinha",
              "Histórico e atividades",
            ]}
          />
          <RoleCard
            icon="🙋"
            title="Voluntário"
            description="Confirma as chegadas, controla as saídas e mantém os pais informados. Precisa ser aprovado por um admin da igreja antes de acessar."
            items={[
              "Fila de check-in para confirmar",
              "Lista de crianças por idade",
              "Check-out por pessoa autorizada",
              "Mensagens e atividades do dia",
            ]}
          />
          <RoleCard
            icon="🛠️"
            title={
              <>
                Administrador{" "}
                <Badge tone="blue">global</Badge>{" "}
                <Badge tone="yellow">de igreja</Badge>
              </>
            }
            description="Cadastra a estrutura do sistema e gerencia pessoas. Pode ser global (todas as igrejas) ou de uma igreja específica."
            items={[
              "Igrejas e horários de culto",
              "Aprovação de voluntários",
              "Edição de cadastros e senhas",
              "Relatórios de frequência",
            ]}
          />
        </div>
      </ManualSection>

      <ManualSection
        title="Como funciona o check-in"
        subtitle="Em duas etapas — o pai solicita, o voluntário confirma presencialmente — para garantir que a criança realmente está sendo entregue antes de gerar o número e a etiqueta."
      >
        <div className="space-y-3">
          <StepCard
            n={1}
            tag="Pai"
            title="Solicita o check-in"
            description={
              <>
                No app, escolhe a igreja, o horário do culto e o(s)
                filho(s), e toca em &ldquo;Solicitar check-in&rdquo;. O
                pedido entra na fila da unidade, ainda sem número.
              </>
            }
          />
          <StepCard
            n={2}
            tag="Voluntário"
            title="Confirma na chegada"
            description="A fila atualiza em tempo real na tela do voluntário. Ao ver a criança pessoalmente, ele confirma o pedido."
          />
          <StepCard
            n={3}
            tag="Sistema"
            title="Gera o número do dia e a etiqueta"
            description={
              <>
                A confirmação atribui o próximo número da sequência{" "}
                <strong>daquela igreja, naquele dia</strong> (reinicia
                todo dia) e abre a impressão de duas etiquetas idênticas —
                uma para a criança, outra para o responsável.
              </>
            }
          />
          <StepCard
            n={4}
            tag="Voluntário"
            title="Check-out só por quem está autorizado"
            description={
              <>
                Na saída, o voluntário abre a tela de check-out, que
                mostra <strong>apenas</strong> o responsável e as pessoas
                que a família cadastrou como autorizadas a buscar aquela
                criança. Ele marca quem retirou.
              </>
            }
            isLast
          />
        </div>
      </ManualSection>

      <ManualSection title="Enquanto a criança está lá">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FeatureCard
            icon="💬"
            title="Mensagens"
            description="Conversa vinculada àquele check-in, para avisos ou perguntas. Fica disponível enquanto a criança está presente e continua acessível para leitura depois, no histórico."
          />
          <FeatureCard
            icon="📋"
            title="Atividades do dia"
            description="O voluntário registra o que foi aplicado na sessão. O registro aparece automaticamente no histórico de todas as crianças que estavam presentes naquele horário."
          />
          <FeatureCard
            icon="🔢"
            title="Lista por idade"
            description="Voluntários e admins veem as crianças presentes agrupadas por idade — menores de 1 ano, depois 1, 2, 3 anos… — para organizar as turmas na hora."
          />
          <FeatureCard
            icon="🕘"
            title="Histórico e relatórios"
            description="O pai revê os check-ins anteriores dos filhos e as atividades de cada dia; o admin acompanha a frequência por igreja e período."
          />
        </div>
      </ManualSection>

      <ManualSection
        title="Administração"
        subtitle="Um administrador global enxerga e edita tudo, em todas as igrejas. Um administrador de igreja tem as mesmas ferramentas, mas só para a própria unidade. O admin global promove alguém a admin de igreja pela tela de Usuários."
      >
        <div className="space-y-2">
          <AdminRow
            label={
              <>
                Igrejas <Badge tone="blue">global</Badge>
              </>
            }
            description="Cadastro das unidades atendidas pelo sistema. Só o admin global adiciona ou remove uma igreja."
          />
          <AdminRow
            label="Horários"
            description="Horários de culto disponíveis para check-in em cada igreja. Um admin de igreja cadastra os da própria unidade."
          />
          <AdminRow
            label="Usuários"
            description="Lista de todos os cadastros (global) ou só os da própria igreja (admin de igreja): aprova voluntários, edita nome/telefone, e redefine senha de quem esqueceu a sua."
          />
          <AdminRow
            label="Relatórios"
            description="Frequência de check-ins por igreja e período, para acompanhar o movimento da Pontezinha ao longo do tempo."
          />
        </div>
      </ManualSection>

      <ManualSection title="Perguntas frequentes">
        <div className="space-y-2">
          <Faq q="Como eu me torno administrador?">
            Quando ainda não existe nenhum administrador global no sistema,
            a primeira pessoa que faz login vê a opção &ldquo;Tornar-me
            administrador&rdquo;. Depois que alguém assume esse papel,
            novos administradores — globais ou de uma igreja — só podem
            ser criados por um administrador global já existente, pela
            tela de Usuários.
          </Faq>
          <Faq q="Como aprovo um novo voluntário?">
            Voluntários se cadastram sozinhos, mas ficam com o acesso
            bloqueado até um administrador (global ou da própria igreja)
            aprovar. Isso é feito na tela Usuários, marcando o cadastro
            como aprovado.
          </Faq>
          <Faq q="Um usuário esqueceu a senha. O que eu faço?">
            Redefina a senha dele na tela de Usuários (global, ou o da
            igreja dele, se for voluntário). A nova senha passa a valer
            imediatamente — não precisa de e-mail.
          </Faq>
          <Faq q="Quem pode buscar uma criança na Pontezinha?">
            O responsável sempre pode. Além disso, qualquer pessoa que a
            família cadastrar na lista de autorizados daquele filho. No
            check-out, o voluntário só vê e só pode selecionar essas
            pessoas — ninguém fora da lista consegue retirar a criança.
          </Faq>
          <Faq q="O que é o número que aparece na etiqueta?">
            É a posição da criança na fila daquela igreja naquele dia — o
            &ldquo;Nº 04&rdquo; significa que foi a quarta criança
            confirmada na unidade. A contagem é independente por igreja e
            reinicia todo dia.
          </Faq>
          <Faq q="É preciso confirmar e-mail para usar o sistema?">
            Não. O cadastro libera o acesso na hora, para pais e para
            voluntários (a aprovação do voluntário continua sendo manual,
            feita por um admin).
          </Faq>
          <Faq q="Qual a diferença entre admin global e admin de igreja?">
            As telas são as mesmas, mas o alcance muda: o admin global vê e
            edita tudo, em todas as unidades, e é o único que cadastra
            novas igrejas. O admin de igreja tem exatamente as mesmas
            ferramentas, só que restritas à sua própria unidade.
          </Faq>
          <Faq q="As mensagens somem depois que o check-out é feito?">
            Não é mais possível enviar novas mensagens depois do
            check-out, mas a conversa continua salva e pode ser reaberta
            para leitura no histórico do responsável.
          </Faq>
          <Faq q="Os dados de uma igreja ficam visíveis para outra?">
            Não. As regras de acesso do banco de dados isolam cada família
            — um responsável só enxerga seus próprios filhos e check-ins —
            e cada igreja — um voluntário ou admin de igreja só enxerga o
            que acontece na sua própria unidade.
          </Faq>
          <Faq q="Dá para usar pelo celular?">
            Sim. O sistema é um site responsivo, pensado para ser usado no
            navegador do celular tanto por pais quanto por voluntários —
            não precisa instalar nenhum aplicativo.
          </Faq>
        </div>
      </ManualSection>
    </div>
  );
}

function ManualSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-8">
      <h2 className="font-display text-lg font-semibold text-brand-800">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-1 max-w-2xl text-sm text-gray-500">{subtitle}</p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function RoleCard({
  icon,
  title,
  description,
  items,
}: {
  icon: string;
  title: ReactNode;
  description: string;
  items: string[];
}) {
  return (
    <Card>
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-100 text-lg">
        {icon}
      </div>
      <h3 className="font-display text-sm font-semibold text-gray-900">
        {title}
      </h3>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
      <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs text-gray-500">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Card>
  );
}

function StepCard({
  n,
  tag,
  title,
  description,
  isLast,
}: {
  n: number;
  tag: string;
  title: string;
  description: ReactNode;
  isLast?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-sm font-semibold text-white">
          {n}
        </div>
        {!isLast && <div className="mt-1 w-px flex-1 bg-gray-200" />}
      </div>
      <Card className="mb-1 flex-1">
        <Badge tone="red">{tag}</Badge>
        <h4 className="mt-1.5 font-display text-sm font-semibold text-brand-800">
          {title}
        </h4>
        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
      </Card>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Card>
      <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-gray-900">
        <span>{icon}</span>
        {title}
      </h3>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
    </Card>
  );
}

function AdminRow({
  label,
  description,
}: {
  label: ReactNode;
  description: string;
}) {
  return (
    <Card className="grid grid-cols-1 gap-1 sm:grid-cols-[8rem_1fr] sm:items-baseline sm:gap-3">
      <span className="font-display text-sm font-semibold text-brand-800">
        {label}
      </span>
      <span className="text-xs text-gray-500">{description}</span>
    </Card>
  );
}

function Faq({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-gray-100 bg-white shadow-[0_2px_10px_-2px_rgba(20,60,60,0.08)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-display text-sm font-semibold text-gray-900 marker:content-none">
        {q}
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="px-4 pb-3 text-xs text-gray-500">{children}</div>
    </details>
  );
}
