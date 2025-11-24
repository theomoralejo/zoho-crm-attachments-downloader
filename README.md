# Zoho CRM Bulk Downloader

Chrome extension para download em massa de anexos do Zoho CRM.

## 🚀 Funcionalidades

- ✅ Detecta automaticamente todos os anexos em páginas de Deals do Zoho CRM
- ✅ Suporta paginação automática (até 5 páginas)
- ✅ Download seletivo através de checkboxes
- ✅ Identifica arquivos do Zoho e links externos do WorkDrive
- ✅ Interface simples e intuitiva

## 📦 Instalação

1. Clone este repositório ou baixe o ZIP
2. Abra o Chrome e navegue para `chrome://extensions/`
3. Ative o "Modo do desenvolvedor" no canto superior direito
4. Clique em "Carregar sem compactação"
5. Selecione a pasta `ZohoDownloader`

## 🔧 Como Usar

1. Navegue até uma página de Deal no Zoho CRM que contenha anexos
2. Clique no ícone da extensão na barra de ferramentas
3. Aguarde a varredura automática dos anexos
4. Marque/desmarque os arquivos que deseja baixar
5. Clique em "⬇️ Baixar Selecionados"

## ⚠️ Limitações Conhecidas

- Arquivos do WorkDrive podem não baixar automaticamente (limitação do Zoho)
- Alguns documentos .docx podem precisar ser baixados manualmente
- Funciona apenas com domínios `*.zoho.com`

## 🛠️ Tecnologias

- Chrome Extension Manifest V3
- JavaScript Vanilla
- Chrome APIs: scripting, downloads, tabs

## 📝 Estrutura de Arquivos

```
ZohoDownloader/
├── manifest.json       # Configuração da extensão
├── popup.html          # Interface do popup
├── popup.js            # Lógica do popup
├── content.js          # Script injetado na página
├── background.js       # Service worker
└── README.md           # Este arquivo
```

## 📄 Licença

MIT License - use livremente!

## 👨‍💻 Autor

Criado para facilitar o download de anexos do Zoho CRM.
