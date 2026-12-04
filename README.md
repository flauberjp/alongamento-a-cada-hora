# Alongamento a Cada Hora

Uma pausa para alongar a cada hora, das **9h às 17h**, com um vídeo demonstrativo em cada horário.

Versão standalone, sem dependências: só HTML, CSS e JavaScript puro. Não precisa instalar nada nem rodar build. Também é um PWA: dá para instalar no telefone e usar offline (exceto os vídeos).

## O que o app faz

- **9 horários por dia (9h às 17h)**, cada um com uma sugestão de alongamento diferente (título, instruções curtas e duração sugerida) e um vídeo demonstrativo do YouTube.
- **Marcação:** em cada horário, marque **Alonguei** ou **Não deu**, e desfaça quando quiser. As marcações ficam salvas no navegador (localStorage), por data (`AAAA-MM-DD`) e hora.
- **Progresso:** o anel mostra o progresso rumo à meta de 9 pausas do dia — o número grande dentro do círculo é o **total de alongamentos do dia** (pausas de hora em hora + alongamentos avulsos), com “pausas / feitas” em duas linhas e “de 9 da meta” embaixo; ao lado do anel aparece o detalhamento (“X de 9 pausas da meta”, e com avulsos “X pausas + N avulsos = Y alongamentos”). O preenchimento do anel é só das pausas de hora em hora. Tem também contagem regressiva para o próximo lembrete e a sequência de dias alongando (dias seguidos com pelo menos uma pausa feita).
- **Lembretes:** um interruptor liga/desliga os lembretes de hora em hora (a escolha fica salva). Na hora da pausa, aparece um banner dentro do app e, se você permitir, uma notificação do navegador.
- **Dias da semana:** os lembretes só disparam nos dias ativados. Por padrão, **segunda a sexta ligados e sábado e domingo desligados** — cada dia pode ser ligado ou desligado separadamente, e dá para restaurar o padrão. Nos dias desativados não há banner, vídeo automático nem notificação; a contagem para o próximo lembrete pula para o próximo dia ativo (por exemplo, sexta depois das 17h → segunda às 9h). Você ainda pode ver e marcar as pausas manualmente num dia desativado, e dias desativados não contam nem quebram a sequência.
- **Vídeos:** cada horário tem o botão **“Ver como fazer”**, que abre o vídeo do YouTube incorporado dentro da própria página (com o link **“Assistir no YouTube”** como alternativa). Quando chega a hora do alongamento, o vídeo daquela pausa abre sozinho e toca em loop, sem som — toque no vídeo para ativar o som. Dá para fechar o vídeo; ele só não reabre naquele horário.
- **Histórico:** veja e corrija as marcações dos últimos 7 dias, navegando entre os dias e voltando para hoje. Os alongamentos avulsos aparecem no histórico como “+N avulsos” ao lado da contagem do dia — e cada linha mostra também a água daquele dia (“🥛 750 ml”, com “meta 💧” quando bate os 3 litros; dia sem água mostra “🥛 0 ml”), numa pílula azul bem visível que está em todas as linhas, sem exceção.
- **Alongamento avulso:** fez um alongamento fora dos horários? Toque em **“Registrei um alongamento agora”**, marque o que você alongou (ou deixe em “Geral”) e toque em **“Salvar alongamento”**. Pronto, em 2 passos. Os avulsos ficam salvos com data e hora, aparecem na lista do dia (com “Desfazer” para apagar) e no histórico — e **somam no número grande dentro do anel**, que é o total de alongamentos do dia. Mas **não contam** no preenchimento do anel (que é só das 9 pausas), não contam na sequência de dias e não disparam lembretes.
- **Água do dia:** na lateral direita da página fica um trilho fixo com uma garrafa alta e estreita e o botão **“+ 🥛”** no topo dela — um toque registra um copo d'água de **150 ml**, sem formulário. A meta é **3 litros por dia** (20 copos), e a garrafa enche de baixo para cima conforme você bebe, mostrando **“X ml”**, **“Y/20 copos”** e quantos copos faltam, com um botão **“↩ Desfazer”** para tirar o último copo. O conteúdo rola para cima e para baixo, mas a garrafa fica sempre no mesmo lugar, visível. Cada dia começa em 0; o total de um dia passado fica salvo para consulta.
- **Responsivo:** o layout se adapta do celular (a partir de 320px) ao computador, com alvos de toque de pelo menos 44px e vídeo em 16:9 ocupando a largura da tela, sem rolagem horizontal. A etiqueta “agora” do horário atual é pequena e cabe dentro da coluna da hora, sem cobrir o título nem o status do horário (“Não deu dessa vez” / “Alonguei ✓”).

