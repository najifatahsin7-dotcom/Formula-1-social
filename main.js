// View imports
import { renderSearchView } from "./views/searchView.js";
import { renderProfileView } from "./views/profileView.js";
import { renderLoginView } from "./views/loginView.js";
import { renderRegisterView } from "./views/registerView.js";
import { renderFeedView } from "./views/feedView.js";
import { apiLoginStatus, apiLogout } from "./api.js";
import { renderHomeF1Content } from "./views/homeF1View.js";


// DOM references
const app = document.querySelector("#app");
const homepage = document.querySelector("#homepage");
const navbar = document.querySelector("#navbar");

// Initialize the application
init();

async function init() {
  try {
    // Check login status on initial page load
    const status = await apiLoginStatus();

    if (status.success && status.user?.username) {
      updateNavbar(true, status.user.username);
    } else {
      updateNavbar(false);
    }
  } catch (err) {
    console.error("Init error:", err);
    updateNavbar(false);
  }

  // Load default homepage view
  loadView("home");
}

// Handle navigation bar interactions
navbar.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-view]");
  if (!btn) return;

  const view = btn.dataset.view;

  if (view === "logout") {
    await apiLogout();
    updateNavbar(false);
    loadView("home");
    return;
  }

  loadView(view);
});

// Load a specific view based on the given key
function loadView(view) {
  homepage.style.display = "none";
  app.style.display = "block";

  switch (view) {
    case "home":
    homepage.style.display = "block";
    app.innerHTML = "";
    renderHomeF1Content(); 
    break;  
    case "feed":
      renderFeedView(app);
      break;
    case "search":
      renderSearchView(app);
      break;
    case "profile":
      renderProfileView(app);
      break;
    case "login":
      // Render login and check for successful login periodically
      renderLoginView(app);
      const loginCheck = setInterval(async () => {
        const status = await apiLoginStatus();
        if (status.success) {
          clearInterval(loginCheck);
          updateNavbar(true, status.user?.username);
          loadView("profile");
        }
      }, 800);
      break;
    case "register":
      // Render register and check for successful registration periodically
      renderRegisterView(app);
      const registerCheck = setInterval(async () => {
        const status = await apiLoginStatus();
        if (status.success) {
          clearInterval(registerCheck);
          updateNavbar(true, status.user?.username);
          loadView("profile");
        }
      }, 800);
      break;
    default:
      app.innerHTML = `<div class="container mt-4"><p class="alert alert-warning">Page not found.</p></div>`;
  }
}

// Update navigation bar buttons based on login state
export function updateNavbar(isLoggedIn, username = "") {
  const loginBtn = navbar.querySelector('[data-view="login"]');
  const registerBtn = navbar.querySelector('[data-view="register"]');
  const profileBtn = navbar.querySelector('[data-view="profile"]');
  const logoutBtn = navbar.querySelector('[data-view="logout"]');

  if (isLoggedIn) {
    loginBtn.style.display = "none";
    registerBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    profileBtn.textContent = username ? `@${username}` : "Profile";
    profileBtn.style.display = "inline-block";
  } else {
    loginBtn.style.display = "inline-block";
    registerBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    profileBtn.style.display = "none";
  }
}

// Homepage Interactive Panels


// Article content for news sections
const fullArticlesData = {
  "Title Fight Heats Up: Max, Lando & Oscar Split by Just 16 Points": `
The 2025 Formula 1 championship battle has officially gone feral...
With only a handful of races left, Max Verstappen, Lando Norris, and Oscar Piastri are separated by just 16 points — the closest three-way fight F1 has seen since the V6 hybrid era began.

Verstappen still looks like the heavy hitter on raw pace, but McLaren’s consistency has thrown Red Bull into chaos.
Lando’s flawless racecraft and Oscar’s cold-blooded qualifying speed have turned every weekend into a mini-civil war in papaya.

If the next races follow the same trend, we might be looking at a final-round title decider between three drivers at the absolute peak of their powers.
`,

  "Hamilton Addresses Retirement Rumors After Difficult Weekend": `
Lewis Hamilton has shut down a week’s worth of speculation after a tough set of races sparked talk about retirement.

He admitted this season has been "mentally tough" and "not the level I expect of myself," but insisted he’s not done fighting — or driving — anytime soon.

“If people think I’m checking out, they don’t know me,” he said. “I’ll retire when I decide, not when a bad race weekend decides.”`,

  "McLaren’s New Aero Upgrade Sparks Panic in Red Bull Camp": `
McLaren’s newest aerodynamic package has hit the grid like a thunderbolt.
Both Norris and Piastri were half a second faster than expected — and Red Bull engineers were seen frowning at laptops.

If the performance holds into qualifying and race day, the title fight just tilted dramatically toward Woking.`
};

