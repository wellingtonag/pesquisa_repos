// Variáveis de estado global para a paginação
let allRepos = [];
let currentPage = 1;
const reposPerPage = 6; 

// Cria o elemento da caixa de informação fora da função de renderização
const tooltip = document.createElement("div");
tooltip.classList.add("tooltip");
document.body.appendChild(tooltip); // Adiciona ao corpo do documento

// --- FUNÇÕES AUXILIARES ---

function displayRepositories() {
  const reposContainer = document.getElementById("repos-container");
  const paginationInfo = document.getElementById("pagination-info");
  const prevButton = document.getElementById("prev-button");
  const nextButton = document.getElementById("next-button");

  const startIndex = (currentPage - 1) * reposPerPage;
  const endIndex = startIndex + reposPerPage;
  const reposToDisplay = allRepos.slice(startIndex, endIndex);

  reposContainer.innerHTML = '';
  
  if (reposToDisplay.length > 0) {
    reposToDisplay.forEach(repo => {
      const repoCard = document.createElement("div");
      repoCard.classList.add("repo-card");

      const description = repo.description || 'Sem descrição';
      repoCard.innerHTML = `
        <h3>${repo.name}</h3>
        <p class="repo-description" data-full-description="${description}">${description}</p>
        <p>Estrelas: ${repo.stargazers_count}</p>
        <a href="${repo.html_url}" target="_blank">Ver no GitHub</a>
      `;
      reposContainer.appendChild(repoCard);
    });

    addTooltipListeners();
  } else {
    reposContainer.innerHTML = `<p style="text-align: center;">Não há repositórios para exibir.</p>`;
  }

  const totalPages = Math.ceil(allRepos.length / reposPerPage);
  paginationInfo.textContent = `Página ${currentPage} de ${totalPages}`;

  prevButton.disabled = currentPage === 1;
  nextButton.disabled = currentPage >= totalPages;
}

// Função para adicionar os ouvintes de evento para a caixa de informação
function addTooltipListeners() {
  const descriptions = document.querySelectorAll(".repo-description");

  descriptions.forEach(desc => {
    // --- VERIFICAÇÃO CHAVE: APENAS ADICIONA OUVINTES SE O TEXTO ESTIVER TRUNCADO ---
    if (desc.scrollWidth > desc.clientWidth) {
      desc.addEventListener("mouseenter", (event) => {
        const fullText = event.target.dataset.fullDescription;
        tooltip.textContent = fullText;

        tooltip.style.left = `${event.pageX + 10}px`;
        tooltip.style.top = `${event.pageY + 10}px`;
        tooltip.style.opacity = '1';
      });

      desc.addEventListener("mouseleave", () => {
        tooltip.style.opacity = '0';
      });
    }
  });
}

// --- FUNÇÃO PRINCIPAL DE BUSCA E LISTENERS DE EVENTOS (sem alterações) ---

async function fetchAllRepositories(username) {
  const userTitle = document.getElementById("user-title");
  const reposContainer = document.getElementById("repos-container");
  const paginationContainer = document.querySelector(".pagination-container");

  userTitle.innerHTML = `Buscando repositórios de ${username}...`;
  reposContainer.innerHTML = `<p style="text-align: center;">Carregando...</p>`;
  paginationContainer.style.display = 'none';

  let page = 1;
  let repos = [];
  let response;

  try {
    do {
      response = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100&page=${page}`);
      repos = repos.concat(response.data);
      page++;
    } while (response.data.length === 100); 
    
    allRepos = repos;
    currentPage = 1;

    if (allRepos.length > 0) {
      userTitle.innerHTML = `Repositórios de ${username}`;
      paginationContainer.style.display = 'flex';
      displayRepositories();
    } else {
      userTitle.innerHTML = `Usuário não possui repositórios públicos.`;
      reposContainer.innerHTML = `<p style="text-align: center;">O usuário ${username} não possui repositórios públicos.</p>`;
    }

  } catch (error) {
    userTitle.innerHTML = `Usuário não encontrado`;
    reposContainer.innerHTML = `<p style="text-align: center;">Não foi possível encontrar o usuário "${username}".</p>`;
    console.error("Erro ao fazer a requisição:", error);
  }
}

const usernameInput = document.getElementById("username-input");
const searchButton = document.getElementById("search-button");
const prevButton = document.getElementById("prev-button");
const nextButton = document.getElementById("next-button");

searchButton.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username) {
    fetchAllRepositories(username);
  } else {
    alert("Por favor, digite um nome de usuário.");
  }
});

usernameInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchButton.click();
    }
});

prevButton.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        displayRepositories();
    }
});

nextButton.addEventListener("click", () => {
    const totalPages = Math.ceil(allRepos.length / reposPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        displayRepositories();
    }
});