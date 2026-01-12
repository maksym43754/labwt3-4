(function(){
    const STORAGE_KEY = 'stone:cards:v1';
    const pages = {
      home: document.getElementById('page_home'),
      create: document.getElementById('page_create')
    };
    const itemContainer = document.getElementById('item_conteiner');
    const addForm = document.getElementById('add_form');
    const previewArea = document.getElementById('preview_area');
    const quickSearch = document.getElementById('quick_search');
    const quickSearchBtn = document.getElementById('quick_search_btn');
    const sortSelect = document.getElementById('sort_select');
    const totalCountEl = document.getElementById('total_count');
    const totalSumEl = document.getElementById('total_sum');
    const deletePlace = document.getElementById('delete_place');
    const createTitle = document.querySelector('#page_create h3');
  
    let cards = loadCards();
    let filter = '';
    let sortMode = 'none';
  
    // Routing
    function showPage(name){
      Object.values(pages).forEach(p => p.classList.add('hidden'));
      pages[name].classList.remove('hidden');
      if(name === 'home') renderList();
      if(name === 'create') previewRender();
    }
    function handleHash(){
      const h = location.hash.replace('#','') || 'home';
      showPage(h);
    }
    window.addEventListener('hashchange', handleHash);
    handleHash();
  
    // Utilities
    function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8) }
    function saveCards(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cards)) }
    function loadCards(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultCards() } catch(e){ return defaultCards() } }
    function defaultCards(){ return [{id:uid(), name:'Sample Diamond', price:20000, noc:24, image:''}]; }
    function escapeHtml(s){ return String(s).replace(/[&<>\"]+/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]||ch)) }
  
    // Render list
    function renderList(){
      itemContainer.innerHTML = '';
      let list = cards.slice();
  
      if(filter){
        const letters = filter.toLowerCase().split('');
        list = list.filter(c=>{
          const name = c.name.toLowerCase();
          return letters.every(l => name.includes(l));
        });
      }
  
      if(sortMode==='asc') list.sort((a,b)=>a.price-b.price);
      if(sortMode==='desc') list.sort((a,b)=>b.price-a.price);
  
      list.forEach(c=>{
        const li = document.createElement('li');
        li.className = 'card_one';
        li.draggable = true;
        li.dataset.id = c.id;
        li.innerHTML = `
          <div style="width:100%;height:120px;display:flex;align-items:center;justify-content:center">
            ${c.image?`<img src="${c.image}" alt="${escapeHtml(c.name)}">`
            :`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#fafafa;color:#777">No image</div>`}
          </div>
          <div class="card_body">
            <div style="display:flex;justify-content:space-between">
              <strong class="card_name">${escapeHtml(c.name)}</strong>
              <small>${escapeHtml(c.noc.toString())} ct</small>
            </div>
            <div style="display:flex;justify-content:space-between">
              <span class="card_price">${Number(c.price)}</span>
              <button data-action="edit">Edit</button>
            </div>
          </div>
        `;
        li.addEventListener('dragstart', ev=>{
          ev.dataTransfer.setData('text/plain', c.id);
          ev.dataTransfer.effectAllowed = 'move';
        });
        li.querySelector('[data-action="edit"]').addEventListener('click', ()=>{
          location.hash = '#create';
          document.getElementById('input_name').value = c.name;
          document.getElementById('input_price').value = c.price;
          document.getElementById('input_noc').value = c.noc;
          document.getElementById('input_image_url').value = c.image || '';
          addForm.dataset.editId = c.id;
          createTitle.textContent = 'Edit card';
          previewRender();
        });
        itemContainer.appendChild(li);
      });
  
      totalCountEl.textContent = cards.length;
      totalSumEl.textContent = cards.reduce((s,x)=>s+Number(x.price||0),0);
    }
  
    // Preview
    function previewRender(){
      const n = document.getElementById('input_name').value || '—';
      const p = document.getElementById('input_price').value || '0';
      const noc = document.getElementById('input_noc').value || '0';
      const img = document.getElementById('input_image_url').value || '';
      previewArea.innerHTML = `
        <div style="border:1px solid #ddd;padding:8px;width:220px">
          ${img?`<img src="${img}" style="width:100%;height:120px;object-fit:cover">`
          :`<div style="width:100%;height:120px;display:flex;align-items:center;justify-content:center;background:#f4f4f4;color:#888">No image</div>`}
          <div style="padding-top:8px">
            <strong>${escapeHtml(n)}</strong><div>${escapeHtml(p)}</div><small>${escapeHtml(noc)} ct</small>
          </div>
        </div>
      `;
    }
  
    // Form submit
    addForm.addEventListener('input', previewRender);
    addForm.addEventListener('submit', function(e){
      e.preventDefault();
      const name = document.getElementById('input_name').value.trim();
      const price = Number(document.getElementById('input_price').value);
      const noc = Number(document.getElementById('input_noc').value);
      const image = document.getElementById('input_image_url').value.trim();
      const editId = addForm.dataset.editId;
  
      if(editId){
        const ix = cards.findIndex(x=>x.id===editId);
        if(ix>-1){ cards[ix] = {id:editId, name, price, noc, image}; }
        delete addForm.dataset.editId;
      } else {
        cards.push({id:uid(), name, price, noc, image});
      }
      saveCards();
      addForm.reset();
      previewArea.innerHTML='';
      createTitle.textContent = 'Create card';
      location.hash = '#home';
      renderList();
    });
  
    // Reset storage
    document.getElementById('reset_storage').addEventListener('click', ()=>{
      if(confirm('Reset app data (cards)?')){
        localStorage.removeItem(STORAGE_KEY);
        cards = defaultCards();
        saveCards();
        renderList();
        alert('Reset done');
      }
    });
  
    // Search
    quickSearchBtn.addEventListener('click', ()=>{ filter=quickSearch.value.trim(); renderList(); });
    quickSearch.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); filter=quickSearch.value.trim(); renderList(); } });
  
    // Sort
    sortSelect.addEventListener('change', ()=>{ sortMode=sortSelect.value; renderList(); });
  
    // Drag & Drop
    deletePlace.addEventListener('dragover', ev=>{ ev.preventDefault(); ev.dataTransfer.dropEffect='move'; deletePlace.style.opacity='0.6'; });
    deletePlace.addEventListener('dragleave', ev=>{ deletePlace.style.opacity='1'; });
    deletePlace.addEventListener('drop', ev=>{
      ev.preventDefault();
      deletePlace.style.opacity='1';
      const id = ev.dataTransfer.getData('text/plain');
      if(!id) return;
      cards = cards.filter(c=>c.id!==id);
      saveCards();
      renderList();
    });
  
    // Navigation buttons
    document.getElementById('nav_home').addEventListener('click', ()=>{ location.hash='#home'; });
    document.getElementById('nav_create').addEventListener('click', ()=>{ 
      location.hash='#create'; 
      createTitle.textContent = 'Create card'; 
    });
  
    // Initial render
    renderList();
    previewRender();

  })();
  