// Driver standings data
const standings = [
  { pos: 1, driver: "Lando Norris", team: "McLaren F1 Team", points: 423 },
  { pos: 2, driver: "Max Verstappen", team: "Red Bull Racing", points: 421 },
  { pos: 3, driver: "Oscar Piastri", team: "McLaren F1 Team", points: 410 },
  { pos: 4, driver: "George Russell", team: "Mercedes-AMG", points: 319 },
  { pos: 5, driver: "Charles Leclerc", team: "Ferrari", points: 242 },
  { pos: 6, driver: "Lewis Hamilton", team: "Ferrari", points: 156 },
  { pos: 7, driver: "Kimi Antonelli", team: "Mercedes-AMG", points: 150 },
  { pos: 8, driver: "Alexander Albon", team: "Williams", points: 73 },
  { pos: 9, driver: "Carlos Sainz", team: "Williams", points: 64 },
  { pos: 10, driver: "Fernando Alonso", team: "Aston Martin", points: 56 },
  { pos: 11, driver: "Isack Hadjar", team: "Racing Bulls", points: 51 },
  { pos: 12, driver: "Nico Hülkenberg", team: "Kick Sauber", points: 51 },
  { pos: 13, driver: "Oliver Bearman", team: "Haas", points: 41 },
  { pos: 14, driver: "Liam Lawson", team: "Racing Bulls", points: 38 },
  { pos: 15, driver: "Esteban Ocon", team: "Haas", points: 38 },
  { pos: 16, driver: "Lance Stroll", team: "Aston Martin", points: 33 },
  { pos: 17, driver: "Yuki Tsunoda", team: "Red Bull Racing", points: 33 },
  { pos: 18, driver: "Pierre Gasly", team: "Alpine", points: 22 },
  { pos: 19, driver: "Gabriel Bortoleto", team: "Kick Sauber", points: 19 },
  { round: 20, driver: "Franco Colapinto", team: "Alpine", points: 0 },
  { round: 21, driver: "Jack Doohan", team: "Alpine", points: 0 }
];

// Race calendar for the 2025 season
const seasonSchedule = [
  { round: 1, date: "14–16 Mar", name: "Australia GP", circuit: "Albert Park, Melbourne" },
  { round: 2, date: "21–23 Mar", name: "China GP", circuit: "Shanghai International Circuit" },
  { round: 3, date: "4–6 Apr", name: "Japan GP", circuit: "Suzuka Circuit" },
  { round: 4, date: "11–13 Apr", name: "Bahrain GP", circuit: "Bahrain International Circuit" },
  { round: 5, date: "18–20 Apr", name: "Saudi Arabian GP", circuit: "Jeddah Corniche Circuit" },
  { round: 6, date: "2–4 May", name: "Miami GP (USA)", circuit: "Miami International Autodrome" },
  { round: 7, date: "16–18 May", name: "Emilia-Romagna GP", circuit: "Imola, Autodromo Enzo e Dino Ferrari" },
  { round: 8, date: "23–25 May", name: "Monaco GP", circuit: "Monte Carlo" },
  { round: 9, date: "30 May – 1 Jun", name: "Spanish GP", circuit: "Circuit de Barcelona-Catalunya" },
  { round: 10, date: "13–15 Jun", name: "Canadian GP", circuit: "Circuit Gilles-Villeneuve" },
  { round: 11, date: "27–29 Jun", name: "Austrian GP", circuit: "Red Bull Ring" },
  { round: 12, date: "4–6 Jul", name: "British GP", circuit: "Silverstone Circuit" },
  { round: 13, date: "25–27 Jul", name: "Belgian GP", circuit: "Spa-Francorchamps" },
  { round: 14, date: "1–3 Aug", name: "Hungarian GP", circuit: "Hungaroring" },
  { round: 15, date: "29–31 Aug", name: "Dutch GP", circuit: "Circuit Zandvoort" },
  { round: 16, date: "5–7 Sep", name: "Italian GP", circuit: "Monza" },
  { round: 17, date: "19–21 Sep", name: "Azerbaijan GP", circuit: "Baku City Circuit" },
  { round: 18, date: "3–5 Oct", name: "Singapore GP", circuit: "Marina Bay Street Circuit" },
  { round: 19, date: "17–19 Oct", name: "United States GP", circuit: "Circuit of the Americas" },
  { round: 20, date: "24–26 Oct", name: "Mexican GP", circuit: "Autodromo Hermanos Rodríguez" },
  { round: 21, date: "7–9 Nov", name: "Brazilian GP", circuit: "Interlagos" },
  { round: 22, date: "20–22 Nov", name: "Las Vegas GP", circuit: "Las Vegas Strip Circuit" },
  { round: 23, date: "28–30 Nov", name: "Qatar GP", circuit: "Lusail International Circuit" },
  { round: 24, date: "5–7 Dec", name: "Abu Dhabi GP", circuit: "Yas Marina Circuit" }
];

