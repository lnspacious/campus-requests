const form = document.querySelector('#request-form');
const button = document.querySelector('#submit');
const status = document.querySelector('#form-status');
const listStatus = document.querySelector('#list-status');
const list = document.querySelector('#requests');
const refresh = document.querySelector('#refresh');
let loading = false;
async function loadItems() {
  if (loading) return;
  loading = true;
  refresh.disabled = true;
  listStatus.textContent = 'Loading requests…';
  try {
    const response = await fetch('/api/items');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    list.replaceChildren();
    document.querySelector('#count').textContent = `(${data.items.length})`;
    for (const item of data.items) {
      const card = document.createElement('article'); card.className = 'request';
      const meta = document.createElement('div'); meta.className = 'meta';
      const category = document.createElement('span'); category.textContent = item.category;
      const badge = document.createElement('span'); badge.className = `badge ${item.priority}`; badge.textContent = `${item.priority} priority`;
      meta.append(category, badge);
      const heading = document.createElement('h3'); heading.textContent = item.title;
      const description = document.createElement('p'); description.textContent = item.description;
      const time = document.createElement('time'); time.dateTime = item.created_at; time.textContent = new Date(item.created_at).toLocaleString();
      card.append(meta, heading, description, time); list.append(card);
    }
    listStatus.textContent = data.items.length ? '' : 'A fresh start. Be the first to submit a campus request.';
  } catch { listStatus.textContent = 'Unable to load the latest requests. Please try Refresh.'; }
  finally { loading = false; refresh.disabled = false; }
}
form.addEventListener('submit', async event => {
  event.preventDefault(); button.disabled = true; status.textContent = 'Saving your request…';
  try {
    const response = await fetch('/api/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to submit request.');
    form.reset(); status.textContent = 'Request saved. Thank you for helping your campus!'; await loadItems();
  } catch (error) { status.textContent = error.message || 'Connection failed. Please try again.'; }
  finally { button.disabled = false; }
});
refresh.addEventListener('click', loadItems);
loadItems();