## Alongamento avulso (fora dos horários)

É o alongamento que você faz quando quer, fora das 9 pausas de hora em hora. Em 2 passos:

1. Toque em **“Registrei um alongamento agora”** (logo depois do anel de progresso).
2. Marque o que você alongou e toque em **“Salvar alongamento”**.

As opções são checkboxes e dá para marcar uma ou mais de uma: Pescoço e ombros, Coluna e costas, Punhos e mãos, Quadril e pernas, Peito e postura, Laterais do tronco, Pernas e panturrilhas e Corpo todo. Se não quiser especificar, deixe em **“Geral”** (vem marcado por padrão): marcar uma parte específica desmarca o “Geral”, e desmarcar todas as partes volta para “Geral”.

O que os avulsos fazem e o que não fazem:

- Ficam salvos com data e hora, aparecem na lista do dia (com “Desfazer” para apagar) e contam no histórico como “+N avulsos”.
- **Não contam** no preenchimento do anel nem na sequência de dias e **não disparam** lembretes — o anel e a sequência são só das pausas de hora em hora. Mas **somam no número grande dentro do anel**, que mostra o total de alongamentos do dia (pausas + avulsos).

## Água do dia

Alongar e beber água andam juntos — por isso o app também acompanha a água do dia, num trilho fixo na **lateral direita** da página: uma garrafa alta e estreita que fica sempre visível, no mesmo lugar, enquanto o resto do conteúdo rola para cima e para baixo. No celular ela fica mais fina (64px); no computador, um pouco mais larga (72px) — e o conteúdo tem espaço à direita para nada ficar escondido atrás dela.

- **Registrar:** no topo da garrafa, toque no botão **“+ 🥛”**. Cada toque soma **um copo de 150 ml** ao total de hoje. Sem formulário, sem confirmação — é só tocar.
- **Meta:** **3 litros por dia** (3000 ml = 20 copos de 150 ml).
- **Garrafinha:** a garrafa enche de baixo para cima conforme você bebe, mostrando dentro dela a porcentagem **da meta** — os 75% de altura da garrafa são 100% da meta, então 1500 ml = 50%, 3000 ml = 100% (na linha da meta) e acima dela a % continua subindo (3150 ml = 105%, 4000 ml = 133%), para registrar que você continua bebendo. Abaixo dela o total em ml (**“750 ml”**), quantos copos já foram (**“5/20 copos”**) e quantos faltam. Quando a meta é batida, aparece **“Meta batida! 💧”** (com o extra, ex. “+150 ml extra”). A garrafa cheia vale **4 litros**: a meta de **3 litros** fica numa **linha brilhante amarela aos 75% da garrafa, com a etiqueta “3 L” centralizada** sobre a linha (centralizada em relação à tampa) — o quarto de cima é água extra, num **azul bem mais intenso** que o azul de baixo da linha, para mostrar que a meta foi atingida e ele bebeu bem além do necessário; a garrafa nunca transborda (cheia = 4 litros, o total continua contando, ex. “4200 ml · +1200 ml extra”). O **azul da água vai ficando mais profundo** conforme você bebe mais copos.
- **Desfazer:** tocou sem querer? O botão **“↩”** no trilho tira um copo do total de hoje (nunca abaixo de 0).
- **Por dia:** cada dia começa em 0. Navegando para um dia passado, você vê o total de água daquele dia (só consulta — o botão “+ 🥛” soma sempre no dia de hoje, e o “Desfazer” só vale para hoje).
- Os copos ficam salvos no navegador (`localStorage`, chave `alongamento-agua-v1`, por data), junto com o resto dos dados do app. A água **não conta** nas pausas de alongamento nem na sequência de dias — é um acompanhamento separado.