// Historical champions
const champions = [
  { year: 2025, driver: "Lando Norris", team: "McLaren" },
  { year: 2024, driver: "Max Verstappen", team: "Red Bull" },
  { year: 2023, driver: "Max Verstappen", team: "Red Bull" },
  { year: 2022, driver: "Max Verstappen", team: "Red Bull" },
  { year: 2021, driver: "Max Verstappen", team: "Red Bull" },
  { year: 2020, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2019, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2018, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2017, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2016, driver: "Nico Rosberg", team: "Mercedes" },
  { year: 2015, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2014, driver: "Lewis Hamilton", team: "Mercedes" },
  { year: 2013, driver: "Sebastian Vettel", team: "Red Bull" },
  { year: 2012, driver: "Sebastian Vettel", team: "Red Bull" },
  { year: 2011, driver: "Sebastian Vettel", team: "Red Bull" },
  { year: 2010, driver: "Sebastian Vettel", team: "Red Bull" },
  { year: 2009, driver: "Jenson Button", team: "Brawn" },
  { year: 2008, driver: "Lewis Hamilton", team: "McLaren" },
  { year: 2007, driver: "Kimi Räikkönen", team: "Ferrari" },
  { year: 2006, driver: "Fernando Alonso", team: "Renault" },
  { year: 2005, driver: "Fernando Alonso", team: "Renault" },
  { year: 2004, driver: "Michael Schumacher", team: "Ferrari" },
  { year: 2003, driver: "Michael Schumacher", team: "Ferrari" },
  { year: 2002, driver: "Michael Schumacher", team: "Ferrari" },
  { year: 2001, driver: "Michael Schumacher", team: "Ferrari" },
  { year: 2000, driver: "Michael Schumacher", team: "Ferrari" },
  { year: 1999, driver: "Mika Häkkinen", team: "McLaren" },
  { year: 1998, driver: "Mika Häkkinen", team: "McLaren" },
  { year: 1997, driver: "Jacques Villeneuve", team: "Williams" },
  { year: 1996, driver: "Damon Hill", team: "Williams" },
  { year: 1995, driver: "Michael Schumacher", team: "Benetton" },
  { year: 1994, driver: "Michael Schumacher", team: "Benetton" },
  { year: 1993, driver: "Alain Prost", team: "Williams" },
  { year: 1992, driver: "Nigel Mansell", team: "Williams" },
  { year: 1991, driver: "Ayrton Senna", team: "McLaren" },
  { year: 1990, driver: "Ayrton Senna", team: "McLaren" },
  { year: 1989, driver: "Alain Prost", team: "McLaren" },
  { year: 1988, driver: "Ayrton Senna", team: "McLaren" },
  { year: 1987, driver: "Nelson Piquet", team: "Williams" },
  { year: 1986, driver: "Alain Prost", team: "McLaren" },
  { year: 1985, driver: "Alain Prost", team: "McLaren" },
  { year: 1984, driver: "Niki Lauda", team: "McLaren" },
  { year: 1983, driver: "Nelson Piquet", team: "Brabham" },
  { year: 1982, driver: "Keke Rosberg", team: "Williams" },
  { year: 1981, driver: "Nelson Piquet", team: "Brabham" },
  { year: 1980, driver: "Alan Jones", team: "Williams" },
  { year: 1979, driver: "Jody Scheckter", team: "Ferrari" },
  { year: 1978, driver: "Mario Andretti", team: "Lotus" },
  { year: 1977, driver: "Niki Lauda", team: "Ferrari" },
  { year: 1976, driver: "James Hunt", team: "McLaren" },
  { year: 1975, driver: "Niki Lauda", team: "Ferrari" },
  { year: 1974, driver: "Emerson Fittipaldi", team: "McLaren" },
  { year: 1973, driver: "Jackie Stewart", team: "Tyrrell" },
  { year: 1972, driver: "Emerson Fittipaldi", team: "Lotus" },
  { year: 1971, driver: "Jackie Stewart", team: "Tyrrell" },
  { year: 1970, driver: "Jochen Rindt", team: "Lotus" },
  { year: 1969, driver: "Jackie Stewart", team: "Matra" },
  { year: 1968, driver: "Graham Hill", team: "Lotus" },
  { year: 1967, driver: "Denny Hulme", team: "Brabham" },
  { year: 1966, driver: "Jack Brabham", team: "Brabham" },
  { year: 1965, driver: "Jim Clark", team: "Lotus" },
  { year: 1964, driver: "John Surtees", team: "Ferrari" },
  { year: 1963, driver: "Jim Clark", team: "Lotus" },
  { year: 1962, driver: "Graham Hill", team: "BRM" },
  { year: 1961, driver: "Phil Hill", team: "Ferrari" },
  { year: 1960, driver: "Jack Brabham", team: "Cooper" },
  { year: 1959, driver: "Jack Brabham", team: "Cooper" },
  { year: 1958, driver: "Mike Hawthorn", team: "Ferrari" },
  { year: 1957, driver: "Juan Manuel Fangio", team: "Maserati" },
  { year: 1956, driver: "Juan Manuel Fangio", team: "Ferrari" },
  { year: 1955, driver: "Juan Manuel Fangio", team: "Mercedes" },
  { year: 1954, driver: "Juan Manuel Fangio", team: "Maserati / Mercedes" },
  { year: 1953, driver: "Alberto Ascari", team: "Ferrari" },
  { year: 1952, driver: "Alberto Ascari", team: "Ferrari" },
  { year: 1951, driver: "Juan Manuel Fangio", team: "Alfa Romeo" },
  { year: 1950, driver: "Giuseppe Farina", team: "Alfa Romeo" }
];

