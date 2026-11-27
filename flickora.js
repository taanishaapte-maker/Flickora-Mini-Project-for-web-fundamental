
// OMDb API DETAILS

const API_KEY = "fe364374";
const BASE_URL = "https://www.omdbapi.com/";


// WATCHLIST STORAGE

let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
let currentMovie = null;


// TRENDING MOVIE LIST

const trendingList = [
    "Inception",
    "Interstellar",
    "The Dark Knight",
    "Avatar",
    "Titanic",
    "Joker",
    "Avengers: Endgame",
    "Spider-Man: No Way Home",
    "Dune",
    "Oppenheimer"
];


// FUNCTION TO SWITCH BETWEEN PAGES

function showPage(page) {

    document.querySelectorAll(".page").forEach(section => {
        section.style.display = "none";
    });

    document.getElementById(page).style.display = "block";

    if (page === "watchlist") {
        displayWatchlist();
    }

    if (page === "trending") {
        loadTrendingMovies();
    }
}


// FUNCTION TO SEARCH MOVIES

async function searchMovies() {

    const searchInput = document.getElementById("movieSearch");
    const results = document.getElementById("movieResults");

    const movieName = searchInput.value.trim();

    if (movieName === "") {
        results.innerHTML = "<p>Please enter a movie name.</p>";
        return;
    }

    results.innerHTML = "<p>Searching movies...</p>";

    try {

        const response = await fetch(
            `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(movieName)}`
        );

        const data = await response.json();

        if (data.Response === "False") {
            results.innerHTML = `<p>${data.Error}</p>`;
            return;
        }

        results.innerHTML = "";

        data.Search.forEach(movie => {

            const poster = movie.Poster !== "N/A"
                ? movie.Poster
                : "https://placehold.co/300x450?text=No+Poster";

            results.innerHTML += `
                <div class="movie-card"
                     onclick="getMovieDetails('${movie.imdbID}')">

                    <div class="movie-card-inner">

                        <div class="movie-card-front">
                            <img src="${poster}" alt="${movie.Title}">
                        </div>

                        <div class="movie-card-back">
                            <h3>${movie.Title}</h3>
                            <p>Year: ${movie.Year}</p>
                            <p>Type: ${movie.Type}</p>
                            <p>Click to view details</p>
                        </div>

                    </div>
                </div>
            `;
        });

    } catch (error) {

        results.innerHTML =
            "<p>Unable to fetch movies. Please try again.</p>";

        console.log(error);
    }
}


// FUNCTION TO LOAD TRENDING MOVIES

async function loadTrendingMovies() {

    const container = document.getElementById("trendingMovies");

    // Avoid loading the same movies repeatedly
    if (container.dataset.loaded === "true") {
        return;
    }

    container.innerHTML = "<p>Loading trending movies...</p>";

    const movies = [];

    for (let title of trendingList) {

        try {

            const response = await fetch(
                `${BASE_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}`
            );

            const movie = await response.json();

            if (movie.Response === "True") {
                movies.push(movie);
            }

        } catch (error) {
            console.log("Could not load:", title);
        }
    }

    container.innerHTML = "";

    if (movies.length === 0) {
        container.innerHTML = "<p>Unable to load movies right now.</p>";
        return;
    }

    movies.forEach(movie => {

        const poster = movie.Poster !== "N/A"
            ? movie.Poster
            : "https://placehold.co/300x450?text=No+Poster";

        container.innerHTML += `
            <div class="movie-card"
                 onclick="getMovieDetails('${movie.imdbID}')">

                <div class="movie-card-inner">

                    <div class="movie-card-front">
                        <img src="${poster}" alt="${movie.Title}">
                    </div>

                    <div class="movie-card-back">
                        <h3>${movie.Title}</h3>
                        <p>Year: ${movie.Year}</p>
                        <p>Genre: ${movie.Genre}</p>
                        <p>Rating: ${movie.imdbRating}</p>
                        <p>Click to view details</p>
                    </div>

                </div>
            </div>
        `;
    });

    container.dataset.loaded = "true";
}


// FUNCTION TO GET MOVIE DETAILS

async function getMovieDetails(movieId) {

    try {

        const response = await fetch(
            `${BASE_URL}?apikey=${API_KEY}&i=${movieId}&plot=full`
        );

        const movie = await response.json();

        if (movie.Response === "False") {
            alert("Movie details could not be found.");
            return;
        }

        currentMovie = movie;

        const poster = movie.Poster !== "N/A"
            ? movie.Poster
            : "https://placehold.co/300x450?text=No+Poster";

        document.getElementById("movieDetails").innerHTML = `

            <img src="${poster}" alt="${movie.Title}">

            <div class="details-info">

                <h1>${movie.Title}</h1>

                <p><strong>Year:</strong> ${movie.Year}</p>

                <p><strong>Genre:</strong> ${movie.Genre}</p>

                <p><strong>Rating:</strong> ⭐ ${movie.imdbRating}</p>

                <p><strong>Runtime:</strong> ${movie.Runtime}</p>

                <p><strong>Director:</strong> ${movie.Director}</p>

                <p><strong>Actors:</strong> ${movie.Actors}</p>

                <p><strong>Plot:</strong> ${movie.Plot}</p>

                <p><strong>Language:</strong> ${movie.Language}</p>

                <button onclick="addToWatchlist()">
                    Add to Watchlist
                </button>

            </div>
        `;

        showPage("details");

    } catch (error) {

        alert("Something went wrong while loading movie details.");

        console.log(error);
    }
}


// FUNCTION TO ADD MOVIE TO WATCHLIST

function addToWatchlist() {

    if (!currentMovie) {
        return;
    }

    const exists = watchlist.some(
        movie => movie.imdbID === currentMovie.imdbID
    );

    if (exists) {
        alert("This movie is already in your watchlist.");
        return;
    }

    watchlist.push(currentMovie);

    localStorage.setItem("watchlist", JSON.stringify(watchlist));

    alert("Movie added to your watchlist!");
}


// FUNCTION TO DISPLAY WATCHLIST

function displayWatchlist() {

    const container = document.getElementById("watchlistMovies");

    if (watchlist.length === 0) {
        container.innerHTML = "<p>Your watchlist is empty.</p>";
        return;
    }

    container.innerHTML = "";

    watchlist.forEach(movie => {

        const poster = movie.Poster !== "N/A"
            ? movie.Poster
            : "https://placehold.co/300x450?text=No+Poster";

        container.innerHTML += `

            <div class="movie-card">

                <div class="movie-card-inner">

                    <div class="movie-card-front">
                        <img src="${poster}" alt="${movie.Title}">
                    </div>

                    <div class="movie-card-back">

                        <h3>${movie.Title}</h3>

                        <p>Year: ${movie.Year}</p>

                        <p>Rating: ⭐ ${movie.imdbRating || "N/A"}</p>

                        <button onclick="getMovieDetails('${movie.imdbID}')">
                            View Details
                        </button>

                        <button onclick="removeFromWatchlist('${movie.imdbID}')">
                            Remove
                        </button>

                    </div>

                </div>
            </div>
        `;
    });
}


// FUNCTION TO REMOVE MOVIE FROM WATCHLIST

function removeFromWatchlist(movieId) {

    watchlist = watchlist.filter(
        movie => movie.imdbID !== movieId
    );

    localStorage.setItem("watchlist", JSON.stringify(watchlist));

    displayWatchlist();
}


// SEARCH USING ENTER KEY

document.getElementById("movieSearch").addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchMovies();
    }

});


// LOAD HOME PAGE WHEN WEBSITE STARTS

showPage("home");