## Instalar no telefone (PWA)

O app é um PWA e pode ser instalado na tela de início, sem loja de aplicativos. O ícone é um SVG (sem imagens PNG) e o service worker guarda o app para uso offline.

### Android (Chrome)

1. Abra o site (por exemplo, no GitHub Pages) no Chrome.
2. Toque no menu **⋮** e depois em **“Instalar app”** ou **“Adicionar à tela inicial”**.
3. Confirme. O app abre em tela cheia, como um aplicativo instalado.

O botão **“⬇ Instalar app”** fica no topo, no cabeçalho do app (igual ao do YouTube Personalizado) — não há mais a caixa grande “Instalar no telefone”: quando o navegador oferece a instalação, o botão fica ativo e abre o diálogo de instalação; antes disso, ele fica desativado (acinzentado) e um toque nele mostra uma linha logo abaixo do cabeçalho com os passos manuais (Chrome: menu ⋮ > “Instalar app”; iPhone/iPad: Compartilhar > “Adicionar à Tela de Início”), que pode ser fechada com o ✕. Quando o app já está instalado, o botão some.

### iPhone / iPad (Safari)

1. Abra o site no Safari.
2. Toque em **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **“Adicionar à Tela de Início”** e confirme.

O próprio app mostra essa dica no iPhone/iPad. Limitação do iOS: o ícone da tela de início é um SVG neste projeto; o iOS espera um ícone PNG para mostrar o ícone personalizado — sem um PNG, o iPhone pode mostrar um ícone genérico ou uma captura da página. O app funciona normalmente do mesmo jeito.

### Atalhos do app (Android)

Depois de instalado, segure o ícone do app na tela de início para ver os atalhos rápidos:

- **Pausa de hoje** — abre o app direto nas pausas de hoje (9h às 17h).
- **Últimos 7 dias** — abre o app direto no histórico.
- **Lembretes** — abre o app direto nas configurações de lembretes.

Os atalhos são ações rápidas, não um widget ao vivo na tela de início: eles abrem o app já na seção certa. Um widget de verdade no Android, com o progresso (por exemplo, “3/9”) visível sem abrir o app, precisa de código nativo — não dá para fazer só com PWA.

### Widget no Windows 11 (Painel de Widgets)

No Windows 11, o PWA **tem** widget de verdade, no Painel de Widgets — recurso experimental do Microsoft Edge (a partir do Edge 108), só no Windows 11. Ele mostra o progresso de hoje (“X/9 pausas feitas”), a próxima pausa (hora e alongamento) e um botão **“Abrir app”**.

Como colocar:

1. Instale o PWA no Microsoft Edge: abra o site no Edge, clique no menu **…** e depois em **“Instalar Alongamento a Cada Hora”** (ou use o botão **“Instalar app”** dentro do próprio app).
2. Abra o Painel de Widgets com **Win + W** (ou pelo ícone de Widgets na barra de tarefas).
3. Clique em **“Adicionar widgets”**, procure **“Alongamento a Cada Hora”** e adicione.

O que ele mostra e os limites:

