// Pega os elementos do DOM que serão manipulados
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Função para aplicar o tema com base na preferência salva
function applyTheme(theme) {
    if (theme === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = 'Modo Claro';
    } else {
        body.classList.remove('dark-mode');
        themeToggle.textContent = 'Modo Escuro';
    }
}

// 1. Carrega a preferência do usuário ao carregar a página
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    applyTheme(savedTheme);
} else {
    // Se não houver preferência, verifica o tema do sistema do usuário
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
}

// 2. Adiciona o ouvinte de evento para o botão
themeToggle.addEventListener('click', () => {
    if (body.classList.contains('dark-mode')) {
        // Se estiver no modo escuro, muda para o modo claro
        applyTheme('light');
        localStorage.setItem('theme', 'light');
    } else {
        // Se estiver no modo claro, muda para o modo escuro
        applyTheme('dark');
        localStorage.setItem('theme', 'dark');
    }
});