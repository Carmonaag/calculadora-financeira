# 💰 Calculadora de Independência Financeira

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

> **Descubra quando você pode se aposentar!** Calculadora profissional e gratuita para planejamento de independência financeira com interface moderna e responsiva.

## ✨ Funcionalidades

### 🎯 Core
- ✅ Cálculo de independência financeira baseado na regra dos 4%
- ✅ Simulação de investimentos com juros compostos
- ✅ Projeção de patrimônio futuro
- ✅ Cálculo de renda passiva mensal
- ✅ Indicador visual de progresso da meta

### 🎨 Interface
- ✅ Design moderno e profissional
- ✅ Totalmente responsivo (mobile, tablet, desktop)
- ✅ Animações suaves e micro-interações
- ✅ Tema claro/escuro (em desenvolvimento)
- ✅ Tipografia premium (Inter Font)

### ⭐ Premium
- ✅ Ajuste de taxa de retorno esperado
- ✅ Configuração de inflação
- ✅ Gráfico interativo de evolução patrimonial
- ✅ Histórico de cálculos salvos
- ✅ Sem anúncios

### 📱 PWA (Progressive Web App)
- ✅ Funciona offline
- ✅ Instalável no dispositivo
- ✅ Cache inteligente
- ✅ Atualizações automáticas

### 💵 Monetização
- ✅ Integração com Google AdSense
- ✅ Detecção de AdBlock
- ✅ Modelo freemium (grátis com anúncios / premium sem anúncios)

## 🚀 Como Usar

### Opção 1: Uso Direto
1. Abra o arquivo `index.html` no navegador
2. *(Opcional)* Copie `src/js/config.example.js` para `src/js/config.js` e informe `SUPABASE_URL` e `SUPABASE_KEY` se quiser habilitar login em nuvem
3. Preencha seus dados financeiros
4. Clique em "Calcular Minha Independência"
5. Visualize os resultados!

### Opção 2: Servidor Local
```bash
# Usando Python
python -m http.server 8000

# Usando Node.js (já configurado)
npm start

# Usando PHP
php -S localhost:8000
```

Acesse: `http://localhost:3000/index.html` (com npm start) ou `http://localhost:8000/index.html`

## 📊 Como Funciona

### Fórmula de Juros Compostos
```
VF = VP × (1 + i)^n + PMT × [((1 + i)^n - 1) / i]
```

Onde:
- **VF** = Valor Futuro
- **VP** = Valor Presente (patrimônio atual)
- **PMT** = Pagamento Mensal (investimento mensal)
- **i** = Taxa de juros mensal
- **n** = Número de meses

### Regra dos 4%
A renda passiva mensal é calculada usando a regra dos 4%:
```
Renda Mensal = (Patrimônio × 4%) / 12
```

### Meta Necessária
```
Meta = (Gastos Mensais × 12) / 0.04
```

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **Tailwind CSS** - Estilização moderna e responsiva
- **JavaScript (ES6+)** - Lógica e interatividade
- **Chart.js** - Gráficos interativos
- **Service Workers** - Funcionalidade offline (PWA)
- **LocalStorage** - Persistência de dados

## 📁 Estrutura do Projeto

```
calculadora-financeira/
├── index.html                # Página principal
├── auth.html                 # Página de autenticação
├── manifest.json             # Configuração PWA
├── service-worker.js         # Cache offline
├── LICENSE                   # Licença MIT
├── src/
│   └── js/
│       ├── calculator-engine.js # Engine pura de cálculos e cenários
│       ├── app-enhanced.js      # Controlador da calculadora
│       ├── auth.js              # Lógica de autenticação
│       ├── config.example.js    # Modelo opcional de config Supabase
│       └── supabase-client.js   # Cliente Supabase
├── tests/
│   └── calculator-engine.test.js # Testes automatizados (node:test)
└── README.md
```

## 🎨 Personalização

### Cores
As cores principais podem ser ajustadas no Tailwind config:
```javascript
tailwind.config = {
    theme: {
        extend: {
            colors: {
                primary: '#6366f1',    // Indigo
                secondary: '#a855f7',  // Purple
            }
        }
    }
}
```

### Google AdSense
Edite o arquivo `ads.js` e substitua:
```javascript
const ADS_CONFIG = {
    publisherId: 'ca-pub-SEU_ID_AQUI',
    adSlots: {
        top: 'SEU_SLOT_ID',
        bottom: 'SEU_SLOT_ID'
    }
};
```

### Google Analytics
No `index-pro.html`, substitua:
```javascript
gtag('config', 'SEU_GA_ID');
```

## 📱 Responsividade

A aplicação é totalmente responsiva e otimizada para:

- 📱 **Mobile**: 320px - 767px
- 📱 **Tablet**: 768px - 1023px
- 💻 **Desktop**: 1024px+

## 🔒 Privacidade

- ✅ Todos os dados são armazenados localmente no navegador
- ✅ Nenhuma informação é enviada para servidores externos
- ✅ Sem cookies de rastreamento
- ✅ Código 100% open source

## 🚀 Deploy

### GitHub Pages
```bash
git add .
git commit -m "Deploy calculadora"
git push origin main
```

Configure GitHub Pages nas configurações do repositório.

### Netlify
1. Conecte seu repositório GitHub
2. Configure build settings:
   - Build command: (deixe vazio)
   - Publish directory: `/`
3. Deploy!

### Vercel
```bash
vercel --prod
```

## 📈 SEO

O projeto já inclui:
- ✅ Meta tags otimizadas
- ✅ Open Graph (Facebook)
- ✅ Twitter Cards
- ✅ Structured Data (Schema.org)
- ✅ Sitemap.xml (criar)
- ✅ robots.txt (criar)

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📝 Roadmap

### Versão 2.1
- [ ] Tema escuro completo
- [ ] Exportação de relatórios em PDF
- [ ] Comparação de cenários (otimista/pessimista)
- [ ] Calculadora de aposentadoria por idade
- [ ] Simulador de FIRE (Financial Independence, Retire Early)

### Versão 2.2
- [ ] Integração com APIs de cotações
- [ ] Calculadora de impostos
- [ ] Planejamento de metas financeiras
- [ ] Gráficos adicionais (pizza, barras)
- [ ] Modo de apresentação

### Versão 3.0
- [ ] Backend com Node.js
- [ ] Autenticação de usuários
- [ ] Sincronização em nuvem
- [ ] Aplicativo mobile nativo
- [ ] Inteligência artificial para recomendações

## 🐛 Bugs Conhecidos

Nenhum bug conhecido no momento. Reporte bugs na seção [Issues](https://github.com/Carmonaag/calculadora-financeira/issues).

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ para ajudar pessoas a alcançarem sua independência financeira.

## 🙏 Agradecimentos

- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS
- [Chart.js](https://www.chartjs.org/) - Biblioteca de gráficos
- [Google Fonts](https://fonts.google.com/) - Tipografia Inter
- Comunidade de desenvolvedores

## 📞 Suporte

- 📧 Email: suporte@calculadora-financeira.com
- 💬 Discord: [Link do servidor]
- 🐦 Twitter: [@calc_financeira]

---

⭐ Se este projeto te ajudou, considere dar uma estrela no GitHub!

**Versão:** 2.0.0 | **Última atualização:** Dezembro 2024