- **Progresso de hoje:** o widget lê um instantâneo que o app grava no Cache Storage sempre que você abre o app ou marca uma pausa. Ou seja, o progresso é o da última vez que o app foi aberto — se você marcar pausas no app, o widget passa a mostrar o número atualizado na próxima atualização (o widget é atualizado a cada 15 minutos e sempre que o painel reabre).
- **Próxima pausa:** calculada pela hora atual e pelos dias da semana configurados (por padrão, só de segunda a sexta). Em dia desativado, o widget avisa que não há pausas.
- **Botão “Abrir app”:** abre o app direto nas pausas de hoje.
- **Limites:** só funciona no Windows 11 com Edge; é um cartão Adaptive Card, não a página do app — não dá para marcar a pausa direto no widget, nem ver o vídeo nele. O service worker não consegue ler o `localStorage` da página, por isso o progresso depende do instantâneo (veja acima). Sem abrir o app nenhuma vez, o widget mostra “—/9 pausas feitas” e pede para abrir o app. Para testar no próprio computador, o Windows pede WinAppSDK e o Modo Desenvolvedor ativado (documentação da Microsoft, “Display a PWA widget in the Windows Widgets Board”).
- O ícone do widget e a prévia no seletor usam o SVG do app; uma captura PNG de 600×400 melhoraria a prévia, mas este projeto só tem arquivos de texto.

### Offline

Depois de instalado (ou da primeira visita servida por http/https), o app abre sem internet: marcações, progresso e histórico funcionam offline. **Os vídeos do YouTube precisam de internet** — sem conexão eles não carregam.

O rodapé da página mostra a versão do app (por exemplo, “Alongamento a Cada Hora · versão 11”) e há também um selo bem pequeno no canto superior direito da tela — um triângulo verde com o número da versão (por exemplo, “V11”) — sempre visível por cima de tudo.

### Como as atualizações chegam no app instalado

Não precisa reinstalar nada: o app instalado é o próprio site. Sempre que você abre o app — e também quando ele volta para o primeiro plano depois de ficar em segundo plano — o app verifica se existe uma versão nova no site. Quando existe, aparece um aviso discreto na parte de baixo da tela (“Nova versão disponível”) com um botão **Atualizar agora**: tocando nele, o app troca para a versão nova na hora, sem apagar suas marcações, água ou histórico. Se preferir, dá para fechar o aviso com o ✕ e continuar na versão antiga até a próxima abertura; o aviso volta a aparecer quando houver outra versão nova.

> O service worker só funciona servido por http/https (servidor local ou GitHub Pages, por exemplo). Abrindo o `index.html` direto pelo `file://`, o app funciona normal, mas sem service worker e sem instalação como PWA.

## Como rodar

Não precisa instalar nada, nem rodar build. Escolha uma opção:

### Opção A — abrir o arquivo direto (a mais simples)

1. Baixe ou clone este repositório.
2. Dê dois cliques em `index.html` (ou abra o arquivo no navegador).

Pronto, o app abre. Os vídeos precisam de internet para carregar do YouTube. Sem service worker neste modo (veja acima).

### Opção B — servir localmente com Python

```bash
python3 -m http.server 8000
```

Depois abra no navegador: http://localhost:8000

Para parar o servidor, pressione `Ctrl+C` no terminal.

### Opção C — servir com `npx serve`

```bash
npx serve .
```

