const buttons = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-card]');
const search = document.querySelector('#q');
let filter = 'all';
function apply() {
  const q = (search && search.value || '').trim().toLowerCase();
  cards.forEach(function(card) {
    const okFilter = filter === 'all' || card.dataset.category === filter;
    const okText = !q || card.textContent.toLowerCase().includes(q);
    card.classList.toggle('hidden', !(okFilter && okText));
  });
}
buttons.forEach(function(button) {
  button.addEventListener('click', function() {
    filter = button.dataset.filter;
    buttons.forEach(function(item) { item.setAttribute('aria-pressed', item === button ? 'true' : 'false'); });
    apply();
  });
});
if (search) search.addEventListener('input', apply);
