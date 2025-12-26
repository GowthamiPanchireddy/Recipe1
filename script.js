// ================= LOGIN PAGE =================
const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");

// Logout button
document.getElementById("logoutBtn").onclick = () => {
    localStorage.removeItem("isLoggedIn");
    location.reload();
};

// Check if already logged in
if (localStorage.getItem("isLoggedIn") === "true") {
    loginPage.style.display = "none";
    appPage.style.display = "block";
}

// Login validation
loginBtn.addEventListener("click", () => {
    const user = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value.trim();

    if(user === "" || pass === ""){
        loginError.innerText = "Please enter username and password";
        return;
    }

    // Username validation → only letters
    const usernameRegex = /^[A-Za-z]+$/;
    if(!usernameRegex.test(user)){
        loginError.innerText = "Invalid Credentials";
        return;
    }

    // Check if username already exists
    let users = JSON.parse(localStorage.getItem("users")) || [];
    if(users.includes(user)){
        loginError.innerText = "Username already exists";
        return;
    }

    // Login success → store username
    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("isLoggedIn", "true");
    loginPage.style.display = "none";
    appPage.style.display = "block";
});

// ================= RECIPE APP =================
const container = document.getElementById("recipeContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const search = document.getElementById("search");
const categoryFilter = document.getElementById("categoryFilter");
const darkModeToggle = document.getElementById("darkModeToggle");

const modal = document.getElementById("recipeModal");
const closeBtn = document.querySelector(".close");
const favoriteBtn = document.getElementById("favoriteBtn");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentRecipe = null;

// 🌙 DARK MODE
darkModeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    darkModeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// 📂 GET CATEGORIES
async function getCategories() {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?c=list");
    const data = await res.json();
    data.meals.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat.strCategory;
        opt.textContent = cat.strCategory;
        categoryFilter.appendChild(opt);
    });
}

// 🍽️ GET RECIPES
async function getRecipes(query = "", category = "") {
    let url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
    if(category) url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`;
    const res = await fetch(url);
    const data = await res.json();
    displayRecipes(data.meals);
}

// DISPLAY RECIPES
function displayRecipes(meals) {
    container.innerHTML = "";
    if(!meals){
        container.innerHTML = "<h2>No recipes found 😢</h2>";
        return;
    }
    meals.forEach(meal => {
        const card = document.createElement("div");
        card.className = "recipe-card";
        card.innerHTML = `<img src="${meal.strMealThumb}"><h3>${meal.strMeal}</h3>`;
        card.onclick = () => showRecipe(meal);
        container.appendChild(card);
    });
}

// SHOW RECIPE MODAL
async function showRecipe(meal) {
    currentRecipe = meal;

    // If instructions not present, fetch full details
    if(!meal.strInstructions){
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${meal.idMeal}`);
        meal = (await res.json()).meals[0];
        currentRecipe = meal;
    }

    document.getElementById("modalTitle").innerText = meal.strMeal;
    document.getElementById("modalImg").src = meal.strMealThumb;
    document.getElementById("instructions").innerText = meal.strInstructions;

    const list = document.getElementById("ingredients");
    list.innerHTML = "";
    for(let i = 1; i <= 20; i++){
        const ing = meal[`strIngredient${i}`];
        const mea = meal[`strMeasure${i}`];
        if(ing && ing.trim() !== ""){
            const li = document.createElement("li");
            li.innerText = `${mea} ${ing}`;
            list.appendChild(li);
        }
    }

    if(meal.strYoutube){
        const videoId = meal.strYoutube.split("v=")[1];
        document.getElementById("video").src = `https://www.youtube.com/embed/${videoId}`;
    }

    modal.style.display = "block";
}

// CLOSE MODAL
closeBtn.onclick = () => {
    modal.style.display = "none";
    document.getElementById("video").src = "";
}

// ❤️ FAVORITES
favoriteBtn.addEventListener("click", () => {
    if(!favorites.find(f => f.idMeal === currentRecipe.idMeal)){
        favorites.push(currentRecipe);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        alert("Added to Favorites ❤️");
        displayFavorites();
    } else {
        alert("Already in Favorites");
    }
});

// DISPLAY FAVORITES
function displayFavorites() {
    favoritesContainer.innerHTML = "";
    favorites.forEach(meal => {
        const card = document.createElement("div");
        card.className = "recipe-card";
        card.innerHTML = `<img src="${meal.strMealThumb}"><h3>${meal.strMeal}</h3>`;
        card.onclick = () => showRecipe(meal);
        favoritesContainer.appendChild(card);
    });
}

// SEARCH & CATEGORY FILTER
search.addEventListener("input", () => getRecipes(search.value, categoryFilter.value));
categoryFilter.addEventListener("change", () => getRecipes(search.value, categoryFilter.value));

// INITIAL LOAD
getCategories();
getRecipes();
displayFavorites();


