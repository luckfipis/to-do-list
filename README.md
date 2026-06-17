# ✅ TaskFlow — Lista de Tarefas (To-Do List)

Aplicação de lista de tarefas desenvolvida com **JavaScript puro (Vanilla JS)**, sem frameworks ou bibliotecas externas. Projeto criado para portfólio, com foco em manipulação do DOM, persistência de dados e boas práticas de UI/UX.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🔗 Demo

> [Adicione aqui o link após o deploy (GitHub Pages/Vercel/Netlify)](https://luckfipis.github.io/to-do-list/).

## ✨ Funcionalidades

- **CRUD completo de tarefas** — adicionar, editar (inline, com duplo clique ou botão), excluir e marcar como concluída
- **Persistência em LocalStorage** — as tarefas continuam salvas mesmo após fechar o navegador
- **Dark mode** com detecção automática da preferência do sistema (`prefers-color-scheme`) e alternância manual salva no LocalStorage
- **Filtros** por status: todas, ativas e concluídas, com contadores em tempo real
- **Níveis de prioridade** (baixa, média, alta) com indicador visual colorido
- **Drag and drop** para reordenar tarefas manualmente
- **Barra de progresso** mostrando o percentual de tarefas concluídas
- **Edição inline** com `Enter` para salvar e `Esc` para cancelar
- **Ações em massa**: limpar todas as tarefas concluídas de uma vez
- **Feedback visual**: toasts de notificação, animações de entrada/saída dos itens, estado vazio ilustrado
- Totalmente **responsivo**, com `<template>` HTML para evitar concatenação de strings ao renderizar a lista

## 🗂️ Estrutura do projeto

```
todo-list/
├── index.html          # Estrutura semântica + <template> dos itens
├── css/
│   └── style.css        # Design tokens (light/dark) e responsividade
├── js/
│   └── script.js         # Estado da aplicação, CRUD, persistência e eventos
└── README.md
```

## 🧠 Decisões técnicas

- **Estado centralizado**: um único objeto `state` guarda a lista de tarefas e o filtro ativo. Toda alteração passa por uma função que atualiza o estado, salva no LocalStorage e dispara o `render()` — um padrão simples inspirado em como frameworks como React gerenciam dados, mas implementado manualmente.
- **`<template>` para renderização**: em vez de montar HTML via *string concatenation* (`innerHTML += ...`), o item de tarefa é clonado a partir de uma tag `<template>`, o que é mais seguro (evita problemas de XSS ao inserir texto) e mais performático.
- **Delegação de eventos**: um único listener de `click`, `keydown`, `dblclick` e eventos de *drag* é adicionado à lista (`<ul>`), em vez de um listener por item — essencial em uma lista que cresce e encolhe dinamicamente.
- **Dark mode via CSS Custom Properties**: todas as cores são variáveis CSS redefinidas no seletor `[data-theme="dark"]`, então a troca de tema é instantânea e não exige duplicar nenhuma regra de layout.
- **IDs únicos**: gerados com timestamp + string aleatória (`generateId()`), suficiente para um app client-side sem backend.
- **Tratamento de erros no LocalStorage**: leitura e escrita são protegidas com `try/catch`, já que o LocalStorage pode falhar (modo anônimo, quota excedida, etc.).

## 🛠️ Como rodar localmente

Não precisa de instalação. Basta abrir o `index.html` no navegador, ou usar a extensão **Live Server** (VS Code) para recarregamento automático.

```bash
git clone https://github.com/seu-usuario/todo-list-taskflow.git
cd todo-list-taskflow
# abra o index.html no navegador
```

## 📌 Possíveis melhorias futuras

- Sincronizar tarefas com um backend (API própria ou Firebase)
- Adicionar categorias/tags às tarefas
- Datas de vencimento com notificações
- Exportar/importar tarefas em JSON

---

Desenvolvido como parte de um portfólio de front-end.