// Render dynamic section content
function renderSection(title, html) {
  homepage.style.display = "none";
  app.style.display = "block";
  app.innerHTML = `
    <div class="news-detail">
      <h2>${title}</h2>
      <div>${html}</div>
      <button id="back-home">← Back</button>
    </div>
  `;
  document.getElementById("back-home").addEventListener("click", () => {
    app.innerHTML = "";
    homepage.style.display = "block";
  });
}

// News item click events
document.querySelectorAll(".news-item").forEach((item) => {
  item.addEventListener("click", () => {
    const title = item.querySelector("h5").textContent;
    const article = fullArticlesData[title] || "Article not found.";
    renderSection(title, `<p>${article}</p>`);
  });
});

// Driver standings view
document.getElementById("driver-standings").addEventListener("click", () => {
  const rows = standings.map(s => `
    <tr>
      <td>${s.pos}</td>
      <td>${s.driver}</td>
      <td>${s.team}</td>
      <td>${s.points}</td>
    </tr>
  `).join("");
  renderSection(
    "🏁 Full Driver Standings",
    `<table><thead><tr><th>Pos</th><th>Driver</th><th>Team</th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table>`
  );
});

// Season schedule view
document.getElementById("season-schedule").addEventListener("click", () => {
  const rows = seasonSchedule.map(r => `
    <tr>
      <td>${r.round}</td>
      <td>${r.name}</td>
      <td>${r.date}</td>
      <td>${r.circuit}</td>
    </tr>
  `).join("");
  renderSection(
    "📅 2025 Season Schedule",
    `<table><thead><tr><th>Rnd</th><th>Race</th><th>Date</th><th>Circuit</th></tr></thead><tbody>${rows}</tbody></table>`
  );
});

// Past champions view
document.getElementById("past-champions").addEventListener("click", () => {
  const rows = champions.map(c => `
    <tr>
      <td>${c.year}</td>
      <td>${c.driver}</td>
      <td>${c.team}</td>
    </tr>
  `).join("");
  renderSection(
    "🏆 Past Champions",
    `<table><thead><tr><th>Year</th><th>Driver</th><th>Team</th></tr></thead><tbody>${rows}</tbody></table>`
  );
});


