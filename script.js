// GLOBAL STATE

// Keeps track of the next URL for loading Pokémon data from the API.
// Starts with the first 20 Pokémon.
let nextUrl = "https://pokeapi.co/api/v2/pokemon?offset=0&limit=20";

// Load caught Pokémon IDs from localStorage, or start with an empty list.
let caughtList = JSON.parse(localStorage.getItem("caughtPokemon")) || [];


//DOM ELEMENT REFERENCES

// The container where all Pokémon cards will be displayed.
const grid = document.getElementById("pokemon-grid");

// "Load More" button to fetch more Pokémon.
const loadMoreBtn = document.getElementById("load-more");

// Modal container for showing Pokémon details.
const modal = document.getElementById("pokemon-modal");

// Button inside the modal to close it.
const closeModalBtn = document.getElementById("close-modal");

// Button inside the modal to catch/release Pokémon.
const catchBtn = document.getElementById("catch-btn");

// Elements inside the modal where details will be displayed.
const detailImg = document.getElementById("detail-img");
const detailName = document.getElementById("detail-name");
const detailTypes = document.getElementById("detail-types");
const detailAbilities = document.getElementById("detail-abilities");

// Stores which Pokémon is currently opened in the modal.
let currentPokemonId = null;


//UTIL FUNCTIONS
// Extracts the Pokémon ID from its API URL.
function parseUrl(url) {
    return url.substring(
        url.substring(0, url.length - 2).lastIndexOf('/') + 1,
        url.length - 1
    );
}

// Saves the caught Pokémon list to localStorage.
function saveCaughtList() {
    localStorage.setItem("caughtPokemon", JSON.stringify(caughtList));
}

// Checks if a Pokémon ID is in the caught list.
function isCaught(id) {
    return caughtList.includes(id);
}


//LOAD INITIAL 20 POKÉMON

async function loadPokemon() {
    // If there is no next URL (API ends), do nothing.
    if (!nextUrl) return;

    // Fetch data from API.
    const res = await fetch(nextUrl);
    const data = await res.json();

    // Update nextUrl for the next batch.
    nextUrl = data.next;

    // Create a card for each returned Pokémon.
    data.results.forEach(p => {
        const id = parseUrl(p.url); // Extract ID from "pokemon/###/" URL.
        createPokemonCard(p.name, id);
    });
}


//CREATE GRID CARD

function createPokemonCard(name, id) {
    // Create the card container.
    const card = document.createElement("div");
    card.className = "card";

    // Style it as "caught" if it's already captured.
    if (isCaught(id)) card.classList.add("caught");

    // Create Pokémon image element.
    const img = document.createElement("img");
    img.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

    // Create name label.
    const label = document.createElement("p");
    label.textContent = name;

    // Add elements to the card.
    card.appendChild(img);
    card.appendChild(label);

    // Clicking the card opens the details modal.
    card.addEventListener("click", () => showDetails(id, name));

    // Add card to grid.
    grid.appendChild(card);
}


//SHOW DETAILS

async function showDetails(id, name) {
    // Store which Pokémon is currently opened.
    currentPokemonId = id;

    // Fetch full Pokémon data (types, abilities, artwork).
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await res.json();

    // Update modal content.
    detailImg.src = data.sprites.other['official-artwork'].front_default;
    detailName.textContent = name;

    detailTypes.textContent = data.types.map(t => t.type.name).join(", ");
    detailAbilities.textContent = data.abilities.map(a => a.ability.name).join(", ");

    // Set button text based on caught status.
    catchBtn.textContent = isCaught(id) ? "Release" : "Catch";

    // Show the modal.
    modal.classList.remove("hidden");
}


//CATCH / RELEASE

catchBtn.addEventListener("click", () => {
    // If already caught → release it.
    if (isCaught(currentPokemonId)) {
        caughtList = caughtList.filter(id => id !== currentPokemonId);
    }
    // Otherwise catch it.
    else {
        caughtList.push(currentPokemonId);
    }

    // Save updated list.
    saveCaughtList();

    // Refresh card styles to reflect caught status.
    updateCardStyles();

    // Update the modal button text.
    catchBtn.textContent = isCaught(currentPokemonId) ? "Release" : "Catch";
});


// Updates all cards visually after catch/release.
function updateCardStyles() {
    document.querySelectorAll(".card").forEach(card => {
        const img = card.querySelector("img");

        // Extract Pokémon ID from image URL.
        const id = img.src.split("/").slice(-1)[0].replace(".png", "");

        // Add/remove .caught class.
        if (isCaught(id)) card.classList.add("caught");
        else card.classList.remove("caught");
    });
}


//CLOSE MODAL

closeModalBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
});

// Clicking outside modal content closes it.
modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
});


// LOAD MORE BUTTON

loadMoreBtn.addEventListener("click", loadPokemon);


// INITIAL LOAD

loadPokemon(); // Loads the first 20 Pokémon when page starts.
