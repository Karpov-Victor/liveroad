(function () {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  const SHOW_COUNT = 6; // сколько отзывов показывать

  fetch('/data/reviews.json')
    .then(response => {
      if (!response.ok) throw new Error('Не удалось загрузить отзывы');
      return response.json();
    })
    .then(reviews => {
      // Перемешиваем (алгоритм Фишера-Йетса)
      for (let i = reviews.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [reviews[i], reviews[j]] = [reviews[j], reviews[i]];
      }

      // Берём первые SHOW_COUNT
      const selected = reviews.slice(0, SHOW_COUNT);

      // Рендерим
      grid.innerHTML = selected.map(review => `
        <div class="review-card">
          <p class="review-quote">«${review.quote}»</p>
          <div class="review-author">
            <div class="review-name">${review.name}</div>
            <div class="review-meta">${review.meta}</div>
          </div>
        </div>
      `).join('');
    })
    .catch(error => {
      console.error('Ошибка загрузки отзывов:', error);
      grid.innerHTML = '<p style="color:#9ca3af;">Не удалось загрузить отзывы.</p>';
    });
})();