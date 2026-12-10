# Guia para pais: perfil infantil no Stremio ou no Nuvio com o Kids+

Uns 20 minutos. No final, as crianças terão o próprio espaço, onde só veem e encontram conteúdo para a idade delas.

> Nenhum filtro é perfeito. O Kids+ usa a classificação oficial dos EUA publicada pelo TMDB, e esses dados podem ter erros. Confira de vez em quando o que elas assistem.

## A regra principal: as crianças nunca usam o seu perfil

Antes de instalar qualquer coisa, crie **um perfil para as crianças**, no Nuvio ou no Stremio. Nos dois apps cada perfil tem os próprios addons. Se as crianças usarem o seu espaço, verão tudo o que você tem instalado, e o Kids+ não consegue esconder isso.

**Recomendação:** use o Nuvio se puder. No Stremio o Kids+ ajuda, mas a seção Descobrir continua mostrando o Cinemeta sem filtro.

## O que você precisa (para os dois apps)

### 1. Sua chave gratuita do TMDB

1. Crie uma conta em [themoviedb.org](https://www.themoviedb.org/signup) e confirme seu e-mail.
2. Entre no seu perfil → **Configurações** → **API** e solicite uma chave do tipo **Developer**, para uso pessoal.
3. Copie a **API Key** (32 caracteres).

A página de configuração do Kids+ explica o formulário campo por campo.

### 2. Seu link do Kids+

1. Abra https://kids-plus.jonathanmercutio.workers.dev/configure.
2. Cole sua chave do TMDB, escolha a idade (0+, 3+, 6+, 9+, 12+) e o idioma (por exemplo, Português (Brasil)).
3. No final você terá seu link, o botão **Instalar no Stremio** e, para a TV, um **link curto** com QR code.

Guarde o link como se fosse uma senha: ele leva sua chave do TMDB criptografada.

### 3. Um serviço de debrid (pago) e um addon de fontes

O Kids+ só mostra catálogos. Para assistir, você precisa de um **serviço de debrid** (Real-Debrid, TorBox, AllDebrid…; a partir de uns €3 por mês) e de um addon de fontes, como uma configuração do [AIOStreams](https://github.com/Viren070/AIOStreams) só para as crianças:

- Coloque a chave do debrid na seção de serviços.
- Ative só os recursos **stream** e **subtitles**: sem catálogos nem metadados, senão eles pulam o filtro de idade.
- Coloque seu idioma primeiro (por exemplo "Portuguese").

Legendas (opcional): OpenSubtitles v3.

## Nuvio passo a passo

1. Coloque **PIN** no seu perfil e nos outros perfis de adultos.
2. Crie o perfil das crianças **vazio** (sem copiar addons de outro perfil).
3. No perfil das crianças → **Configurações** → **Addons**: tire o que houver e adicione o Kids+, o addon de fontes e, se quiser, o OpenSubtitles.
4. Em todas as versões do Nuvio (TV, computador e celular): no perfil das crianças, desligue **Enriquecimento TMDB** (senão "Mais como este" mostra títulos sem filtro).
5. Feche o app por completo e abra de novo.

**Teste:** procure "Deadpool" e "Chucky": não deve aparecer nada. Tente trocar para um perfil de adulto: deve pedir o PIN.

## Stremio passo a passo

Desde novembro de 2026 o Stremio tem até 3 perfis grátis, com PIN de 4 dígitos.

1. Coloque **PIN** no seu perfil.
2. Crie o perfil das crianças com **"Clonar complementos"** e **"Permitir que o perfil administre complementos"** desligados.
3. Do seu perfil, em **Gerenciar perfis** → perfil das crianças → **Complementos do perfil**, instale o Kids+ e o addon de fontes.
4. Desinstale YouTube, Public Domain Movies e WatchHub desse perfil.
5. Em **Configurações de conteúdo** do perfil das crianças, desligue as fileiras e a busca do Cinemeta (ele não pode ser desinstalado).

## Quando crescerem

Crie um novo link com mais idade na página de configuração, instale-o e **desinstale o anterior**.

## Algo passou pelo filtro?

Na página de cada título do Kids+ há um link **⚑ Denunciar este título**. Também pode usar o formulário em https://kids-plus.jonathanmercutio.workers.dev/report. O que for confirmado é retirado para todas as famílias, sem reinstalar nada.