Depois abra o endereço que aparecer no terminal (geralmente http://localhost:3000).

> O `npx serve` baixa o pacote `serve` na hora, pela internet. Não é uma dependência do app — é só uma forma de servir os arquivos.

## O que você precisa saber

- **Sem instalação:** não há `package.json`, `node_modules`, build nem banco de dados. São só os arquivos `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg` e os dois arquivos do widget em `widgets/`.
- **Seus dados ficam no navegador:** marcações, alongamentos avulsos, copos d'água, lembretes, dias da semana e preferências são salvos em `localStorage`, neste navegador e neste aparelho. Apagar os dados do site apaga o histórico. Não há conta, login nem sincronização entre aparelhos.
- **Vídeos precisam de internet:** os vídeos são incorporados do YouTube. Sem internet, o app abre e as marcações funcionam, mas os vídeos não carregam.
- **Lembretes só funcionam com a página aberta:** os lembretes são temporizadores dentro da página, não são agendamentos do servidor nem do sistema. Para receber o aviso na hora, deixe a aba do app aberta. A notificação do navegador também precisa de permissão (o app pede quando você clica em “Ativar notificações do navegador”) e da página aberta.
- **Autoplay sem som:** os navegadores só permitem reprodução automática sem som. Por isso, o vídeo que abre sozinho na hora da pausa começa mudo e em loop — toque no vídeo para ativar o som.

## Estrutura dos arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Estrutura da página (título, trilho fixo da água na lateral direita, anel de progresso, banner, lista de horários, histórico, lembretes e dias da semana). |
| `styles.css` | Toda a aparência do app (cores, modo claro/escuro, anel, banner, botões e o layout responsivo). |
| `app.js` | Toda a lógica: horários, marcações, progresso, sequência, lembretes, dias da semana, alongamentos avulsos, água do dia, vídeos, histórico e instalação do PWA. |
| `manifest.webmanifest` | Manifesto do PWA (nome, cores, ícone, tela de início, atalhos do app e widget do Windows 11). |
| `sw.js` | Service worker: guarda o app para uso offline e renderiza/atualiza o widget do Windows 11. |
| `widgets/alongamento-template.json` | Cartão Adaptive Card 1.5 do widget do Windows 11 (o que o widget mostra e o botão “Abrir app”). |
| `widgets/alongamento-data.json` | Dados iniciais do widget (progresso e próxima pausa); o app substitui por um instantâneo atualizado quando aberto. |
| `icon.svg` | Ícone do app (SVG, texto). |
| `README.md` | Este arquivo. |
| `.gitignore` | Ignora arquivos de sistema e de editores; não há nada para instalar ou gerar. |

## Vídeos

Os vídeos são do YouTube, incorporados pelo endpoint oficial (`youtube.com/embed/<id>`), com `referrerpolicy="strict-origin-when-cross-origin"` e `playsinline=1`, para tocarem dentro da página.

> Correção (04/12/2026): o app redesenha a tela a cada 20 segundos para atualizar a contagem regressiva, e isso recriava os vídeos do zero — quem tirava o mudo voltava a ficar mudo depois de ~15–20 segundos. Agora um vídeo só é recriado quando ele realmente muda (outro horário ou outro dia); enquanto for o mesmo vídeo, o som ativado continua tocando.

| Hora | Alongamento | Vídeo |
| --- | --- | --- |
| 9h | Pescoço e ombros | `kxfQD9Q56xE` |
| 10h | Coluna e costas | `BMdYxIDt5Ys` |
| 11h | Punhos e mãos | `1QVa_he8a5g` |
| 12h | Quadril e pernas | `YL3rRHUIlBM` |
| 13h | Pausa do meio-dia | `-DV3i-uKBKM` |
| 14h | Peito e postura | `DpX8XIDJ0LU` |
| 15h | Laterais do tronco | `fUPjQkAgkzU` |
| 16h | Pernas e panturrilhas | `GTOBvb45lgg` |
| 17h | Corpo todo para fechar o dia | `awajs2TNZGY` |

## Diferenças em relação à versão original (Muse)

A versão original rodava no ambiente do Muse, com servidor, banco de dados e agendamentos de hora em hora no servidor. Esta versão standalone reproduz o mesmo comportamento usando só o navegador:

- O banco de dados virou `localStorage`.
- As ações do servidor viraram funções em `app.js`.
- Os lembretes agendados no servidor viraram temporizadores dentro da página (só disparam com a página aberta).
- O widget de progresso da tela inicial do Muse não existe aqui — no lugar dele, há o widget do Painel de Widgets do Windows 11 (veja acima) e o progresso no anel da própria página. No Android, um widget ao vivo na tela de início continua não sendo possível só com PWA.
- Os lembretes do servidor (todos os dias, 9h–17h) viraram a configuração de dias da semana: por padrão só de segunda a sexta, configurável dia a dia.
