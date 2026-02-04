import { apiLatestF1Race, apiSkySportsF1 } from "../api.js";

export async function renderHomeF1Content() {
  const newsPanel = document.getElementById("live-f1-news");
  const racePanel = document.getElementById("live-driver-data");

  if (!newsPanel || !racePanel) return;

  // Fetch both sections
  const [newsData, raceData] = await Promise.all([
    apiSkySportsF1(),
    apiLatestF1Race(),
  ]);

  // Render news
  if (newsData.success && newsData.articles.length) {
    newsPanel.innerHTML = `
      <h3><i class="fa-solid fa-newspaper"></i> Latest F1 News</h3>
      ${newsData.articles
        .map(
          (n) => `
          <div class="news-card">
            <h5>${n.title}</h5>
            <small>${new Date(n.pubDate).toLocaleDateString()}</small>
            <p>${n.description.replace(/<[^>]+>/g, "").slice(0, 160)}...</p>
            <a href="${n.link}" target="_blank">Read more →</a>
          </div>
        `
        )
        .join("")}
    `;
  } else {
    newsPanel.innerHTML = `<p class="text-muted">No recent news available.</p>`;
  }

  // Render race
  if (raceData.success && raceData.race) {
    const r = raceData.race;
    racePanel.innerHTML = `
      <h3><i class="fa-solid fa-flag-checkered"></i> ${r.name}</h3>
      <p><strong>Circuit:</strong> ${r.location}</p>
      <p><strong>Date:</strong> ${new Date(r.date).toLocaleDateString()}</p>
      <h5>🏁 Top 5 Finishers</h5>
      <ul class="race-results">
        ${r.results
          .map(
            (d, i) =>
              `<li>${i + 1}. ${d.name} — <em>${d.team}</em></li>`
          )
          .join("")}
      </ul>
    `;
  } else {
    racePanel.innerHTML = `<p class="text-muted">No recent race data available.</p>`;
  }
}
