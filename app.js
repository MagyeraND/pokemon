// Configuration: Base API URL
const API_URL = 'https://pokeapi.co/api/v2/pokemon';

// ---------------------------------------------------
// INDEX PAGE LOGIC: Fetch 50 Pokémon and Display Them
// ---------------------------------------------------
async function fetchAllPokemon() {
    const gridContainer = document.getElementById('pokemon-grid');
    
    // Safety check: Only run this code if we are actually on index.html
    if (!gridContainer) return;

    try {
        // Step 1: Fetch the initial list containing URLs for 50 pokémon
        const response = await fetch(`${API_URL}?limit=50`);
        const listData = await response.json();
        
        // Step 2: Loop through each item to grab its individual profile images/IDs
        for (let item of listData.results) {
            const detailResponse = await fetch(item.url);
            const pokemonData = await detailResponse.json();
            
            // Step 3: Construct the card structure and inject it into the Grid
            const cardHTML = `
                <div class="card">
                    <img src="${pokemonData.sprites.front_default || 'https://via.placeholder.com/120'}" alt="${pokemonData.name}">
                    <h3>${pokemonData.name}</h3>
                    <a href="details.html?id=${pokemonData.id}" class="view-btn">View Details</a>
                </div>
            `;
            gridContainer.innerHTML += cardHTML;
        }
    } catch (error) {
        console.error("Failed to gather Pokémon list:", error);
        gridContainer.innerHTML = `<p style="color:red;">Error loading Pokémon data. Please try again later.</p>`;
    }
}

// ---------------------------------------------------
// DETAILS PAGE LOGIC: Extract query param & fetch single entry
// ---------------------------------------------------
async function loadDetailsPage() {
    const detailCard = document.getElementById('detail-card');
    if (!detailCard) return;

    // Step 1: Read the query parameter from the browser's address bar
    const urlParams = new URLSearchParams(window.location.search);
    const pokemonId = urlParams.get('id');

    if (!pokemonId) {
        detailCard.innerHTML = `<p>No Pokémon selected.</p>`;
        return;
    }

    try {
        // Step 2: Fetch the full breakdown profiles for that explicit ID number
        const response = await fetch(`${API_URL}/${pokemonId}`);
        const data = await response.json();

        // Map through the array of types (e.g., grass, poison) to form a clean text block
        const types = data.types.map(t => t.type.name).join(', ');

        // Step 3: Build and replace loading placeholder with the actual metrics
        detailCard.innerHTML = `
            <h2>${data.name} (ID: #${data.id})</h2>
            <img src="${data.sprites.other['official-artwork'].front_default || data.sprites.front_default}" alt="${data.name}">
            
            <div class="stats">
                <p><strong>Type(s):</strong> ${types}</p>
                <p><strong>Height:</strong> ${data.height / 10} m</p>
                <p><strong>Weight:</strong> ${data.weight / 10} kg</p>
                <p><strong>Base Experience:</strong> ${data.base_experience || 'N/A'} exp</p>
            </div>
        `;
    } catch (error) {
        console.error("Failed to retrieve detailed profiling:", error);
        detailCard.innerHTML = `<p style="color:red;">Error recovering details for this Pokémon profile.</p>`;
    }
}

// Execute index setup immediately upon script read
fetchAllPokemon();